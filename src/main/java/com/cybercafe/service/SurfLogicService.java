package com.cybercafe.service;

import com.cybercafe.component.TimeService;
import com.cybercafe.model.Billing;
import com.cybercafe.model.DurationPrice;
import com.cybercafe.model.Machine;
import com.cybercafe.model.Member;
import com.cybercafe.model.Netbar;
import com.cybercafe.model.Online;
import com.cybercafe.model.PeriodPrice;
import com.cybercafe.model.RechargeOrder;
import com.cybercafe.model.WeekPrice;
import com.cybercafe.model.exception.SurfException;
import com.cybercafe.model.logic.CostPair;
import com.cybercafe.model.states.OrderState;
import com.cybercafe.model.types.OnlineType;
import com.cybercafe.model.OnlineRecord;
import com.cybercafe.model.dto.response.MemberResponse;
import com.cybercafe.model.dto.response.OnlineUserResponse;
import com.cybercafe.model.dto.response.UserInfoResponse;
import com.cybercafe.repository.BillingRepository;
import com.cybercafe.repository.MemberRepository;
import com.cybercafe.repository.NetbarRepository;
import com.cybercafe.repository.OnlineRecordRepository;
import com.cybercafe.repository.OnlineRepository;
import com.cybercafe.repository.RechargeOrderRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.data.domain.Example;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.AbstractMap.SimpleEntry;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;

@Slf4j
@Service
@RequiredArgsConstructor
public class SurfLogicService {
    
    private final MemberRepository memberRepository;
    private final OnlineRepository onlineRepository;
    private final OnlineRecordRepository onlineRecordRepository;
    private final BillingRepository billingRepository;
    private final NetbarRepository netbarRepository;
    private final RechargeOrderRepository rechargeOrderRepository;

    private final MemberService memberService;
    private final MachineService machineService;
    private final RateService rateService;
    private final TimeService timeService;


    public Online activateMember(Long gid, Long memberId, Long areaId, String machineName, Long durationId, Long periodId)
        throws SurfException {
        
        Member member = this.memberService.findMember(gid, memberId).orElseThrow(() -> new SurfException("member is not exists"));
        
        Online online = this.getOnlineByMember(member);
        if (online != null) {
            throw new SurfException("only active once");
        }

        online = Online.builder().
                    gid(gid).
                    memberId(memberId).
                    areaId(areaId).
                    allCostBase(0).
                    allCostAward(0).
                    allCostCash(0).
                    discount(0).

                    allHadCost(0).
                    ignoreTime(0).
                    startPrice(0).
                    hourPrice(0).
                    wholeTimestamp(0).
                    startCost(0.1f).

                    onlineActiveTime(this.timeService.nowLocalDateTime())    
                .build();
        
        if (durationId != null) {
            DurationPrice durationPrice = this.rateService.findDurationItem(durationId).orElseThrow(() -> new SurfException("not"));
            return this.activateMember(member, online, durationPrice);
        } else if (periodId != null) {
            PeriodPrice periodPrice = this.rateService.findPeriodItem(periodId).orElseThrow(() -> new SurfException("not"));
            return this.activateMember(member, online, periodPrice);
        } else {
            return this.activateMember(member, online, areaId, machineName);
        }

    }

    public Online memberLoginMachine(Long gid, Long memberId, String pcName, String password) throws SurfException {

        Netbar netbar = this.netbarRepository.findById(gid).orElseThrow(() -> new SurfException("gid is incorrect"));
        Online online = this.findOnlineByMember(gid, memberId).orElseThrow(() -> new SurfException("the member is not actived yet"));
        Member member = this.memberService.findMember(gid, memberId).orElseThrow(() -> new SurfException("member is not existed"));
        Machine machine = this.getMachine(gid, pcName);

        if (this.memberHasLogin(online)) {
            this.updateOnlineMachine(online, machine);
            return online;
        }

        if (online.getRuleType().intValue() == OnlineType.WEEK.typeId()) {
            return this.memberLoginByWeek(netbar, member, online, machine);
        } else {
            if (online.getRuleType().intValue() == OnlineType.PERIOD.typeId()) {
                return this.memberLoginByPeriod(netbar, member, online, machine);
            } else if (online.getRuleType().intValue() == OnlineType.DURATION.typeId()) {
                return this.memberLoginByDuration(netbar, member, online, machine);
            } else {
                throw new SurfException("");
            }
        }

    }

    private boolean memberHasLogin(Online online) {
        return online.getMachineId() != null;
    }

    private Online activateMember(Member member, Online online, Long areaId, String machineName) throws SurfException {
        online.setRuleType(OnlineType.WEEK.typeId());
        online.setAreaId(areaId);

        this.onlineRepository.save(online);

        if (machineName != null) {
            Netbar netbar = this.netbarRepository.findById(member.getGid()).orElseThrow(() -> new SurfException("netbar is not existed"));
            Machine machine = this.getMachine(netbar.getGid(), machineName);
            return this.memberLoginByWeek(netbar, member, online, machine);
        }

        return online;
    }

