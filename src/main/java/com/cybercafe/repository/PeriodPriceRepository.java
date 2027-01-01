package com.cybercafe.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.cybercafe.model.PeriodPrice;

public interface PeriodPriceRepository extends JpaRepository<PeriodPrice, Long> {
    
    List<PeriodPrice> findByGidOrderByRuleIdAsc(long gid);
    
}
