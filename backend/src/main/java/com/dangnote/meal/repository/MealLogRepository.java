package com.dangnote.meal.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.dangnote.meal.domain.MealLog;

/**
 * 식단 기록 저장소. 모든 조회는 회원 ID로 범위를 한정한다.
 */
public interface MealLogRepository extends JpaRepository<MealLog, Long> {

    /** 회원의 기간 내 식단을 날짜, 시간 오름차순으로 조회한다. */
    List<MealLog> findByMember_IdAndMealDateBetweenOrderByMealDateAscMealTimeAsc(
            Long memberId, LocalDate startDate, LocalDate endDate);

    /** 회원 본인의 식단 한 건 */
    Optional<MealLog> findByIdAndMember_Id(Long id, Long memberId);

    boolean existsByIdAndMember_Id(Long id, Long memberId);

    /** 회원의 식단을 모두 삭제한다. (샘플 데이터 초기화용) */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("delete from MealLog m where m.member.id = :memberId")
    int deleteAllByMemberId(@Param("memberId") Long memberId);
}
