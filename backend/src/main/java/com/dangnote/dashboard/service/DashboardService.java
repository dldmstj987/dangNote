package com.dangnote.dashboard.service;

import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.OptionalDouble;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dangnote.dashboard.dto.DashboardSummaryResponse;
import com.dangnote.dashboard.dto.GlucoseAlertItem;
import com.dangnote.global.common.DateRange;
import com.dangnote.glucose.domain.GlucoseLog;
import com.dangnote.glucose.domain.StatusFlag;
import com.dangnote.glucose.domain.TimingType;
import com.dangnote.glucose.repository.GlucoseLogRepository;

import lombok.RequiredArgsConstructor;

/**
 * 대시보드 요약 지표를 계산한다.
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private final GlucoseLogRepository glucoseLogRepository;

    /**
     * 오늘을 포함한 최근 N일의 혈당 요약을 계산한다.
     *
     * @param memberId 회원 ID
     * @param days     집계 일수 (1 이상)
     */
    public DashboardSummaryResponse getSummary(Long memberId, int days) {
        DateRange range = DateRange.recentDays(days);
        List<GlucoseLog> logs = glucoseLogRepository.findAllInRangeWithMeal(memberId, range.startDate(), range.endDate());

        // 판정 결과별 건수 집계
        Map<StatusFlag, Long> counts = logs.stream()
                .collect(Collectors.groupingBy(
                        GlucoseLog::getStatusFlag,
                        () -> new EnumMap<>(StatusFlag.class),
                        Collectors.counting()));
        long normalCount = counts.getOrDefault(StatusFlag.NORMAL, 0L);
        long cautionCount = counts.getOrDefault(StatusFlag.CAUTION, 0L);
        long spikeCount = counts.getOrDefault(StatusFlag.SPIKE, 0L);

        int totalCount = logs.size();
        Double averageGlucose = average(logs);
        Double fastingAverage = average(logs.stream()
                .filter(log -> log.getTimingType() == TimingType.FASTING)
                .toList());
        Double inRangeRatio = (totalCount == 0) ? null : round1(normalCount * 100.0 / totalCount);

        // 주의/스파이크 기록을 최신순으로 정렬하고 연결 식단 정보를 함께 담는다
        List<GlucoseAlertItem> alerts = logs.stream()
                .filter(log -> log.getStatusFlag() != StatusFlag.NORMAL)
                .sorted(Comparator.comparing(GlucoseLog::getMeasuredDate)
                        .thenComparing(GlucoseLog::getMeasuredTime)
                        .reversed())
                .map(GlucoseAlertItem::from)
                .toList();

        return new DashboardSummaryResponse(
                days,
                range.startDate(),
                range.endDate(),
                totalCount,
                averageGlucose,
                fastingAverage,
                inRangeRatio,
                normalCount,
                cautionCount,
                spikeCount,
                alerts
        );
    }

    /** 혈당 평균을 소수 첫째 자리로 반올림해 반환한다. 대상이 없으면 null. */
    private Double average(List<GlucoseLog> logs) {
        OptionalDouble avg = logs.stream().mapToInt(GlucoseLog::getGlucoseValue).average();
        return avg.isPresent() ? round1(avg.getAsDouble()) : null;
    }

    /** 소수 첫째 자리 반올림 */
    private double round1(double value) {
        return Math.round(value * 10.0) / 10.0;
    }
}
