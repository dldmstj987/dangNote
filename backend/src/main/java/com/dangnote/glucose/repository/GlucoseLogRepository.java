package com.dangnote.glucose.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.dangnote.glucose.domain.GlucoseLog;

/**
 * 혈당 기록 저장소. 모든 조회는 회원 ID로 범위를 한정한다.
 */
public interface GlucoseLogRepository extends JpaRepository<GlucoseLog, Long> {

    /**
     * 회원의 기간 내 혈당 기록을 연결된 식단과 함께 한 번에 조회한다. (N+1 방지용 fetch join)
     */
    @Query("""
            select g
              from GlucoseLog g
              left join fetch g.mealLog
             where g.member.id = :memberId
               and g.measuredDate between :startDate and :endDate
             order by g.measuredDate asc, g.measuredTime asc
            """)
    List<GlucoseLog> findAllInRangeWithMeal(@Param("memberId") Long memberId,
                                            @Param("startDate") LocalDate startDate,
                                            @Param("endDate") LocalDate endDate);

    /** 회원 본인의 혈당 기록 한 건 */
    Optional<GlucoseLog> findByIdAndMember_Id(Long id, Long memberId);

    boolean existsByIdAndMember_Id(Long id, Long memberId);

    /**
     * 특정 식단을 참조하는 혈당 기록의 연결을 끊는다.
     * DB의 ON DELETE SET NULL과 동일한 효과를 영속성 컨텍스트 수준에서도 보장하기 위해 사용한다.
     */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("update GlucoseLog g set g.mealLog = null where g.mealLog.id = :mealLogId")
    int detachMealLog(@Param("mealLogId") Long mealLogId);

    /** 회원의 혈당 기록을 모두 삭제한다. (샘플 데이터 초기화용) */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("delete from GlucoseLog g where g.member.id = :memberId")
    int deleteAllByMemberId(@Param("memberId") Long memberId);
}
