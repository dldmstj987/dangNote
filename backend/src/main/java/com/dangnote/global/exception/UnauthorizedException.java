package com.dangnote.global.exception;

/**
 * 로그인이 필요하거나 토큰이 유효하지 않을 때 발생한다. (401)
 */
public class UnauthorizedException extends RuntimeException {

    public UnauthorizedException(String message) {
        super(message);
    }
}