    private Online activateMember(Member member, Online online, PeriodPrice periodPrice) throws SurfException {
        online.setRuleType(OnlineType.PERIOD.typeId());
        online.setRuleId(periodPrice.getRuleId());
        this.onlineRepository.save(online);
        return online;
    }

    private Online activateMember(Member member, Online online, DurationPrice durationPrice) throws SurfException {
        online.setRuleType(OnlineType.DURATION.typeId());
        online.setRuleId(durationPrice.getRuleId());
        this.onlineRepository.save(online);
        return online;
    }

    private Online memberLoginByWeek(Netbar netbar, Member member, Online online, Machine machine) throws SurfException {

        WeekPrice weekPrice = this.rateService.findWeekItem(member.getMemberType(), machine.getAreaId().longValue()).orElseThrow(
            () -> new SurfException("could not find the rate")
        );

        if (weekPrice.getStartPrice() > member.balance()) {
            throw new SurfException("not enough money");
        }

        this.updateOnlineMachine(online, machine);
        this.costByWeek(netbar, online, member, weekPrice, this.timeService.now());

        return online;
    }

    private Online memberLoginByPeriod(Netbar netbar, Member member, Online online, Machine machine) throws SurfException{
        PeriodPrice periodPrice = this.rateService.findPeriodItem(online.getRuleId()).orElseThrow(
            () -> new SurfException("could not find the period")
        );

        if (periodPrice.getPrice() > member.balance()) {
            throw new SurfException("not enough money");
        }

        if ((machine.getAreaId().intValue() != periodPrice.getAreaId().intValue()) || 
                (member.getMemberType().intValue() != periodPrice.getMemberType().intValue())) {
            throw new SurfException("machine does not match the period");
        }

        this.updateOnlineMachine(online, machine);
        this.costByPeriod(netbar, online, member, periodPrice, this.timeService.now());

        return online;
    }

    private Online memberLoginByDuration(Netbar netbar, Member member, Online online, Machine machine) throws SurfException{
        DurationPrice durationPrice = this.rateService.findDurationItem(online.getRuleId()).orElseThrow(
            () -> new SurfException("could not find the duration")
        );

        if (durationPrice.getPrice() > member.balance()) {
            throw new SurfException("not enough money");
        }

        if ((machine.getAreaId().intValue() != durationPrice.getAreaId().intValue()) || 
                (member.getMemberType().intValue() != durationPrice.getMemberType().intValue())) {
            throw new SurfException("machine does not match the duration");
        }

        this.updateOnlineMachine(online, machine);
        this.costByDuration(netbar, online, member, durationPrice, this.timeService.now());

        return online;
    }

    private Machine getMachine(long gid, String pcName) throws SurfException {
        return this.machineService.getMachine(gid, pcName).orElseThrow(() -> new SurfException("pcName is not existed"));
    }

    private void changeOnlineMachine(Online online, Machine machine) {

        online.setMachineId(machine.getMachineID());
        online.setMachineName(machine.getMachineName());
        this.onlineRepository.save(online);

    }

    
    private void updateOnlineMachine(Online online, Machine machine) {
        
        online.setOnlineStartTime(this.timeService.nowLocalDateTime());
        online.setMachineId(machine.getMachineID());
        online.setMachineName(machine.getMachineName());
        this.onlineRepository.save(online);

    }

    private Optional<Online> findOnlineByMember(long gid, long memberId) {
        return this.onlineRepository.findOne(Example.of(Online.builder().gid(gid).memberId(memberId).build()));
    }

    private void checkPcOccupiedOrNot(long gid, String pcName) throws SurfException {
        Online online = this.onlineRepository.findOne(Example.of(Online.builder().gid(gid).machineName(pcName).build())).get();
        if (online != null) {
            throw new SurfException("pc occupied");
        }
    }

