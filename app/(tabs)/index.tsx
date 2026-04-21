import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// ─────────────────────────────────────────
// 색상 팔레트 (파스텔 보라 계열)
// ─────────────────────────────────────────
const C = {
  primary:      '#7B6BA8',
  primaryLight: '#9B8EC4',
  primaryDark:  '#5C4F8A',
  accent:       '#B8A9D9',
  accentLight:  '#D4C9EE',
  accentPale:   '#F3F0FA',
  mint:         '#E8E1F5',
  bg:           '#F5F3FC',
  card:         '#F3F0FA',
  text:         '#4A3F6B',
  textSub:      '#6B5F9E',
  textMuted:    '#9E94C0',
  border:       '#D4C9EE',
  danger:       '#d94f4f',
  dangerPale:   '#fde8e8',
  warning:      '#d97706',
  warningPale:  '#fef3c7',
  white:        '#ffffff',
  teal:         '#9B8EC4',
  tealPale:     '#F3F0FA',
};

// ─────────────────────────────────────────
// 사용자 데이터
// ─────────────────────────────────────────
const USER_NAME   = 'Sunny';
const HEIGHT_CM   = 162;
const START_WT    = 85.9;
const CURRENT_WT  = 85.0;
const GOAL_WT     = 65;
const BMI         = parseFloat((CURRENT_WT / ((HEIGHT_CM / 100) ** 2)).toFixed(1));
const TOTAL_LOSS  = START_WT - GOAL_WT;         // 20.9
const LOST        = parseFloat((START_WT - CURRENT_WT).toFixed(1)); // 0.9
const REMAINING   = parseFloat((CURRENT_WT - GOAL_WT).toFixed(1));
const WEIGHT_PCT  = Math.round((LOST / TOTAL_LOSS) * 100);

const TODAY_KCAL  = 1240;
const TARGET_KCAL = 1400;
const KCAL_PCT    = Math.round((TODAY_KCAL / TARGET_KCAL) * 100);

const WATER_GOAL  = 8; // 잔 (1잔 = 200ml)

// ─────────────────────────────────────────
// 유틸
// ─────────────────────────────────────────
function getKoreanDate() {
  const now  = new Date();
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  return `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일 (${days[now.getDay()]})`;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 6)  return '이른 아침이에요';
  if (h < 12) return '좋은 아침이에요';
  if (h < 18) return '건강한 오후 보내세요';
  return '오늘도 수고하셨어요';
}

function getBmiLabel(bmi: number) {
  if (bmi < 18.5) return { label: '저체중', color: C.teal };
  if (bmi < 23)   return { label: '정상',   color: C.accent };
  if (bmi < 25)   return { label: '과체중', color: C.warning };
  return           { label: '비만',   color: C.danger };
}

// ─────────────────────────────────────────
// 타입
// ─────────────────────────────────────────
type CheckItem = {
  id:    string;
  label: string;
  icon:  string;
  done:  boolean;
  time?: string;
  tag?:  string;
};

// ─────────────────────────────────────────
// 초기 데이터
// ─────────────────────────────────────────
const INIT_CHECKLIST: CheckItem[] = [
  { id: 'medicine',  label: '갑상선 약 복용',    icon: '💊', done: false, time: '기상 직후 공복',    tag: '필수' },
  { id: 'breakfast', label: '아침 식사',          icon: '🥗', done: false, time: '약 복용 30분 후' },
  { id: 'water',     label: '물 1.5L 마시기',     icon: '💧', done: false },
  { id: 'bloodsugar',label: '혈당 체크',           icon: '🩸', done: false, time: '식후 2시간',       tag: '중요' },
  { id: 'walking',   label: '워킹머신 30분',       icon: '🚶‍♀️', done: false, time: '16:00 ~ 20:00' },
  { id: 'bike',      label: '실내자전거 20분',     icon: '🚴‍♀️', done: false, time: '16:00 ~ 20:00' },
  { id: 'dinner',    label: '저녁 식사 기록',      icon: '📝', done: false },
];

