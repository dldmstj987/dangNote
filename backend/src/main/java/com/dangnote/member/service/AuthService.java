package com.dangnote.member.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dangnote.global.exception.AccountLockedException;
import com.dangnote.global.exception.LoginFailedException;
import com.dangnote.global.exception.ResourceNotFoundException;
import com.dangnote.global.exception.UnauthorizedException;
import com.dangnote.member.domain.Member;
import com.dangnote.member.domain.MemberSession;
import com.dangnote.member.dto.AuthResponse;
import com.dangnote.member.dto.LoginRequest;
import com.dangnote.member.dto.MemberResponse;
import com.dangnote.member.dto.SignupRequest;
import com.dangnote.member.repository.MemberRepository;
import com.dangnote.member.repository.MemberSessionRepository;

/**
 * 회원 가입, 로그인, 로그인 유지(토큰), 로그아웃을 처리한다.
 *
 * <ul>
 *   <li>비밀번호는 BCrypt 해시로만 저장한다.</li>
 *   <li>비밀번호를 연속 maxAttempts번 틀리면 lockMinutes분 동안 로그인을 막는다.</li>
 *   <li>토큰은 256비트 난수이며 서버에는 SHA-256 해시만 저장한다.</li>
 * </ul>
 */
@Service
@Transactional(readOnly = true)
public class AuthService {

    /** 가입/로그인 실패 메시지 (고유번호 존재 여부를 드러내지 않는다) */
    private static final String LOGIN_FAILED_MESSAGE = "고유번호 또는 비밀번호가 올바르지 않습니다.";

    private final MemberRepository memberRepository;
    private final MemberSessionRepository sessionRepository;
    private final MemberCodeGenerator codeGenerator;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private final SecureRandom random = new SecureRandom();

    private final int maxAttempts;
    private final Duration lockDuration;
    private final Duration sessionLifetime;

    public AuthService(MemberRepository memberRepository,
                       MemberSessionRepository sessionRepository,
                       MemberCodeGenerator codeGenerator,
                       @Value("${app.auth.max-attempts:5}") int maxAttempts,
                       @Value("${app.auth.lock-minutes:10}") long lockMinutes,
                       @Value("${app.auth.session-days:30}") long sessionDays) {
        this.memberRepository = memberRepository;
        this.sessionRepository = sessionRepository;
        this.codeGenerator = codeGenerator;
        this.maxAttempts = maxAttempts;
        this.lockDuration = Duration.ofMinutes(lockMinutes);
        this.sessionLifetime = Duration.ofDays(sessionDays);
    }

    /** 회원 가입: 고유번호를 발급하고 바로 로그인 상태로 만든다. */
    @Transactional
    public AuthResponse signup(SignupRequest request) {
        String code = issueUniqueCode();
        String nickname = (request.nickname() == null || request.nickname().isBlank())
                ? null : request.nickname().trim();
        Member member = memberRepository.save(new Member(code, passwordEncoder.encode(request.pin()), nickname));
        return createSession(member);
    }

    /**
     * 로그인.
     * 실패 횟수 기록이 예외와 함께 롤백되지 않도록 두 실패 예외는 롤백 대상에서 제외한다.
     */
    @Transactional(noRollbackFor = {LoginFailedException.class, AccountLockedException.class})
    public AuthResponse login(LoginRequest request) {
        LocalDateTime now = LocalDateTime.now();
        String code = codeGenerator.normalize(request.memberCode());
        Member member = memberRepository.findByMemberCode(code)
                .orElseThrow(() -> new LoginFailedException(LOGIN_FAILED_MESSAGE, null));

        if (member.isLocked(now)) {
            throw lockedException(member.getLockedUntil(), now);
        }

        if (!passwordEncoder.matches(request.pin(), member.getPinHash())) {
            boolean lockedNow = member.recordFailure(maxAttempts, lockDuration, now);
            if (lockedNow) {
                throw lockedException(member.getLockedUntil(), now);
            }
            int remaining = maxAttempts - member.getFailedAttempts();
            throw new LoginFailedException(
                    "비밀번호가 올바르지 않습니다. " + remaining + "번 더 틀리면 "
                            + lockDuration.toMinutes() + "분 동안 로그인할 수 없습니다.",
                    remaining);
        }

        member.recordSuccess();
        sessionRepository.deleteExpired(member.getId(), now);
        return createSession(member);
    }

    /**
     * 토큰을 확인하고 회원 ID를 돌려준다. 유효하지 않으면 401.
     * 사용 중인 토큰은 만료가 가까워지면 자동으로 연장된다. (로그인 유지)
     */
    @Transactional
    public Long authenticate(String token) {
        if (token == null || token.isBlank()) {
            throw new UnauthorizedException("로그인이 필요합니다.");
        }
        LocalDateTime now = LocalDateTime.now();
        MemberSession session = sessionRepository.findByTokenHash(hash(token))
                .orElseThrow(() -> new UnauthorizedException("로그인이 만료되었습니다. 다시 로그인해 주세요."));
        if (session.isExpired(now)) {
            sessionRepository.delete(session);
            throw new UnauthorizedException("로그인이 만료되었습니다. 다시 로그인해 주세요.");
        }
        session.touch(now, sessionLifetime);
        return session.getMember().getId();
    }

    /** 로그아웃: 현재 토큰만 무효화한다. */
    @Transactional
    public void logout(String token) {
        if (token != null && !token.isBlank()) {
            sessionRepository.deleteByTokenHash(hash(token));
        }
    }

    /** 내 정보 */
    public MemberResponse me(Long memberId) {
        return memberRepository.findById(memberId)
                .map(MemberResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("회원 정보를 찾을 수 없습니다."));
    }

    /* ----------------------------------------------------------------- */

    /** 중복되지 않는 고유번호 발급 (충돌 확률은 매우 낮지만 확인한다) */
    private String issueUniqueCode() {
        for (int i = 0; i < 10; i++) {
            String code = codeGenerator.generate();
            if (!memberRepository.existsByMemberCode(code)) {
                return code;
            }
        }
        throw new IllegalStateException("고유번호 발급에 실패했습니다.");
    }

    /** 새 토큰을 만들어 세션으로 저장하고 응답을 만든다. */
    private AuthResponse createSession(Member member) {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        MemberSession session = sessionRepository.save(
                new MemberSession(member, hash(token), LocalDateTime.now(), sessionLifetime));
        return new AuthResponse(token, session.getExpiresAt(), MemberResponse.from(member));
    }

    private AccountLockedException lockedException(LocalDateTime lockedUntil, LocalDateTime now) {
        long minutes = Math.max(1, (long) Math.ceil(Duration.between(now, lockedUntil).toSeconds() / 60.0));
        return new AccountLockedException(
                "비밀번호를 " + maxAttempts + "번 틀려 로그인이 잠겼습니다. " + minutes + "분 후에 다시 시도해 주세요.",
                lockedUntil);
    }

    /** 토큰 SHA-256 해시 (16진수) */
    private static String hash(String token) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256을 사용할 수 없습니다.", e);
        }
    }
}
