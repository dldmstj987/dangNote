package com.dangnote.glucose.domain;

import java.time.LocalDate;
import java.time.LocalTime;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.dangnote.global.common.BaseTimeEntity;
import com.dangnote.meal.domain.MealLog;
import com.dangnote.member.domain.Member;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 혈당 기록 엔티티 (glucose_logs 테이블).
 */
@Getter
@Entity
@Table(name = "glucose_logs")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class GlucoseLog extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** 기록한 회원 (변경 불가) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id", nullable = false, updatable = false)
    private Member member;

    /** 측정 날짜 */
    @Column(name = "measured_date", nullable = false)
    private LocalDate measuredDate;

    /** 측정 시간 */
    @Column(name = "measured_time", nullable = false)
    private LocalTime measuredTime;

    /** 측정 시점 */
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "timing_type", nullable = false, length = 30)
    private TimingType timingType;

    /** 혈당 수치 (mg/dL) */
    @Column(name = "glucose_value", nullable = false)
    private Integer glucoseValue;

    /** 판정 결과 (서비스 계층에서 자동 계산) */
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "status_flag", nullable = false, length = 20)
    private StatusFlag statusFlag;

    /**
     * 연결된 식단 기록 (선택).
     * 식단 삭제 시 DB 외래키의 ON DELETE SET NULL 규칙에 따라 null이 된다.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meal_log_id")
    private MealLog mealLog;

    /** 컨디션 및 운동 메모 */
    @Column(name = "note", length = 500)
    private String note;

    @Builder
    private GlucoseLog(Member member, LocalDate measuredDate, LocalTime measuredTime, TimingType timingType,
                       Integer glucoseValue, StatusFlag statusFlag, MealLog mealLog, String note) {
        this.member = member;
        this.measuredDate = measuredDate;
        this.measuredTime = measuredTime;
        this.timingType = timingType;
        this.glucoseValue = glucoseValue;
        this.statusFlag = statusFlag;
        this.mealLog = mealLog;
        this.note = note;
    }

    /** 혈당 기록을 수정한다. 판정 결과는 호출 측(서비스)에서 다시 계산해 전달한다. */
    public void update(LocalDate measuredDate, LocalTime measuredTime, TimingType timingType,
                       Integer glucoseValue, StatusFlag statusFlag, MealLog mealLog, String note) {
        this.measuredDate = measuredDate;
        this.measuredTime = measuredTime;
        this.timingType = timingType;
        this.glucoseValue = glucoseValue;
        this.statusFlag = statusFlag;
        this.mealLog = mealLog;
        this.note = note;
    }
}
