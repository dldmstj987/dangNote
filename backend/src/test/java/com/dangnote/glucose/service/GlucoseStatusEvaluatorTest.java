package com.dangnote.glucose.service;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import com.dangnote.glucose.domain.StatusFlag;
import com.dangnote.glucose.domain.TimingType;

/**
 * 혈당 판정 기준의 경계값을 검증한다.
 */
class GlucoseStatusEvaluatorTest {

    private final GlucoseStatusEvaluator evaluator = new GlucoseStatusEvaluator();

    @ParameterizedTest(name = "{0} {1} -> {2}")
    @CsvSource({
            // 공복
            "FASTING, 99, NORMAL",
            "FASTING, 100, CAUTION",
            "FASTING, 125, CAUTION",
            "FASTING, 126, SPIKE",
            // 식후 2시간
            "POST_BREAKFAST_2H, 139, NORMAL",
            "POST_LUNCH_2H, 140, CAUTION",
            "POST_DINNER_2H, 179, CAUTION",
            "POST_DINNER_2H, 180, SPIKE",
            // 취침 전
            "BEDTIME, 119, NORMAL",
            "BEDTIME, 120, CAUTION",
            "BEDTIME, 149, CAUTION",
            "BEDTIME, 150, SPIKE"
    })
    void 측정시점별_경계값_판정(TimingType timing, int value, StatusFlag expected) {
        assertThat(evaluator.evaluate(timing, value)).isEqualTo(expected);
    }
}