    @Transactional
    public void logOffUser(Long gid, Long memberId, boolean isFromCashier, boolean force, boolean isNoteClient) {
        log.info("Logging off user: memberId={}, gid={}, fromCashier={}, force={}, isNoteClient={}",
                memberId, gid, isFromCashier, force, isNoteClient);
        
        Online online = this.onlineRepository.findOne(Example.of(Online.builder().gid(gid).memberId(memberId).build()))
                .orElse(null);
        
        if (online == null) {
            log.warn("User not found online: memberId={}, gid={}", memberId, gid);
            return;
        }
        
        // Move to OnlineRecord
        OnlineRecord record = new OnlineRecord();
        record.setOnlineID(online.getOnlineId());
        record.setMemberID(online.getMemberId());
        record.setMachineID(online.getMachineId());
        record.setMachineName(online.getMachineName());
        record.setAreaID(online.getAreaId() != null ? online.getAreaId().intValue() : 0);
        record.setRuleID(online.getRuleId() != null ? online.getRuleId().intValue() : 0);
        record.setAreaName(online.getAreaName());
        record.setTariffType(online.getTariffType());
        record.setOnlineActiveTime(online.getOnlineActiveTime());
        record.setOnlineStartTime(online.getOnlineStartTime());
        record.setOffLineTime(this.timeService.nowLocalDateTime());
        record.setInternetTime(online.getInternetTime());
        record.setOnlineFee(online.getOnlineFee());
        record.setOnlineRoomID(online.getOnlineRoomId());
        record.setGid(online.getGid());
        record.setStartTime(online.getStartTime());
        record.setEndTime(online.getEndTime());
        record.setTheDate(online.getTheDate());
        record.setRatioCostBase((short) 0);
        record.setRatioCostAward((short) 0);
        record.setDiscount(online.getDiscount() != null ? online.getDiscount().doubleValue() : 1.0);
        record.setPeriodStartTime(online.getPeriodStartTime());
        record.setPeriodEndTime(online.getPeriodEndTime());
        record.setLastCostTimestamp(online.getLastCostTimestamp());
        record.setNextCostTimestamp(online.getNextCostTimestamp());
        record.setMaxEndTimestamp(online.getMaxEndTimestamp());
        record.setAllHadCost(online.getAllHadCost() != null ? online.getAllHadCost().doubleValue() : 0);
        record.setIgnoreTime(online.getIgnoreTime());
        record.setStartPrice(online.getStartPrice() != null ? online.getStartPrice().doubleValue() : 0);
        record.setHourPrice(online.getHourPrice() != null ? online.getHourPrice().doubleValue() : 0);
        record.setWholeTimestamp(online.getWholeTimestamp());
        record.setStartCost(online.getStartCost() != null ? online.getStartCost().doubleValue() : 0);
        record.setCheckStart(online.getCheckStart());
        record.setPeriodOrder(online.getPeriodOrder());
        record.setRoomOwner(online.getRoomOwner());
        
        this.onlineRecordRepository.save(record);
        
        // Delete from Online
        this.onlineRepository.delete(online);
        
        // Update Member online state
        Member member = this.memberRepository.findById(memberId).orElse(null);
        if (member != null) {
            member.setOnlineState(0);
            member.setOnlineMachine("");
            member.setOnlineArea("");
            this.memberRepository.save(member);
        }
        
        log.info("User logged off successfully: record:" + record.toString());
    }

    @Transactional
    public void userLogOff(Long memberId) {
        // This is an internal method for user-initiated logoff
        // Find the online record for this member
        List<Online> onlineList = this.onlineRepository.findAll();
        for (Online online : onlineList) {
            if (online.getMemberId().equals(memberId)) {
                this.logOffUser(online.getGid(), memberId, false, false, true);
                return;
            }
        }
    }

    public Online getOnlineByMember(Member member) {
        Online online = Online.builder().memberId(member.getMemberId()).gid(member.getGid()).build();
        return this.onlineRepository.findOne(Example.of(online)).orElse(null);
    }
 

    public List<OnlineUserResponse> queryOnlineUserList() {
        List<Online> onlineList = this.onlineRepository.findAll();
        return onlineList.stream().map(online -> {
            Member member = this.memberRepository.findById(online.getMemberId()).orElse(null);
            return OnlineUserResponse.builder()
                    .memberId(online.getMemberId())
                    .account(member != null ? member.getAccount() : "")
                    .memberName(member != null ? member.getMemberName() : "")
                    .machineName(online.getMachineName())
                    .areaName(online.getAreaName())
                    .onlineStartTime(online.getOnlineStartTime())
                    .lastCostTimestamp(online.getLastCostTimestamp())
                    .nextCostTimestamp(online.getNextCostTimestamp())
                    .allHadCost(online.getAllHadCost())
                    .baseBalance(member != null ? member.getBaseBalance() : 0)
                    .awardBalance(member != null ? member.getAwardBalance() : 0)
                    .cashBalance(member != null ? member.getCashBalance() : 0)
                    .ruleType(online.getRuleType())
                    .ruleId(online.getRuleId())
                    .internetTime(online.getInternetTime())
                    .build();
        }).toList();
    }

    public void stopAllUserCost() {
        List<Online> onlineList = this.onlineRepository.findAll();
        for (Online online : onlineList) {
            online.setNextCostTimestamp(LocalDateTime.MAX);
            this.onlineRepository.save(online);
        }
        log.info("Stopped cost calculation for all {} online users", onlineList.size());
    }

    public void pcHeart(Long memberId, String pcName, String pcIp, String pcMac) {
        log.debug("PC Heartbeat: memberId={}, pcName={}, pcIp={}, pcMac={}", memberId, pcName, pcIp, pcMac);
        
        Online online = this.onlineRepository.findOne(Example.of(Online.builder().memberId(memberId).machineName(pcName).build()))
                .orElse(null);
        
        if (online != null) {
            online.setLastCostTimestamp(this.timeService.nowLocalDateTime());
            this.onlineRepository.save(online);
        }
    }

