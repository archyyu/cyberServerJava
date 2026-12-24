package com.cybercafe.model.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class UserInfoResponse {
    private Long memberId;
    private String account;
    private String memberName;
    private Integer baseBalance;
    private Integer awardBalance;
    private Integer cashBalance;
    private Boolean isOnline;
    private String machineName;
    private String areaName;
    private LocalDateTime onlineStartTime;
    private Integer ruleType;
    private Long ruleId;
    private Integer allHadCost;
    private Long gid;
}
