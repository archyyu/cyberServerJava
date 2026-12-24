package com.cybercafe.model.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class SimpleResponse {
    private boolean success;
    private String message;
    private Object data;
}
