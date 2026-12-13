-- =========================================================
-- 당노트(DangNote) 혈당/식단 기록 데이터베이스 스키마
-- 대상: MySQL 8.0 이상 (CHECK 제약은 8.0.16 이상에서 강제됨)
-- 실행: mysql -u root -p < db/schema.sql
-- 기존(회원 기능 이전) DB를 갱신할 때는 db/migrations/V2__members.sql을 실행한다.
-- =========================================================

-- 데이터베이스 생성 (utf8mb4 인코딩)
CREATE DATABASE IF NOT EXISTS glucose_diet_db
    DEFAULT CHARACTER SET utf8mb4
    DEFAULT COLLATE utf8mb4_0900_ai_ci;

USE glucose_diet_db;

-- ---------------------------------------------------------
-- 회원 테이블
-- 고유번호(member_code)와 4자리 비밀번호로 로그인한다.
-- 비밀번호는 BCrypt 해시로만 저장한다.
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS members (
    id               BIGINT       NOT NULL AUTO_INCREMENT COMMENT '회원 ID',
    member_code      VARCHAR(20)  NOT NULL COMMENT '회원 고유번호 (예: DN-7K3M-Q9XP)',
    pin_hash         VARCHAR(100) NOT NULL COMMENT '4자리 비밀번호 BCrypt 해시',
    nickname         VARCHAR(30)  NULL COMMENT '표시 이름',
    failed_attempts  INT          NOT NULL DEFAULT 0 COMMENT '연속 로그인 실패 횟수',
    locked_until     DATETIME     NULL COMMENT '로그인 잠금 해제 시각',
    created_at       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성 일시',
    updated_at       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정 일시',
    PRIMARY KEY (id),
    UNIQUE KEY uk_members_member_code (member_code)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci
  COMMENT = '회원';

-- ---------------------------------------------------------
-- 로그인 세션 테이블 (로그인 유지용 토큰)
-- 토큰 원문은 저장하지 않고 SHA-256 해시만 저장한다.
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS member_sessions (
    id            BIGINT    NOT NULL AUTO_INCREMENT COMMENT '세션 ID',
    member_id     BIGINT    NOT NULL COMMENT '회원 ID',
    token_hash    CHAR(64)  NOT NULL COMMENT '토큰 SHA-256 해시 (16진수)',
    expires_at    DATETIME  NOT NULL COMMENT '만료 시각',
    last_used_at  DATETIME  NOT NULL COMMENT '마지막 사용 시각',
    created_at    DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성 일시',
    PRIMARY KEY (id),
    UNIQUE KEY uk_member_sessions_token_hash (token_hash),
    KEY idx_member_sessions_member_id (member_id),
    CONSTRAINT fk_member_sessions_member
        FOREIGN KEY (member_id) REFERENCES members (id)
        ON DELETE CASCADE
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci
  COMMENT = '로그인 세션';

-- ---------------------------------------------------------
-- 식단 기록 테이블
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS meal_logs (
    id          BIGINT       NOT NULL AUTO_INCREMENT COMMENT '식단 기록 ID',
    member_id   BIGINT       NOT NULL COMMENT '회원 ID',
    meal_date   DATE         NOT NULL COMMENT '식사 날짜',
    meal_time   TIME         NOT NULL COMMENT '식사 시간',
    meal_type   VARCHAR(20)  NOT NULL COMMENT '식사 구분 (BREAKFAST, LUNCH, DINNER, SNACK)',
    menu_text   VARCHAR(500) NOT NULL COMMENT '식단 메뉴 내용',
    carb_level  VARCHAR(20)  NOT NULL DEFAULT 'MEDIUM' COMMENT '탄수화물 수준 (LOW, MEDIUM, HIGH)',
    memo        VARCHAR(500) NULL COMMENT '추가 메모',
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성 일시',
    updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정 일시',
    PRIMARY KEY (id),
    KEY idx_meal_logs_member_date (member_id, meal_date, meal_time),
    CONSTRAINT fk_meal_logs_member
        FOREIGN KEY (member_id) REFERENCES members (id)
        ON DELETE CASCADE,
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
    member_id      BIGINT       NOT NULL COMMENT '회원 ID',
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
    KEY idx_glucose_logs_member_date (member_id, measured_date, measured_time),
    KEY idx_glucose_logs_status_flag (status_flag),
    KEY idx_glucose_logs_meal_log_id (meal_log_id),
    CONSTRAINT fk_glucose_logs_member
        FOREIGN KEY (member_id) REFERENCES members (id)
        ON DELETE CASCADE,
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