    public UserInfoResponse queryUser(Long memberId) {
        Member member = this.memberRepository.findById(memberId).orElse(null);
        if (member == null) {
            return null;
        }
        
        Online online = this.getOnlineByMember(member);
        
        return UserInfoResponse.builder()
                .memberId(member.getMemberId())
                .account(member.getAccount())
                .memberName(member.getMemberName())
                .baseBalance(member.getBaseBalance())
                .awardBalance(member.getAwardBalance())
                .cashBalance(member.getCashBalance())
                .isOnline(online != null)
                .machineName(online != null ? online.getMachineName() : "")
                .areaName(online != null ? online.getAreaName() : "")
                .onlineStartTime(online != null ? online.getOnlineStartTime() : null)
                .ruleType(online != null ? online.getRuleType() : null)
                .ruleId(online != null ? online.getRuleId() : null)
                .allHadCost(online != null ? online.getAllHadCost() : 0)
                .gid(member.getGid())
                .build();
    }

    public void changePc(Long memberId, String pcName, Long areaId) {
        Online online = this.onlineRepository.findOne(Example.of(Online.builder().memberId(memberId).build()))
                .orElseThrow(() -> new RuntimeException("User not online"));
        
        Machine machine = this.machineService.getMachine(online.getGid(), pcName)
                .orElseThrow(() -> new RuntimeException("Machine not found"));
        
        this.updateOnlineMachine(online, machine);
        
        // Update member's online machine info
        Member member = this.memberRepository.findById(memberId).orElse(null);
        if (member != null) {
            member.setOnlineMachine(pcName);
            member.setOnlineArea(machine.getAreaId() != null ? machine.getAreaId().toString() : "");
            this.memberRepository.save(member);
        }
        
        log.info("Changed PC for member {} to {}", memberId, pcName);
    }

    public void weekToPeriodOrDuration(Map<String, Object> map) {
        Long memberId = (Long) map.get("memberId");
        Long durationId = (Long) map.get("durationId");
        Long periodId = (Long) map.get("periodId");
        
        Online online = this.onlineRepository.findOne(Example.of(Online.builder().memberId(memberId).build()))
                .orElseThrow(() -> new RuntimeException("User not online"));
        
        if (durationId != null) {
            DurationPrice durationPrice = this.rateService.findDurationItem(durationId)
                    .orElseThrow(() -> new RuntimeException("Duration price not found"));
            online.setRuleType(OnlineType.DURATION.typeId());
            online.setRuleId(durationPrice.getRuleId());
        } else if (periodId != null) {
            PeriodPrice periodPrice = this.rateService.findPeriodItem(periodId)
                    .orElseThrow(() -> new RuntimeException("Period price not found"));
            online.setRuleType(OnlineType.PERIOD.typeId());
            online.setRuleId(periodPrice.getRuleId());
        }
        
        this.onlineRepository.save(online);
        log.info("Changed pricing for member {} to {}", memberId, durationId != null ? "DURATION" : "PERIOD");
    }

    public void synUserInfo(Long memberId) {
        Member member = this.memberRepository.findById(memberId).orElse(null);
        if (member == null) {
            return;
        }
        
        // Refresh member info from database
        Member refreshed = this.memberRepository.findById(memberId).orElse(null);
        if (refreshed != null) {
            // Update online record if exists
            Online online = this.getOnlineByMember(refreshed);
            if (online != null) {
                online.setMemberId(refreshed.getMemberId());
                this.onlineRepository.save(online);
            }
        }
        log.info("Synced user info for member {}", memberId);
    }

    public void changeToWeek(Long memberId) {
        Online online = this.onlineRepository.findOne(Example.of(Online.builder().memberId(memberId).build()))
                .orElseThrow(() -> new RuntimeException("User not online"));
        
        Member member = this.memberRepository.findById(memberId)
                .orElseThrow(() -> new RuntimeException("Member not found"));
        
        // Change to week-based pricing
        online.setRuleType(OnlineType.WEEK.typeId());
        online.setRuleId(null);
        this.onlineRepository.save(online);
        
        log.info("Changed pricing to WEEK for member {}", memberId);
    }

    public void payOrderByBaseBalance(Long memberId, Long orderId, Float orderCost, Float baseCost) {
        Member member = this.memberRepository.findById(memberId)
                .orElseThrow(() -> new RuntimeException("Member not found"));
        
        int baseBalance = member.getBaseBalance();
        int cost = Math.round(baseCost);
        
        if (baseBalance < cost) {
            throw new RuntimeException("Insufficient base balance");
        }
        
        member.setBaseBalance(baseBalance - cost);
        this.memberRepository.save(member);
        
        log.info("Paid order {} for member {}: cost={}, remaining base balance={}", 
                orderId, memberId, cost, member.getBaseBalance());
    }

