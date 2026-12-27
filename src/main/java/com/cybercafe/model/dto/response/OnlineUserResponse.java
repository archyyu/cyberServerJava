package com.cybercafe.model.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class OnlineUserResponse {
    private Long memberId;
    private String account;
    private String memberName;
    private String machineName;
    private String areaName;
    private LocalDateTime onlineStartTime;
    private LocalDateTime lastCostTimestamp;
    private LocalDateTime nextCostTimestamp;
    private Integer allHadCost;
    private Integer baseBalance;
    private Integer awardBalance;
    private Integer cashBalance;
    private Integer ruleType;
    private Long ruleId;
    private Integer internetTime;
}
