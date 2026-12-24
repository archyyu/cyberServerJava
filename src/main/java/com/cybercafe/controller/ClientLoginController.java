package com.cybercafe.controller;

import com.cybercafe.model.Machine;
import com.cybercafe.model.dto.request.PcLoginRequest;
import com.cybercafe.model.dto.response.SimpleResponse;
import com.cybercafe.service.JwtService;
import com.cybercafe.service.MachineService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/client")
@RequiredArgsConstructor
public class ClientLoginController {

    private final JwtService jwtService;
    private final MachineService machineService;

    @PostMapping("/pc/login")
    public ResponseEntity<SimpleResponse> pcLogin(@RequestBody PcLoginRequest request) {
        // Validate machine exists
        Machine machine = this.machineService.getMachine(request.gid(), request.pcName())
                .orElse(null);
        
        if (machine == null) {
            return ResponseEntity.badRequest().body(SimpleResponse.builder()
                    .success(false)
                    .message("Machine not found")
                    .build());
        }
        
        // Generate token for the PC client
        String token = this.jwtService.generateToken("pc:" + request.pcName());
        
        return ResponseEntity.ok(SimpleResponse.builder()
                .success(true)
                .message("PC login successful")
                .data(Map.of("token", token, "pcName", request.pcName()))
                .build());
    }

    @PostMapping("/pc/validate")
    public ResponseEntity<SimpleResponse> validatePc(@RequestHeader("Authorization") String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.badRequest().body(SimpleResponse.builder()
                    .success(false)
                    .message("Invalid authorization header")
                    .build());
        }
        
        String token = authHeader.substring(7);
        boolean isValid = this.jwtService.isValid(token);
        
        if (isValid) {
            String account = this.jwtService.extractAccount(token);
            return ResponseEntity.ok(SimpleResponse.builder()
                    .success(true)
                    .message("Token valid")
                    .data(Map.of("pcName", account.replace("pc:", "")))
                    .build());
        } else {
            return ResponseEntity.badRequest().body(SimpleResponse.builder()
                    .success(false)
                    .message("Invalid token")
                    .build());
        }
    }
}
