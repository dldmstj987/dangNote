-- =========================================================
-- 당노트(DangNote) 혈당/식단 기록 데이터베이스 스키마
-- 대상: MySQL 8.0 이상 (CHECK 제약은 8.0.16 이상에서 강제됨)
-- 실행: mysql -u root -p < db/schema.sql
-- =========================================================

-- 데이터베이스 생성 (utf8mb4 인코딩)
CREATE DATABASE IF NOT EXISTS glucose_diet_db
    DEFAULT CHARACTER SET utf8mb4
    DEFAULT COLLATE utf8mb4_0900_ai_ci;

USE glucose_diet_db;

-- ---------------------------------------------------------
-- 식단 기록 테이블
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS meal_logs (
    id          BIGINT       NOT NULL AUTO_INCREMENT COMMENT '식단 기록 ID',
    meal_date   DATE         NOT NULL COMMENT '식사 날짜',
    meal_time   TIME         NOT NULL COMMENT '식사 시간',
    meal_type   VARCHAR(20)  NOT NULL COMMENT '식사 구분 (BREAKFAST, LUNCH, DINNER, SNACK)',
    menu_text   VARCHAR(500) NOT NULL COMMENT '식단 메뉴 내용',
    carb_level  VARCHAR(20)  NOT NULL DEFAULT 'MEDIUM' COMMENT '탄수화물 수준 (LOW, MEDIUM, HIGH)',
    memo        VARCHAR(500) NULL COMMENT '추가 메모',
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성 일시',
    updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정 일시',
    PRIMARY KEY (id),
    KEY idx_meal_logs_meal_date (meal_date, meal_time),
    CONSTRAINT chk_meal_logs_meal_type CHECK (meal_type IN ('BREAKFAST', 'LUNCH', 'DINNER', 'SNACK')),
    CONSTRAINT chk_meal_logs_carb_level CHECK (carb_level IN ('LOW', 'MEDIUM', 'HIGH'))
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci
  COMMENT = '식단 기록';

-- ---------------------------------------------------------
-- 혈당 기록 테이블
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS glucose_logs (
    id             BIGINT       NOT NULL AUTO_INCREMENT COMMENT '혈당 기록 ID',
    measured_date  DATE         NOT NULL COMMENT '측정 날짜',
    measured_time  TIME         NOT NULL COMMENT '측정 시간',
    timing_type    VARCHAR(30)  NOT NULL COMMENT '측정 시점 (FASTING, POST_BREAKFAST_2H, POST_LUNCH_2H, POST_DINNER_2H, BEDTIME)',
    glucose_value  INT          NOT NULL COMMENT '혈당 수치 (mg/dL)',
    status_flag    VARCHAR(20)  NOT NULL COMMENT '판정 결과 (NORMAL, CAUTION, SPIKE)',
    meal_log_id    BIGINT       NULL COMMENT '연결된 식단 기록 ID',
    note           VARCHAR(500) NULL COMMENT '컨디션 및 운동 메모',
    created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성 일시',
    updated_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정 일시',
    PRIMARY KEY (id),
    KEY idx_glucose_logs_measured_date (measured_date, measured_time),
    KEY idx_glucose_logs_status_flag (status_flag),
    KEY idx_glucose_logs_meal_log_id (meal_log_id),
    CONSTRAINT fk_glucose_logs_meal_log
        FOREIGN KEY (meal_log_id) REFERENCES meal_logs (id)
        ON DELETE SET NULL,
    CONSTRAINT chk_glucose_logs_timing_type CHECK (timing_type IN
        ('FASTING', 'POST_BREAKFAST_2H', 'POST_LUNCH_2H', 'POST_DINNER_2H', 'BEDTIME')),
    CONSTRAINT chk_glucose_logs_status_flag CHECK (status_flag IN ('NORMAL', 'CAUTION', 'SPIKE')),
    CONSTRAINT chk_glucose_logs_value CHECK (glucose_value BETWEEN 20 AND 600)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci
  COMMENT = '혈당 기록';
