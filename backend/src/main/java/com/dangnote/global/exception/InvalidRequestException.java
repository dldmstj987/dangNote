package com.dangnote.global.exception;

/**
 * 형식은 맞지만 업무 규칙상 허용되지 않는 요청일 때 발생한다. (400)
 * 예: 시작일이 종료일보다 늦은 경우
 */
public class InvalidRequestException extends RuntimeException {

    public InvalidRequestException(String message) {
        super(message);
    }
}
