package com.dangnote.member.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * 회원 가입 요청. 고유번호는 서버가 발급한다.
 *
 * @param pin      4자리 숫자 비밀번호
 * @param nickname 표시 이름 (선택)
 */
public record SignupRequest(
        @NotBlank(message = "비밀번호를 입력해 주세요.")
        @Pattern(regexp = "\\d{4}", message = "비밀번호는 숫자 4자리로 입력해 주세요.")
        String pin,

        @Size(max = 30, message = "이름은 30자 이하로 입력해 주세요.")
        String nickname
) {
}
