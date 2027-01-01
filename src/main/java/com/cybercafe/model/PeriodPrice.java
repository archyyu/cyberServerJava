package com.cybercafe.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;

import jakarta.persistence.Entity;
import jakarta.persistence.GenerationType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "netbar_periodprice")
public class PeriodPrice {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long ruleId;
    private Long areaId;
    private Long gid;
    private Long memberType;
    private Float startTime;
    private Float endTime;
    private Integer price;
    private Long periodTime;
    private Long byType;
    private Long typeFlag;

    public boolean isIn(long now) {
        double beginTime = startTime;
        float nowTime = timestampToFormat(now);

        if (startTime < endTime) {
            return beginTime < nowTime && nowTime < endTime;
        } else {
            return beginTime < nowTime || nowTime < endTime;
        }
    }

    public int secondsToGo(long now) {
        float nowTime = timestampToFormat(now);
        float end = endTime;
        
        // Calculate time remaining in this period
        float timeRemaining;
        if (startTime < endTime) {
            // Normal case: start < end (e.g., 9:00 to 12:00)
            timeRemaining = end - nowTime;
        } else {
            // Overnight case: start > end (e.g., 22:00 to 2:00)
            if (nowTime >= startTime) {
                // After start, before midnight
                timeRemaining = (24 - nowTime) + end;
            } else {
                // After midnight, before end
                timeRemaining = end - nowTime;
            }
        }
        
        if (timeRemaining <= 0) {
            return 0;
        }
        
        return Math.round(timeRemaining * 3600); // Convert hours to seconds
    }

    private float timestampToFormat(long curTime) {
        LocalDateTime dt = LocalDateTime.ofInstant(Instant.ofEpochSecond(curTime), ZoneId.systemDefault());
        return dt.getHour() + ((float) dt.getMinute() / 60);
    }
}
