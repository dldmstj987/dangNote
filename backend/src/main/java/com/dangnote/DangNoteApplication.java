package com.dangnote;

import java.util.TimeZone;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 당노트(DangNote) 혈당/식단 기록 백엔드 애플리케이션 진입점.
 */
@SpringBootApplication
public class DangNoteApplication {

    public static void main(String[] args) {
        // 날짜 계산(오늘, 최근 N일)이 서버 위치와 무관하게 한국 시간 기준으로 동작하도록 고정한다
        TimeZone.setDefault(TimeZone.getTimeZone("Asia/Seoul"));
        SpringApplication.run(DangNoteApplication.class, args);
    }
}
