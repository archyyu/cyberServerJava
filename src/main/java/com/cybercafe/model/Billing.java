package com.cybercafe.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Entity
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "netbar_billing")
public class Billing {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long billingID;
    private Long memberID;
    private Long onlineID;
    private Integer ruleType;
    private Long ruleId;
    private Long gid;
    
    private Integer currentCostBase;
    private Integer currentCostAward;
    private Integer currentCostTemp;

    private LocalDateTime currentCostTimestamp;
    
}
