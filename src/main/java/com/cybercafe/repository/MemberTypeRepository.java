package com.cybercafe.repository;

import com.cybercafe.model.MemberType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MemberTypeRepository extends JpaRepository<MemberType, Long> {
    
    List<MemberType> findByGid(Long gid);
    
    Optional<MemberType> findByTypeIdAndGid(Long typeId, Long gid);
    
    boolean existsByGidAndTypeNameIgnoreCase(Long gid, String typeName);
    
    boolean existsByGidAndTypeNameIgnoreCaseAndTypeIdNot(Long gid, String typeName, Long typeId);
}
