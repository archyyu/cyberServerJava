package com.cybercafe.model.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record MachineRequest(
        @NotBlank(message = "Machine name is required")
        @Size(max = 100, message = "Machine name must not exceed 100 characters")
        String machineName,
        
        Integer areaId,
        
        String mac,
        
        String ip,
        
        String ipMask
) {
}
