package com.dangnote.member.dto;

import java.time.LocalDateTime;

/**
 * 가입/로그인 성공 응답.
 *
 * @param token     이후 요청의 Authorization: Bearer 헤더에 넣을 토큰
 * @param expiresAt 토큰 만료 시각 (사용할수록 자동 연장)
 * @param member    회원 정보
 */
public record AuthResponse(
        String token,
        LocalDateTime expiresAt,
        MemberResponse member
) {
}
