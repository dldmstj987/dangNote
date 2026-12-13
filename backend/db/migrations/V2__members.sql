-- =========================================================
-- V2: 회원 기능 추가 (회원 기능 이전에 만든 DB를 갱신할 때 한 번 실행)
-- - members, member_sessions 테이블 추가
-- - meal_logs, glucose_logs에 member_id 추가
--
-- 주의: 기존 기록은 주인(회원)이 없으므로 모두 삭제한다.
--       실제 기록이 있다면 실행 전에 백업해 두어야 한다.
-- =========================================================
USE glucose_diet_db;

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
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '회원';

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
    CONSTRAINT fk_member_sessions_member FOREIGN KEY (member_id) REFERENCES members (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '로그인 세션';

-- 주인이 없는 기존 기록 삭제 (혈당이 식단을 참조하므로 혈당부터)
DELETE FROM glucose_logs;
DELETE FROM meal_logs;

ALTER TABLE meal_logs
    ADD COLUMN member_id BIGINT NOT NULL COMMENT '회원 ID' AFTER id,
    DROP INDEX idx_meal_logs_meal_date,
    ADD KEY idx_meal_logs_member_date (member_id, meal_date, meal_time),
    ADD CONSTRAINT fk_meal_logs_member FOREIGN KEY (member_id) REFERENCES members (id) ON DELETE CASCADE;

ALTER TABLE glucose_logs
    ADD COLUMN member_id BIGINT NOT NULL COMMENT '회원 ID' AFTER id,
    DROP INDEX idx_glucose_logs_measured_date,
    ADD KEY idx_glucose_logs_member_date (member_id, measured_date, measured_time),
    ADD CONSTRAINT fk_glucose_logs_member FOREIGN KEY (member_id) REFERENCES members (id) ON DELETE CASCADE;
