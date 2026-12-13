package com.dangnote.global.exception;

import lombok.Getter;

/**
 * 고유번호 또는 비밀번호가 틀렸을 때 발생한다. (401)
 */
@Getter
public class LoginFailedException extends RuntimeException {

    /** 잠기기 전까지 남은 시도 횟수 (알 수 없으면 null) */
    private final Integer remainingAttempts;

    public LoginFailedException(String message, Integer remainingAttempts) {
        super(message);
        this.remainingAttempts = remainingAttempts;
    }
}
