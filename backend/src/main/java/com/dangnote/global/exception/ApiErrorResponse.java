package com.dangnote.global.exception;

import java.time.LocalDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonInclude;

/**
 * 공통 오류 응답 본문. 값이 없는 항목은 응답에서 빠진다.
 *
 * @param status            HTTP 상태 코드
 * @param error             오류 코드 (예: VALIDATION_FAILED)
 * @param message           사용자에게 보여줄 메시지
 * @param path              요청 경로
 * @param timestamp         발생 시각
 * @param fieldErrors       필드별 검증 오류 (검증 실패 시)
 * @param remainingAttempts 로그인 잠금 전 남은 시도 횟수 (로그인 실패 시)
 * @param lockedUntil       로그인 잠금 해제 시각 (잠금 시)
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ApiErrorResponse(
        int status,
        String error,
        String message,
        String path,
        LocalDateTime timestamp,
        List<FieldErrorDetail> fieldErrors,
        Integer remainingAttempts,
        LocalDateTime lockedUntil
) {

    /** 필드 단위 검증 오류 */
    public record FieldErrorDetail(String field, String message) {
    }

    public static ApiErrorResponse of(int status, String error, String message, String path) {
        return new ApiErrorResponse(status, error, message, path, LocalDateTime.now(), null, null, null);
    }

    public static ApiErrorResponse of(int status, String error, String message, String path,
                                      List<FieldErrorDetail> fieldErrors) {
        return new ApiErrorResponse(status, error, message, path, LocalDateTime.now(), fieldErrors, null, null);
    }

    /** 로그인 실패/잠금 응답 */
    public static ApiErrorResponse ofLogin(int status, String error, String message, String path,
                                           Integer remainingAttempts, LocalDateTime lockedUntil) {
        return new ApiErrorResponse(status, error, message, path, LocalDateTime.now(), null,
                remainingAttempts, lockedUntil);
    }
}
