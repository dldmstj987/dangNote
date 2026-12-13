package com.dangnote.meal.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dangnote.global.common.DateRange;
import com.dangnote.global.exception.ResourceNotFoundException;
import com.dangnote.glucose.repository.GlucoseLogRepository;
import com.dangnote.meal.domain.MealLog;
import com.dangnote.meal.dto.MealLogRequest;
import com.dangnote.meal.dto.MealLogResponse;
import com.dangnote.meal.repository.MealLogRepository;
import com.dangnote.member.repository.MemberRepository;

import lombok.RequiredArgsConstructor;

/**
 * 식단 기록 비즈니스 로직.
 * 모든 작업은 로그인한 회원 본인의 기록으로만 한정된다.
 * 다른 회원의 기록은 존재하지 않는 것처럼 404로 응답한다.
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MealLogService {

    private final MealLogRepository mealLogRepository;
    private final GlucoseLogRepository glucoseLogRepository;
    private final MemberRepository memberRepository;

    /** 식단을 등록한다. */
    @Transactional
    public MealLogResponse create(Long memberId, MealLogRequest request) {
        MealLog mealLog = MealLog.builder()
                .member(memberRepository.getReferenceById(memberId))
                .mealDate(request.mealDate())
                .mealTime(request.mealTime())
                .mealType(request.mealType())
                .menuText(request.menuText().trim())
                .carbLevel(request.carbLevel())
                .memo(normalize(request.memo()))
                .build();
        return MealLogResponse.from(mealLogRepository.save(mealLog));
    }

    /** 기간 내 식단을 조회한다. */
    public List<MealLogResponse> findByPeriod(Long memberId, DateRange range) {
        return mealLogRepository
                .findByMember_IdAndMealDateBetweenOrderByMealDateAscMealTimeAsc(
                        memberId, range.startDate(), range.endDate())
                .stream()
                .map(MealLogResponse::from)
                .toList();
    }

    /** 식단을 수정한다. */
    @Transactional
    public MealLogResponse update(Long memberId, Long id, MealLogRequest request) {
        MealLog mealLog = mealLogRepository.findByIdAndMember_Id(id, memberId)
                .orElseThrow(() -> notFound(id));
        mealLog.update(
                request.mealDate(),
                request.mealTime(),
                request.mealType(),
                request.menuText().trim(),
                request.carbLevel(),
                normalize(request.memo())
        );
        // 응답의 updatedAt을 채우기 위해 즉시 반영한다
        mealLogRepository.flush();
        return MealLogResponse.from(mealLog);
    }

    /**
     * 식단을 삭제한다.
     * 이 식단과 연결된 혈당 기록은 삭제하지 않고 연결(meal_log_id)만 해제한다.
     */
    @Transactional
    public void delete(Long memberId, Long id) {
        if (!mealLogRepository.existsByIdAndMember_Id(id, memberId)) {
            throw notFound(id);
        }
        // DB의 ON DELETE SET NULL과 같은 동작을 명시적으로 먼저 수행해 영속성 컨텍스트와 상태를 맞춘다
        glucoseLogRepository.detachMealLog(id);
        mealLogRepository.deleteById(id);
    }

    private ResourceNotFoundException notFound(Long id) {
        return new ResourceNotFoundException("식단 기록을 찾을 수 없습니다. id=" + id);
    }

    /** 공백뿐인 문자열은 null로 저장한다. */
    private String normalize(String text) {
        return (text == null || text.isBlank()) ? null : text.trim();
    }
}
