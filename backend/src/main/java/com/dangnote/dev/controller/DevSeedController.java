package com.dangnote.dev.controller;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.dangnote.dev.dto.SeedResponse;
import com.dangnote.dev.service.DevSeedService;
import com.dangnote.member.auth.LoginMember;

import lombok.RequiredArgsConstructor;

/**
 * 개발/테스트용 샘플 데이터 API.
 * app.dev-seed.enabled=false 이면 이 컨트롤러는 등록되지 않는다.
 */
@RestController
@RequestMapping("/api/dev")
@RequiredArgsConstructor
@ConditionalOnProperty(prefix = "app.dev-seed", name = "enabled", havingValue = "true", matchIfMissing = true)
public class DevSeedController {

    private final DevSeedService devSeedService;

    /**
     * 로그인한 회원의 기록으로 최근 7일 샘플 데이터를 생성한다.
     *
     * @param reset true면 본인의 기존 기록을 모두 삭제한 뒤 생성 (기본값 false)
     */
    @PostMapping("/seed")
    public ResponseEntity<SeedResponse> seed(
            @LoginMember Long memberId,
            @RequestParam(name = "reset", defaultValue = "false") boolean reset) {
        return ResponseEntity.status(HttpStatus.CREATED).body(devSeedService.seed(memberId, reset));
    }
}
