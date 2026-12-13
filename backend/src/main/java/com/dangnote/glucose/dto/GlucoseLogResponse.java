package com.dangnote.glucose.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

import com.dangnote.glucose.domain.GlucoseLog;
import com.dangnote.glucose.domain.StatusFlag;
import com.dangnote.glucose.domain.TimingType;
import com.dangnote.meal.dto.MealLogResponse;
import com.fasterxml.jackson.annotation.JsonFormat;

/**
 * 혈당 응답. 연결된 식단이 있으면 meal 필드에 함께 담는다.
 */
public record GlucoseLogResponse(
        Long id,
        LocalDate measuredDate,
        @JsonFormat(pattern = "HH:mm")
        LocalTime measuredTime,
        TimingType timingType,
        String timingTypeLabel,
        Integer glucoseValue,
        StatusFlag statusFlag,
        String statusFlagLabel,
        Long mealLogId,
        MealLogResponse meal,
        String note,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {

    /**
     * 엔티티를 응답 객체로 변환한다.
     * 지연 로딩된 식단에 접근하므로 트랜잭션 안에서 호출해야 한다.
     */
    public static GlucoseLogResponse from(GlucoseLog log) {
        MealLogResponse meal = (log.getMealLog() != null) ? MealLogResponse.from(log.getMealLog()) : null;
        return new GlucoseLogResponse(
                log.getId(),
                log.getMeasuredDate(),
                log.getMeasuredTime(),
                log.getTimingType(),
                log.getTimingType().getLabel(),
                log.getGlucoseValue(),
                log.getStatusFlag(),
                log.getStatusFlag().getLabel(),
                (meal != null) ? meal.id() : null,
                meal,
                log.getNote(),
                log.getCreatedAt(),
                log.getUpdatedAt()
        );
    }
}
