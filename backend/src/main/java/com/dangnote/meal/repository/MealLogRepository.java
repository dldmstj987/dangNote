package com.dangnote.meal.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.dangnote.meal.domain.MealLog;

/**
 * 식단 기록 저장소.
 */
public interface MealLogRepository extends JpaRepository<MealLog, Long> {

    /** 기간 내 식단을 날짜, 시간 오름차순으로 조회한다. */
    List<MealLog> findByMealDateBetweenOrderByMealDateAscMealTimeAsc(LocalDate startDate, LocalDate endDate);
}
