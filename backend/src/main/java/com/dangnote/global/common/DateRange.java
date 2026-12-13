package com.dangnote.global.common;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

import com.dangnote.global.exception.InvalidRequestException;

/**
 * 조회 기간(시작일~종료일)을 표현하고 검증하는 값 객체.
 *
 * @param startDate 시작일 (포함)
 * @param endDate   종료일 (포함)
 */
public record DateRange(LocalDate startDate, LocalDate endDate) {

    /** 기간 파라미터가 비었을 때 사용할 기본 조회 일수 */
    public static final int DEFAULT_DAYS = 7;

    /** 한 번에 조회 가능한 최대 일수 */
    public static final int MAX_DAYS = 366;

    /**
     * 요청 파라미터로부터 기간을 만든다.
     * 종료일이 없으면 오늘, 시작일이 없으면 종료일 기준 최근 7일로 채운다.
     */
    public static DateRange of(LocalDate startDate, LocalDate endDate) {
        LocalDate end = (endDate != null) ? endDate : LocalDate.now();
        LocalDate start = (startDate != null) ? startDate : end.minusDays(DEFAULT_DAYS - 1L);

        if (start.isAfter(end)) {
            throw new InvalidRequestException("시작일(startDate)은 종료일(endDate)보다 늦을 수 없습니다.");
        }
        if (ChronoUnit.DAYS.between(start, end) + 1 > MAX_DAYS) {
            throw new InvalidRequestException("조회 기간은 최대 " + MAX_DAYS + "일까지 가능합니다.");
        }
        return new DateRange(start, end);
    }

    /** 오늘을 포함한 최근 N일 기간을 만든다. */
    public static DateRange recentDays(int days) {
        LocalDate end = LocalDate.now();
        return new DateRange(end.minusDays(days - 1L), end);
    }
}
