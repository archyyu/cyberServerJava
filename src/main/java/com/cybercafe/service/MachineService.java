package com.cybercafe.service;

import org.springframework.data.domain.Example;
import org.springframework.stereotype.Service;

import com.cybercafe.model.Area;
import com.cybercafe.model.DurationPrice;
import com.cybercafe.model.Machine;
import com.cybercafe.model.PeriodPrice;
import com.cybercafe.model.exception.SurfException;
import com.cybercafe.repository.AreaRepository;
import com.cybercafe.repository.DurationPriceRepository;
import com.cybercafe.repository.MachineRepository;
import com.cybercafe.repository.OnlineRepository;
import com.cybercafe.repository.PeriodPriceRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;


@Service
@RequiredArgsConstructor
public class MachineService {
    
    private final MachineRepository machineRepository;

    private final AreaRepository areaRepository;

    private final OnlineRepository onlineRepository;

    private final PeriodPriceRepository periodPriceRepository;

    private final DurationPriceRepository durationPriceRepository;

    public List<Machine> loadMachines(long gid) {
        return this.machineRepository.findByStateAndGid(1, gid);
    }

    public List<Area> loadAreas(long gid) {
        return this.areaRepository.findByGidOrderByAreaNameAsc(gid);
    }

    public List<PeriodPrice> loadPeriodPrices(long gid) {
        return this.periodPriceRepository.findByGidOrderByRuleIdAsc(gid);
    }

    public Optional<PeriodPrice> getPeriodPrice(long gid, long period) {
        PeriodPrice periodPrice = PeriodPrice.builder()
                .gid(gid)
                .ruleId(period)
                .build();
        return this.periodPriceRepository.findOne(Example.of(periodPrice));
    }

    public Optional<PeriodPrice> createPeriodPrice(Long gid, Long areaId, Long memberType, float startTime, float endTime, Integer price) {
        PeriodPrice periodPrice = PeriodPrice.builder()
                    .gid(gid)
                    .areaId(areaId)
                    .memberType(memberType)
                    .startTime(startTime)
                    .endTime(endTime)
                    .price(price)
                    .build();
        return Optional.of(this.periodPriceRepository.save(periodPrice));
    }

    public Optional<PeriodPrice> updatePeriodPrice(Long ruleId, Long areaId, Long memberType, float startTime, float endTime, Integer price) {
        PeriodPrice periodPrice = PeriodPrice.builder()
                .ruleId(ruleId)
                .areaId(areaId)
                .memberType(memberType)
                .startTime(startTime)
                .endTime(endTime)
                .price(price)
                .build();
        return Optional.of(this.periodPriceRepository.save(periodPrice));
    }

    public Optional<DurationPrice> getDurationPrice(long gid, long ruleId) {
        DurationPrice durationPrice = new DurationPrice();
        durationPrice.setGid(gid);
        durationPrice.setRuleId(ruleId);
        return this.durationPriceRepository.findOne(Example.of(durationPrice));
    }

    public Optional<DurationPrice> createDurationPrice(Long gid, Long areaId, Long memberType, Long durationTime, int price) {
        DurationPrice durationPrice = DurationPrice.builder()
                .areaId(areaId)
                .memberType(memberType)
                .durationTime(durationTime)
                .price(price)
                .build();

        return Optional.of(this.durationPriceRepository.save(durationPrice));
    }

    public Optional<DurationPrice> updateDurationPrice(Long ruleId, Long gid, Long areaId, Long memberType, 
                                            Long durationTime, int price) {
        DurationPrice durationPrice = DurationPrice.builder()
                .ruleId(ruleId)
                .areaId(areaId)
                .memberType(memberType)
                .durationTime(durationTime)
                .price(price)
                .build();
        return Optional.of(this.durationPriceRepository.save(durationPrice));
    }

    public List<DurationPrice> loadDurationPrices(long gid) {
        return this.durationPriceRepository.findByGidOrderByRuleIdAsc(gid);
    }

    @Transactional
    public Area createArea(long gid, String areaName, Integer roomType) throws SurfException {
        String normalizedName = this.validateArea(areaName, roomType);
        if (this.areaRepository.existsByGidAndAreaNameIgnoreCase(gid, normalizedName)) {
            throw new SurfException("Area name already exists");
        }

        Area area = new Area();
        area.setGid(gid);
        area.setAreaName(normalizedName);
        area.setRoomType(roomType);
        return this.areaRepository.save(area);
    }

