package com.cybercafe.model.dto.request;

public record PeriodPriceRequest(
     Long ruleId,
     Long areaId,
     Long gid,
     Long memberType,
     Float startTime,
     Float endTime,
     Integer price
) {
}
