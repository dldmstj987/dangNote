package com.dangnote.glucose.service;

import org.springframework.stereotype.Component;

import com.dangnote.glucose.domain.StatusFlag;
import com.dangnote.glucose.domain.TimingType;

/**
 * 측정 시점별 기준에 따라 혈당 판정 결과를 계산한다.
 *
 * <pre>
 * 공복(FASTING)        : 100 미만 NORMAL, 100~125 CAUTION, 126 이상 SPIKE
 * 식후 2시간           : 140 미만 NORMAL, 140~179 CAUTION, 180 이상 SPIKE
 * 취침 전(BEDTIME)     : 120 미만 NORMAL, 120~149 CAUTION, 150 이상 SPIKE
 * </pre>
 */
@Component
public class GlucoseStatusEvaluator {

    /**
     * 측정 시점과 혈당 수치로 판정 결과를 반환한다.
     *
     * @param timingType   측정 시점
     * @param glucoseValue 혈당 수치 (mg/dL)
     */
    public StatusFlag evaluate(TimingType timingType, int glucoseValue) {
        return switch (timingType) {
            case FASTING -> classify(glucoseValue, 100, 126);
            case POST_BREAKFAST_2H, POST_LUNCH_2H, POST_DINNER_2H -> classify(glucoseValue, 140, 180);
            case BEDTIME -> classify(glucoseValue, 120, 150);
        };
    }

    /**
     * 공통 구간 판정.
     *
     * @param value       혈당 수치
     * @param cautionFrom 이 값 이상이면 CAUTION
     * @param spikeFrom   이 값 이상이면 SPIKE
     */
    private StatusFlag classify(int value, int cautionFrom, int spikeFrom) {
        if (value < cautionFrom) {
            return StatusFlag.NORMAL;
        }
        if (value < spikeFrom) {
            return StatusFlag.CAUTION;
        }
        return StatusFlag.SPIKE;
    }
}
