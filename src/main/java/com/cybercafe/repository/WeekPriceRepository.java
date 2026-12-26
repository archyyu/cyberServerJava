package com.cybercafe.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.cybercafe.model.WeekPrice;
import java.util.List;
import java.util.Optional;

public interface WeekPriceRepository extends JpaRepository<WeekPrice, Long> {
    
    List<WeekPrice> findByGid(Long gid);
    
    List<WeekPrice> findByAreaIdAndGid(Long areaId, Long gid);
    
    Optional<WeekPrice> findByRuleIdAndGid(Long ruleId, Long gid);
    
    boolean existsByGidAndAreaIdAndMemberType(Long gid, Long areaId, Long memberType);
    
    Optional<WeekPrice> findByGidAndAreaIdAndMemberType(Long gid, Long areaId, Long memberType);
    
    void deleteByRuleIdAndGid(Long ruleId, Long gid);
}

