package com.cybercafe.model;

import lombok.Data;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Data
@Entity
@Table(name = "netbar_weekprice")
public class WeekPrice {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long ruleId;
    private Long areaId;
    private Long memberType;
    private Long ignoreTime;
    private Float startPrice;
    private Integer minCostPrice;
    @Column(length = 500)
    private String price;
    private Long gid;
}
