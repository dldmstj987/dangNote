package com.dangnote.dashboard.dto;

import java.time.LocalDate;
import java.time.LocalTime;

import com.dangnote.glucose.domain.GlucoseLog;
import com.dangnote.glucose.domain.StatusFlag;
import com.dangnote.glucose.domain.TimingType;
import com.dangnote.meal.dto.MealLogResponse;
import com.fasterxml.jackson.annotation.JsonFormat;

/**
 * 주의(CAUTION) 또는 스파이크(SPIKE)로 판정된 혈당 기록과 연결된 식단 정보.
 * 연결된 식단이 없으면 meal은 null이다.
 */
public record GlucoseAlertItem(
        Long glucoseLogId,
        LocalDate measuredDate,
        @JsonFormat(pattern = "HH:mm")
        LocalTime measuredTime,
        TimingType timingType,
        String timingTypeLabel,
        Integer glucoseValue,
        StatusFlag statusFlag,
        String statusFlagLabel,
        String note,
        MealLogResponse meal
) {

    /** 혈당 엔티티로부터 알림 항목을 만든다. (트랜잭션 안에서 호출) */
    public static GlucoseAlertItem from(GlucoseLog log) {
        return new GlucoseAlertItem(
                log.getId(),
                log.getMeasuredDate(),
                log.getMeasuredTime(),
                log.getTimingType(),
                log.getTimingType().getLabel(),
                log.getGlucoseValue(),
                log.getStatusFlag(),
                log.getStatusFlag().getLabel(),
                log.getNote(),
                (log.getMealLog() != null) ? MealLogResponse.from(log.getMealLog()) : null
        );
    }
}
