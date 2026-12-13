package com.dangnote.member.dto;

import java.time.LocalDateTime;

import com.dangnote.member.domain.Member;

/**
 * 회원 정보 응답. (비밀번호 해시와 잠금 정보는 내보내지 않는다)
 */
public record MemberResponse(
        String memberCode,
        String nickname,
        LocalDateTime createdAt
) {

    public static MemberResponse from(Member member) {
        return new MemberResponse(member.getMemberCode(), member.getNickname(), member.getCreatedAt());
    }
}
