package com.dangnote.global.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * 전역 CORS 설정.
 * 기본값으로 프론트엔드 개발 서버(http://localhost:5173)의 호출을 허용한다.
 */
@Configuration
public class WebCorsConfig implements WebMvcConfigurer {

    /** 허용할 오리진 목록 (app.cors.allowed-origins, 쉼표 구분) */
    private final String[] allowedOrigins;

    public WebCorsConfig(@Value("${app.cors.allowed-origins:http://localhost:5173}") String[] allowedOrigins) {
        this.allowedOrigins = allowedOrigins;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(allowedOrigins)
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .exposedHeaders("Location")
                .allowCredentials(true)
                // 사전 요청(preflight) 결과를 1시간 동안 캐시한다
                .maxAge(3600);
    }
}
