package com.dangnote.glucose.dto;

import java.time.LocalDate;
import java.time.LocalTime;

import com.dangnote.glucose.domain.TimingType;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

/**
 * 혈당 등록/수정 요청.
 * 판정 결과(statusFlag)는 서버에서 자동 계산하므로 요청으로 받지 않는다.
 *
 * @param measuredDate 측정 날짜 (yyyy-MM-dd)
 * @param measuredTime 측정 시간 (HH:mm 또는 HH:mm:ss)
 * @param timingType   측정 시점
 * @param glucoseValue 혈당 수치 (mg/dL)
 * @param mealLogId    연결할 식단 기록 ID (선택)
 * @param note         컨디션 및 운동 메모 (선택)
 */
public record GlucoseLogRequest(
        @NotNull(message = "측정 날짜는 필수입니다.")
        LocalDate measuredDate,

        @NotNull(message = "측정 시간은 필수입니다.")
        LocalTime measuredTime,

        @NotNull(message = "측정 시점은 필수입니다. (FASTING, POST_BREAKFAST_2H, POST_LUNCH_2H, POST_DINNER_2H, BEDTIME)")
        TimingType timingType,

        @NotNull(message = "혈당 수치는 필수입니다.")
        @Min(value = 20, message = "혈당 수치는 20 mg/dL 이상이어야 합니다.")
        @Max(value = 600, message = "혈당 수치는 600 mg/dL 이하여야 합니다.")
        Integer glucoseValue,

        @Positive(message = "식단 기록 ID는 양수여야 합니다.")
        Long mealLogId,

        @Size(max = 500, message = "메모는 500자 이하로 입력해 주세요.")
        String note
) {
}
