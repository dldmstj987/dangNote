package com.dangnote.member.repository;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.dangnote.member.domain.MemberSession;

/**
 * 로그인 세션 저장소.
 */
public interface MemberSessionRepository extends JpaRepository<MemberSession, Long> {

    Optional<MemberSession> findByTokenHash(String tokenHash);

    /** 토큰 해시로 세션을 삭제한다. (로그아웃) */
    @Modifying
    @Query("delete from MemberSession s where s.tokenHash = :tokenHash")
    int deleteByTokenHash(@Param("tokenHash") String tokenHash);

    /** 특정 회원의 만료된 세션을 정리한다. */
    @Modifying
    @Query("delete from MemberSession s where s.member.id = :memberId and s.expiresAt <= :now")
    int deleteExpired(@Param("memberId") Long memberId, @Param("now") LocalDateTime now);
}
