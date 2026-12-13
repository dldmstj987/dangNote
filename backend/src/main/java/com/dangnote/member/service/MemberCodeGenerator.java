package com.dangnote.member.service;

import java.security.SecureRandom;

import org.springframework.stereotype.Component;

/**
 * 추측하기 어려운 회원 고유번호를 만든다.
 *
 * <pre>
 * 형식: DN-XXXX-XXXX (예: DN-7K3M-Q9XP)
 * 문자: 헷갈리기 쉬운 0, 1, I, O를 뺀 숫자와 대문자 32종
 * 경우의 수: 32^8 (약 1조 1천억)
 * </pre>
 */
@Component
public class MemberCodeGenerator {

    private static final String ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
    private static final String PREFIX = "DN";
    private static final int BODY_LENGTH = 8;

    private final SecureRandom random = new SecureRandom();

    /** 새 고유번호를 만든다. */
    public String generate() {
        StringBuilder body = new StringBuilder(BODY_LENGTH);
        for (int i = 0; i < BODY_LENGTH; i++) {
            body.append(ALPHABET.charAt(random.nextInt(ALPHABET.length())));
        }
        return format(body.toString());
    }

    /**
     * 사용자가 입력한 고유번호를 표준 형식으로 바꾼다.
     * 소문자, 공백, 하이픈 생략을 허용한다. (예: "dn 7k3m q9xp" -> "DN-7K3M-Q9XP")
     * 형식이 맞지 않으면 대문자로만 바꿔 돌려준다. (조회에 실패하게 된다)
     */
    public String normalize(String input) {
        if (input == null) {
            return "";
        }
        String compact = input.toUpperCase().replaceAll("[^0-9A-Z]", "");
        if (compact.startsWith(PREFIX)) {
            compact = compact.substring(PREFIX.length());
        }
        if (compact.length() != BODY_LENGTH) {
            return input.trim().toUpperCase();
        }
        return format(compact);
    }

    private String format(String body) {
        return PREFIX + "-" + body.substring(0, 4) + "-" + body.substring(4);
    }
}
