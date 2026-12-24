package com.cybercafe.model.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class MemberResponse {
    private Long memberId;
    private String account;
    private String memberName;
    private String phone;
    private String qq;
    private Integer sex;
    private String birthDay;
    private Integer baseBalance;
    private Integer awardBalance;
    private Integer cashBalance;
    private Integer onlineState;
    private String onlineMachine;
    private String onlineArea;
    private LocalDateTime lastUpdateDate;
    private Long gid;
    private Long memberType;
}
