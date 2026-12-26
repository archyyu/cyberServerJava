package com.cybercafe.model.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record WeekPriceRequest(
        @NotNull(message = "Area ID is required")
        @Min(value = 1, message = "Area ID must be at least 1")
        Long areaId,
        
        @NotNull(message = "Member type is required")
        @Min(value = 1, message = "Member type must be at least 1")
        Long memberType,
        
        @NotNull(message = "Ignore time is required")
        @Min(value = 0, message = "Ignore time must be at least 0")
        Long ignoreTime,
        
        @NotNull(message = "Start price is required")
        @Min(value = 0, message = "Start price must be at least 0")
        Float startPrice,
        
        @NotNull(message = "Min cost price is required")
        @Min(value = 0, message = "Min cost price must be at least 0")
        Integer minCostPrice,
        
        @NotNull(message = "Price is required")
        String price
) {
}