    @Transactional
    public MemberResponse addMember(Map<String, Object> map) {
        Member member = Member.builder()
                .account((String) map.get("account"))
                .memberName((String) map.get("memberName"))
                .password((String) map.get("password"))
                .phone((String) map.get("phone"))
                .qq((String) map.get("qq"))
                .sex((Integer) map.getOrDefault("sex", 1))
                .birthDay((String) map.get("birthDay"))
                .memberType(((Number) map.getOrDefault("memberType", 1L)).longValue())
                .baseBalance((Integer) map.getOrDefault("baseBalance", 0) * 100)
                .awardBalance((Integer) map.getOrDefault("awardBalance", 0) * 100)
                .cashBalance((Integer) map.getOrDefault("cashBalance", 0) * 100)
                .gid(((Number) map.getOrDefault("gid", 1L)).longValue())
                .onlineState(0)
                .lastUpdateDate(this.timeService.nowLocalDateTime().toString())
                .build();
        
        Member saved = this.memberRepository.save(member);
        
        log.info("Added new member: memberId={}, account={}", saved.getMemberId(), saved.getAccount());
        
        return MemberResponse.builder()
                .memberId(saved.getMemberId())
                .account(saved.getAccount())
                .memberName(saved.getMemberName())
                .phone(saved.getPhone())
                .qq(saved.getQq())
                .sex(saved.getSex())
                .baseBalance(saved.getBaseBalance())
                .awardBalance(saved.getAwardBalance())
                .cashBalance(saved.getCashBalance())
                .onlineState(saved.getOnlineState())
                .gid(saved.getGid())
                .memberType(saved.getMemberType())
                .build();
    }

    @Transactional
    public void updateUser(Map<String, Object> map) {
        Long memberId = (Long) map.get("memberId");
        Member member = this.memberRepository.findById(memberId)
                .orElseThrow(() -> new RuntimeException("Member not found"));
        
        if (map.containsKey("memberName")) {
            member.setMemberName((String) map.get("memberName"));
        }
        if (map.containsKey("phone")) {
            member.setPhone((String) map.get("phone"));
        }
        if (map.containsKey("qq")) {
            member.setQq((String) map.get("qq"));
        }
        if (map.containsKey("sex")) {
            member.setSex((Integer) map.get("sex"));
        }
        if (map.containsKey("birthDay")) {
            member.setBirthDay((String) map.get("birthDay"));
        }
        if (map.containsKey("memberType")) {
            member.setMemberType((Long) map.get("memberType"));
        }
        member.setLastUpdateDate(this.timeService.nowLocalDateTime().toString());
        
        this.memberRepository.save(member);
        log.info("Updated member: memberId={}", memberId);
    }

    @Transactional
    public void chargeUser(Map<String, Object> map) {
        Long memberId = (Long) map.get("memberId");
        Member member = this.memberRepository.findById(memberId)
                .orElseThrow(() -> new RuntimeException("Member not found"));
        
        Integer baseAmount = (Integer) map.getOrDefault("baseBalance", 0);
        Integer awardAmount = (Integer) map.getOrDefault("awardBalance", 0);
        Integer cashAmount = (Integer) map.getOrDefault("cashBalance", 0);
        
        member.setBaseBalance(member.getBaseBalance() + baseAmount * 100);
        member.setAwardBalance(member.getAwardBalance() + awardAmount * 100);
        member.setCashBalance(member.getCashBalance() + cashAmount * 100);
        
        this.memberRepository.save(member);

        RechargeOrder order = RechargeOrder.builder()
                .gid(member.getGid().intValue())
                .memberID(memberId)
                .rechargeFee(baseAmount * 100)
                .awardFee(awardAmount * 100)
                .cashBalance(cashAmount * 100)
                .state(OrderState.COMPLETED.getVal().byteValue())
                .rechargeDate(this.timeService.nowLocalDateTime())
                .lastUpdateDate(this.timeService.nowLocalDateTime())
                .build();

        this.rechargeOrderRepository.save(order);

        log.info("Charged member {}: base={}, award={}, cash={}", 
                memberId, baseAmount, awardAmount, cashAmount);
        log.info("new order created: " + order);
    }

    public Long getMemberId(String query) {
        // Try to find member by account, phone, or card number
        Member member = this.memberRepository.findByAccount(query);
        if (member != null) {
            return member.getMemberId();
        }
        
        List<Member> members = this.memberRepository.fuzzyQueryMember(query);
        if (!members.isEmpty()) {
            return members.get(0).getMemberId();
        }
        
        return null;
    }

    public List<MemberResponse> searchUser(String query) {
        List<Member> members = this.memberRepository.fuzzyQueryMember(query);
        return members.stream().map(member -> MemberResponse.builder()
                .memberId(member.getMemberId())
                .account(member.getAccount())
                .memberName(member.getMemberName())
                .phone(member.getPhone())
                .qq(member.getQq())
                .sex(member.getSex())
                .baseBalance(member.getBaseBalance())
                .awardBalance(member.getAwardBalance())
                .cashBalance(member.getCashBalance())
                .onlineState(member.getOnlineState())
                .onlineMachine(member.getOnlineMachine())
                .onlineArea(member.getOnlineArea())
                .gid(member.getGid())
                .memberType(member.getMemberType())
                .build()).toList();
    }

