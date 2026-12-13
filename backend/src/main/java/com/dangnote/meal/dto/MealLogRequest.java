package com.dangnote.meal.dto;

import java.time.LocalDate;
import java.time.LocalTime;

import com.dangnote.meal.domain.CarbLevel;
import com.dangnote.meal.domain.MealType;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 식단 등록/수정 요청.
 *
 * @param mealDate  식사 날짜 (yyyy-MM-dd)
 * @param mealTime  식사 시간 (HH:mm 또는 HH:mm:ss)
 * @param mealType  식사 구분
 * @param menuText  메뉴 내용
 * @param carbLevel 탄수화물 수준 (생략 시 MEDIUM)
 * @param memo      추가 메모
 */
public record MealLogRequest(
        @NotNull(message = "식사 날짜는 필수입니다.")
        LocalDate mealDate,

        @NotNull(message = "식사 시간은 필수입니다.")
        LocalTime mealTime,

        @NotNull(message = "식사 구분은 필수입니다. (BREAKFAST, LUNCH, DINNER, SNACK)")
        MealType mealType,

        @NotBlank(message = "메뉴 내용은 필수입니다.")
        @Size(max = 500, message = "메뉴 내용은 500자 이하로 입력해 주세요.")
        String menuText,

        CarbLevel carbLevel,

        @Size(max = 500, message = "메모는 500자 이하로 입력해 주세요.")
        String memo
) {
}
