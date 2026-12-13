package com.dangnote.glucose.controller;

import java.net.URI;
import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.dangnote.global.common.DateRange;
import com.dangnote.glucose.dto.GlucoseLogRequest;
import com.dangnote.glucose.dto.GlucoseLogResponse;
import com.dangnote.glucose.service.GlucoseLogService;
import com.dangnote.member.auth.LoginMember;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/**
 * 혈당 기록 API.
 */
@RestController
@RequestMapping("/api/glucose")
@RequiredArgsConstructor
public class GlucoseLogController {

    private final GlucoseLogService glucoseLogService;

    /** 혈당 등록 (statusFlag는 서버에서 자동 판정) */
    @PostMapping
    public ResponseEntity<GlucoseLogResponse> create(@LoginMember Long memberId, @Valid @RequestBody GlucoseLogRequest request) {
        GlucoseLogResponse response = glucoseLogService.create(memberId, request);
        return ResponseEntity.created(URI.create("/api/glucose/" + response.id())).body(response);
    }

    /**
     * 기간별 혈당 조회.
     * 파라미터를 생략하면 오늘을 포함한 최근 7일을 조회한다.
     */
    @GetMapping
    public List<GlucoseLogResponse> findByPeriod(
            @LoginMember Long memberId,
            @RequestParam(name = "startDate", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(name = "endDate", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return glucoseLogService.findByPeriod(memberId, DateRange.of(startDate, endDate));
    }

    /** 혈당 수정 (statusFlag 재판정) */
    @PutMapping("/{id}")
    public GlucoseLogResponse update(@LoginMember Long memberId, @PathVariable("id") Long id,
                                     @Valid @RequestBody GlucoseLogRequest request) {
        return glucoseLogService.update(memberId, id, request);
    }

    /** 혈당 삭제 */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@LoginMember Long memberId, @PathVariable("id") Long id) {
        glucoseLogService.delete(memberId, id);
        return ResponseEntity.noContent().build();
    }
}
