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
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "netbar_order")
public class RechargeOrder {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long rechargeOrderID;
    private Integer rechargeCompaignID;
    private Long memberID;
    private Byte rechargeWay;
    private Byte rechargeType;
    private Integer cashBalance;
    private Integer rechargeFee;
    private Integer awardFee;
    private Byte state;
    private Integer posAccount;
    private LocalDateTime rechargeDate;
    private Integer dataVersion;
    private Byte rechargeSource;
    private Integer gid;
    private LocalDateTime lastUpdateDate;
    private Long oldRechargeOrderID;
    private Integer orderSource;
    private Integer eventID;
}
