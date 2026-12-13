package com.dangnote.dev.service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dangnote.dev.dto.SeedResponse;
import com.dangnote.glucose.domain.GlucoseLog;
import com.dangnote.glucose.domain.TimingType;
import com.dangnote.glucose.repository.GlucoseLogRepository;
import com.dangnote.glucose.service.GlucoseStatusEvaluator;
import com.dangnote.meal.domain.CarbLevel;
import com.dangnote.meal.domain.MealLog;
import com.dangnote.meal.domain.MealType;
import com.dangnote.meal.repository.MealLogRepository;
import com.dangnote.member.domain.Member;
import com.dangnote.member.repository.MemberRepository;

import lombok.RequiredArgsConstructor;

/**
 * 최근 7일간의 현실적인 한국 식단 및 혈당 샘플 데이터를 생성한다.
 * 매번 같은 결과가 나오도록 난수 없이 고정된 값을 사용한다.
 */
@Service
@RequiredArgsConstructor
public class DevSeedService {

    /** 샘플 생성 일수 */
    private static final int SEED_DAYS = 7;

    /** 식단 샘플 한 건 */
    private record MenuSeed(String menuText, CarbLevel carbLevel, String memo) {
    }

    // ---------------------------------------------------------------
    // 식단 샘플 (인덱스 0 = 6일 전, 인덱스 6 = 오늘)
    // ---------------------------------------------------------------
    private static final List<MenuSeed> BREAKFASTS = List.of(
            new MenuSeed("현미밥 반 공기, 미역국, 계란말이, 시금치나물", CarbLevel.MEDIUM, null),
            new MenuSeed("통밀빵 1조각, 삶은 계란 2개, 방울토마토, 무가당 두유", CarbLevel.LOW, "빵은 1조각만"),
            new MenuSeed("흰쌀밥 1공기, 김치찌개, 김, 멸치볶음", CarbLevel.HIGH, "늦잠으로 급하게 먹음"),
            new MenuSeed("그릭요거트, 견과류 한 줌, 블루베리", CarbLevel.LOW, null),
            new MenuSeed("잡곡밥 반 공기, 된장국, 고등어구이, 배추김치", CarbLevel.MEDIUM, null),
            new MenuSeed("찐 고구마 1개, 저지방 우유 1잔, 삶은 계란 1개", CarbLevel.MEDIUM, null),
            new MenuSeed("떡국 1그릇, 깍두기", CarbLevel.HIGH, "떡 양이 많았음")
    );

    private static final List<MenuSeed> LUNCHES = List.of(
            new MenuSeed("돌솥비빔밥, 된장국, 깍두기", CarbLevel.HIGH, "회사 근처 한식당"),
            new MenuSeed("닭가슴살 샐러드, 현미밥 1/3 공기", CarbLevel.LOW, null),
            new MenuSeed("짜장면, 탕수육 몇 조각, 단무지", CarbLevel.HIGH, "팀 회식 점심"),
            new MenuSeed("제육볶음 정식 (잡곡밥 반 공기, 쌈채소)", CarbLevel.MEDIUM, "쌈채소 먼저 먹기"),
            new MenuSeed("바지락 칼국수, 겉절이", CarbLevel.HIGH, null),
            new MenuSeed("순두부찌개, 잡곡밥 반 공기, 계란찜", CarbLevel.MEDIUM, null),
            new MenuSeed("연어 포케 (현미밥 소량, 아보카도)", CarbLevel.LOW, null)
    );

    private static final List<MenuSeed> DINNERS = List.of(
            new MenuSeed("두부조림, 잡곡밥 반 공기, 콩나물국, 오이무침", CarbLevel.LOW, null),
            new MenuSeed("삼겹살 구이, 쌈채소, 된장찌개, 흰쌀밥 반 공기", CarbLevel.MEDIUM, null),
            new MenuSeed("닭볶음탕, 흰쌀밥 1공기", CarbLevel.HIGH, "감자를 많이 먹음"),
            new MenuSeed("소고기 미역국, 현미밥 반 공기, 나물 3종", CarbLevel.MEDIUM, null),
            new MenuSeed("떡볶이, 순대, 어묵", CarbLevel.HIGH, "야식 겸 저녁"),
            new MenuSeed("갈치구이, 잡곡밥 반 공기, 시금치무침, 배추된장국", CarbLevel.LOW, null),
            new MenuSeed("소고기 샤브샤브, 칼국수 사리 조금", CarbLevel.MEDIUM, null)
    );

    /** 간식은 일부 날짜에만 존재한다. (null이면 간식 없음) */
    private static final List<MenuSeed> SNACKS = Arrays.asList(
            null,
            new MenuSeed("사과 반 개", CarbLevel.LOW, null),
            null,
            new MenuSeed("아이스 카페라테, 초코칩 쿠키 1개", CarbLevel.HIGH, "오후 졸음"),
            null,
            new MenuSeed("고구마 말랭이 한 줌", CarbLevel.MEDIUM, null),
            null
    );

    // ---------------------------------------------------------------
    // 혈당 샘플 (mg/dL, 식단 탄수화물 수준과 대략 일치하도록 구성)
    // ---------------------------------------------------------------
    private static final int[] FASTING = {96, 104, 99, 112, 94, 101, 128};
    private static final int[] POST_BREAKFAST = {148, 126, 186, 121, 142, 152, 192};
    private static final int[] POST_LUNCH = {188, 128, 201, 155, 176, 138, 124};
    private static final int[] POST_DINNER = {131, 158, 194, 146, 212, 127, 149};
    private static final int[] BEDTIME = {112, 126, 141, 118, 155, 109, 121};

