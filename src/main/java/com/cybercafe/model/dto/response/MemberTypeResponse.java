package com.cybercafe.model.dto.response;

import lombok.Builder;

@Builder
public record MemberTypeResponse(
        Long typeId,
        String typeName,
        Integer discount,
        Long gid
) {
}
