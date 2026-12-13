package com.dangnote.meal.domain;

import java.time.LocalDate;
import java.time.LocalTime;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.dangnote.global.common.BaseTimeEntity;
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
 * 식단 기록 엔티티 (meal_logs 테이블).
 */
@Getter
@Entity
@Table(name = "meal_logs")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class MealLog extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** 기록한 회원 (변경 불가) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id", nullable = false, updatable = false)
    private Member member;

    /** 식사 날짜 */
    @Column(name = "meal_date", nullable = false)
    private LocalDate mealDate;

    /** 식사 시간 */
    @Column(name = "meal_time", nullable = false)
    private LocalTime mealTime;

    /**
     * 식사 구분.
     * Hibernate 6는 MySQL에서 enum 문자열 매핑을 ENUM 컬럼으로 간주하므로
     * VARCHAR 컬럼과 일치하도록 JDBC 타입을 명시한다.
     */
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "meal_type", nullable = false, length = 20)
    private MealType mealType;

    /** 식단 메뉴 내용 */
    @Column(name = "menu_text", nullable = false, length = 500)
    private String menuText;

    /** 탄수화물 수준 */
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "carb_level", nullable = false, length = 20)
    private CarbLevel carbLevel;

    /** 추가 메모 */
    @Column(name = "memo", length = 500)
    private String memo;

    @Builder
    private MealLog(Member member, LocalDate mealDate, LocalTime mealTime, MealType mealType,
                    String menuText, CarbLevel carbLevel, String memo) {
        this.member = member;
        this.mealDate = mealDate;
        this.mealTime = mealTime;
        this.mealType = mealType;
        this.menuText = menuText;
        this.carbLevel = (carbLevel != null) ? carbLevel : CarbLevel.MEDIUM;
        this.memo = memo;
    }

    /** 식단 내용을 수정한다. 탄수화물 수준이 비어 있으면 기본값 MEDIUM을 적용한다. */
    public void update(LocalDate mealDate, LocalTime mealTime, MealType mealType,
                       String menuText, CarbLevel carbLevel, String memo) {
        this.mealDate = mealDate;
        this.mealTime = mealTime;
        this.mealType = mealType;
        this.menuText = menuText;
        this.carbLevel = (carbLevel != null) ? carbLevel : CarbLevel.MEDIUM;
        this.memo = memo;
    }
}
