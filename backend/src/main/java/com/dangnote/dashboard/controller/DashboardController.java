package com.dangnote.dashboard.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.dangnote.dashboard.dto.DashboardSummaryResponse;
import com.dangnote.dashboard.service.DashboardService;
import com.dangnote.member.auth.LoginMember;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;

/**
 * 대시보드 요약 API.
 */
@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    /**
     * 최근 N일 혈당 요약.
     * days 범위를 벗어나면 스프링 메서드 검증에 의해 400 응답이 반환된다.
     */
    @GetMapping("/summary")
    public DashboardSummaryResponse summary(
            @LoginMember Long memberId,
            @RequestParam(name = "days", defaultValue = "7")
            @Min(value = 1, message = "days는 1 이상이어야 합니다.")
            @Max(value = 90, message = "days는 90 이하여야 합니다.") int days) {
        return dashboardService.getSummary(memberId, days);
    }
}
