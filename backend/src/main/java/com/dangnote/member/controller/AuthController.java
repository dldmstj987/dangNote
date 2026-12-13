package com.dangnote.member.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.dangnote.member.auth.AuthInterceptor;
import com.dangnote.member.auth.LoginMember;
import com.dangnote.member.dto.AuthResponse;
import com.dangnote.member.dto.LoginRequest;
import com.dangnote.member.dto.MemberResponse;
import com.dangnote.member.dto.SignupRequest;
import com.dangnote.member.service.AuthService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/**
 * 회원 가입, 로그인, 로그아웃, 내 정보 API.
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    /** 가입: 고유번호를 발급하고 토큰을 돌려준다. */
    @PostMapping("/signup")
    public ResponseEntity<AuthResponse> signup(@Valid @RequestBody SignupRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.signup(request));
    }

    /** 로그인 */
    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    /** 로그아웃 (현재 기기의 토큰만 무효화) */
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest request) {
        authService.logout(AuthInterceptor.extractToken(request));
        return ResponseEntity.noContent().build();
    }

    /** 내 정보 (로그인 유지 확인용) */
    @GetMapping("/me")
    public MemberResponse me(@LoginMember Long memberId) {
        return authService.me(memberId);
    }
}
