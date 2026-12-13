package com.dangnote.glucose.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.dangnote.glucose.domain.GlucoseLog;

/**
 * 혈당 기록 저장소.
 */
public interface GlucoseLogRepository extends JpaRepository<GlucoseLog, Long> {

    /**
     * 기간 내 혈당 기록을 연결된 식단과 함께 한 번에 조회한다. (N+1 방지용 fetch join)
     */
    @Query("""
            select g
              from GlucoseLog g
              left join fetch g.mealLog
             where g.measuredDate between :startDate and :endDate
             order by g.measuredDate asc, g.measuredTime asc
            """)
    List<GlucoseLog> findAllInRangeWithMeal(@Param("startDate") LocalDate startDate,
                                            @Param("endDate") LocalDate endDate);

    /**
     * 특정 식단을 참조하는 혈당 기록의 연결을 끊는다.
     * DB의 ON DELETE SET NULL과 동일한 효과를 영속성 컨텍스트 수준에서도 보장하기 위해 사용한다.
     */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("update GlucoseLog g set g.mealLog = null where g.mealLog.id = :mealLogId")
    int detachMealLog(@Param("mealLogId") Long mealLogId);
}
