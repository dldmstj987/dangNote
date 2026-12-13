package com.dangnote.glucose.domain;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * 혈당 판정 결과.
 */
@Getter
@RequiredArgsConstructor
public enum StatusFlag {
    NORMAL("정상"),
    CAUTION("주의"),
    SPIKE("스파이크");

    /** 화면 표시용 한글 이름 */
    private final String label;
}
