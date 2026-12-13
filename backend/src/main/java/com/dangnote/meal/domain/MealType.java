package com.dangnote.meal.domain;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * 식사 구분.
 */
@Getter
@RequiredArgsConstructor
public enum MealType {
    BREAKFAST("아침"),
    LUNCH("점심"),
    DINNER("저녁"),
    SNACK("간식");

    /** 화면 표시용 한글 이름 */
    private final String label;
}
