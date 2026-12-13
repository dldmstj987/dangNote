package com.dangnote.global.exception;

import java.time.LocalDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonInclude;

/**
 * 공통 오류 응답 본문.
 *
 * @param status      HTTP 상태 코드
 * @param error       오류 코드 (예: VALIDATION_FAILED)
 * @param message     사용자에게 보여줄 메시지
 * @param path        요청 경로
 * @param timestamp   발생 시각
 * @param fieldErrors 필드별 검증 오류 (검증 실패 시에만 포함)
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ApiErrorResponse(
        int status,
        String error,
        String message,
        String path,
        LocalDateTime timestamp,
        List<FieldErrorDetail> fieldErrors
) {

    /** 필드 단위 검증 오류 */
    public record FieldErrorDetail(String field, String message) {
    }

    public static ApiErrorResponse of(int status, String error, String message, String path) {
        return new ApiErrorResponse(status, error, message, path, LocalDateTime.now(), null);
    }

    public static ApiErrorResponse of(int status, String error, String message, String path,
                                      List<FieldErrorDetail> fieldErrors) {
        return new ApiErrorResponse(status, error, message, path, LocalDateTime.now(), fieldErrors);
    }
}
