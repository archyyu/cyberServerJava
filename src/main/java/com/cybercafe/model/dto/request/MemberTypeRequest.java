package com.cybercafe.model.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record MemberTypeRequest(
        @NotBlank(message = "Member type name is required")
        @Size(max = 100, message = "Member type name must not exceed 100 characters")
        String typeName,
        
        @NotNull(message = "Discount is required")
        @Min(value = 0, message = "Discount must be at least 0")
        @jakarta.validation.constraints.Max(value = 100, message = "Discount must be at most 100")
        Integer discount
) {
}
