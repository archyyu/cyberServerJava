package com.cybercafe.model.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AreaRequest(
        @NotBlank(message = "Area name is required")
        @Size(max = 100, message = "Area name must not exceed 100 characters")
        String areaName,

        @NotNull(message = "Room type is required")
        @Min(value = 0, message = "Room type must be zero or greater")
        Integer roomType
) {
}
