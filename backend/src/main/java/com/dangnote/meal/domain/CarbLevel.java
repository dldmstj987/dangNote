package com.dangnote.meal.domain;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * 식단의 탄수화물 섭취 수준.
 */
@Getter
@RequiredArgsConstructor
public enum CarbLevel {
    LOW("낮음"),
    MEDIUM("보통"),
    HIGH("높음");

    /** 화면 표시용 한글 이름 */
    private final String label;
}
