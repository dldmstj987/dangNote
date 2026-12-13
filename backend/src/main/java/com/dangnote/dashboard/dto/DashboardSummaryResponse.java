package com.dangnote.dashboard.dto;

import java.time.LocalDate;
import java.util.List;

/**
 * 대시보드 요약 응답.
 *
 * @param days                  집계 일수
 * @param startDate             집계 시작일
 * @param endDate               집계 종료일 (오늘)
 * @param totalCount            전체 혈당 기록 수
 * @param averageGlucose        전체 평균 혈당 (기록이 없으면 null, 소수 첫째 자리)
 * @param fastingAverageGlucose 공복 평균 혈당 (공복 기록이 없으면 null)
 * @param inRangeRatio          목표 범위 내 비율, 즉 NORMAL 비율 % (기록이 없으면 null)
 * @param normalCount           NORMAL 건수
 * @param cautionCount          CAUTION 건수
 * @param spikeCount            SPIKE 건수
 * @param alerts                주의/스파이크 혈당 기록과 연결 식단 목록 (최신순)
 */
public record DashboardSummaryResponse(
        int days,
        LocalDate startDate,
        LocalDate endDate,
        int totalCount,
        Double averageGlucose,
        Double fastingAverageGlucose,
        Double inRangeRatio,
        long normalCount,
        long cautionCount,
        long spikeCount,
        List<GlucoseAlertItem> alerts
) {
}
