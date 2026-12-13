package com.dangnote.glucose.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dangnote.global.common.DateRange;
import com.dangnote.global.exception.ResourceNotFoundException;
import com.dangnote.glucose.domain.GlucoseLog;
import com.dangnote.glucose.domain.StatusFlag;
import com.dangnote.glucose.dto.GlucoseLogRequest;
import com.dangnote.glucose.dto.GlucoseLogResponse;
import com.dangnote.glucose.repository.GlucoseLogRepository;
import com.dangnote.meal.domain.MealLog;
import com.dangnote.meal.repository.MealLogRepository;
import com.dangnote.member.repository.MemberRepository;

import lombok.RequiredArgsConstructor;

/**
 * 혈당 기록 비즈니스 로직.
 * 저장/수정 시 판정 결과(statusFlag)를 항상 서버에서 다시 계산한다.
 * 모든 작업은 로그인한 회원 본인의 기록으로만 한정되며, 식단 연결도 본인 식단만 가능하다.
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class GlucoseLogService {

    private final GlucoseLogRepository glucoseLogRepository;
    private final MealLogRepository mealLogRepository;
    private final MemberRepository memberRepository;
    private final GlucoseStatusEvaluator statusEvaluator;

    /** 혈당 기록을 등록한다. */
    @Transactional
    public GlucoseLogResponse create(Long memberId, GlucoseLogRequest request) {
        MealLog mealLog = findMealLogOrNull(memberId, request.mealLogId());
        StatusFlag statusFlag = statusEvaluator.evaluate(request.timingType(), request.glucoseValue());

        GlucoseLog glucoseLog = GlucoseLog.builder()
                .member(memberRepository.getReferenceById(memberId))
                .measuredDate(request.measuredDate())
                .measuredTime(request.measuredTime())
                .timingType(request.timingType())
                .glucoseValue(request.glucoseValue())
                .statusFlag(statusFlag)
                .mealLog(mealLog)
                .note(normalize(request.note()))
                .build();

        return GlucoseLogResponse.from(glucoseLogRepository.save(glucoseLog));
    }

    /** 기간 내 혈당 기록을 조회한다. */
    public List<GlucoseLogResponse> findByPeriod(Long memberId, DateRange range) {
        return glucoseLogRepository.findAllInRangeWithMeal(memberId, range.startDate(), range.endDate())
                .stream()
                .map(GlucoseLogResponse::from)
                .toList();
    }

    /** 혈당 기록을 수정한다. 수치나 측정 시점이 바뀔 수 있으므로 판정을 다시 수행한다. */
    @Transactional
    public GlucoseLogResponse update(Long memberId, Long id, GlucoseLogRequest request) {
        GlucoseLog glucoseLog = glucoseLogRepository.findByIdAndMember_Id(id, memberId)
                .orElseThrow(() -> notFound(id));

        MealLog mealLog = findMealLogOrNull(memberId, request.mealLogId());
        StatusFlag statusFlag = statusEvaluator.evaluate(request.timingType(), request.glucoseValue());

        glucoseLog.update(
                request.measuredDate(),
                request.measuredTime(),
                request.timingType(),
                request.glucoseValue(),
                statusFlag,
                mealLog,
                normalize(request.note())
        );
        // 변경 감지로 저장되지만, 응답의 updatedAt을 채우기 위해 즉시 반영한다
        glucoseLogRepository.flush();
        return GlucoseLogResponse.from(glucoseLog);
    }

    /** 혈당 기록을 삭제한다. */
    @Transactional
    public void delete(Long memberId, Long id) {
        if (!glucoseLogRepository.existsByIdAndMember_Id(id, memberId)) {
            throw notFound(id);
        }
        glucoseLogRepository.deleteById(id);
    }

    /** 식단 ID가 주어지면 본인 식단인지 확인해 엔티티를 돌려준다. */
    private MealLog findMealLogOrNull(Long memberId, Long mealLogId) {
        if (mealLogId == null) {
            return null;
        }
        return mealLogRepository.findByIdAndMember_Id(mealLogId, memberId)
                .orElseThrow(() -> new ResourceNotFoundException("연결할 식단 기록을 찾을 수 없습니다. mealLogId=" + mealLogId));
    }

    private ResourceNotFoundException notFound(Long id) {
        return new ResourceNotFoundException("혈당 기록을 찾을 수 없습니다. id=" + id);
    }

    /** 공백뿐인 문자열은 null로 저장한다. */
    private String normalize(String text) {
        return (text == null || text.isBlank()) ? null : text.trim();
    }
}