    @Transactional
    public Area updateArea(long gid, long areaId, String areaName, Integer roomType) throws SurfException {
        String normalizedName = this.validateArea(areaName, roomType);
        Area area = this.getOwnedArea(gid, areaId);
        if (this.areaRepository.existsByGidAndAreaNameIgnoreCaseAndAreaIdNot(gid, normalizedName, areaId)) {
            throw new SurfException("Area name already exists");
        }

        area.setAreaName(normalizedName);
        area.setRoomType(roomType);
        Area savedArea = this.areaRepository.save(area);
        this.onlineRepository.updateAreaNameForActiveSessions(gid, areaId, normalizedName);
        return savedArea;
    }

    @Transactional
    public void deleteArea(long gid, long areaId) throws SurfException {
        Area area = this.getOwnedArea(gid, areaId);
        long machineCount = this.machineRepository.countByGidAndAreaId(gid, Math.toIntExact(areaId));
        if (machineCount > 0) {
            throw new SurfException("Area cannot be deleted while machines are assigned to it");
        }

        long activeSessionCount = this.onlineRepository.countByGidAndAreaIdAndOffLineTimeIsNull(gid, areaId);
        if (activeSessionCount > 0) {
            throw new SurfException("Area cannot be deleted while active sessions are using it");
        }

        this.areaRepository.delete(area);
    }

    private Area getOwnedArea(long gid, long areaId) throws SurfException {
        return this.areaRepository.findByAreaIdAndGid(areaId, gid)
                .orElseThrow(() -> new SurfException("Area not found"));
    }

    private String validateArea(String areaName, Integer roomType) throws SurfException {
        if (areaName == null || areaName.isBlank()) {
            throw new SurfException("Area name is required");
        }
        String normalizedName = areaName.trim();
        if (normalizedName.length() > 100) {
            throw new SurfException("Area name must not exceed 100 characters");
        }
        if (roomType == null || roomType < 0) {
            throw new SurfException("Room type must be zero or greater");
        }
        return normalizedName;
    }

    public Optional<Machine> getMachine(long gid, String machine) {

        Machine machineItem = new Machine();
        machineItem.setGid(gid);
        machineItem.setMachineName(machine);
        return this.machineRepository.findOne(Example.of(machineItem));
        
    }

    public Area getArea(Machine machine) {
        if (machine == null || machine.getAreaId() == null) {
            return null;
        }
        return this.areaRepository.findByAreaIdAndGid(machine.getAreaId().longValue(), machine.getGid()).orElse(null);
    }

    public Area getArea(long gid, String machine) {
        Machine machineItem = this.getMachine(gid, machine).orElse(null);
        if (machineItem == null) {
            return null;
        }
        return this.getArea(machineItem);
    }

    // Machine CRUD operations

    public List<Machine> loadAllMachines(long gid) {
        return this.machineRepository.findByGid(gid);
    }

    @Transactional
    public Machine createMachine(long gid, String machineName, Integer areaId, String mac, String ip, String ipMask) throws SurfException {
        String normalizedName = this.validateMachine(machineName);
        if (this.machineRepository.existsByGidAndMachineNameIgnoreCase(gid, normalizedName)) {
            throw new SurfException("Machine name already exists");
        }
        
        Machine machine = new Machine();
        machine.setGid(gid);
        machine.setMachineName(normalizedName);
        machine.setAreaId(areaId);
        machine.setMac(mac);
        machine.setIp(ip);
        machine.setIpMask(ipMask);
        machine.setState(1);
        return this.machineRepository.save(machine);
    }

    @Transactional
    public Machine updateMachine(long gid, long machineID, String machineName, Integer areaId, String mac, String ip, String ipMask) throws SurfException {
        String normalizedName = this.validateMachine(machineName);
        Machine machine = this.getOwnedMachine(gid, machineID);
        if (this.machineRepository.existsByGidAndMachineNameIgnoreCaseAndMachineIDNot(gid, normalizedName, machineID)) {
            throw new SurfException("Machine name already exists");
        }
        
        machine.setMachineName(normalizedName);
        machine.setAreaId(areaId);
        machine.setMac(mac);
        machine.setIp(ip);
        machine.setIpMask(ipMask);
        return this.machineRepository.save(machine);
    }

    @Transactional
    public void deleteMachine(long gid, long machineID) throws SurfException {
        Machine machine = this.getOwnedMachine(gid, machineID);
        this.machineRepository.delete(machine);
    }

    private Machine getOwnedMachine(long gid, long machineID) throws SurfException {
        return this.machineRepository.findByMachineIDAndGid(machineID, gid)
                .orElseThrow(() -> new SurfException("Machine not found"));
    }

    private String validateMachine(String machineName) throws SurfException {
        if (machineName == null || machineName.isBlank()) {
            throw new SurfException("Machine name is required");
        }
        String normalizedName = machineName.trim();
        if (normalizedName.length() > 100) {
            throw new SurfException("Machine name must not exceed 100 characters");
        }
        return normalizedName;
    }

}
