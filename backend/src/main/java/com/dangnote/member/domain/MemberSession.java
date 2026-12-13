package com.dangnote.member.domain;

import java.time.Duration;
import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 로그인 세션 엔티티 (member_sessions 테이블).
 * 클라이언트에는 토큰 원문을 주고, 서버에는 SHA-256 해시만 저장한다.
 */
@Getter
@Entity
@Table(name = "member_sessions")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class MemberSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    /** 토큰 SHA-256 해시 (16진수 64자) */
    @Column(name = "token_hash", nullable = false, unique = true, length = 64, columnDefinition = "CHAR(64)")
    private String tokenHash;

    /** 만료 시각 */
    @Column(name = "expires_at", nullable = false)
    private LocalDateTime expiresAt;

    /** 마지막 사용 시각 */
    @Column(name = "last_used_at", nullable = false)
    private LocalDateTime lastUsedAt;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public MemberSession(Member member, String tokenHash, LocalDateTime now, Duration lifetime) {
        this.member = member;
        this.tokenHash = tokenHash;
        this.lastUsedAt = now;
        this.expiresAt = now.plus(lifetime);
    }

    /** 만료되었는지 */
    public boolean isExpired(LocalDateTime now) {
        return !expiresAt.isAfter(now);
    }

    /**
     * 사용 기록을 남기고, 남은 기간이 절반 이하이면 만료 시각을 연장한다.
     * (요청마다 DB에 쓰지 않도록 연장은 가끔만 일어난다)
     *
     * @return 값이 바뀌었으면 true
     */
    public boolean touch(LocalDateTime now, Duration lifetime) {
        boolean changed = false;
        if (Duration.between(now, expiresAt).compareTo(lifetime.dividedBy(2)) < 0) {
            expiresAt = now.plus(lifetime);
            changed = true;
        }
        if (Duration.between(lastUsedAt, now).toMinutes() >= 10) {
            lastUsedAt = now;
            changed = true;
        }
        return changed;
    }
}