    /** 혈당 메모 (null이면 메모 없음) */
    private static final String[] FASTING_NOTES = {
            null, "수면 6시간", null, "전날 늦게 잠", null, null, "수면 부족, 피곤함"
    };
    private static final String[] POST_DINNER_NOTES = {
            "식후 30분 걷기", null, "운동 못 함", "식후 스트레칭 20분", "앉아서 TV 시청", "식후 40분 산책", null
    };

    // ---------------------------------------------------------------
    // 측정/식사 시간
    // ---------------------------------------------------------------
    private static final LocalTime FASTING_TIME = LocalTime.of(7, 0);
    private static final LocalTime BREAKFAST_TIME = LocalTime.of(7, 30);
    private static final LocalTime POST_BREAKFAST_TIME = LocalTime.of(9, 30);
    private static final LocalTime LUNCH_TIME = LocalTime.of(12, 20);
    private static final LocalTime POST_LUNCH_TIME = LocalTime.of(14, 20);
    private static final LocalTime SNACK_TIME = LocalTime.of(15, 30);
    private static final LocalTime DINNER_TIME = LocalTime.of(18, 40);
    private static final LocalTime POST_DINNER_TIME = LocalTime.of(20, 40);
    private static final LocalTime BEDTIME_TIME = LocalTime.of(22, 30);

    private final MealLogRepository mealLogRepository;
    private final GlucoseLogRepository glucoseLogRepository;
    private final GlucoseStatusEvaluator statusEvaluator;
    private final MemberRepository memberRepository;

    /**
     * 회원의 기록으로 샘플 데이터를 생성한다.
     *
     * @param memberId 회원 ID
     * @param reset    true면 이 회원의 기존 혈당/식단 기록을 모두 삭제한 뒤 생성한다 (다른 회원 기록은 건드리지 않는다)
     */
    @Transactional
    public SeedResponse seed(Long memberId, boolean reset) {
        if (reset) {
            // 외래키 방향을 고려해 혈당 기록을 먼저 지운다
            glucoseLogRepository.deleteAllByMemberId(memberId);
            mealLogRepository.deleteAllByMemberId(memberId);
        }
        Member member = memberRepository.getReferenceById(memberId);

        LocalDate today = LocalDate.now();
        LocalDate startDate = today.minusDays(SEED_DAYS - 1L);

        List<MealLog> meals = new ArrayList<>();
        List<GlucoseLog> glucoseLogs = new ArrayList<>();

        for (int i = 0; i < SEED_DAYS; i++) {
            LocalDate date = startDate.plusDays(i);

            MealLog breakfast = meal(member, date, BREAKFAST_TIME, MealType.BREAKFAST, BREAKFASTS.get(i));
            MealLog lunch = meal(member, date, LUNCH_TIME, MealType.LUNCH, LUNCHES.get(i));
            MealLog dinner = meal(member, date, DINNER_TIME, MealType.DINNER, DINNERS.get(i));
            meals.add(breakfast);
            meals.add(lunch);
            meals.add(dinner);
            if (SNACKS.get(i) != null) {
                meals.add(meal(member, date, SNACK_TIME, MealType.SNACK, SNACKS.get(i)));
            }

            // 공복과 취침 전 혈당은 특정 식단과 연결하지 않는다
            glucoseLogs.add(glucose(member, date, FASTING_TIME, TimingType.FASTING, FASTING[i], null, FASTING_NOTES[i]));
            glucoseLogs.add(glucose(member, date, POST_BREAKFAST_TIME, TimingType.POST_BREAKFAST_2H, POST_BREAKFAST[i], breakfast, null));
            glucoseLogs.add(glucose(member, date, POST_LUNCH_TIME, TimingType.POST_LUNCH_2H, POST_LUNCH[i], lunch, null));
            glucoseLogs.add(glucose(member, date, POST_DINNER_TIME, TimingType.POST_DINNER_2H, POST_DINNER[i], dinner, POST_DINNER_NOTES[i]));
            glucoseLogs.add(glucose(member, date, BEDTIME_TIME, TimingType.BEDTIME, BEDTIME[i], null, null));
        }

        // 식단을 먼저 저장해야 혈당 기록이 식단 ID를 참조할 수 있다
        mealLogRepository.saveAll(meals);
        glucoseLogRepository.saveAll(glucoseLogs);

        return new SeedResponse(reset, startDate, today, meals.size(), glucoseLogs.size());
    }

    /** 식단 엔티티 생성 */
    private MealLog meal(Member member, LocalDate date, LocalTime time, MealType type, MenuSeed seed) {
        return MealLog.builder()
                .member(member)
                .mealDate(date)
                .mealTime(time)
                .mealType(type)
                .menuText(seed.menuText())
                .carbLevel(seed.carbLevel())
                .memo(seed.memo())
                .build();
    }

    /** 혈당 엔티티 생성 (판정 결과는 실제 서비스와 같은 규칙으로 계산) */
    private GlucoseLog glucose(Member member, LocalDate date, LocalTime time, TimingType timing, int value,
                               MealLog mealLog, String note) {
        return GlucoseLog.builder()
                .member(member)
                .measuredDate(date)
                .measuredTime(time)
                .timingType(timing)
                .glucoseValue(value)
                .statusFlag(statusEvaluator.evaluate(timing, value))
                .mealLog(mealLog)
                .note(note)
                .build();
    }
}
