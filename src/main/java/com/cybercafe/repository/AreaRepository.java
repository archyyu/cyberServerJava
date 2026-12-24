package com.cybercafe.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.cybercafe.model.Area;

import java.util.List;
import java.util.Optional;

public interface AreaRepository extends JpaRepository<Area, Long>{

    List<Area> findByGidOrderByAreaNameAsc(Long gid);

    Optional<Area> findByAreaIdAndGid(Long areaId, Long gid);

    boolean existsByGidAndAreaNameIgnoreCase(Long gid, String areaName);

    boolean existsByGidAndAreaNameIgnoreCaseAndAreaIdNot(Long gid, String areaName, Long areaId);
}