    public MemberResponse queryMemberInfo(String contype, String code) {
        // contype could be: "account", "phone", "qq", "certificateNum", etc.
        Member member = null;
        
        if ("account".equals(contype)) {
            member = this.memberRepository.findByAccount(code);
        } else {
            // For other types, search in the list
            List<Member> members = this.memberRepository.findAll();
            for (Member m : members) {
                if (code.equals(m.getPhone()) || code.equals(m.getQq()) || code.equals(m.getCertificateNum())) {
                    member = m;
                    break;
                }
            }
        }
        
        if (member == null) {
            return null;
        }
        
        return MemberResponse.builder()
                .memberId(member.getMemberId())
                .account(member.getAccount())
                .memberName(member.getMemberName())
                .phone(member.getPhone())
                .qq(member.getQq())
                .sex(member.getSex())
                .baseBalance(member.getBaseBalance())
                .awardBalance(member.getAwardBalance())
                .cashBalance(member.getCashBalance())
                .onlineState(member.getOnlineState())
                .onlineMachine(member.getOnlineMachine())
                .onlineArea(member.getOnlineArea())
                .gid(member.getGid())
                .memberType(member.getMemberType())
                .build();
    }

    public MemberResponse queryUserBaseInfo(String account) {
        Member member = this.memberRepository.findByAccount(account);
        if (member == null) {
            return null;
        }
        
        return MemberResponse.builder()
                .memberId(member.getMemberId())
                .account(member.getAccount())
                .memberName(member.getMemberName())
                .phone(member.getPhone())
                .qq(member.getQq())
                .sex(member.getSex())
                .baseBalance(member.getBaseBalance())
                .awardBalance(member.getAwardBalance())
                .cashBalance(member.getCashBalance())
                .onlineState(member.getOnlineState())
                .onlineMachine(member.getOnlineMachine())
                .onlineArea(member.getOnlineArea())
                .gid(member.getGid())
                .memberType(member.getMemberType())
                .build();
    }

    public Map<String, Object> getDutyData(Map<String, Object> params) {
        // This would typically call stored procedures via DutyRepository
        // For now, return basic duty information
        Long gid = (Long) params.get("gid");
        
        List<Online> onlineList = this.onlineRepository.findAll(Example.of(Online.builder().gid(gid).build()));
        
        int totalUsers = onlineList.size();
        int totalRevenue = onlineList.stream()
                .mapToInt(Online::getAllHadCost)
                .sum();
        
        return Map.of(
                "gid", gid,
                "totalUsers", totalUsers,
                "totalRevenue", totalRevenue,
                "onlineList", onlineList
        );
    }

    @Transactional
    public void submitDutyData(Map<String, Object> data) {
        // Save duty data - this would typically call stored procedures
        log.info("Submitted duty data: {}", data);
        // Implementation would use DutyRepository
    }

    @Transactional
    public void updatePwd(Long memberId, String newPwd) {
        Member member = this.memberRepository.findById(memberId)
                .orElseThrow(() -> new RuntimeException("Member not found"));
        
        // In a real implementation, we would hash the password with salt
        // For now, just set it directly (password hashing should be done at controller level)
        member.setPassword(newPwd);
        this.memberRepository.save(member);
        
        log.info("Updated password for member {}", memberId);
    }


    private int getHourPrice(WeekPrice weekPrice, long timestamp) {
        if (weekPrice == null) {
            return 0;
        }
        
        // Parse the price string which contains hour price
        String priceStr = weekPrice.getPrice();
        if (priceStr == null || priceStr.isEmpty()) {
            return 0;
        }
        
        // Get hour from timestamp
        LocalDateTime dateTime = Instant.ofEpochSecond(timestamp).atZone(ZoneId.systemDefault()).toLocalDateTime();
        int hour = dateTime.getHour(); //0 - 23
        int weekDayIndex = dateTime.getDayOfWeek().getValue() - 1; // Monday = 0, Sunday = 6

        String[] prices = priceStr.split(",");
        
        try {
            return Integer.parseInt(prices[weekDayIndex * 24 + hour]) * 100;
        } catch (NumberFormatException e) {
            log.warn("Invalid price format for hour {}: {}", hour, prices[weekDayIndex * 24 + hour]);
        }
        return 0;
    }

    public int calculateMaxOnlineTime() {
        // Calculate maximum online time based on member's balance and minimum hour rate
        // This is a simplified implementation
        return 24 * 60 * 60; // 24 hours in seconds as default
    }

    

    public int calculateOnlineTimeByCost(float hourRate, int cost) {

        int secondsByHour = 60 * 60;
        return (int)((cost / hourRate) * secondsByHour);

    }

