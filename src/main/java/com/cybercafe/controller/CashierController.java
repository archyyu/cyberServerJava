package com.cybercafe.controller;

import com.cybercafe.model.Area;
import com.cybercafe.model.DurationPrice;
import com.cybercafe.model.MemberType;
import com.cybercafe.model.PeriodPrice;
import com.cybercafe.model.WeekPrice;
import com.cybercafe.model.exception.SurfException;
import com.cybercafe.model.dto.request.*;
import com.cybercafe.model.dto.response.MemberResponse;
import com.cybercafe.model.dto.response.MemberTypeResponse;
import com.cybercafe.model.dto.response.UserInfoResponse;
import com.cybercafe.model.dto.response.WeekPriceResponse;
import com.cybercafe.service.MachineService;
import com.cybercafe.service.MemberTypeService;
import com.cybercafe.service.SurfLogicService;
import com.cybercafe.service.WeekPriceService;
import lombok.RequiredArgsConstructor;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.time.Period;
import java.util.List;
import java.util.Optional;
import java.util.Map;

@Validated
@RestController
@RequestMapping("/api/v1/cashier")
@RequiredArgsConstructor
public class CashierController extends BaseController {

    private final SurfLogicService surfLogicService;
    private final MachineService machineService;
    private final MemberTypeService memberTypeService;
    private final WeekPriceService weekPriceService;

    private static final Logger logger = LoggerFactory.getLogger(CashierController.class);

    @GetMapping("/members/{memberId}")
    public ResponseEntity<UserInfoResponse> getMember(@PathVariable Long memberId) {
        return ResponseEntity.ok(surfLogicService.queryUser(memberId));
    }

