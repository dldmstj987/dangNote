package com.dangnote.glucose.domain;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * 혈당 측정 시점.
 */
@Getter
@RequiredArgsConstructor
public enum TimingType {
    FASTING("공복"),
    POST_BREAKFAST_2H("아침 식후 2시간"),
    POST_LUNCH_2H("점심 식후 2시간"),
    POST_DINNER_2H("저녁 식후 2시간"),
    BEDTIME("취침 전");

    /** 화면 표시용 한글 이름 */
    private final String label;
}
