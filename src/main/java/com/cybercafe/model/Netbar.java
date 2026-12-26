package com.cybercafe.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Entity
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "netbar_info")
public class Netbar {
    
    @Id
    private Long gid ;
    private String name ;
    private Integer isChain ;
    
    private Integer RatioBase ;
    private Integer RatioAward ;

    private float GirlRate ;

    private Integer LockTime ;
    private Integer ActiveTime ;
    private Integer ReLogin ;
    private Integer NeedActive ;
    private Integer SubmitAction ;
    private Integer DurationAction ;
    private Integer PeriodAction ;


}
