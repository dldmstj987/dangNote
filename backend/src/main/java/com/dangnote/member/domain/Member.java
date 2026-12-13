package com.dangnote.member.domain;

import java.time.Duration;
import java.time.LocalDateTime;

import com.dangnote.global.common.BaseTimeEntity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 회원 엔티티 (members 테이블).
 * 고유번호와 4자리 비밀번호로 로그인하며, 연속 실패 시 일정 시간 잠긴다.
 */
@Getter
@Entity
@Table(name = "members")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Member extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** 회원 고유번호 (예: DN-7K3M-Q9XP) */
    @Column(name = "member_code", nullable = false, unique = true, length = 20)
    private String memberCode;

    /** 4자리 비밀번호의 BCrypt 해시 */
    @Column(name = "pin_hash", nullable = false, length = 100)
    private String pinHash;

    /** 표시 이름 (선택) */
    @Column(name = "nickname", length = 30)
    private String nickname;

    /** 연속 로그인 실패 횟수 */
    @Column(name = "failed_attempts", nullable = false)
    private int failedAttempts;

    /** 잠금 해제 시각 (잠겨 있지 않으면 null) */
    @Column(name = "locked_until")
    private LocalDateTime lockedUntil;

    public Member(String memberCode, String pinHash, String nickname) {
        this.memberCode = memberCode;
        this.pinHash = pinHash;
        this.nickname = nickname;
        this.failedAttempts = 0;
    }

    /** 지금 잠겨 있는지 */
    public boolean isLocked(LocalDateTime now) {
        return lockedUntil != null && lockedUntil.isAfter(now);
    }

    /**
     * 로그인 실패를 기록한다.
     * 실패 횟수가 최대치에 도달하면 잠그고 실패 횟수를 초기화한다.
     *
     * @return 이번 실패로 잠겼으면 true
     */
    public boolean recordFailure(int maxAttempts, Duration lockDuration, LocalDateTime now) {
        // 이전 잠금이 끝난 뒤의 첫 실패라면 잠금 정보를 정리한다
        if (lockedUntil != null && !lockedUntil.isAfter(now)) {
            lockedUntil = null;
        }
        failedAttempts++;
        if (failedAttempts >= maxAttempts) {
            lockedUntil = now.plus(lockDuration);
            failedAttempts = 0;
            return true;
        }
        return false;
    }

    /** 로그인 성공 시 실패 기록과 잠금을 초기화한다. */
    public void recordSuccess() {
        failedAttempts = 0;
        lockedUntil = null;
    }
}
