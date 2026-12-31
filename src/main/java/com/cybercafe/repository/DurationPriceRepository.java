package com.cybercafe.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.cybercafe.model.DurationPrice;

import java.util.List;

public interface DurationPriceRepository extends JpaRepository<DurationPrice, Long> {
    
    List<DurationPrice> findByGidOrderByDurationAsc(long gid);

}
