package com.dangnote.global.exception;

import java.util.ArrayList;
import java.util.List;

import org.springframework.context.MessageSourceResolvable;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.method.ParameterValidationResult;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import com.dangnote.global.exception.ApiErrorResponse.FieldErrorDetail;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import lombok.extern.slf4j.Slf4j;

/**
 * 전역 예외 처리기.
 * 모든 오류를 {@link ApiErrorResponse} 형식으로 통일해 반환한다.
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    /** 요청 본문(@Valid @RequestBody) 검증 실패 */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErrorResponse> handleBodyValidation(MethodArgumentNotValidException e,
                                                                 HttpServletRequest request) {
        List<FieldErrorDetail> details = e.getBindingResult().getFieldErrors().stream()
                .map(fe -> new FieldErrorDetail(fe.getField(), fe.getDefaultMessage()))
                .toList();
        return build(HttpStatus.BAD_REQUEST, "VALIDATION_FAILED", "입력값이 올바르지 않습니다.", request, details);
    }

    /** 요청 파라미터 제약(@Min, @Max 등) 검증 실패 - 스프링 6.1 내장 메서드 검증 */
    @ExceptionHandler(HandlerMethodValidationException.class)
    public ResponseEntity<ApiErrorResponse> handleMethodValidation(HandlerMethodValidationException e,
                                                                   HttpServletRequest request) {
        List<FieldErrorDetail> details = new ArrayList<>();
        for (ParameterValidationResult result : e.getAllValidationResults()) {
            String name = result.getMethodParameter().getParameterName();
            for (MessageSourceResolvable error : result.getResolvableErrors()) {
                details.add(new FieldErrorDetail(name, error.getDefaultMessage()));
            }
        }
        return build(HttpStatus.BAD_REQUEST, "VALIDATION_FAILED", "요청 파라미터가 올바르지 않습니다.", request, details);
    }

    /** @Validated 기반 메서드 검증 실패 */
    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ApiErrorResponse> handleConstraintViolation(ConstraintViolationException e,
                                                                      HttpServletRequest request) {
        List<FieldErrorDetail> details = e.getConstraintViolations().stream()
                .map(v -> new FieldErrorDetail(v.getPropertyPath().toString(), v.getMessage()))
                .toList();
        return build(HttpStatus.BAD_REQUEST, "VALIDATION_FAILED", "요청 값이 올바르지 않습니다.", request, details);
    }

    /** JSON 형식 오류, 열거형 값 오류, 날짜/시간 형식 오류 */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiErrorResponse> handleNotReadable(HttpMessageNotReadableException e,
                                                              HttpServletRequest request) {
        log.debug("요청 본문 해석 실패: {}", e.getMessage());
        return build(HttpStatus.BAD_REQUEST, "MALFORMED_REQUEST",
                "요청 본문을 해석할 수 없습니다. JSON 형식, 날짜(yyyy-MM-dd), 시간(HH:mm), 구분 값을 확인해 주세요.",
                request, null);
    }

    /** 쿼리 파라미터/경로 변수 타입 불일치 (예: 잘못된 날짜 형식) */
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiErrorResponse> handleTypeMismatch(MethodArgumentTypeMismatchException e,
                                                               HttpServletRequest request) {
        String message = "'" + e.getName() + "' 값의 형식이 올바르지 않습니다: " + e.getValue();
        return build(HttpStatus.BAD_REQUEST, "TYPE_MISMATCH", message, request, null);
    }

    /** 필수 쿼리 파라미터 누락 */
    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ApiErrorResponse> handleMissingParam(MissingServletRequestParameterException e,
                                                               HttpServletRequest request) {
        String message = "필수 파라미터 '" + e.getParameterName() + "'가 누락되었습니다.";
        return build(HttpStatus.BAD_REQUEST, "MISSING_PARAMETER", message, request, null);
    }

    /** 업무 규칙 위반 */
    @ExceptionHandler(InvalidRequestException.class)
    public ResponseEntity<ApiErrorResponse> handleInvalidRequest(InvalidRequestException e,
                                                                 HttpServletRequest request) {
        return build(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", e.getMessage(), request, null);
    }

    /** 로그인 필요 또는 토큰 만료 */
    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<ApiErrorResponse> handleUnauthorized(UnauthorizedException e,
                                                               HttpServletRequest request) {
        return build(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", e.getMessage(), request, null);
    }

    /** 고유번호 또는 비밀번호 불일치 */
    @ExceptionHandler(LoginFailedException.class)
    public ResponseEntity<ApiErrorResponse> handleLoginFailed(LoginFailedException e,
                                                              HttpServletRequest request) {
        ApiErrorResponse body = ApiErrorResponse.ofLogin(HttpStatus.UNAUTHORIZED.value(), "LOGIN_FAILED",
                e.getMessage(), request.getRequestURI(), e.getRemainingAttempts(), null);
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(body);
    }

    /** 비밀번호 연속 실패로 잠김 */
    @ExceptionHandler(AccountLockedException.class)
    public ResponseEntity<ApiErrorResponse> handleLocked(AccountLockedException e, HttpServletRequest request) {
        ApiErrorResponse body = ApiErrorResponse.ofLogin(HttpStatus.LOCKED.value(), "ACCOUNT_LOCKED",
                e.getMessage(), request.getRequestURI(), 0, e.getLockedUntil());
        return ResponseEntity.status(HttpStatus.LOCKED).body(body);
    }

    /** 리소스 없음 */
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiErrorResponse> handleNotFound(ResourceNotFoundException e,
                                                           HttpServletRequest request) {
        return build(HttpStatus.NOT_FOUND, "NOT_FOUND", e.getMessage(), request, null);
    }

    /** 존재하지 않는 경로 */
    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ApiErrorResponse> handleNoResource(NoResourceFoundException e,
                                                             HttpServletRequest request) {
        return build(HttpStatus.NOT_FOUND, "NOT_FOUND", "요청한 경로를 찾을 수 없습니다.", request, null);
    }

    /** 지원하지 않는 HTTP 메서드 */
    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ApiErrorResponse> handleMethodNotSupported(HttpRequestMethodNotSupportedException e,
                                                                     HttpServletRequest request) {
        return build(HttpStatus.METHOD_NOT_ALLOWED, "METHOD_NOT_ALLOWED",
                "지원하지 않는 HTTP 메서드입니다: " + e.getMethod(), request, null);
    }

    /** 지원하지 않는 Content-Type */
    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    public ResponseEntity<ApiErrorResponse> handleMediaType(HttpMediaTypeNotSupportedException e,
                                                            HttpServletRequest request) {
        return build(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "UNSUPPORTED_MEDIA_TYPE",
                "Content-Type은 application/json 이어야 합니다.", request, null);
    }

    /** DB 제약 조건 위반 (외래키, CHECK 제약 등) */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiErrorResponse> handleDataIntegrity(DataIntegrityViolationException e,
                                                                HttpServletRequest request) {
        log.warn("데이터 무결성 위반: {}", e.getMostSpecificCause().getMessage());
        return build(HttpStatus.CONFLICT, "DATA_INTEGRITY_VIOLATION",
                "데이터 제약 조건에 맞지 않아 처리할 수 없습니다.", request, null);
    }

    /** 그 밖의 예상하지 못한 오류 */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiErrorResponse> handleUnexpected(Exception e, HttpServletRequest request) {
        log.error("처리되지 않은 예외 발생: {} {}", request.getMethod(), request.getRequestURI(), e);
        return build(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_SERVER_ERROR",
                "서버 내부 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.", request, null);
    }

    /** 공통 응답 생성 */
    private ResponseEntity<ApiErrorResponse> build(HttpStatus status, String error, String message,
                                                   HttpServletRequest request, List<FieldErrorDetail> details) {
        ApiErrorResponse body = ApiErrorResponse.of(status.value(), error, message, request.getRequestURI(), details);
        return ResponseEntity.status(status).body(body);
    }
}