// ─────────────────────────────────────────
// 서브 컴포넌트
// ─────────────────────────────────────────
function ProgressBar({
  percent,
  color = C.accent,
  height = 8,
  bgColor = 'rgba(0,0,0,0.08)',
}: {
  percent: number;
  color?:   string;
  height?:  number;
  bgColor?: string;
}) {
  return (
    <View style={[styles.progressBg, { height, backgroundColor: bgColor }]}>
      <View
        style={[
          styles.progressFill,
          { width: `${Math.min(Math.max(percent, 0), 100)}%`, backgroundColor: color, height },
        ]}
      />
    </View>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <View style={styles.sectionTitleRow}>
      <View style={styles.sectionTitleBar} />
      <Text style={styles.sectionTitleText}>{children}</Text>
    </View>
  );
}

// ─────────────────────────────────────────
// 메인 화면
// ─────────────────────────────────────────
export default function HomeScreen() {
  const [checklist,    setChecklist]    = useState<CheckItem[]>(INIT_CHECKLIST);
  const [waterCount,   setWaterCount]   = useState(3);
  const [medicineOn,   setMedicineOn]   = useState(false);

  const doneCount  = checklist.filter(i => i.done).length;
  const totalCount = checklist.length;
  const bmiInfo    = getBmiLabel(BMI);

  function toggleItem(id: string) {
    setChecklist(prev => prev.map(item => (item.id === id ? { ...item, done: !item.done } : item)));
    if (id === 'medicine') setMedicineOn(p => !p);
  }

  const waterPct = Math.round((waterCount / WATER_GOAL) * 100);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.primaryDark} />
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* ══════════════ 헤더 ══════════════ */}
        <View style={styles.header}>
          {/* 앱 타이틀 행 */}
          <View style={styles.headerTopRow}>
            <View style={styles.headerLogo}>
              <Text style={styles.headerLogoIcon}>🦋</Text>
              <Text style={styles.headerLogoText}>ThyroFit</Text>
            </View>
            <View style={styles.headerStreakBadge}>
              <Text style={styles.headerStreakIcon}>🔥</Text>
              <Text style={styles.headerStreakText}>3일 연속</Text>
            </View>
          </View>

          {/* 인사 */}
          <Text style={styles.headerDate}>{getKoreanDate()}</Text>
          <Text style={styles.headerGreeting}>{getGreeting()}, {USER_NAME}님!</Text>

          {/* 오늘의 한 줄 */}
          <View style={styles.headerMotto}>
            <Text style={styles.headerMottoText}>
              🌿 갑상선을 다스리면 체중이 따라옵니다
            </Text>
          </View>

          {/* 체중 진행 */}
          <View style={styles.headerWeightBox}>
            <View style={styles.headerWeightRow}>
              <View>
                <Text style={styles.headerWeightLabel}>체중 목표 달성률</Text>
                <Text style={styles.headerWeightValues}>
                  {START_WT} kg → <Text style={styles.headerWeightGoal}>{GOAL_WT} kg</Text>
                </Text>
              </View>
              <View style={styles.headerWeightPct}>
                <Text style={styles.headerWeightPctNum}>{WEIGHT_PCT}%</Text>
              </View>
            </View>
            <ProgressBar
              percent={WEIGHT_PCT}
              color={C.accentLight}
              height={10}
              bgColor="rgba(255,255,255,0.2)"
            />
            <View style={styles.headerWeightFooter}>
              <Text style={styles.headerWeightSub}>현재 {CURRENT_WT}kg · -{LOST}kg 감량</Text>
              <Text style={styles.headerWeightSub}>{REMAINING}kg 남음</Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>

          {/* ══════════════ 갑상선 약 복용 ══════════════ */}
          <TouchableOpacity
            style={[styles.medicineCard, medicineOn && styles.medicineCardDone]}
            onPress={() => toggleItem('medicine')}
            activeOpacity={0.85}
          >
            <View style={[styles.medicineIconWrap, medicineOn && styles.medicineIconWrapDone]}>
              <Text style={styles.medicineIcon}>{medicineOn ? '✅' : '💊'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.medicineTitle, medicineOn && styles.medicineTitleDone]}>
                {medicineOn ? '갑상선 약 복용 완료!' : '갑상선 약 복용했나요?'}
              </Text>
              <Text style={styles.medicineSub}>기상 직후 공복 · 식전 30분 전</Text>
            </View>
            <View style={[styles.medicinePill, medicineOn && styles.medicinePillDone]}>
              <Text style={[styles.medicinePillText, medicineOn && styles.medicinePillTextDone]}>
                {medicineOn ? '완료 ✓' : '미완료'}
              </Text>
            </View>
          </TouchableOpacity>

          {/* ══════════════ 핵심 수치 3개 ══════════════ */}
          <SectionTitle>오늘의 현황</SectionTitle>
          <View style={styles.statRow}>
            {/* 현재 체중 */}
            <View style={styles.statCard}>
              <Text style={styles.statEmoji}>⚖️</Text>
              <Text style={styles.statLabel}>현재 체중</Text>
              <View style={styles.statValueRow}>
                <Text style={[styles.statValue, { color: C.primary }]}>{CURRENT_WT}</Text>
                <Text style={styles.statUnit}>kg</Text>
              </View>
              <Text style={styles.statSub}>-{LOST}kg 감량</Text>
            </View>

            {/* BMI */}
            <View style={styles.statCard}>
              <Text style={styles.statEmoji}>📊</Text>
              <Text style={styles.statLabel}>BMI</Text>
              <View style={styles.statValueRow}>
                <Text style={[styles.statValue, { color: bmiInfo.color }]}>{BMI}</Text>
              </View>
              <View style={[styles.statBmiBadge, { backgroundColor: bmiInfo.color + '22' }]}>
                <Text style={[styles.statBmiLabel, { color: bmiInfo.color }]}>{bmiInfo.label}</Text>
              </View>
            </View>

            {/* 목표까지 */}
            <View style={styles.statCard}>
              <Text style={styles.statEmoji}>🎯</Text>
              <Text style={styles.statLabel}>목표까지</Text>
              <View style={styles.statValueRow}>
                <Text style={[styles.statValue, { color: C.warning }]}>{REMAINING}</Text>
                <Text style={styles.statUnit}>kg</Text>
              </View>
              <Text style={styles.statSub}>더 감량 필요</Text>
            </View>
          </View>

          {/* ══════════════ 칼로리 ══════════════ */}
          <View style={styles.kcalCard}>
            <View style={styles.kcalHeader}>
              <View style={styles.kcalTitleRow}>
                <Text style={styles.kcalTitleIcon}>🍽️</Text>
                <Text style={styles.kcalTitle}>오늘 칼로리</Text>
              </View>
              <View style={styles.kcalPctBadge}>
                <Text style={styles.kcalPctText}>{KCAL_PCT}%</Text>
              </View>
            </View>
            <ProgressBar percent={KCAL_PCT} color={C.primaryLight} height={10} />
            <View style={styles.kcalFooter}>
              <View style={styles.kcalChip}>
                <Text style={styles.kcalChipLabel}>섭취</Text>
                <Text style={styles.kcalChipValue}>{TODAY_KCAL.toLocaleString()}</Text>
                <Text style={styles.kcalChipUnit}>kcal</Text>
              </View>
              <View style={styles.kcalDivider} />
              <View style={styles.kcalChip}>
                <Text style={styles.kcalChipLabel}>목표</Text>
                <Text style={styles.kcalChipValue}>{TARGET_KCAL.toLocaleString()}</Text>
                <Text style={styles.kcalChipUnit}>kcal</Text>
              </View>
              <View style={styles.kcalDivider} />
              <View style={styles.kcalChip}>
                <Text style={styles.kcalChipLabel}>잔여</Text>
                <Text style={[styles.kcalChipValue, { color: C.accent }]}>
                  {TARGET_KCAL - TODAY_KCAL}
                </Text>
                <Text style={styles.kcalChipUnit}>kcal</Text>
              </View>
            </View>
          </View>

          {/* ══════════════ 수분 섭취 ══════════════ */}
          <SectionTitle>수분 섭취</SectionTitle>
          <View style={styles.waterCard}>
            <View style={styles.waterHeaderRow}>
              <View>
                <Text style={styles.waterTitle}>오늘 물 마시기</Text>
                <Text style={styles.waterSub}>목표: {WATER_GOAL}잔 (1.6L)</Text>
              </View>
              <Text style={styles.waterCountText}>
                <Text style={styles.waterCountNum}>{waterCount}</Text>
                <Text style={styles.waterCountTotal}> / {WATER_GOAL}</Text>
              </Text>
            </View>

            <ProgressBar percent={waterPct} color={C.teal} height={8} />

            {/* 물컵 아이콘 */}
            <View style={styles.waterCups}>
              {Array.from({ length: WATER_GOAL }).map((_, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => setWaterCount(i + 1 === waterCount ? i : i + 1)}
                  style={styles.waterCupBtn}
                >
                  <Text style={[styles.waterCupIcon, i < waterCount && styles.waterCupIconFilled]}>
                    {i < waterCount ? '🥤' : '🫙'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.waterBtnRow}>
              <TouchableOpacity
                style={styles.waterMinus}
                onPress={() => setWaterCount(c => Math.max(c - 1, 0))}
              >
                <Text style={styles.waterMinusText}>−  한 잔 취소</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.waterPlus}
                onPress={() => setWaterCount(c => Math.min(c + 1, WATER_GOAL))}
              >
                <Text style={styles.waterPlusText}>+ 한 잔 마셨어요</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ══════════════ 체크리스트 ══════════════ */}
          <SectionTitle>오늘의 체크리스트</SectionTitle>
          <View style={styles.checkCard}>
            {/* 헤더 */}
            <View style={styles.checkCardHeader}>
              <View style={styles.checkCardHeaderLeft}>
                <Text style={styles.checkCardHeaderLabel}>완료</Text>
                <Text style={styles.checkCardHeaderCount}>
                  {doneCount}
                  <Text style={styles.checkCardHeaderTotal}>/{totalCount}</Text>
                </Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <ProgressBar
                  percent={Math.round((doneCount / totalCount) * 100)}
                  color={C.accent}
                  height={8}
                />
                <Text style={styles.checkCardHeaderPct}>
                  {Math.round((doneCount / totalCount) * 100)}% 달성
                </Text>
              </View>
            </View>

            {/* 아이템 */}
            {checklist.map((item, idx) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.checkItem,
                  item.done && styles.checkItemDone,
                  idx < checklist.length - 1 && styles.checkItemBorder,
                ]}
                onPress={() => toggleItem(item.id)}
                activeOpacity={0.7}
              >
                <View style={[styles.checkIconWrap, item.done && styles.checkIconWrapDone]}>
                  <Text style={styles.checkIconText}>{item.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.checkLabelRow}>
                    <Text style={[styles.checkLabel, item.done && styles.checkLabelDone]}>
                      {item.label}
                    </Text>
                    {item.tag && !item.done && (
                      <View style={[
                        styles.checkTag,
                        item.tag === '필수' && styles.checkTagDanger,
                        item.tag === '중요' && styles.checkTagWarning,
                      ]}>
                        <Text style={[
                          styles.checkTagText,
                          item.tag === '필수' && styles.checkTagTextDanger,
                          item.tag === '중요' && styles.checkTagTextWarning,
                        ]}>{item.tag}</Text>
                      </View>
                    )}
                  </View>
                  {item.time ? <Text style={styles.checkTime}>{item.time}</Text> : null}
                </View>
                <View style={[styles.checkCircle, item.done && styles.checkCircleDone]}>
                  {item.done && <Text style={styles.checkMark}>✓</Text>}
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* ══════════════ 운동 시간 ══════════════ */}
          <SectionTitle>오늘의 운동</SectionTitle>
          <View style={styles.exerciseCard}>
            <View style={styles.exerciseHeaderRow}>
              <Text style={styles.exerciseTitle}>🏃‍♀️ 운동 권장 시간</Text>
              <View style={styles.exerciseTimeBadge}>
                <Text style={styles.exerciseTimeText}>16:00 ~ 20:00</Text>
              </View>
            </View>
            <View style={styles.exerciseItems}>
              <View style={styles.exerciseItem}>
                <View style={styles.exerciseItemIconWrap}>
                  <Text style={styles.exerciseItemIcon}>🚶‍♀️</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.exerciseItemName}>워킹머신</Text>
                  <Text style={styles.exerciseItemDesc}>30분 · 최대 6km/h</Text>
                </View>
                <Text style={styles.exerciseItemKcal}>~150 kcal</Text>
              </View>
              <View style={styles.exerciseSep} />
              <View style={styles.exerciseItem}>
                <View style={styles.exerciseItemIconWrap}>
                  <Text style={styles.exerciseItemIcon}>🚴‍♀️</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.exerciseItemName}>실내자전거</Text>
                  <Text style={styles.exerciseItemDesc}>20분 · 저강도</Text>
                </View>
                <Text style={styles.exerciseItemKcal}>~100 kcal</Text>
              </View>
            </View>
            <View style={styles.exerciseNote}>
              <Text style={styles.exerciseNoteIcon}>⚠️</Text>
              <Text style={styles.exerciseNoteText}>
                갑상선 기능 저하 시 과격한 운동 금지 · 저강도 유산소 권장
              </Text>
            </View>
          </View>

          {/* ══════════════ 갑상선 관리 팁 ══════════════ */}
          <SectionTitle>갑상선 & 당뇨 전단계 관리</SectionTitle>
          <View style={styles.tipCard}>
            {[
              { icon: '🥦', text: '채소 → 단백질 → 탄수화물 순으로 먹기 (혈당 급등 방지)' },
              { icon: '🚶', text: '식후 10~15분 가벼운 산책으로 혈당 조절' },
              { icon: '🧂', text: '정제 탄수화물·단 음료 제한, GI 지수 낮은 식품 선택' },
              { icon: '⏰', text: '규칙적인 식사 시간 유지 (갑상선 기능 저하 → 인슐린 저항성 연관)' },
              { icon: '💊', text: '갑상선 약은 철분·칼슘 보충제와 최소 4시간 간격으로 복용' },
            ].map((tip, i) => (
              <View key={i} style={[styles.tipItem, i < 4 && styles.tipItemBorder]}>
                <View style={styles.tipIconWrap}>
                  <Text style={styles.tipIcon}>{tip.icon}</Text>
                </View>
                <Text style={styles.tipText}>{tip.text}</Text>
              </View>
            ))}
          </View>

          <View style={{ height: 32 }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────
// 스타일
// ─────────────────────────────────────────
const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: C.primaryDark },
  scroll: { flex: 1, backgroundColor: C.bg },

  // ── Progress bar
  progressBg:   { borderRadius: 99, overflow: 'hidden' },
  progressFill: { borderRadius: 99 },

  // ── Section title
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           8,
    marginBottom:  2,
  },
  sectionTitleBar: {
    width:           4,
    height:          16,
    backgroundColor: C.accent,
    borderRadius:    2,
  },
  sectionTitleText: {
    fontSize:   14,
    fontWeight: '700',
    color:      C.textSub,
    letterSpacing: 0.3,
  },

  // ── Header
  header: {
    backgroundColor:      C.primary,
    paddingHorizontal:    20,
    paddingTop:           18,
    paddingBottom:        32,
    borderBottomLeftRadius:  28,
    borderBottomRightRadius: 28,
  },
  headerTopRow: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
    marginBottom:   16,
  },
  headerLogo: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           6,
  },
  headerLogoIcon: { fontSize: 22 },
  headerLogoText: {
    fontSize:      20,
    fontWeight:    '800',
    color:         C.white,
    letterSpacing: 1,
  },
  headerStreakBadge: {
    flexDirection:   'row',
    alignItems:      'center',
    gap:             4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 12,
    paddingVertical:   6,
    borderRadius:    20,
  },
  headerStreakIcon: { fontSize: 14 },
  headerStreakText: {
    color:      C.white,
    fontSize:   12,
    fontWeight: '600',
  },
  headerDate: {
    color:        C.accentLight,
    fontSize:     13,
    fontWeight:   '500',
    marginBottom: 4,
  },
  headerGreeting: {
    color:        C.white,
    fontSize:     22,
    fontWeight:   '800',
    marginBottom: 12,
  },
  headerMotto: {
    backgroundColor:  'rgba(255,255,255,0.12)',
    borderRadius:     12,
    paddingHorizontal: 14,
    paddingVertical:   10,
    marginBottom:     16,
  },
  headerMottoText: {
    color:      C.accentLight,
    fontSize:   13,
    fontWeight: '500',
    lineHeight: 19,
  },
  headerWeightBox: {
    backgroundColor: 'rgba(0,0,0,0.15)',
    borderRadius:    16,
    padding:         14,
    gap:             8,
  },
  headerWeightRow: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
  },
  headerWeightLabel: {
    color:        C.accentLight,
    fontSize:     12,
    marginBottom: 4,
  },
  headerWeightValues: {
    color:      C.white,
    fontSize:   15,
    fontWeight: '600',
  },
  headerWeightGoal: {
    color:      C.mint,
    fontWeight: '800',
  },
  headerWeightPct: {
    backgroundColor:  'rgba(255,255,255,0.2)',
    borderRadius:     12,
    paddingHorizontal: 14,
    paddingVertical:   6,
  },
  headerWeightPctNum: {
    color:      C.white,
    fontSize:   16,
    fontWeight: '800',
  },
  headerWeightFooter: {
    flexDirection:  'row',
    justifyContent: 'space-between',
  },
  headerWeightSub: {
    color:    '#C4B8E8',
    fontSize: 11,
  },

  // ── Body
  body: {
    paddingHorizontal: 16,
    paddingTop:        20,
    gap:               14,
  },

  // ── Medicine card
  medicineCard: {
    flexDirection:  'row',
    alignItems:     'center',
    backgroundColor: C.card,
    borderRadius:   18,
    padding:        16,
    gap:            12,
    borderWidth:    2,
    borderColor:    C.danger + '55',
    shadowColor:    '#000',
    shadowOffset:   { width: 0, height: 3 },
    shadowOpacity:  0.07,
    shadowRadius:   8,
    elevation:      4,
  },
  medicineCardDone: {
    borderColor:     C.accent,
    backgroundColor: '#f0faf3',
  },
  medicineIconWrap: {
    width:           50,
    height:          50,
    borderRadius:    25,
    backgroundColor: C.dangerPale,
    alignItems:      'center',
    justifyContent:  'center',
  },
  medicineIconWrapDone: {
    backgroundColor: C.mint,
  },
  medicineIcon:  { fontSize: 26 },
  medicineTitle: {
    fontSize:   15,
    fontWeight: '700',
    color:      C.text,
  },
  medicineTitleDone: { color: C.primary },
  medicineSub: {
    fontSize:   12,
    color:      C.textMuted,
    marginTop:  2,
  },
  medicinePill: {
    backgroundColor:   C.dangerPale,
    paddingHorizontal: 10,
    paddingVertical:   5,
    borderRadius:      20,
  },
  medicinePillDone: { backgroundColor: C.mint },
  medicinePillText: {
    fontSize:   11,
    fontWeight: '700',
    color:      C.danger,
  },
  medicinePillTextDone: { color: C.primaryLight },

  // ── Stat cards
  statRow: {
    flexDirection: 'row',
    gap:           10,
  },
  statCard: {
    flex:            1,
    backgroundColor: C.card,
    borderRadius:    16,
    padding:         14,
    alignItems:      'center',
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 2 },
    shadowOpacity:   0.05,
    shadowRadius:    6,
    elevation:       2,
    gap:             4,
  },
  statEmoji:    { fontSize: 22 },
  statLabel:    { fontSize: 11, color: C.textMuted, fontWeight: '500' },
  statValueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 1 },
  statValue:    { fontSize: 22, fontWeight: '800', color: C.text },
  statUnit:     { fontSize: 11, color: C.textMuted, fontWeight: '500' },
  statSub:      { fontSize: 11, color: C.textSub },
  statBmiBadge: {
    paddingHorizontal: 8,
    paddingVertical:   2,
    borderRadius:      20,
    marginTop:         2,
  },
  statBmiLabel: { fontSize: 11, fontWeight: '700' },

  // ── Kcal card
  kcalCard: {
    backgroundColor: C.card,
    borderRadius:    16,
    padding:         16,
    gap:             10,
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 2 },
    shadowOpacity:   0.05,
    shadowRadius:    6,
    elevation:       2,
  },
  kcalHeader: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
  },
  kcalTitleRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           6,
  },
  kcalTitleIcon: { fontSize: 18 },
  kcalTitle:     { fontSize: 15, fontWeight: '700', color: C.text },
  kcalPctBadge: {
    backgroundColor:   C.accentPale,
    paddingHorizontal: 10,
    paddingVertical:   4,
    borderRadius:      20,
  },
  kcalPctText: {
    color:      C.primaryLight,
    fontSize:   13,
    fontWeight: '700',
  },
  kcalFooter: {
    flexDirection:  'row',
    justifyContent: 'space-around',
    alignItems:     'center',
    backgroundColor: C.bg,
    borderRadius:   12,
    paddingVertical: 10,
  },
  kcalChip:      { alignItems: 'center', gap: 2 },
  kcalChipLabel: { fontSize: 11, color: C.textMuted },
  kcalChipValue: { fontSize: 18, fontWeight: '800', color: C.text },
  kcalChipUnit:  { fontSize: 10, color: C.textMuted },
  kcalDivider:   { width: 1, height: 36, backgroundColor: C.border },

  // ── Water card
  waterCard: {
    backgroundColor: C.card,
    borderRadius:    16,
    padding:         16,
    gap:             12,
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 2 },
    shadowOpacity:   0.05,
    shadowRadius:    6,
    elevation:       2,
  },
  waterHeaderRow: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
  },
  waterTitle: { fontSize: 15, fontWeight: '700', color: C.text },
  waterSub:   { fontSize: 12, color: C.textMuted, marginTop: 2 },
  waterCountText: { flexDirection: 'row', alignItems: 'baseline' },
  waterCountNum:  { fontSize: 28, fontWeight: '800', color: C.teal },
  waterCountTotal:{ fontSize: 14, color: C.textMuted },
  waterCups: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  waterCupBtn:         { padding: 2 },
  waterCupIcon:        { fontSize: 24, opacity: 0.3 },
  waterCupIconFilled:  { opacity: 1 },
  waterBtnRow: {
    flexDirection: 'row',
    gap:           8,
  },
  waterMinus: {
    flex:              1,
    backgroundColor:   C.bg,
    borderRadius:      12,
    paddingVertical:   10,
    alignItems:        'center',
    borderWidth:       1,
    borderColor:       C.border,
  },
  waterMinusText: { fontSize: 13, color: C.textSub, fontWeight: '600' },
  waterPlus: {
    flex:            2,
    backgroundColor: C.teal,
    borderRadius:    12,
    paddingVertical: 10,
    alignItems:      'center',
  },
  waterPlusText: { fontSize: 13, color: C.white, fontWeight: '700' },

  // ── Checklist
  checkCard: {
    backgroundColor: C.card,
    borderRadius:    16,
    padding:         16,
    gap:             0,
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 2 },
    shadowOpacity:   0.05,
    shadowRadius:    6,
    elevation:       2,
  },
  checkCardHeader: {
    flexDirection:  'row',
    alignItems:     'center',
    marginBottom:   14,
  },
  checkCardHeaderLeft: { alignItems: 'center', marginRight: 4 },
  checkCardHeaderLabel:{ fontSize: 11, color: C.textMuted },
  checkCardHeaderCount:{ fontSize: 24, fontWeight: '800', color: C.primary },
  checkCardHeaderTotal:{ fontSize: 14, color: C.textMuted, fontWeight: '400' },
  checkCardHeaderPct:  { fontSize: 11, color: C.textSub, marginTop: 4 },

  checkItem: {
    flexDirection: 'row',
    alignItems:    'center',
    paddingVertical: 12,
    gap:           12,
  },
  checkItemDone: { opacity: 0.55 },
  checkItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  checkIconWrap: {
    width:           38,
    height:          38,
    borderRadius:    19,
    backgroundColor: C.accentPale,
    alignItems:      'center',
    justifyContent:  'center',
  },
  checkIconWrapDone: { backgroundColor: C.mint },
  checkIconText:     { fontSize: 20 },
  checkLabelRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           6,
  },
  checkLabel:     { fontSize: 14, fontWeight: '600', color: C.text },
  checkLabelDone: { textDecorationLine: 'line-through', color: C.textMuted },
  checkTime:      { fontSize: 11, color: C.textMuted, marginTop: 2 },
  checkTag: {
    paddingHorizontal: 7,
    paddingVertical:   2,
    borderRadius:      20,
    backgroundColor:   C.border,
  },
  checkTagDanger:      { backgroundColor: C.dangerPale },
  checkTagWarning:     { backgroundColor: C.warningPale },
  checkTagText:        { fontSize: 10, fontWeight: '700', color: C.textMuted },
  checkTagTextDanger:  { color: C.danger },
  checkTagTextWarning: { color: C.warning },
  checkCircle: {
    width:           26,
    height:          26,
    borderRadius:    13,
    borderWidth:     2,
    borderColor:     C.border,
    alignItems:      'center',
    justifyContent:  'center',
  },
  checkCircleDone: {
    backgroundColor: C.primary,
    borderColor:     C.primary,
  },
  checkMark: { color: C.white, fontSize: 13, fontWeight: '800' },

  // ── Exercise card
  exerciseCard: {
    backgroundColor: C.primary,
    borderRadius:    16,
    padding:         16,
    gap:             12,
  },
  exerciseHeaderRow: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
  },
  exerciseTitle:     { fontSize: 15, fontWeight: '700', color: C.white },
  exerciseTimeBadge: {
    backgroundColor:   'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical:   5,
    borderRadius:      20,
  },
  exerciseTimeText: { color: C.white, fontSize: 12, fontWeight: '600' },
  exerciseItems: {
    backgroundColor: 'rgba(0,0,0,0.12)',
    borderRadius:    12,
    overflow:        'hidden',
  },
  exerciseItem: {
    flexDirection: 'row',
    alignItems:    'center',
    padding:       12,
    gap:           12,
  },
  exerciseSep: { height: 1, backgroundColor: 'rgba(255,255,255,0.1)' },
  exerciseItemIconWrap: {
    width:           40,
    height:          40,
    borderRadius:    20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems:      'center',
    justifyContent:  'center',
  },
  exerciseItemIcon: { fontSize: 22 },
  exerciseItemName: { fontSize: 14, fontWeight: '700', color: C.white },
  exerciseItemDesc: { fontSize: 12, color: C.accentLight, marginTop: 2 },
  exerciseItemKcal: {
    fontSize:   13,
    fontWeight: '700',
    color:      C.mint,
  },
  exerciseNote: {
    flexDirection:   'row',
    alignItems:      'flex-start',
    gap:             6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius:    10,
    padding:         10,
  },
  exerciseNoteIcon: { fontSize: 13 },
  exerciseNoteText: {
    flex:       1,
    fontSize:   12,
    color:      C.accentLight,
    lineHeight: 18,
  },

  // ── Tip card
  tipCard: {
    backgroundColor: C.card,
    borderRadius:    16,
    paddingVertical: 4,
    paddingHorizontal: 16,
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 2 },
    shadowOpacity:   0.05,
    shadowRadius:    6,
    elevation:       2,
  },
  tipItem: {
    flexDirection:  'row',
    alignItems:     'flex-start',
    paddingVertical: 12,
    gap:            12,
  },
  tipItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  tipIconWrap: {
    width:           34,
    height:          34,
    borderRadius:    17,
    backgroundColor: C.accentPale,
    alignItems:      'center',
    justifyContent:  'center',
    flexShrink:      0,
  },
  tipIcon: { fontSize: 18 },
  tipText: {
    flex:       1,
    fontSize:   13,
    color:      C.textSub,
    lineHeight: 20,
  },
});
