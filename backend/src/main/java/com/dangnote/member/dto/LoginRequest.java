package com.dangnote.member.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * 로그인 요청.
 *
 * @param memberCode 회원 고유번호 (대소문자, 하이픈 생략 허용)
 * @param pin        4자리 숫자 비밀번호
 */
public record LoginRequest(
        @NotBlank(message = "고유번호를 입력해 주세요.")
        @Size(max = 30, message = "고유번호 형식이 올바르지 않습니다.")
        String memberCode,

        @NotBlank(message = "비밀번호를 입력해 주세요.")
        @Pattern(regexp = "\\d{4}", message = "비밀번호는 숫자 4자리로 입력해 주세요.")
        String pin
) {
}
