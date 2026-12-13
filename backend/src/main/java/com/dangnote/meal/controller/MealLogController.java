package com.dangnote.meal.controller;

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
import com.dangnote.meal.dto.MealLogRequest;
import com.dangnote.meal.dto.MealLogResponse;
import com.dangnote.meal.service.MealLogService;
import com.dangnote.member.auth.LoginMember;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/**
 * 식단 기록 API.
 */
@RestController
@RequestMapping("/api/meals")
@RequiredArgsConstructor
public class MealLogController {

    private final MealLogService mealLogService;

    /** 식단 등록 */
    @PostMapping
    public ResponseEntity<MealLogResponse> create(@LoginMember Long memberId, @Valid @RequestBody MealLogRequest request) {
        MealLogResponse response = mealLogService.create(memberId, request);
        return ResponseEntity.created(URI.create("/api/meals/" + response.id())).body(response);
    }

    /**
     * 기간별 식단 조회.
     * 파라미터를 생략하면 오늘을 포함한 최근 7일을 조회한다.
     */
    @GetMapping
    public List<MealLogResponse> findByPeriod(
            @LoginMember Long memberId,
            @RequestParam(name = "startDate", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(name = "endDate", required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return mealLogService.findByPeriod(memberId, DateRange.of(startDate, endDate));
    }

    /** 식단 수정 */
    @PutMapping("/{id}")
    public MealLogResponse update(@LoginMember Long memberId, @PathVariable("id") Long id,
                                  @Valid @RequestBody MealLogRequest request) {
        return mealLogService.update(memberId, id, request);
    }

    /** 식단 삭제 (연결된 혈당 기록은 유지되고 연결만 해제됨) */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@LoginMember Long memberId, @PathVariable("id") Long id) {
        mealLogService.delete(memberId, id);
        return ResponseEntity.noContent().build();
    }
}