    @PutMapping("/members/{memberId}/machine")
    public ResponseEntity<Void> changeMemberPc(
            @PathVariable Long memberId,
            @RequestBody ChangePcRequest request) {
        surfLogicService.changePc(memberId, request.pcName(), request.areaId());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/members/{memberId}/pricing/week")
    public ResponseEntity<Void> changeToWeek(@PathVariable Long memberId) {
        surfLogicService.changeToWeek(memberId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/members/{memberId}/pricing/convert")
    public ResponseEntity<Void> convertPricing(
            @PathVariable Long memberId,
            @RequestBody Map<String, Object> data) {
        data.put("memberId", memberId);
        surfLogicService.weekToPeriodOrDuration(data);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/members/{memberId}/pay-order")
    public ResponseEntity<Void> payOrder(
            @PathVariable Long memberId,
            @RequestBody PayOrderRequest request) {
        surfLogicService.payOrderByBaseBalance(
            memberId, request.orderId(), request.orderCost(), request.baseCost());
        return ResponseEntity.ok().build();
    }

    @PostMapping("/members")
    public ResponseEntity<MemberResponse> addMember(@RequestBody Map<String, Object> data) {
        return ResponseEntity.ok(surfLogicService.addMember(data));
    }

    @PutMapping("/members/{memberId}")
    public ResponseEntity<Void> updateMember(
            @PathVariable Long memberId,
            @RequestBody Map<String, Object> data) {
        data.put("memberId", memberId);
        surfLogicService.updateUser(data);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/members/{memberId}/charge")
    public ResponseEntity<Void> chargeMember(
            @PathVariable Long memberId,
            @RequestBody Map<String, Object> data) {
        data.put("memberId", memberId);
        surfLogicService.chargeUser(data);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/members/{memberId}/sync")
    public ResponseEntity<Void> syncMember(@PathVariable Long memberId) {
        surfLogicService.synUserInfo(memberId);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/members/{memberId}/password")
    public ResponseEntity<Void> updatePassword(
            @PathVariable Long memberId,
            @RequestBody UpdatePwdRequest request) {
        surfLogicService.updatePwd(memberId, request.newPwd());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/members")
    public ResponseEntity<List<MemberResponse>> searchMembers(@RequestParam(required = false) String query) {
        return ResponseEntity.ok(surfLogicService.searchUser(query));
    }

    @GetMapping("/members/by-code")
    public ResponseEntity<MemberResponse> queryMemberByCode(
            @RequestParam String contype,
            @RequestParam String code) {
        return ResponseEntity.ok(surfLogicService.queryMemberInfo(contype, code));
    }

    @GetMapping("/members/by-account")
    public ResponseEntity<MemberResponse> queryMemberByAccount(@RequestParam String account) {
        return ResponseEntity.ok(surfLogicService.queryUserBaseInfo(account));
    }

    @GetMapping("/members/member-id")
    public ResponseEntity<Long> getMemberId(@RequestParam String query) {
        return ResponseEntity.ok(surfLogicService.getMemberId(query));
    }

    @GetMapping("/duty")
    public ResponseEntity<Map<String, Object>> getDutyData(@RequestParam Map<String, Object> params) {
        return ResponseEntity.ok(surfLogicService.getDutyData(params));
    }

    @PostMapping("/duty")
    public ResponseEntity<Void> submitDutyData(@RequestBody Map<String, Object> data) {
        surfLogicService.submitDutyData(data);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/machines")
    public ResponseEntity<List<com.cybercafe.model.Machine>> listMachines(@RequestParam Long gid) {
        return ResponseEntity.ok(machineService.loadMachines(gid));
    }

    @GetMapping("/machines/all")
    public ResponseEntity<List<com.cybercafe.model.Machine>> listAllMachines(@RequestParam @Min(1) Long gid) {
        return ResponseEntity.ok(machineService.loadAllMachines(gid));
    }

    @PostMapping("/machines")
    public ResponseEntity<com.cybercafe.model.Machine> createMachine(
            @RequestParam @Min(1) Long gid,
            @Valid @RequestBody MachineRequest request) throws SurfException {
        com.cybercafe.model.Machine machine = machineService.createMachine(
            gid, request.machineName(), request.areaId(), request.mac(), request.ip(), request.ipMask());
        return ResponseEntity.status(HttpStatus.CREATED).body(machine);
    }

    @PutMapping("/machines/{machineID}")
    public ResponseEntity<com.cybercafe.model.Machine> updateMachine(
            @PathVariable @Min(1) Long machineID,
            @RequestParam @Min(1) Long gid,
            @Valid @RequestBody MachineRequest request) throws SurfException {
        com.cybercafe.model.Machine machine = machineService.updateMachine(
            gid, machineID, request.machineName(), request.areaId(), request.mac(), request.ip(), request.ipMask());
        return ResponseEntity.ok(machine);
    }

    @DeleteMapping("/machines/{machineID}")
    public ResponseEntity<Void> deleteMachine(
            @PathVariable @Min(1) Long machineID,
            @RequestParam @Min(1) Long gid) throws SurfException {
        machineService.deleteMachine(gid, machineID);
        return ResponseEntity.noContent().build();
    }

    //period Management
    @GetMapping("/period-prices")
    public ResponseEntity<List<com.cybercafe.model.PeriodPrice>> listPeriods(@RequestParam @Min(1) Long gid) {
        return ResponseEntity.ok(machineService.loadPeriodPrices(gid));
    }

    @PostMapping("/period-prices")
    public ResponseEntity<com.cybercafe.model.PeriodPrice> createPeriodPrice(
            @RequestParam @Min(1) Long gid,
            @Valid @RequestBody PeriodPriceRequest request) throws SurfException {
        
        Optional<PeriodPrice> result = machineService.createPeriodPrice(gid, request.areaId(), request.memberType(), 
                            request.startTime(), request.endTime(), request.price());
            
        return ResponseEntity.status(HttpStatus.CREATED).body(result.get());
    }

    @PutMapping("/period-prices")
    public ResponseEntity<PeriodPrice> updatePeriodPrice(
        @RequestParam @Min(1) Long ruleId,
        @Valid @RequestBody PeriodPriceRequest request) throws SurfException
    {
        Optional<PeriodPrice> result = machineService.updatePeriodPrice(ruleId, 
                request.areaId(), request.memberType(), request.startTime(), request.endTime(), request.price());
        
        return ResponseEntity.ok(result.get());
    }

    // duration managerment

    @GetMapping("/duration-prices")
    public ResponseEntity<List<DurationPrice>> listDurationPrices(@RequestParam @Min(1) Long gid) {
        return ResponseEntity.ok(machineService.loadDurationPrices(gid));
    }

    @PostMapping("/duration-prices")
    public ResponseEntity<DurationPrice> createDurationPrice(
                @RequestParam @Min(1) Long gid,
                @Valid @RequestBody DurationPriceRequest request
    )  throws SurfException{

        Optional<DurationPrice> result = this.machineService.createDurationPrice(gid, request.areaId(), 
                        request.memberType(), request.durationTime(), request.price());
        
        return ResponseEntity.status(HttpStatus.CREATED).body(result.get());
    }

    @PutMapping("/duration-prices")
    public ResponseEntity<DurationPrice> updateDurationPrice(
        @RequestParam @Min(1) Long ruleId,
        @Valid @RequestBody DurationPriceRequest request
    ) {
        Optional<DurationPrice> result = this.machineService.updateDurationPrice(ruleId, 
            request.gid(), request.areaId(), request.memberType(), request.durationTime(), 
            request.price());
        return ResponseEntity.ok(result.get());
    }


    // Area Management
    @GetMapping("/areas")
    public ResponseEntity<List<Area>> listAreas(@RequestParam @Min(1) Long gid) {
        return ResponseEntity.ok(machineService.loadAreas(gid));
    }

    @PostMapping("/areas")
    public ResponseEntity<Area> createArea(
            @RequestParam @Min(1) Long gid,
            @Valid @RequestBody AreaRequest request) throws SurfException {
        Area area = machineService.createArea(gid, request.areaName(), request.roomType());
        return ResponseEntity.status(HttpStatus.CREATED).body(area);
    }

    @PutMapping("/areas/{areaId}")
    public ResponseEntity<Area> updateArea(
            @PathVariable @Min(1) Long areaId,
            @RequestParam @Min(1) Long gid,
            @Valid @RequestBody AreaRequest request) throws SurfException {
        return ResponseEntity.ok(machineService.updateArea(gid, areaId, request.areaName(), request.roomType()));
    }

    @DeleteMapping("/areas/{areaId}")
    public ResponseEntity<Void> deleteArea(
            @PathVariable @Min(1) Long areaId,
            @RequestParam @Min(1) Long gid) throws SurfException {
        machineService.deleteArea(gid, areaId);
        return ResponseEntity.noContent().build();
    }

    // Member Type Management
    @GetMapping("/member-types")
    public ResponseEntity<List<MemberTypeResponse>> listMemberTypes(@RequestParam @Min(1) Long gid) {
        return ResponseEntity.ok(
            memberTypeService.loadMemberTypes(gid).stream()
                .map(mt -> MemberTypeResponse.builder()
                    .typeId(mt.getTypeId())
                    .typeName(mt.getTypeName())
                    .discount(mt.getDiscount())
                    .gid(mt.getGid())
                    .build())
                .toList()
        );
    }

    @PostMapping("/member-types")
    public ResponseEntity<MemberTypeResponse> createMemberType(
            @RequestParam @Min(1) Long gid,
            @Valid @RequestBody MemberTypeRequest request) throws SurfException {
        MemberType memberType = memberTypeService.createMemberType(gid, request.typeName(), request.discount());
        return ResponseEntity.status(HttpStatus.CREATED).body(
            MemberTypeResponse.builder()
                .typeId(memberType.getTypeId())
                .typeName(memberType.getTypeName())
                .discount(memberType.getDiscount())
                .gid(memberType.getGid())
                .build()
        );
    }

    @PutMapping("/member-types/{typeId}")
    public ResponseEntity<MemberTypeResponse> updateMemberType(
            @PathVariable @Min(1) Long typeId,
            @RequestParam @Min(1) Long gid,
            @Valid @RequestBody MemberTypeRequest request) throws SurfException {
        MemberType memberType = memberTypeService.updateMemberType(gid, typeId, request.typeName(), request.discount());
        return ResponseEntity.ok(
            MemberTypeResponse.builder()
                .typeId(memberType.getTypeId())
                .typeName(memberType.getTypeName())
                .discount(memberType.getDiscount())
                .gid(memberType.getGid())
                .build()
        );
    }

    @DeleteMapping("/member-types/{typeId}")
    public ResponseEntity<Void> deleteMemberType(
            @PathVariable @Min(1) Long typeId,
            @RequestParam @Min(1) Long gid) throws SurfException {
        memberTypeService.deleteMemberType(gid, typeId);
        return ResponseEntity.noContent().build();
    }

    // Week Price Management

    @GetMapping("/week-prices")
    public ResponseEntity<List<WeekPriceResponse>> listWeekPrices(@RequestParam @Min(1) Long gid) {
        return ResponseEntity.ok(
            weekPriceService.loadWeekPrices(gid).stream()
                .map(wp -> WeekPriceResponse.builder()
                    .ruleId(wp.getRuleId())
                    .areaId(wp.getAreaId())
                    .memberType(wp.getMemberType())
                    .ignoreTime(wp.getIgnoreTime())
                    .startPrice(wp.getStartPrice())
                    .minCostPrice(wp.getMinCostPrice())
                    .price(wp.getPrice())
                    .gid(wp.getGid())
                    .build())
                .toList()
        );
    }

    @GetMapping("/week-prices/by-area")
    public ResponseEntity<List<WeekPriceResponse>> listWeekPricesByArea(
            @RequestParam @Min(1) Long gid,
            @RequestParam @Min(1) Long areaId) {
        return ResponseEntity.ok(
            weekPriceService.loadWeekPricesByArea(gid, areaId).stream()
                .map(wp -> WeekPriceResponse.builder()
                    .ruleId(wp.getRuleId())
                    .areaId(wp.getAreaId())
                    .memberType(wp.getMemberType())
                    .ignoreTime(wp.getIgnoreTime())
                    .startPrice(wp.getStartPrice())
                    .minCostPrice(wp.getMinCostPrice())
                    .price(wp.getPrice())
                    .gid(wp.getGid())
                    .build())
                .toList()
        );
    }

    @PostMapping("/week-prices")
    public ResponseEntity<WeekPriceResponse> createWeekPrice(
            @RequestParam @Min(1) Long gid,
            @Valid @RequestBody WeekPriceRequest request) throws SurfException {
        WeekPrice weekPrice = weekPriceService.createWeekPrice(
            gid, request.areaId(), request.memberType(), request.ignoreTime(),
            request.startPrice(), request.minCostPrice(), request.price());
        return ResponseEntity.status(HttpStatus.CREATED).body(
            WeekPriceResponse.builder()
                .ruleId(weekPrice.getRuleId())
                .areaId(weekPrice.getAreaId())
                .memberType(weekPrice.getMemberType())
                .ignoreTime(weekPrice.getIgnoreTime())
                .startPrice(weekPrice.getStartPrice())
                .minCostPrice(weekPrice.getMinCostPrice())
                .price(weekPrice.getPrice())
                .gid(weekPrice.getGid())
                .build()
        );
    }

    @PutMapping("/week-prices/{ruleId}")
    public ResponseEntity<WeekPriceResponse> updateWeekPrice(
            @PathVariable @Min(1) Long ruleId,
            @RequestParam @Min(1) Long gid,
            @Valid @RequestBody WeekPriceRequest request) throws SurfException {
        WeekPrice weekPrice = weekPriceService.updateWeekPrice(
            gid, ruleId, request.areaId(), request.memberType(), request.ignoreTime(),
            request.startPrice(), request.minCostPrice(), request.price());
        return ResponseEntity.ok(
            WeekPriceResponse.builder()
                .ruleId(weekPrice.getRuleId())
                .areaId(weekPrice.getAreaId())
                .memberType(weekPrice.getMemberType())
                .ignoreTime(weekPrice.getIgnoreTime())
                .startPrice(weekPrice.getStartPrice())
                .minCostPrice(weekPrice.getMinCostPrice())
                .price(weekPrice.getPrice())
                .gid(weekPrice.getGid())
                .build()
        );
    }

    @DeleteMapping("/week-prices/{ruleId}")
    public ResponseEntity<Void> deleteWeekPrice(
            @PathVariable @Min(1) Long ruleId,
            @RequestParam @Min(1) Long gid) throws SurfException {
        weekPriceService.deleteWeekPrice(gid, ruleId);
        return ResponseEntity.noContent().build();
    }
}
