package com.cybercafe.service;

import com.cybercafe.model.WeekPrice;
import com.cybercafe.model.exception.SurfException;
import com.cybercafe.repository.WeekPriceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class WeekPriceService {
    
    private final WeekPriceRepository weekPriceRepository;
    
    public List<WeekPrice> loadWeekPrices(long gid) {
        return this.weekPriceRepository.findByGid(gid);
    }
    
    public List<WeekPrice> loadWeekPricesByArea(long gid, long areaId) {
        return this.weekPriceRepository.findByAreaIdAndGid(areaId, gid);
    }
    
    public Optional<WeekPrice> getWeekPrice(long gid, long ruleId) {
        return this.weekPriceRepository.findByRuleIdAndGid(ruleId, gid);
    }
    
    @Transactional
    public WeekPrice createWeekPrice(long gid, Long areaId, Long memberType, Long ignoreTime, 
                                     Float startPrice, Integer minCostPrice, String price) throws SurfException {
        this.validateWeekPrice(areaId, memberType, ignoreTime, startPrice, minCostPrice, price);
        
        if (this.weekPriceRepository.existsByGidAndAreaIdAndMemberType(gid, areaId, memberType)) {
            throw new SurfException("Week price already exists for this area and member type");
        }
        
        WeekPrice weekPrice = new WeekPrice();
        weekPrice.setGid(gid);
        weekPrice.setAreaId(areaId);
        weekPrice.setMemberType(memberType);
        weekPrice.setIgnoreTime(ignoreTime);
        weekPrice.setStartPrice(startPrice);
        weekPrice.setMinCostPrice(minCostPrice);
        weekPrice.setPrice(price);
        return this.weekPriceRepository.save(weekPrice);
    }
    
    @Transactional
    public WeekPrice updateWeekPrice(long gid, long ruleId, Long areaId, Long memberType, Long ignoreTime,
                                     Float startPrice, Integer minCostPrice, String price) throws SurfException {
        this.validateWeekPrice(areaId, memberType, ignoreTime, startPrice, minCostPrice, price);
        
        WeekPrice weekPrice = this.getOwnedWeekPrice(gid, ruleId);
        
        if (this.weekPriceRepository.existsByGidAndAreaIdAndMemberType(gid, areaId, memberType)) {
            WeekPrice existing = this.weekPriceRepository.findByGidAndAreaIdAndMemberType(gid, areaId, memberType).orElse(null);
            if (existing != null && existing.getRuleId() != ruleId) {
                throw new SurfException("Week price already exists for this area and member type");
            }
        }
        
        weekPrice.setAreaId(areaId);
        weekPrice.setMemberType(memberType);
        weekPrice.setIgnoreTime(ignoreTime);
        weekPrice.setStartPrice(startPrice);
        weekPrice.setMinCostPrice(minCostPrice);
        weekPrice.setPrice(price);
        return this.weekPriceRepository.save(weekPrice);
    }
    
    @Transactional
    public void deleteWeekPrice(long gid, long ruleId) throws SurfException {
        WeekPrice weekPrice = this.getOwnedWeekPrice(gid, ruleId);
        this.weekPriceRepository.delete(weekPrice);
    }
    
    private WeekPrice getOwnedWeekPrice(long gid, long ruleId) throws SurfException {
        return this.weekPriceRepository.findByRuleIdAndGid(ruleId, gid)
                .orElseThrow(() -> new SurfException("Week price not found"));
    }
    
    private void validateWeekPrice(Long areaId, Long memberType, Long ignoreTime, 
                                    Float startPrice, Integer minCostPrice, String price) throws SurfException {
        if (areaId == null || areaId < 1) {
            throw new SurfException("Area ID must be at least 1");
        }
        if (memberType == null || memberType < 1) {
            throw new SurfException("Member type must be at least 1");
        }
        if (ignoreTime == null || ignoreTime < 0) {
            throw new SurfException("Ignore time must be at least 0");
        }
        if (startPrice == null || startPrice < 0) {
            throw new SurfException("Start price must be at least 0");
        }
        if (minCostPrice == null || minCostPrice < 0) {
            throw new SurfException("Min cost price must be at least 0");
        }
        if (price == null || price.isBlank()) {
            throw new SurfException("Price is required");
        }
    }
}
