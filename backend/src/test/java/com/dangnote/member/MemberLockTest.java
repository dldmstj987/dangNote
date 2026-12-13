package com.dangnote.member;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.time.LocalDateTime;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.dangnote.member.domain.Member;
import com.dangnote.member.service.MemberCodeGenerator;

/**
 * 로그인 잠금 규칙과 고유번호 형식 단위 테스트.
 */
class MemberLockTest {

    private static final int MAX = 5;
    private static final Duration LOCK = Duration.ofMinutes(10);
    private final LocalDateTime now = LocalDateTime.of(2026, 12, 13, 9, 0);

    @Test
    @DisplayName("4번 틀려도 잠기지 않고 5번째에 10분 잠긴다")
    void locksOnFifthFailure() {
        Member member = new Member("DN-AAAA-BBBB", "hash", null);
        for (int i = 1; i <= 4; i++) {
            assertThat(member.recordFailure(MAX, LOCK, now)).isFalse();
            assertThat(member.isLocked(now)).isFalse();
        }
        assertThat(member.getFailedAttempts()).isEqualTo(4);

        assertThat(member.recordFailure(MAX, LOCK, now)).isTrue();
        assertThat(member.isLocked(now)).isTrue();
        assertThat(member.isLocked(now.plusMinutes(9).plusSeconds(59))).isTrue();
        assertThat(member.isLocked(now.plusMinutes(10))).isFalse();
    }

    @Test
    @DisplayName("성공하면 실패 횟수가 초기화된다")
    void successResetsCount() {
        Member member = new Member("DN-AAAA-BBBB", "hash", null);
        member.recordFailure(MAX, LOCK, now);
        member.recordFailure(MAX, LOCK, now);
        member.recordSuccess();
        assertThat(member.getFailedAttempts()).isZero();
        assertThat(member.getLockedUntil()).isNull();
    }

    @Test
    @DisplayName("잠금이 풀린 뒤에는 다시 5번의 기회가 있다")
    void freshAttemptsAfterUnlock() {
        Member member = new Member("DN-AAAA-BBBB", "hash", null);
        for (int i = 0; i < 5; i++) {
            member.recordFailure(MAX, LOCK, now);
        }
        LocalDateTime later = now.plusMinutes(11);
        assertThat(member.recordFailure(MAX, LOCK, later)).isFalse();
        assertThat(member.getFailedAttempts()).isEqualTo(1);
        assertThat(member.getLockedUntil()).isNull();
    }

    @Test
    @DisplayName("고유번호는 DN-XXXX-XXXX 형식이고 입력은 표준 형식으로 바뀐다")
    void codeFormat() {
        MemberCodeGenerator generator = new MemberCodeGenerator();
        for (int i = 0; i < 200; i++) {
            assertThat(generator.generate()).matches("DN-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}");
        }
        assertThat(generator.normalize("dn 7k3m q9xp")).isEqualTo("DN-7K3M-Q9XP");
        assertThat(generator.normalize("7K3MQ9XP")).isEqualTo("DN-7K3M-Q9XP");
        assertThat(generator.normalize(" DN-7K3M-Q9XP ")).isEqualTo("DN-7K3M-Q9XP");
    }
}
