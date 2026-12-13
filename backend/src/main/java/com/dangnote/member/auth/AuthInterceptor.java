package com.dangnote.member.auth;

import org.springframework.stereotype.Component;
import org.springframework.web.cors.CorsUtils;
import org.springframework.web.servlet.HandlerInterceptor;

import com.dangnote.member.service.AuthService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

/**
 * /api/** 요청의 Authorization: Bearer 토큰을 확인하고 회원 ID를 요청 속성에 담는다.
 * 토큰이 없거나 유효하지 않으면 UnauthorizedException(401)을 던진다.
 */
@Component
@RequiredArgsConstructor
public class AuthInterceptor implements HandlerInterceptor {

    /** 회원 ID를 담는 요청 속성 이름 */
    public static final String MEMBER_ID_ATTRIBUTE = "dangnote.memberId";

    private static final String BEARER_PREFIX = "Bearer ";

    private final AuthService authService;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        // CORS 사전 요청(OPTIONS)에는 토큰이 실리지 않으므로 통과시킨다
        if (CorsUtils.isPreFlightRequest(request)) {
            return true;
        }
        Long memberId = authService.authenticate(extractToken(request));
        request.setAttribute(MEMBER_ID_ATTRIBUTE, memberId);
        return true;
    }

    /** Authorization 헤더에서 토큰을 꺼낸다. 없으면 null. */
    public static String extractToken(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith(BEARER_PREFIX)) {
            return null;
        }
        return header.substring(BEARER_PREFIX.length()).trim();
    }
}
