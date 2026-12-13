package com.dangnote.global.exception;

import java.time.LocalDateTime;

import lombok.Getter;

/**
 * 비밀번호를 연속으로 틀려 로그인이 잠겼을 때 발생한다. (423)
 */
@Getter
public class AccountLockedException extends RuntimeException {

    /** 잠금 해제 시각 */
    private final LocalDateTime lockedUntil;

    public AccountLockedException(String message, LocalDateTime lockedUntil) {
        super(message);
        this.lockedUntil = lockedUntil;
    }
}