    private SimpleEntry<Integer, Integer> calculateCostAndTime(Online online, Member member, WeekPrice weekPrice, Long timestamp) {
        int cost = 0;
        int lastSeconds = 0;
        if (online.getIgnoreTime().intValue() < weekPrice.getIgnoreTime()) {
            // firstly should check the ignore time, in that case, cost 0 and online time lasts the ignore time
            online.setIgnoreTime(weekPrice.getIgnoreTime().intValue());
            cost = 0;
            // ignore time is in minutes, so should time 60
            lastSeconds = online.getIgnoreTime() * 60;
        } else {

            // if has processed the ignore time or the ignore time is 0, calculate how much should charge the user
            // a little confused about the startprice and startcost
            if (online.getStartCost().intValue() < weekPrice.getStartPrice()) {
                // start price is in euro/yuan, so should convert to cents
                online.setStartCost(weekPrice.getStartPrice() * 100);
                online.setStartPrice((int)(weekPrice.getStartPrice() * 100));
                // start price is yuan/euro, so cost is in cents
                cost = online.getStartPrice() * 100;

                log.info("start price is " + online.getStartPrice() + " for user " + member.getMemberId() + " at timestamp " + timestamp);
            } else {
                cost = Math.min(member.balance() * 100, weekPrice.getMinCostPrice() * 100);
            }

            log.info(cost + " will be charged for user " + member.getMemberId() + " at timestamp " + timestamp);

            // Hourly price based on current timestamp
            int hourPrice = this.getHourPrice(weekPrice, timestamp);
            if (hourPrice <= 0) {
                log.warn("HourPrice resolved to 0 for user {} – skipping", member.getMemberId());
                lastSeconds = weekPrice.getIgnoreTime().intValue() * 60;
            } else {
                lastSeconds = this.calculateOnlineTimeByCost(hourPrice, cost);
            }
        }
        return new SimpleEntry<Integer, Integer>(cost, lastSeconds);
    }


    public void updateOnlineCost(Online online, CostPair costPair, long timestamp, int lastSeconds) {

        online.setAllHadCost(online.getAllHadCost() + costPair.all());
        online.setAllCostBase(online.getAllCostBase() + costPair.costBase());
        online.setAllCostAward(online.getAllCostAward() + costPair.costAward());
        online.setAllCostCash(online.getAllCostCash() + costPair.costCash());
        online.setLastCostTimestamp(Instant.ofEpochSecond(timestamp).atZone(ZoneId.systemDefault()).toLocalDateTime());
        online.setNextCostTimestamp(Instant.ofEpochSecond(timestamp + lastSeconds).atZone(ZoneId.systemDefault()).toLocalDateTime());
        this.onlineRepository.save(online);

    }

    public void updateMember(Member member) {
        this.memberRepository.save(member);
    }

    private LocalDateTime timestampToLocalDateTime(long timestamp) {
        return Instant.ofEpochSecond(timestamp).atZone(ZoneId.systemDefault()).toLocalDateTime();
    }

    public void generateBilling(Online online, CostPair costPair, long timestamp, int lastSeconds) {

        Billing billing = Billing.builder().gid(online.getGid())
                                    .memberID(online.getMemberId())
                                    .onlineID(online.getOnlineId())
                                    .ruleType(online.getRuleType())
                                    .ruleId(online.getRuleId())
                                    .currentCostBase(costPair.costBase())
                                    .currentCostAward(costPair.costAward())
                                    .currentCostTemp(costPair.costCash())
                                    .currentCostTimestamp(this.timestampToLocalDateTime(timestamp))
                                    .build();

        log.info("new billing:" + billing.toString());
        
        this.billingRepository.save(billing);

    }



    public CostPair deductMemberBalance(Netbar netbar, Member member, int cost) {
        // Apply billing ratios (base and award)
        int totalRatio = netbar.getRatioBase() + netbar.getRatioAward();
        if (totalRatio == 0) {
            totalRatio = 1;
        }
        int baseCost = (cost * netbar.getRatioBase()) / totalRatio;
        int awardCost = cost - baseCost;
        
        // Deduct from balances
        int remainBase = member.getBaseBalance() - baseCost;
        int remainAward = member.getAwardBalance() - awardCost;
        
        // If base is insufficient, use award to cover
        if (remainBase < 0) {
            int deficit = -remainBase;
            remainAward -= deficit;
            remainBase = 0;
        }
        
        // If award is still insufficient, use cash to cover
        int cashCost = 0;
        if (remainAward < 0) {
            int deficit = -remainAward;
            int remainCash = member.getCashBalance() - deficit;
            if (remainCash < 0) {
                // Not enough balance at all
                throw new RuntimeException("Insufficient balance for member " + member.getMemberId());
            }
            cashCost = deficit;
            remainAward = 0;
            member.setCashBalance(remainCash);
        }
        
        member.setBaseBalance(remainBase);
        member.setAwardBalance(remainAward);

        // this.memberRepository.save(member);

        return new CostPair(baseCost, awardCost, cashCost);

    }

