package com.cybercafe.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.cybercafe.model.Online;
import com.cybercafe.model.dto.request.ActiveUserRequest;
import com.cybercafe.model.dto.request.LogoffRequest;
import com.cybercafe.model.dto.request.PcLoginRequest;
import com.cybercafe.model.dto.response.OnlineUserResponse;
import com.cybercafe.service.RateService;
import com.cybercafe.service.SurfLogicService;

import java.util.List;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/rate")
@RequiredArgsConstructor
public class CasherRateController {
    
    private SurfLogicService surfLogicService;

    @PostMapping("/members/activate")
    public ResponseEntity<Online> activateMember(@RequestBody ActiveUserRequest request) throws Exception {
        Online online = surfLogicService.activateUser(
            request.gid(), request.memberId(), request.areaId(),
            request.machineName(), request.durationId(), request.periodId());
        return ResponseEntity.ok(online);
    }

    @PostMapping("/members/login")
    public ResponseEntity<Online> loginMember(@RequestBody PcLoginRequest request) throws Exception {
        Online online = surfLogicService.memberLoginMachine(
            request.gid(), request.memberId(), request.pcName(), request.password());
        return ResponseEntity.ok(online);
    }

    @PostMapping("/members/{memberId}/logoff")
    public ResponseEntity<Void> logoffMember(
            @PathVariable Long memberId,
            @RequestBody LogoffRequest request) {
        surfLogicService.logOffUser(
            request.gid(), memberId, request.isFromCashier(), request.force(), request.isNoteClient());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/online-users")
    public ResponseEntity<List<OnlineUserResponse>> listOnlineUsers() {
        return ResponseEntity.ok(surfLogicService.queryOnlineUserList());
    }

    @PostMapping("/online-users/stop-cost")
    public ResponseEntity<Void> stopAllCost() {
        surfLogicService.stopAllUserCost();
        return ResponseEntity.ok().build();
    }

}
