package com.dangnote.dev.dto;

import java.time.LocalDate;

/**
 * 샘플 데이터 생성 결과.
 *
 * @param reset        기존 데이터 삭제 여부
 * @param startDate    샘플 시작일
 * @param endDate      샘플 종료일 (오늘)
 * @param mealCount    생성된 식단 기록 수
 * @param glucoseCount 생성된 혈당 기록 수
 */
public record SeedResponse(
        boolean reset,
        LocalDate startDate,
        LocalDate endDate,
        int mealCount,
        int glucoseCount
) {
}
