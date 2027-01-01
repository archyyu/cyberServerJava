package com.cybercafe.model.dto.request;

import jakarta.validation.constraints.NotBlank;

public record DurationPriceRequest(
    @NotBlank(message="area is required")
    Long areaId,

    @NotBlank(message="membertype is required")
    Long memberType,

    @NotBlank(message="duration time is required")
    Long durationTime,

    @NotBlank(message = "gid is required")
    Long gid,

    @NotBlank(message = "price is required")
    Integer price) {
    
}
