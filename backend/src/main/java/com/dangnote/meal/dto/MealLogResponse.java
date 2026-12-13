package com.dangnote.meal.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

import com.dangnote.meal.domain.CarbLevel;
import com.dangnote.meal.domain.MealLog;
import com.dangnote.meal.domain.MealType;
import com.fasterxml.jackson.annotation.JsonFormat;

/**
 * 식단 응답.
 */
public record MealLogResponse(
        Long id,
        LocalDate mealDate,
        @JsonFormat(pattern = "HH:mm")
        LocalTime mealTime,
        MealType mealType,
        String mealTypeLabel,
        String menuText,
        CarbLevel carbLevel,
        String carbLevelLabel,
        String memo,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {

    /** 엔티티를 응답 객체로 변환한다. */
    public static MealLogResponse from(MealLog meal) {
        return new MealLogResponse(
                meal.getId(),
                meal.getMealDate(),
                meal.getMealTime(),
                meal.getMealType(),
                meal.getMealType().getLabel(),
                meal.getMenuText(),
                meal.getCarbLevel(),
                meal.getCarbLevel().getLabel(),
                meal.getMemo(),
                meal.getCreatedAt(),
                meal.getUpdatedAt()
        );
    }
}