    //calculate how much should charge the member,
    @Transactional
    public void cost(Netbar netbar, SimpleEntry<Online, Member> entry, long timestamp) {
        long gid = netbar.getGid();
        Online online = entry.getKey();
        Member member = entry.getValue();
        
        // Check if we should charge this user (nextCostTimestamp has passed)
        if (online.getNextCostTimestamp() != null) {
            long nextCostEpoch = online.getNextCostTimestamp().atZone(ZoneId.systemDefault()).toEpochSecond();
            if (timestamp < nextCostEpoch) {
                return;
            }
        }
        
        try {
            // Determine pricing type and calculate cost
            if (online.getRuleType() != null) {
                switch (online.getRuleType().intValue()) {
                    case 1: // WEEK
                        WeekPrice weekPrice = this.rateService.findWeekItem(member.getMemberType(), online.getAreaId()).orElse(null);
                        if (weekPrice != null) {
                            this.costByWeek(netbar, online, member, weekPrice, timestamp);
                        }
                        break;
                    case 2: // PERIOD
                        PeriodPrice periodPrice = this.rateService.findPeriodItem(online.getRuleId()).orElse(null);
                        if (periodPrice != null) {
                            // this.costByPeriod(netbar, online, member, periodPrice, timestamp);
                            // the period should be ended, so we need to logoff the member
                            this.logOffUser(gid, member.getMemberId(), false, true, true);
                        }
                        break;
                    case 3: // DURATION
                        DurationPrice durationPrice = this.rateService.findDurationItem(online.getRuleId()).orElse(null);
                        if (durationPrice != null) {
                            // this.costByDuration(netbar, online, member, durationPrice, timestamp);
                            // the duration should be ended, so we need to logoff the member
                            this.logOffUser(gid, member.getMemberId(), false, true, true);
                        }
                        break;
                    default:
                        log.debug("Unknown rule type {} for user {}", online.getRuleType(), member.getMemberId());
                }
            }
        } catch (Exception e) {
            log.error("Unexpected error calculating cost for user {}: {}", member.getMemberId(), e.getMessage());
        }
    }

    private void handlePeriodEnd() {
        //TODO, if the period or duration reaches the end, then logoff the members 
    }

    public void costByPeriod(Netbar netbar, Online online, Member member, PeriodPrice periodPrice, long timestamp) throws SurfException {
        if (member.balance() < periodPrice.getPrice()) {
            throw new SurfException("low balance");
        }

        if (periodPrice.isIn(timestamp) == false) {
            throw new SurfException("not in the period time");
        }

        int cost = periodPrice.getPrice();
        int lastSeconds = periodPrice.secondsToGo(timestamp);

        online.setRuleType(OnlineType.DURATION.typeId());
        online.setRuleId(periodPrice.getRuleId());
        this.deductMember(netbar, online, member, cost, lastSeconds, timestamp);
    }

    public void costByDuration(Netbar netbar, Online online, Member member, DurationPrice durationPrice, long timestamp) throws SurfException {

        if (member.balance() < durationPrice.getPrice()) {
            throw new SurfException("low balance");
        }

        int cost = durationPrice.getPrice();
        int lastSeconds = durationPrice.getDurationTime().intValue();

        online.setRuleType(OnlineType.DURATION.typeId());
        online.setRuleId(durationPrice.getRuleId());
        this.deductMember(netbar, online, member, cost, lastSeconds, timestamp);

        log.info("cost by duration: duration:" + online.toString());

    }

    public void costByWeek(Netbar netbar, Online online, Member member, WeekPrice weekPrice, long timestamp) {

        if (weekPrice == null) {
            log.warn("WeekPrice not found for user {} – skipping cost", member.getMemberId());
            return;
        }

        int lastSeconds = 0;
        int cost = 0;

        SimpleEntry<Integer, Integer> costAndLastSeconds = this.calculateCostAndTime(online, member, weekPrice, timestamp);
    
        cost = costAndLastSeconds.getKey();
        lastSeconds = costAndLastSeconds.getValue();
        
        online.setRuleType(OnlineType.WEEK.typeId());
        online.setRuleId(weekPrice.getRuleId());

        log.info("cost by week: week:" + online.toString());

        this.deductMember(netbar, online, member, cost, lastSeconds, timestamp);

    }

    private void deductMember(Netbar netbar, Online online, Member member, int cost, int lastSeconds, long timestamp) {

        log.info("Handling User Cost Deduction for user {}", member.getMemberId());
        CostPair costPair = this.deductMemberBalance(netbar, member, cost);

        this.updateOnlineCost(online, costPair, timestamp, lastSeconds);
        this.generateBilling(online, costPair, timestamp, lastSeconds);
        this.updateMember(member);

        log.info("Deducted weekly cost for user {}: base {} award {}", member.getMemberId(), costPair.costBase(), costPair.costAward());

    }



}
