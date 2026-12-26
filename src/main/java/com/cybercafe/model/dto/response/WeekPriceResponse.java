package com.cybercafe.model.dto.response;

import lombok.Builder;

@Builder
public record WeekPriceResponse(
        Long ruleId,
        Long areaId,
        Long memberType,
        Long ignoreTime,
        Float startPrice,
        Integer minCostPrice,
        String price,
        Long gid
) {
}
