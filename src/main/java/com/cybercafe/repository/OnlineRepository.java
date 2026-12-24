package com.cybercafe.repository;

import com.cybercafe.model.Online;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OnlineRepository extends JpaRepository<Online, Long> {

    Online findByMemberIdAndOffLineTimeIsNull(Long memberId);

    long countByGidAndAreaIdAndOffLineTimeIsNull(Long gid, Long areaId);

    @Modifying
    @Query("UPDATE Online o SET o.areaName = :areaName " +
            "WHERE o.gid = :gid AND o.areaId = :areaId AND o.offLineTime IS NULL")
    int updateAreaNameForActiveSessions(@Param("gid") Long gid,
                                        @Param("areaId") Long areaId,
                                        @Param("areaName") String areaName);
}
