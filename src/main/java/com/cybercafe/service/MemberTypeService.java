package com.cybercafe.service;

import com.cybercafe.model.MemberType;
import com.cybercafe.model.exception.SurfException;
import com.cybercafe.repository.MemberTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class MemberTypeService {
    
    private final MemberTypeRepository memberTypeRepository;
    
    public List<MemberType> loadMemberTypes(long gid) {
        return this.memberTypeRepository.findByGid(gid);
    }
    
    public Optional<MemberType> getMemberType(long gid, long typeId) {
        return this.memberTypeRepository.findByTypeIdAndGid(typeId, gid);
    }
    
    @Transactional
    public MemberType createMemberType(long gid, String typeName, Integer discount) throws SurfException {
        String normalizedName = this.validateMemberType(typeName, discount);
        if (this.memberTypeRepository.existsByGidAndTypeNameIgnoreCase(gid, normalizedName)) {
            throw new SurfException("Member type name already exists");
        }
        
        MemberType memberType = new MemberType();
        memberType.setGid(gid);
        memberType.setTypeName(normalizedName);
        memberType.setDiscount(discount);
        return this.memberTypeRepository.save(memberType);
    }
    
    @Transactional
    public MemberType updateMemberType(long gid, long typeId, String typeName, Integer discount) throws SurfException {
        String normalizedName = this.validateMemberType(typeName, discount);
        MemberType memberType = this.getOwnedMemberType(gid, typeId);
        if (this.memberTypeRepository.existsByGidAndTypeNameIgnoreCaseAndTypeIdNot(gid, normalizedName, typeId)) {
            throw new SurfException("Member type name already exists");
        }
        
        memberType.setTypeName(normalizedName);
        memberType.setDiscount(discount);
        return this.memberTypeRepository.save(memberType);
    }
    
    @Transactional
    public void deleteMemberType(long gid, long typeId) throws SurfException {
        MemberType memberType = this.getOwnedMemberType(gid, typeId);
        this.memberTypeRepository.delete(memberType);
    }
    
    private MemberType getOwnedMemberType(long gid, long typeId) throws SurfException {
        return this.memberTypeRepository.findByTypeIdAndGid(typeId, gid)
                .orElseThrow(() -> new SurfException("Member type not found"));
    }
    
    private String validateMemberType(String typeName, Integer discount) throws SurfException {
        if (typeName == null || typeName.isBlank()) {
            throw new SurfException("Member type name is required");
        }
        String normalizedName = typeName.trim();
        if (normalizedName.length() > 100) {
            throw new SurfException("Member type name must not exceed 100 characters");
        }
        if (discount == null || discount < 0 || discount > 100) {
            throw new SurfException("Discount must be between 0 and 100");
        }
        return normalizedName;
    }
}
