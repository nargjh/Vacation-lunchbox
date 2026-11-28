const { useState, useEffect, useMemo, useRef, useCallback } = React;

/* ────────────────────────────────────────────────────────────
   1. 상수 · 저장소
   ──────────────────────────────────────────────────────────── */
const DAYS = ["월", "화", "수", "목", "금", "토", "일"];
const WEEKDAYS = ["월", "화", "수", "목", "금"];
const WEEKEND = ["토", "일"];
const MEALS = [
  { key: "morning", label: "아침", short: "아침", icon: "🌤" },
  { key: "lunch",   label: "도시락", short: "점심", icon: "🍱" },
  { key: "dinner",  label: "저녁", short: "저녁", icon: "🌙" },
  { key: "snack",   label: "간식", short: "간식", icon: "🍪" }
];
const MAIN_MEALS = MEALS.filter(m => m.key !== "snack");
const DAY_FULL = { 월: "월요일", 화: "화요일", 수: "수요일", 목: "목요일", 금: "금요일", 토: "토요일", 일: "일요일" };

const K = {
  week: "lunchbox_pro_v1_week",
  archives: "lunchbox_pro_v1_archives",
  settings: "lunchbox_pro_v1_settings",
  checked: "lunchbox_pro_v1_checked",
  myMenus: "lunchbox_pro_v1_my_menus",
  seen: "lunchbox_pro_v1_seen"
};
const APP_VERSION = "1.2";
const DEFAULT_NAME = "우리아이";

const EMPTY_DAY = { morning: "", lunch: "", dinner: "", snack: "", prepNight: "", prepMorning: "", grocery: "" };

const SAMPLE_WEEK = {
  월: { morning: "토스트, 우유", lunch: "제육덮밥, 계란말이", dinner: "된장찌개, 계란찜",
        prepNight: "돼지고기 양념에 재워두기", prepMorning: "밥 짓고 제육 볶기", grocery: "돼지고기, 양파, 고추장, 계란, 두부, 된장" },
  화: { morning: "소금빵, 우유", lunch: "카레라이스, 계란후라이", dinner: "떡갈비, 시금치나물",
        prepNight: "감자·당근 손질해두기", prepMorning: "카레 데우고 밥 담기", grocery: "닭가슴살, 감자, 당근, 카레가루, 떡갈비" },
  수: { morning: "그릭요거트, 그래놀라", lunch: "돈까스, 어묵국, 방울토마토", dinner: "미역국, 소불고기",
        prepNight: "냉동 돈까스 꺼내두기", prepMorning: "돈까스 에어프라이 180도 12분", grocery: "돈까스, 어묵, 방울토마토, 미역, 소고기" },
  목: { morning: "호빵, 우유", lunch: "김치볶음밥, 계란후라이", dinner: "닭볶음탕",
        prepNight: "김치 잘게 다져두기", prepMorning: "볶음밥 볶고 계란 부치기", grocery: "김치, 햄, 계란, 닭, 감자, 당면" },
  금: { morning: "프렌치토스트", lunch: "주먹밥, 치킨텐더, 과일", dinner: "짜장밥",
        prepNight: "텐더 냉동실에서 내려두기", prepMorning: "텐더 에어프라이 190도 15분", grocery: "치킨텐더, 김, 단무지, 사과, 짜장가루" },
  토: { morning: "바나나팬케이크", lunch: "김밥, 어묵국", dinner: "가족 외식",
        prepNight: "김밥 재료 손질", prepMorning: "김밥 말기", grocery: "단무지, 시금치, 당근, 어묵" },
  일: { morning: "시리얼, 우유", lunch: "집밥 (냉장고 정리)", dinner: "주말 가족 식사",
        prepNight: "다음 주 장보기 목록 정리", prepMorning: "", grocery: "" }
};

/* 인기 도시락 메뉴 라이브러리 — 32종 */
const CATEGORIES = [
  { id: "mine",    name: "내 메뉴",            emoji: "⭐" },
  { id: "all",     name: "전체",              emoji: "🍽️" },
  { id: "bowl",    name: "한그릇·덮밥",        emoji: "🍚" },
  { id: "warm",    name: "보온도시락",         emoji: "🔥" },
  { id: "air",     name: "에어프라이·간편식",  emoji: "🌀" },
  { id: "morning", name: "아침·간식",          emoji: "🥐" }
];

const MENUS = [
  { id: "m01", cat: "bowl", name: "제육덮밥", warm: true,
    ing: ["돼지고기", "양파", "고추장", "밥", "상추"],
    tip: "고추장 양념에 전날 밤 재워두면 아침 10분이면 완성돼요." },
  { id: "m02", cat: "bowl", name: "카레라이스", warm: true,
    ing: ["닭가슴살", "감자", "당근", "양파", "카레가루", "밥"],
    tip: "카레는 전날 밤에 끓여두면 다음 날 더 진하고 맛있어요." },
  { id: "m03", cat: "bowl", name: "오므라이스", warm: false,
    ing: ["계란", "밥", "당근", "양파", "케첩", "버터"],
    tip: "계란은 아침에 부쳐야 노른자색이 예뻐요. 케첩은 따로 담아요." },
  { id: "m04", cat: "bowl", name: "참치마요덮밥", warm: false,
    ing: ["참치캔", "마요네즈", "밥", "김가루", "오이"],
    tip: "마요소스는 따로 담아 먹기 직전에 비벼 주세요." },
  { id: "m05", cat: "bowl", name: "소불고기덮밥", warm: true,
    ing: ["소고기", "양파", "당근", "간장", "설탕", "밥"],
    tip: "양념에 재워두면 아침에 5분이면 볶아요." },
  { id: "m06", cat: "bowl", name: "짜장밥", warm: true,
    ing: ["돼지고기", "양파", "감자", "짜장가루", "밥", "오이"],
    tip: "짜장은 물기를 줄여야 밥이 눅눅해지지 않아요." },
  { id: "m07", cat: "bowl", name: "김치볶음밥", warm: true,
    ing: ["김치", "밥", "계란", "햄", "참기름"],
    tip: "김치는 잘게 다져 볶으면 아이가 골라내지 않아요." },
  { id: "m08", cat: "bowl", name: "새우볶음밥", warm: true,
    ing: ["새우", "밥", "계란", "당근", "완두콩"],
    tip: "새우는 전날 밤 해동해두고 아침에 볶아요." },

  { id: "m09", cat: "warm", name: "미역국 도시락", warm: true,
    ing: ["미역", "소고기", "계란", "파", "밥"],
    tip: "국은 보온병에, 밥은 보온통에 따로 담으면 눅눅해지지 않아요." },
  { id: "m10", cat: "warm", name: "어묵국 + 돈까스", warm: true,
    ing: ["어묵", "무", "파", "돈까스", "돈까스소스"],
    tip: "돈까스는 소스에 안 묻히고 따로 담아야 바삭해요." },
  { id: "m11", cat: "warm", name: "된장찌개 도시락", warm: true,
    ing: ["된장", "두부", "애호박", "감자", "멸치육수"],
    tip: "찌개는 아침에 끓여 바로 보온병에 담아야 따뜻해요." },
  { id: "m12", cat: "warm", name: "닭볶음탕 도시락", warm: true,
    ing: ["닭", "감자", "당근", "고추장", "당면"],
    tip: "당면은 불려서 마지막에 넣으면 불지 않아요." },
  { id: "m13", cat: "warm", name: "갈비찜 도시락", warm: true,
    ing: ["돼지갈비", "무", "당근", "간장", "배즙"],
    tip: "전날 밤에 조려두면 다음 날 더 부드러워요." },
  { id: "m14", cat: "warm", name: "소고기무국 + 잡채", warm: true,
    ing: ["소고기", "무", "당면", "시금치", "당근"],
    tip: "잡채는 참기름을 마지막에 둘러야 윤기가 살아요." },
  { id: "m15", cat: "warm", name: "떡국 도시락", warm: true,
    ing: ["떡국떡", "사골육수", "계란", "파", "김"],
    tip: "떡은 따로 삶아 보온통에 담아야 퍼지지 않아요." },
  { id: "m16", cat: "warm", name: "부대찌개 도시락", warm: true,
    ing: ["햄", "소시지", "김치", "라면사리", "치즈"],
    tip: "라면사리는 반만 익혀 담아야 불지 않아요." },

  { id: "m17", cat: "air", name: "에어프라이 돈까스", warm: false,
    ing: ["돈까스", "돈까스소스", "양배추"],
    tip: "180도 12분, 중간에 한 번 뒤집어 주세요." },
  { id: "m18", cat: "air", name: "치킨텐더 + 감자튀김", warm: false,
    ing: ["치킨텐더", "감자튀김", "케첩"],
    tip: "텐더와 감자를 같이 넣으면 190도 15분이면 돼요." },
  { id: "m19", cat: "air", name: "냉동만두 + 어묵", warm: false,
    ing: ["냉동만두", "어묵", "간장"],
    tip: "만두는 겹치지 않게 깔아야 겉이 바삭해요." },
  { id: "m20", cat: "air", name: "떡볶이", warm: false,
    ing: ["떡볶이떡", "어묵", "고추장", "설탕", "삶은계란"],
    tip: "소스는 따로 담아 먹기 전에 비벼 주세요." },
  { id: "m21", cat: "air", name: "햄치즈샌드위치", warm: false,
    ing: ["식빵", "햄", "슬라이스치즈", "양상추", "마요네즈"],
    tip: "양상추를 아래에 깔면 빵이 젖지 않아요." },
  { id: "m22", cat: "air", name: "주먹밥 3종", warm: false,
    ing: ["밥", "김", "참치", "마요네즈", "단무지"],
    tip: "랩에 싸서 동그랗게 만들면 먹기 편해요." },
  { id: "m23", cat: "air", name: "핫도그", warm: false,
    ing: ["소시지", "핫도그번", "케첩", "머스터드"],
    tip: "번은 살짝 데워야 부드러워요." },
  { id: "m24", cat: "air", name: "감자핫도그", warm: false,
    ing: ["감자", "소시지", "튀김가루", "빵가루"],
    tip: "감자는 얇게 썰어 물기를 빼야 반죽에 붙어요." },

  { id: "m25", cat: "morning", name: "소금빵 + 우유", warm: false,
    ing: ["소금빵", "우유", "딸기"],
    tip: "전날 밤에 사두면 아침 준비가 5분이에요." },
  { id: "m26", cat: "morning", name: "프렌치토스트", warm: false,
    ing: ["식빵", "계란", "우유", "버터", "메이플시럽"],
    tip: "계란물에 10초만 적셔야 안 질어요." },
  { id: "m27", cat: "morning", name: "그릭요거트볼", warm: false,
    ing: ["그릭요거트", "그래놀라", "블루베리", "꿀"],
    tip: "그래놀라는 먹기 직전에 올려야 바삭해요." },
  { id: "m28", cat: "morning", name: "호빵 + 우유", warm: false,
    ing: ["호빵", "우유"],
    tip: "전자레인지 1분 30초, 뚜껑을 살짝 덮어 주세요." },
  { id: "m29", cat: "morning", name: "바나나팬케이크", warm: false,
    ing: ["바나나", "팬케이크가루", "계란", "우유", "버터"],
    tip: "바나나를 으깨 넣으면 설탕 없이도 달아요." },
  { id: "m30", cat: "morning", name: "삶은계란 + 방울토마토", warm: false,
    ing: ["계란", "방울토마토", "소금"],
    tip: "계란은 전날 밤 삶아두면 아침이 편해요." },
  { id: "m31", cat: "morning", name: "찹쌀떡 + 딸기", warm: false,
    ing: ["찹쌀떡", "딸기", "우유"],
    tip: "딸기는 씻어서 물기를 빼두세요." },
  { id: "m32", cat: "morning", name: "시리얼 + 우유", warm: false,
    ing: ["시리얼", "우유", "바나나"],
    tip: "우유는 작은 보온병에 따로 담아요." }
];

/* ────────────────────────────────────────────────────────────
   2. 유틸
   ──────────────────────────────────────────────────────────── */
/* 저장소: 사파리 개인정보 보호 모드·저장 차단 기기에서도 앱이 멈추지 않게 */
const STORE = (() => {
  try {
    const t = "__lunchbox_test__";
    window.localStorage.setItem(t, t);
    window.localStorage.removeItem(t);
    return window.localStorage;
  } catch (e) { return null; }
})();
const STORAGE_OK = !!STORE;
function storeGet(key) { try { return STORE ? STORE.getItem(key) : null; } catch (e) { return null; } }
function storeSet(key, value) { try { if (STORE) STORE.setItem(key, value); return true; } catch (e) { return false; } }
function storeRemove(key) { try { if (STORE) STORE.removeItem(key); } catch (e) {} }

function loadJSON(key, fallback) {
  try {
    const raw = storeGet(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed == null ? fallback : parsed;
  } catch (e) { return fallback; }
}
function saveJSON(key, value) {
  return storeSet(key, JSON.stringify(value));
}

/* ── 데이터 검증: 저장값·백업 파일을 항상 같은 모양으로 정리 ── */
const MAX_TEXT = 2000;      // 칸 하나 최대 글자 수
const MAX_ARCHIVES = 300;   // 보관함 최대 개수
const MAX_MY_MENUS = 300;   // 내 메뉴 최대 개수
const MAX_BACKUP_BYTES = 5 * 1024 * 1024;
function cleanText(v, max = MAX_TEXT) {
  if (typeof v === "number") v = String(v);
  return typeof v === "string" ? v.slice(0, max) : "";
}
function cleanDay(d) {
  const out = {};
  const src = d && typeof d === "object" && !Array.isArray(d) ? d : {};
  Object.keys(EMPTY_DAY).forEach(k => { out[k] = cleanText(src[k]); });
  return out;
}
function cleanWeek(w) {
  const src = w && typeof w === "object" && !Array.isArray(w) ? w : {};
  const out = {};
  DAYS.forEach(d => { out[d] = cleanDay(src[d]); });
  return out;
}
function isValidISO(v) { return typeof v === "string" && !isNaN(new Date(v)); }
function cleanArchives(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(a => a && typeof a === "object" && a.week && typeof a.week === "object")
    .slice(0, MAX_ARCHIVES)
    .map((a, i) => ({
      id: typeof a.id === "string" && a.id ? a.id.slice(0, 60) : "a" + Date.now() + "_" + i,
      name: cleanText(a.name, 60).trim() || "이름 없는 식단",
      savedAt: isValidISO(a.savedAt) ? a.savedAt : new Date().toISOString(),
      week: cleanWeek(a.week)
    }));
}
function cleanChecked(v) {
  if (!v || typeof v !== "object" || Array.isArray(v)) return {};
  const out = {};
  Object.keys(v).forEach(k => { if (v[k] === true && k.length <= 200) out[k] = true; });
  return out;
}
function cleanSettings(v) {
  const s = v && typeof v === "object" && !Array.isArray(v) ? v : {};
  return {
    childName: cleanText(s.childName, 20).trim() || DEFAULT_NAME,
    showWeekend: s.showWeekend === true,
    showSnack: s.showSnack === true,
    currentName: cleanText(s.currentName, 60).trim() || defaultArchiveName()
  };
}
function withJosa(name) {
  const n = (name || "").trim() || DEFAULT_NAME;
  const code = n.charCodeAt(n.length - 1);
  const isHangul = code >= 0xac00 && code <= 0xd7a3;
  const hasJong = isHangul && (code - 0xac00) % 28 !== 0;
  return hasJong ? n + "이" : n;
}
function splitItems(text) {
  return String(text || "").split(/[,\n/·]+/).map(s => s.trim()).filter(Boolean);
}
/* 내 메뉴 목록 정리 (저장값·백업 파일 모두 같은 모양으로) */
function cleanMyMenus(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(m => m && typeof m.name === "string" && m.name.trim())
    .slice(0, MAX_MY_MENUS)
    .map((m, i) => ({
      id: typeof m.id === "string" && m.id ? m.id.slice(0, 60) : "u" + Date.now() + "_" + i,
      name: m.name.trim().slice(0, 60),
      ing: (Array.isArray(m.ing)
        ? m.ing.filter(x => typeof x === "string" || typeof x === "number").map(x => String(x).trim())
        : splitItems(typeof m.ing === "string" ? m.ing : "")).filter(Boolean).slice(0, 50).map(x => x.slice(0, 60)),
      tip: cleanText(m.tip, 500),
      savedAt: isValidISO(m.savedAt) ? m.savedAt : new Date().toISOString()
    }));
}
function mealTipFrom(day) {
  const parts = [];
  const night = (day.prepNight || "").trim();
  const morning = (day.prepMorning || "").trim();
  if (night) parts.push("전날 밤 · " + night);
  if (morning) parts.push("아침 · " + morning);
  return parts.join(" / ");
}
function todayLabel() {
  const d = new Date();
  const mm = d.getMonth() + 1, dd = d.getDate();
  const day = ["일", "월", "화", "수", "목", "금", "토"][d.getDay()];
  return `${mm}월 ${dd}일 (${day})`;
}
function stampLabel(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d)) return "";
  return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`;
}
function defaultArchiveName() {
  const d = new Date();
  const weekOfMonth = Math.floor((d.getDate() - 1) / 7) + 1;
  return `${d.getMonth() + 1}월 ${weekOfMonth}주차 식단`;
}
function isWarmText(t) {
  const s = typeof t === "string" ? t : "";
  return ["국", "찌개", "탕", "갈비", "돈까스", "불고기", "오리", "제육", "볶음", "찜"].some(k => s.includes(k));
}
function highlight(text, query) {
  const q = (query || "").trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx < 0) return text;
  return (
    <React.Fragment>
      {text.slice(0, idx)}
      <mark className="bg-[#F7E4C3] text-[#2B2927] rounded px-0.5">{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </React.Fragment>
  );
}

/* ────────────────────────────────────────────────────────────
   3. 아이콘 · 공통 UI
   ──────────────────────────────────────────────────────────── */
function Icon({ name, className = "w-5 h-5" }) {
  const paths = {
    bowl:  <><path d="M3 11h18a9 9 0 0 1-18 0Z" /><path d="M8 3.5c0 1.5-1 2-1 3" /><path d="M12 3.5c0 1.5-1 2-1 3" /><path d="M16 3.5c0 1.5-1 2-1 3" /></>,
    table: <><rect x="3" y="4" width="18" height="16" rx="2.5" /><path d="M3 10h18M9 10v10M15 10v10" /></>,
    box:   <><path d="M4 7.5 12 4l8 3.5v9L12 20l-8-3.5v-9Z" /><path d="M4 7.5 12 11l8-3.5M12 11v9" /></>,
    gear:  <><circle cx="12" cy="12" r="3.2" /><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 7.5 19l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3.6 15H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.1-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 9 4.6V4a2 2 0 1 1 4 0v.1A1.6 1.6 0 0 0 15.7 5l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.6 1.6 0 0 0 19.4 11h.6a2 2 0 1 1 0 4h-.6Z" /></>,
    search:<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" /></>,
    plus:  <><path d="M12 5v14M5 12h14" /></>,
    close: <><path d="M18 6 6 18M6 6l12 12" /></>,
    sparkle:<><path d="M12 3.5l1.7 4.6 4.6 1.7-4.6 1.7L12 16.1l-1.7-4.6L5.7 9.8l4.6-1.7L12 3.5Z" /><path d="M18.5 15.5l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7.7-1.9Z" /></>,
    print: <><path d="M7 8V4h10v4" /><rect x="3" y="8" width="18" height="8" rx="2" /><path d="M7 14h10v6H7z" /></>,
    trash: <><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13" /></>,
    check: <><path d="m4.5 12.5 5 5 10-11" /></>,
    down:  <><path d="M12 4v11" /><path d="m7.5 11 4.5 4.5L16.5 11" /><path d="M4.5 20h15" /></>,
    up:    <><path d="M12 19V8" /><path d="m7.5 12 4.5-4.5L16.5 12" /><path d="M4.5 4h15" /></>,
    clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
    edit:  <><path d="M4 20h4l10-10-4-4L4 16v4Z" /><path d="m14 6 4 4" /></>,
    chevron:<><path d="m9 6 6 6-6 6" /></>
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
         strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {paths[name] || null}
    </svg>
  );
}

function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative w-12 h-7 rounded-full transition-colors duration-200 shrink-0 ${checked ? "bg-terra" : "bg-[#E7E1D6]"}`}>
      <span className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow transition-all duration-200 ${checked ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

function Sheet({ open, onClose, children, title, subtitle, maxW = "max-w-md" }) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-[#2B2927]/35 backdrop-blur-[2px] anim-fade" onClick={onClose} />
      <div className={`relative w-full ${maxW} bg-white rounded-t-[2rem] shadow-2xl anim-sheet flex flex-col max-h-[92vh]`}>
        <div className="pt-2.5 flex justify-center shrink-0">
          <span className="w-10 h-1.5 rounded-full bg-[#E7E1D6]" />
        </div>
        {children}
      </div>
    </div>
  );
}

function Toast({ message, top }) {
  if (!message) return null;
  return (
    <div className={`toast-wrap fixed left-0 right-0 ${top ? "top-4" : "bottom-24"} z-[60] flex justify-center px-6 pointer-events-none`}>
      <div className="anim-toast bg-ink/95 text-white text-[12.5px] font-bold px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2">
        <Icon name="check" className="w-4 h-4 text-[#7FB79B]" />
        {message}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
   4. 식단 탭
   ──────────────────────────────────────────────────────────── */
function MealField({ meal, value, onChange, onRecommend, onSaveMine, saved }) {
  const hasText = !!(value || "").trim();
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-[10.5px] font-bold text-[#8A8378] flex items-center gap-1.5 tracking-wide">
          <span className="text-[12px]">{meal.icon}</span>
          {meal.label}
          {meal.key === "lunch" && isWarmText(value) && (
            <span className="text-[9px] font-black text-[#2F6B55] bg-[#EDF3EF] border border-[#DDE9E2] px-1.5 py-0.5 rounded-md">보온 필수</span>
          )}
        </label>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={onSaveMine} disabled={!hasText}
            aria-label={`${meal.label} 메뉴를 내 메뉴로 저장`}
            className={`text-[10px] font-bold px-2 py-1 rounded-lg transition ${
              !hasText
                ? "text-[#D8D1C4] bg-[#FAF7F2]"
                : saved
                  ? "text-[#8C6420] bg-[#FBF3E6] border border-[#EBD9BE]"
                  : "text-[#B5813F] bg-[#FBF3E6] active:scale-95"
            }`}>
            ⭐ {saved ? "저장됨" : "내 메뉴"}
          </button>
          <button type="button" onClick={onRecommend}
            className="text-[10px] font-bold text-terra bg-[#FBF4EC] px-2 py-1 rounded-lg active:scale-95 transition">
            추천
          </button>
        </div>
      </div>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={meal.key === "lunch" ? "예: 제육덮밥, 계란말이" : "메뉴를 입력하세요"}
        className="w-full px-3.5 py-3 bg-[#FAF7F2] rounded-xl text-[13.5px] font-medium text-[#3F3B36] placeholder:text-[#B5AEA2] outline-none focus:bg-white focus:ring-2 focus:ring-[#F1DACB] border border-transparent focus:border-[#F1DACB] transition"
      />
    </div>
  );
}

function HomeTab({ childName, days, selectedDay, setSelectedDay, day, updateDay, groceryList, checked, toggleChecked, resetChecked,
                   archiveName, setArchiveName, onSaveArchive, onOpenRecommend, onClearDay,
                   myMenuNames, onSaveMyMenu, showSnack, onToggleSnack }) {
  const total = groceryList.length;
  const done = groceryList.filter(i => checked[i]).length;

  return (
    <div className="px-4 pb-6 space-y-4">
      {/* 요일 탭 */}
      <div className="flex gap-1 p-1.5 bg-white rounded-2xl shadow-sm border border-line">
        {days.map(d => {
          const active = selectedDay === d;
          return (
            <button key={d} onClick={() => setSelectedDay(d)}
              className={`flex-1 py-2.5 rounded-xl text-[13px] font-black transition-all duration-200 ${
                active
                  ? "bg-terra text-white shadow-sm scale-[1.03]"
                  : "text-[#8A8378] hover:text-[#57524B] hover:bg-[#FAF7F2]"
              }`}
              aria-pressed={active}>
              {d}
            </button>
          );
        })}
      </div>

      {/* 추천 메뉴 진입 */}
      <button onClick={() => onOpenRecommend("lunch")}
        className="w-full rounded-2xl bg-gradient-to-br from-[#E86A33] via-[#E06A32] to-[#C9561F] p-4 flex items-center gap-3.5 shadow-sm active:scale-[0.99] transition text-left">
        <span className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center text-[20px] shrink-0">🍱</span>
        <span className="flex-1 min-w-0">
          <span className="block text-[13.5px] font-black text-white tracking-tight">엄마표 인기 도시락 32가지</span>
          <span className="block text-[10.5px] text-white/80 font-semibold mt-0.5">
            누르면 {DAY_FULL[selectedDay]} {selectedDay === "토" || selectedDay === "일" ? "점심" : "도시락"}에 재료까지 자동으로
          </span>
        </span>
        <Icon name="chevron" className="w-4 h-4 text-white/80" />
      </button>

      {/* 식단 카드 */}
      <section className="bg-white rounded-3xl p-5 shadow-sm border border-line">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[16px] font-black text-ink tracking-tight flex items-center gap-2">
            {DAY_FULL[selectedDay]} 식단
            {selectedDay === "토" || selectedDay === "일" ? <span className="text-[9px] font-bold text-[#8A8378] bg-[#F4F0E9] px-2 py-0.5 rounded-md">주말</span> : null}
          </h2>
          <button onClick={onClearDay} aria-label="이 요일 비우기"
            className="p-2 rounded-xl text-[#B5AEA2] hover:text-[#A9483B] hover:bg-[#FBF0ED] transition">
            <Icon name="trash" className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3.5">
          {MAIN_MEALS.map(meal => (
            <MealField key={meal.key} meal={meal}
              value={day[meal.key] || ""}
              onChange={(v) => updateDay(meal.key, v)}
              onRecommend={() => onOpenRecommend(meal.key)}
              onSaveMine={() => onSaveMyMenu(meal.key)}
              saved={myMenuNames.includes((day[meal.key] || "").trim())} />
          ))}
        </div>

        {/* 간식 칸 (선택) */}
        {showSnack ? (
          <div className="mt-3.5 pt-3.5 border-t border-dashed border-line">
            <MealField meal={MEALS.find(m => m.key === "snack")}
              value={day.snack || ""}
              onChange={(v) => updateDay("snack", v)}
              onRecommend={() => onOpenRecommend("snack")}
              onSaveMine={() => onSaveMyMenu("snack")}
              saved={myMenuNames.includes((day.snack || "").trim())} />
            <button type="button" onClick={onToggleSnack}
              className="mt-1.5 text-[9.5px] font-bold text-[#8A8378] hover:text-[#57524B] underline underline-offset-2">
              간식 칸 숨기기
            </button>
          </div>
        ) : (
          <button type="button" onClick={onToggleSnack}
            className="mt-3.5 w-full py-2.5 rounded-xl border border-dashed border-[#D9D2C7] text-[10.5px] font-bold text-[#8A8378] hover:text-[#57524B] hover:border-[#C9C0B2] transition">
            🍪 간식 칸 추가
          </button>
        )}

        <p className="text-[10px] text-[#8A8378] font-semibold mt-3.5 leading-relaxed flex items-start gap-1.5">
          <span className="text-[#C99A5B] leading-none mt-px">⭐</span>
          <span>누르면 이 끼니 메뉴와 이 요일 장볼 재료, 준비 메모가 <b className="text-[#6B655C]">내 메뉴</b>에 저장돼요.</span>
        </p>
      </section>

      {/* 준비 메모 */}
      <section className="grid grid-cols-2 gap-3">
        <div className="bg-white p-4 rounded-2xl shadow-sm border-t-[3px] border-[#8FAF9D]">
          <p className="text-[9.5px] font-black text-[#5F8272] mb-1.5 tracking-widest uppercase flex items-center gap-1">
            <Icon name="clock" className="w-3 h-3" /> 전날 밤
          </p>
          <textarea rows="3" value={day.prepNight || ""} onChange={(e) => updateDay("prepNight", e.target.value)}
            placeholder="재워두기, 해동, 다져두기"
            className="w-full text-[11.5px] leading-relaxed bg-transparent resize-none outline-none text-[#57524B] placeholder:text-[#B5AEA2] font-medium" />
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border-t-[3px] border-[#D9B382]">
          <p className="text-[9.5px] font-black text-[#B5813F] mb-1.5 tracking-widest uppercase flex items-center gap-1">
            <Icon name="clock" className="w-3 h-3" /> 아침 조리
          </p>
          <textarea rows="3" value={day.prepMorning || ""} onChange={(e) => updateDay("prepMorning", e.target.value)}
            placeholder="굽기, 데우기, 담기"
            className="w-full text-[11.5px] leading-relaxed bg-transparent resize-none outline-none text-[#57524B] placeholder:text-[#B5AEA2] font-medium" />
        </div>
      </section>

      {/* 요일별 장볼 것 */}
      <section className="bg-[#FBF4EC] rounded-2xl p-4 border border-line">
        <label className="text-[9.5px] font-black text-[#C9561F] mb-1.5 flex items-center gap-1.5 tracking-widest uppercase">
          <Icon name="bowl" className="w-3.5 h-3.5" /> 이 요일 장볼 것
        </label>
        <input value={day.grocery || ""} onChange={(e) => updateDay("grocery", e.target.value)}
          placeholder="예: 돈까스, 어묵, 방울토마토 (콤마로 구분)"
          className="w-full px-3 py-2.5 bg-white rounded-xl text-[12px] font-semibold text-[#3F3B36] placeholder:text-[#B5AEA2] outline-none focus:ring-2 focus:ring-[#F1DACB] border border-transparent" />
      </section>

      {/* 주간 통합 장보기 */}
      <section className="bg-ink text-white rounded-3xl p-5 shadow-sm border border-[#3A3734]">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <h3 className="text-[12px] font-black tracking-widest uppercase text-[#C9561F]">주간 장보기</h3>
            {total > 0 && (
              <span className="text-[9.5px] font-bold text-[#8A8378] bg-ink px-2 py-0.5 rounded-full">{done}/{total}</span>
            )}
          </div>
          <button onClick={resetChecked}
            className="text-[9.5px] font-bold text-[#8A8378] hover:text-white bg-white/10 hover:bg-white/20 px-2.5 py-1.5 rounded-lg transition">
            체크 초기화
          </button>
        </div>

        {total > 0 ? (
          <>
            <div className="flex flex-wrap gap-1.5 max-h-56 overflow-y-auto no-scrollbar">
              {groceryList.map(item => {
                const on = !!checked[item];
                return (
                  <button key={item} onClick={() => toggleChecked(item)}
                    aria-pressed={on} aria-label={`${item} ${on ? "체크 해제" : "체크"}`}
                    className={`flex items-center gap-1.5 text-[11.5px] px-2.5 py-2 rounded-xl border font-bold transition-all duration-150 active:scale-95 ${
                      on
                        ? "bg-white/[0.06] text-[#57524B] border-[#3A3734] line-through decoration-[#8A8378] decoration-2"
                        : "bg-ink text-[#F6E3D8] border-[#3A3734]"
                    }`}>
                    <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 transition ${
                      on ? "bg-terra border-terra" : "border-[#5A554D]"
                    }`}>
                      {on ? <Icon name="check" className="w-2.5 h-2.5 text-[#2B2927]" /> : null}
                    </span>
                    {item}
                  </button>
                );
              })}
            </div>
            {done === total && total > 0 && (
              <p className="text-[10.5px] text-[#D08A62] font-bold mt-3 flex items-center gap-1.5">
                <Icon name="check" className="w-3.5 h-3.5" /> 장보기 완료! 이제 도시락만 싸면 돼요.
              </p>
            )}
          </>
        ) : (
          <p className="text-[11px] text-[#6B655C] leading-relaxed">
            위 주황색 칸에 장볼 재료를 적으면<br />이번 주 재료가 여기 한 번에 모여요.
          </p>
        )}
      </section>

      {/* 저장 */}
      <section className="bg-[#F4F0E9] p-2 rounded-2xl flex gap-2">
        <input value={archiveName} onChange={(e) => setArchiveName(e.target.value)}
          placeholder="이번 주 식단 이름 (예: 12월 1주차)"
          className="flex-1 min-w-0 px-3.5 py-3 text-[12.5px] font-semibold bg-white rounded-xl outline-none focus:ring-2 focus:ring-[#DED7C9] text-[#3F3B36] placeholder:text-[#B5AEA2]" />
        <button onClick={onSaveArchive}
          className="bg-ink text-white px-5 py-2.5 rounded-xl text-[12.5px] font-black shadow-sm active:scale-95 transition shrink-0">
          저장
        </button>
      </section>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
   5. 한눈에 보기 탭 (+ 인쇄)
   ──────────────────────────────────────────────────────────── */
function WeeklyTab({ days, week, archiveName, onPrint, onImage, meals }) {
  return (
    <div className="px-4 pb-6 space-y-4">
      <div>
        <h2 className="text-[17px] font-black text-ink tracking-tight">주간 식단 한눈에</h2>
        <p className="text-[11px] text-[#8A8378] font-semibold mt-0.5">{archiveName} · {days[0]}~{days[days.length - 1]}요일 · {days.length}일</p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button onClick={onImage} aria-label="주간 식단표 이미지로 저장"
          className="flex items-center justify-center gap-1.5 bg-white text-[#3F3B36] border border-[#E4DED2] px-3 py-2.5 rounded-xl text-[11.5px] font-black shadow-sm active:scale-95 transition">
          🖼️ 이미지 저장
        </button>
        <button onClick={onPrint}
          className="flex items-center justify-center gap-1.5 bg-ink text-white px-3 py-2.5 rounded-xl text-[11.5px] font-black shadow-sm active:scale-95 transition">
          <Icon name="print" className="w-4 h-4" /> 인쇄 / PDF
        </button>
      </div>

      <div className="bg-white rounded-2xl p-3 shadow-sm border border-line overflow-hidden">
        <table className="w-full border-collapse table-fixed">
          <colgroup>
            <col style={{ width: "26px" }} />
            {meals.map(m => <col key={m.key} />)}
          </colgroup>
          <thead>
            <tr>
              <th className="w-7"></th>
              {meals.map(m => (
                <th key={m.key} className="text-[9.5px] font-black text-[#8A8378] py-2 px-1 text-center border-b border-line">
                  {m.short}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {days.map(d => (
              <tr key={d} className="align-top">
                <td className="text-[10.5px] font-black text-[#8A8378] text-center py-2.5 border-b border-[#F4F0E9]">{d}</td>
                {meals.map(m => {
                  const txt = week[d][m.key] || "";
                  const warm = m.key === "lunch" && isWarmText(txt);
                  return (
                    <td key={m.key} className={`py-2.5 px-1 border-b border-[#F4F0E9] text-[10px] leading-[1.45] break-keep ${m.key === "lunch" ? "bg-[#FDF7F2]" : ""}`}>
                      <span className={`block font-bold ${txt ? "text-[#3F3B36]" : "text-[#D8D1C4]"}`}>
                        {txt || "—"}
                      </span>
                      {warm && <span className="inline-block mt-1 text-[8px] font-black text-[#2F6B55] bg-[#EDF3EF] px-1 py-0.5 rounded">보온</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 준비 메모 */}
      <section className="bg-white rounded-2xl p-5 shadow-sm border border-line">
        <h3 className="text-[11px] font-black text-[#8A8378] tracking-widest uppercase mb-3">준비 메모</h3>
        <ul className="space-y-2.5">
          {days.map(d => {
            const night = week[d].prepNight || "", morning = week[d].prepMorning || "";
            if (!night && !morning) return null;
            return (
              <li key={d} className="flex gap-3 text-[11.5px] leading-relaxed">
                <span className="w-5 h-5 shrink-0 rounded-lg bg-[#F4F0E9] text-[#6B655C] text-[10px] font-black flex items-center justify-center mt-0.5">{d}</span>
                <span className="text-[#6B655C]">
                  {night && <><b className="text-[#2F6B55] font-bold">밤</b> {night}</>}
                  {night && morning && <span className="text-[#D8D1C4] mx-1.5">|</span>}
                  {morning && <><b className="text-[#B5813F] font-bold">아침</b> {morning}</>}
                </span>
              </li>
            );
          })}
          {days.every(d => !week[d].prepNight && !week[d].prepMorning) && (
            <li className="text-[11px] text-[#B5AEA2]">아직 준비 메모가 없어요.</li>
          )}
        </ul>
      </section>

      <div className="rounded-2xl bg-white border border-line p-4 flex items-start gap-3">
        <span className="text-[16px]">🖨</span>
        <div className="text-[10.5px] leading-relaxed text-[#6B655C] font-medium">
          <b className="text-[#3F3B36]">인쇄 / PDF 저장</b>을 누르면 냉장고에 붙일 수 있는 A4 식단표가 나와요. 인쇄 창에서 “PDF로 저장”을 고르면 파일로도 남길 수 있어요.
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
   6. 보관함 탭 (+ 메뉴 검색)
   ──────────────────────────────────────────────────────────── */
function ArchiveTab({ archives, query, setQuery, results, onLoad, onDelete, onGoSave, archiveName, week, days }) {
  const q = query.trim();
  return (
    <div className="px-4 pb-6 space-y-4">
      <div>
        <h2 className="text-[17px] font-black text-ink tracking-tight">보관함</h2>
        <p className="text-[11px] text-[#8A8378] font-semibold mt-0.5">지난 식단을 불러오거나, 메뉴로 찾아볼 수 있어요.</p>
      </div>

      {/* 검색 */}
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B5AEA2]">
          <Icon name="search" className="w-4 h-4" />
        </span>
        <input value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="저번에 뭐 해줬지? 메뉴로 검색 (예: 돈까스)"
          className="w-full pl-10 pr-10 py-3.5 bg-white rounded-2xl text-[12.5px] font-semibold text-[#3F3B36] placeholder:text-[#B5AEA2] outline-none focus:ring-2 focus:ring-[#F1DACB] shadow-sm border border-line" />
        {q && (
          <button onClick={() => setQuery("")} aria-label="검색어 지우기"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#B5AEA2] hover:text-[#6B655C]">
            <Icon name="close" className="w-4 h-4" />
          </button>
        )}
      </div>

      {q ? (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <p className="text-[10.5px] font-black text-[#8A8378] tracking-wider">검색 결과 {results.length}건</p>
            <p className="text-[10px] text-[#B5AEA2] font-semibold">현재 식단 + 보관함 전체</p>
          </div>
          {results.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border border-line">
              <p className="text-[24px] mb-2">🔍</p>
              <p className="text-[12.5px] font-bold text-[#57524B]">“{q}”은 아직 없어요</p>
              <p className="text-[10.5px] text-[#8A8378] mt-1 leading-relaxed">다른 메뉴 이름으로 찾아보거나,<br />이번 주 식단에 넣어보세요.</p>
            </div>
          ) : (
            results.map((r, i) => (
              <div key={i} className="bg-white rounded-2xl p-4 border border-line shadow-sm">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className={`text-[9.5px] font-black px-2 py-1 rounded-lg ${
                    r.isCurrent ? "bg-[#FBE6DA] text-[#C9561F]" : "bg-[#F4F0E9] text-[#6B655C]"}`}>
                    {r.label}
                  </span>
                  <span className="text-[9.5px] text-[#B5AEA2] font-bold">{r.savedAtLabel}</span>
                </div>
                <p className="text-[13px] font-bold text-[#3F3B36] leading-snug">
                  <span className="text-[#8A8378] font-black mr-1.5">{r.day}</span>
                  {highlight(r.menu, q)}
                </p>
                <p className="text-[9.5px] text-[#8A8378] font-bold mt-1">{r.meal}</p>
              </div>
            ))
          )}
        </section>
      ) : (
        <>
          <section className="bg-gradient-to-br from-[#2B2927] to-[#1E1C1A] rounded-2xl p-4 flex items-center gap-3 text-white">
            <div className="flex-1 min-w-0">
              <p className="text-[9.5px] font-black text-[#C9561F] tracking-widest uppercase">현재 작업 중</p>
              <p className="text-[13px] font-black truncate mt-0.5">{archiveName}</p>
              <p className="text-[10px] text-[#8A8378] mt-0.5">점심 {days.map(d => week[d].lunch).filter(Boolean).length}개 · 장보기 {days.reduce((n, d) => n + splitItems(week[d].grocery).length, 0)}개</p>
            </div>
            <button onClick={onGoSave} className="text-[10.5px] font-black bg-white/10 hover:bg-white/20 px-3 py-2 rounded-xl shrink-0">식단으로</button>
          </section>

          <section className="space-y-2.5">
            <p className="text-[10.5px] font-black text-[#8A8378] tracking-wider px-1">저장된 식단 {archives.length}개</p>
            {archives.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center border border-line">
                <p className="text-[24px] mb-2">🗂</p>
                <p className="text-[12.5px] font-bold text-[#57524B]">저장된 식단이 없어요</p>
                <p className="text-[10.5px] text-[#8A8378] mt-1 leading-relaxed">식단을 짜고 아래 칸에 이름을 붙여<br />저장해 두면 다음 방학에 바로 꺼내 쓸 수 있어요.</p>
              </div>
            ) : archives.map(a => {
              const lunches = days.map(d => (a.week[d] || {}).lunch).filter(Boolean);
              return (
                <div key={a.id} className="bg-white rounded-2xl p-4 border border-line shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[13px] font-black text-ink truncate">{a.name}</p>
                      <p className="text-[9.5px] text-[#8A8378] font-bold mt-0.5">{stampLabel(a.savedAt)} 저장 · {lunches.length}일치</p>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      <button onClick={() => onLoad(a)}
                        className="text-[10.5px] font-black text-white bg-terra px-3 py-2 rounded-xl active:scale-95 transition">불러오기</button>
                      <button onClick={() => onDelete(a)} aria-label={`${a.name} 삭제`}
                        className="p-2 rounded-xl text-[#B5AEA2] hover:text-[#A9483B] hover:bg-[#FBF0ED] transition">
                        <Icon name="trash" className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-[10.5px] text-[#8A8378] mt-2 leading-relaxed line-clamp-2">{lunches.slice(0, 3).join(" · ")}</p>
                </div>
              );
            })}
          </section>
        </>
      )}
    </div>
  );
}
/* ────────────────────────────────────────────────────────────
   7. 설정 탭
   ──────────────────────────────────────────────────────────── */
function SettingsTab({ childName, setChildName, showWeekend, setShowWeekend, showSnack, setShowSnack, onBackup, onRestoreClick, onResetAll, fileRef, onFileChange }) {
  return (
    <div className="px-4 pb-6 space-y-4">
      <div>
        <h2 className="text-[17px] font-black text-ink tracking-tight">설정</h2>
        <p className="text-[11px] text-[#8A8378] font-semibold mt-0.5">우리 집에 맞게 이름을 바꾸고, 백업해 두세요.</p>
      </div>

      <section className="bg-white rounded-2xl p-4 border border-line shadow-sm">
        <label className="text-[10.5px] font-black text-[#8A8378] tracking-widest uppercase block mb-2">아이 이름</label>
        <input value={childName} onChange={(e) => setChildName(e.target.value)} maxLength={10}
          placeholder="우리아이"
          className="w-full px-3.5 py-3 bg-[#FAF7F2] rounded-xl text-[13.5px] font-bold text-[#3F3B36] outline-none focus:bg-white focus:ring-2 focus:ring-[#F1DACB] border border-transparent focus:border-[#F1DACB] transition" />
        <p className="text-[10.5px] text-[#8A8378] mt-2 font-semibold">
          제목 미리보기 · <span className="text-[#57524B] font-black">🍱 {withJosa(childName)} 방학도시락 식단표</span>
        </p>
      </section>

      <section className="bg-white rounded-2xl p-4 border border-line shadow-sm flex items-center justify-between gap-3">
        <div>
          <p className="text-[12.5px] font-black text-[#3F3B36]">주말(토·일) 함께 보기</p>
          <p className="text-[10.5px] text-[#8A8378] mt-0.5 font-medium">방학엔 주말도 챙겨야 하니까요.</p>
        </div>
        <Switch checked={showWeekend} onChange={setShowWeekend} label="주말 포함" />
      </section>

      <section className="bg-white rounded-2xl p-4 border border-line shadow-sm flex items-center justify-between gap-3">
        <div>
          <p className="text-[12.5px] font-black text-[#3F3B36]">🍪 간식 칸 표시</p>
          <p className="text-[10.5px] text-[#8A8378] mt-0.5 font-medium">방과 후 간식까지 챙길 때 켜 두세요.</p>
        </div>
        <Switch checked={showSnack} onChange={setShowSnack} label="간식 칸 표시" />
      </section>

      <section className="bg-white rounded-2xl p-4 border border-line shadow-sm space-y-2.5">
        <p className="text-[10.5px] font-black text-[#8A8378] tracking-widest uppercase">백업</p>
        <button onClick={onBackup}
          className="w-full flex items-center justify-between px-3.5 py-3 bg-[#FAF7F2] hover:bg-[#F4F0E9] rounded-xl transition">
          <span className="flex items-center gap-2.5 text-[12px] font-bold text-[#3F3B36]">
            <Icon name="down" className="w-4 h-4 text-[#8A8378]" /> 백업 저장 (.json)
          </span>
          <Icon name="chevron" className="w-3.5 h-3.5 text-[#B5AEA2]" />
        </button>
        <button onClick={onRestoreClick}
          className="w-full flex items-center justify-between px-3.5 py-3 bg-[#FAF7F2] hover:bg-[#F4F0E9] rounded-xl transition">
          <span className="flex items-center gap-2.5 text-[12px] font-bold text-[#3F3B36]">
            <Icon name="up" className="w-4 h-4 text-[#8A8378]" /> 불러오기 (.json)
          </span>
          <Icon name="chevron" className="w-3.5 h-3.5 text-[#B5AEA2]" />
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" onChange={onFileChange} className="hidden" />
        <p className="text-[10px] text-[#8A8378] leading-relaxed font-medium pt-0.5">
          식단·내 메뉴·보관함·설정이 이 기기 브라우저에만 저장돼요. 폰을 바꾸거나 브라우저를 지우기 전엔 꼭 백업해 주세요.
        </p>
      </section>

      <section className="bg-white rounded-2xl p-4 border border-line shadow-sm">
        <button onClick={onResetAll}
          className="w-full flex items-center justify-between px-3.5 py-3 bg-[#FBF0ED]/70 hover:bg-[#FBF0ED] rounded-xl transition">
          <span className="flex items-center gap-2.5 text-[12px] font-bold text-[#A9483B]">
            <Icon name="trash" className="w-4 h-4" /> 모든 데이터 지우기
          </span>
          <Icon name="chevron" className="w-3.5 h-3.5 text-[#D9B3A9]" />
        </button>
      </section>

      <div className="text-center pt-2 pb-4">
        <p className="text-[10px] font-bold text-[#B5AEA2]">방학도시락 식단표 · v{APP_VERSION}</p>
        <p className="text-[9.5px] text-[#B5AEA2] mt-1">아이 이름은 이 기기 밖으로 나가지 않아요.</p>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
   8. 추천 메뉴 시트 (+ ⭐ 내 메뉴)
   ──────────────────────────────────────────────────────────── */
function MyMenuPane({ myMenus, addedNames, onAdd, onAddManual, onDeleteMy }) {
  const [name, setName] = useState("");
  const [ing, setIng] = useState("");
  const [tip, setTip] = useState("");

  const submit = () => {
    const ok = onAddManual({ name, ing, tip });
    if (ok) { setName(""); setIng(""); setTip(""); }
  };

  return (
    <React.Fragment>
      {/* 새 메뉴 추가 */}
      <div className="rounded-2xl border border-dashed border-[#E9C9B7] bg-[#FCF5EE] p-3.5 space-y-2">
        <p className="text-[10.5px] font-black text-terra tracking-wider flex items-center gap-1.5">
          <Icon name="plus" className="w-3.5 h-3.5" /> 새 메뉴 추가
        </p>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40}
          placeholder="메뉴 이름 (예: 잡채밥)" aria-label="메뉴 이름"
          className="w-full px-3 py-2.5 bg-white rounded-xl text-[12.5px] font-bold text-[#3F3B36] placeholder:text-[#B5AEA2] outline-none focus:ring-2 focus:ring-[#F1DACB] border border-transparent" />
        <input value={ing} onChange={(e) => setIng(e.target.value)}
          placeholder="필요 재료 (콤마로 구분) 예: 당면, 시금치, 소고기" aria-label="필요 재료"
          className="w-full px-3 py-2.5 bg-white rounded-xl text-[12px] font-semibold text-[#3F3B36] placeholder:text-[#B5AEA2] outline-none focus:ring-2 focus:ring-[#F1DACB] border border-transparent" />
        <textarea rows="2" value={tip} onChange={(e) => setTip(e.target.value)}
          placeholder="준비 팁·메모 (선택) 예: 당면은 전날 밤 불려두기" aria-label="준비 팁"
          className="w-full px-3 py-2.5 bg-white rounded-xl text-[12px] font-medium text-[#57524B] placeholder:text-[#B5AEA2] outline-none resize-none focus:ring-2 focus:ring-[#F1DACB] border border-transparent" />
        <button onClick={submit}
          className="w-full bg-terra text-white py-2.5 rounded-xl text-[12px] font-black shadow-sm active:scale-[0.99] transition">
          내 메뉴에 저장
        </button>
      </div>

      {myMenus.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white p-7 text-center">
          <p className="text-[22px] mb-1.5">⭐</p>
          <p className="text-[12.5px] font-bold text-[#57524B]">아직 저장한 내 메뉴가 없어요</p>
          <p className="text-[10.5px] text-[#8A8378] mt-1 leading-relaxed">
            위에서 직접 추가하거나,<br />식단 화면에서 <b className="text-[#B5813F]">⭐</b> 를 눌러 저장해 보세요.
          </p>
        </div>
      ) : myMenus.map(m => {
        const added = addedNames.includes(m.name);
        return (
          <div key={m.id} className={`rounded-2xl border p-3.5 transition ${added ? "border-[#F1DACB] bg-[#FDF7F2]" : "border-line bg-white"}`}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[13px] font-black text-ink flex items-start gap-1.5">
                  <span className="text-[#C99A5B] leading-tight">★</span>
                  <span className="break-keep">{m.name}</span>
                </p>
                {m.tip ? <p className="text-[10px] text-[#8A8378] font-semibold mt-1 leading-relaxed break-keep">{m.tip}</p> : null}
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <button onClick={() => onAdd(m)} disabled={added}
                  className={`flex items-center gap-1 text-[10.5px] font-black px-2.5 py-2 rounded-xl transition active:scale-95 ${
                    added ? "bg-[#EDF3EF] text-[#2F6B55]" : "bg-ink text-white"}`}>
                  {added ? <><Icon name="check" className="w-3 h-3" /> 추가됨</> : <><Icon name="plus" className="w-3 h-3" /> 넣기</>}
                </button>
                <button onClick={() => onDeleteMy(m)} aria-label={`${m.name} 삭제`}
                  className="text-[9.5px] font-bold text-[#B5AEA2] hover:text-[#A9483B] px-2 py-1 transition">삭제</button>
              </div>
            </div>
            {m.ing && m.ing.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {m.ing.map((g, i) => (
                  <span key={i} className="text-[9.5px] font-bold text-[#6B655C] bg-[#F4F0E9] px-1.5 py-0.5 rounded">{g}</span>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </React.Fragment>
  );
}

function RecommendSheet({ open, onClose, day, target, setTarget, cat, setCat, onAdd, addedNames,
                          myMenus, onAddManual, onDeleteMy, meals }) {
  return (
    <Sheet open={open} onClose={onClose} title="추천 메뉴" subtitle="엄마표 인기 도시락">
      <div className="px-5 pt-3 pb-3 shrink-0 border-b border-line">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-[16px] font-black text-ink tracking-tight">
              {cat === "mine" ? "내가 자주 해주는 도시락" : "엄마표 인기 도시락 32가지"}
            </h3>
            <p className="text-[10.5px] text-[#8A8378] font-semibold mt-0.5">
              {cat === "mine" ? `내가 저장한 메뉴 ${myMenus.length}개` : `전체 ${MENUS.length}가지`} · {DAY_FULL[day]}에 넣을 메뉴를 골라 주세요
            </p>
          </div>
          <button onClick={onClose} aria-label="닫기" className="p-2 -mr-1 -mt-1 text-[#B5AEA2] hover:text-[#6B655C]">
            <Icon name="close" className="w-5 h-5" />
          </button>
        </div>

        {/* 아침/점심/저녁 선택 */}
        <div className="flex gap-1 p-1 bg-[#F4F0E9] rounded-xl mt-3">
          {meals.map(m => (
            <button key={m.key} onClick={() => setTarget(m.key)}
              className={`flex-1 py-2 rounded-lg text-[11.5px] font-black transition ${
                target === m.key ? "bg-white text-[#C9561F] shadow-sm" : "text-[#8A8378]"}`}>
              {m.label}
            </button>
          ))}
        </div>

        {/* 카테고리 */}
        <div className="relative mt-2.5">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map(c => {
              const active = cat === c.id;
              const count = c.id === "mine" ? myMenus.length : null;
              return (
                <button key={c.id} onClick={() => setCat(c.id)}
                  className={`whitespace-nowrap flex items-center gap-1 px-3 py-1.5 rounded-full text-[10.5px] font-black border transition ${
                    active
                      ? "bg-ink text-white border-[#3A3734]"
                      : "bg-white text-[#6B655C] border-[#E4DED2]"}`}>
                  {c.emoji} {c.name}
                  {count !== null && (
                    <span aria-label={`내 메뉴 ${count}개`}
                      className={`text-[9px] font-black px-1.5 py-0.5 rounded-full leading-none ${
                        count > 0
                          ? (active ? "bg-white text-ink" : "bg-terra text-white")
                          : (active ? "bg-white/20 text-white" : "bg-[#F4F0E9] text-[#8A8378]")}`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="overflow-y-auto px-5 py-3 space-y-2.5">
        {cat === "mine" ? (
          <MyMenuPane myMenus={myMenus} addedNames={addedNames} onAdd={onAdd}
            onAddManual={onAddManual} onDeleteMy={onDeleteMy} />
        ) : MENUS.filter(m => cat === "all" || m.cat === cat).map(m => {
          const added = addedNames.includes(m.name);
          return (
            <div key={m.id} className={`rounded-2xl border p-3.5 transition ${added ? "border-[#F1DACB] bg-[#FDF7F2]" : "border-line bg-white"}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[13px] font-black text-ink flex items-center gap-1.5">
                    {m.name}
                    {m.warm && <span className="text-[8.5px] font-black text-[#2F6B55] bg-[#E4EFE9] px-1.5 py-0.5 rounded">보온</span>}
                  </p>
                  <p className="text-[10px] text-[#8A8378] font-semibold mt-1 leading-relaxed">{m.tip}</p>
                </div>
                <button onClick={() => onAdd(m)} disabled={added}
                  className={`shrink-0 flex items-center gap-1 text-[10.5px] font-black px-2.5 py-2 rounded-xl transition active:scale-95 ${
                    added ? "bg-[#EDF3EF] text-[#2F6B55]" : "bg-ink text-white"}`}>
                  {added ? <><Icon name="check" className="w-3 h-3" /> 추가됨</> : <><Icon name="plus" className="w-3 h-3" /> 넣기</>}
                </button>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {m.ing.map((ing, i) => (
                  <span key={i} className="text-[9.5px] font-bold text-[#6B655C] bg-[#F4F0E9] px-1.5 py-0.5 rounded">{ing}</span>
                ))}
              </div>
            </div>
          );
        })}
        <p className="text-center text-[9.5px] text-[#B5AEA2] py-3 leading-relaxed">
          {cat === "mine"
            ? "내 메뉴에 담아 두면 다음에 이 요일에 한 번에 넣을 수 있어요."
            : "메뉴를 넣으면 이 요일 장보기 목록에 재료도 함께 담겨요."}
        </p>
      </div>
    </Sheet>
  );
}

/* ────────────────────────────────────────────────────────────
   9. 인쇄용 시트
   ──────────────────────────────────────────────────────────── */
function PrintSheet({ childName, days, week, archiveName, meals }) {
  const all = [];
  days.forEach(d => splitItems(week[d].grocery).forEach(i => { if (!all.includes(i)) all.push(i); }));
  const mealHead = (m) => (m.key === "lunch" ? "점심 도시락" : m.label);
  return (
    <div className="print-sheet">
      <h1>🍱 {withJosa(childName)} 방학도시락 식단표</h1>
      <p className="ps-sub">{archiveName} · {days[0]}~{days[days.length - 1]}요일 · {todayLabel()} 기준</p>
      <table>
        <thead>
          <tr>
            <th></th>
            {meals.map(m => <th key={m.key}>{mealHead(m)}</th>)}
          </tr>
        </thead>
        <tbody>
          {days.map(d => (
            <tr key={d}>
              <td className="day">{d}</td>
              {meals.map(m => (
                <td key={m.key} className={m.key === "lunch" ? "lunch" : ""}>
                  {week[d][m.key] || ""}
                  {m.key === "lunch" && isWarmText(week[d].lunch) ? "  (보온)" : ""}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {all.length > 0 && (
        <p className="ps-shop"><b>장보기</b> · {all.join(", ")}</p>
      )}

      <div className="ps-prep">
        <h2>준비 메모</h2>
        <ul>
          {days.map(d => {
            const night = week[d].prepNight || "", morning = week[d].prepMorning || "";
            if (!night && !morning) return null;
            return (
              <li key={d}>
                <b>{d}요일</b>
                {night ? `전날 밤 — ${night}` : ""}
                {night && morning ? " / " : ""}
                {morning ? `아침 — ${morning}` : ""}
              </li>
            );
          })}
        </ul>
      </div>
      <p className="ps-foot">방학도시락 식단표 v{APP_VERSION} 로 만든 식단표</p>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
   9-B. 주간 식단표 이미지 (순수 canvas · 2배 고해상도)
   ──────────────────────────────────────────────────────────── */
const IMG_FONT = (size, weight) =>
  `${weight || 400} ${size}px Pretendard, -apple-system, BlinkMacSystemFont, "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif`;

function wrapCanvasText(ctx, text, maxW) {
  const out = [];
  String(text || "").split(/\n/).forEach(par => {
    if (!par) { out.push(""); return; }
    let line = "";
    for (const ch of par) {
      const next = line + ch;
      if (line && ctx.measureText(next).width > maxW) {
        out.push(line.replace(/\s+$/, ""));
        line = ch === " " ? "" : ch;
      } else {
        line = next;
      }
    }
    out.push(line);
  });
  return out.length ? out : [""];
}

function wrapCanvasList(ctx, items, maxW) {
  const lines = [];
  let cur = [];
  items.forEach(it => {
    const test = cur.concat(it).join(", ");
    if (cur.length && ctx.measureText(test).width > maxW) {
      lines.push(cur.join(", "));
      cur = [it];
    } else {
      cur.push(it);
    }
  });
  if (cur.length) lines.push(cur.join(", "));
  return lines;
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function buildWeeklyImage({ childName, days, week, archiveName, meals }) {
  const W = 900, PAD = 46, SCALE = 2;
  const C = {
    bg: "#FFFFFF", band: "#FBF2EA", line: "#EBE5D9", headBg: "#F7F3EC",
    ink: "#2B2927", body: "#3F3B36", muted: "#8A8378", faint: "#C6BFB2",
    terra: "#E86A33", terraSoft: "#FBE6DA", lunch: "#FDF5EE"
  };
  const tableW = W - PAD * 2;
  const dayW = 64;
  const colW = (tableW - dayW) / meals.length;
  const headerH = 44;
  const bodyFont = 13, lineH = 19, cellPadX = 11, cellPadY = 12, maxLines = 5;

  const meas = document.createElement("canvas").getContext("2d");
  meas.font = IMG_FONT(bodyFont, 600);

  const rows = days.map(d => {
    const row = week[d] || {};
    const cells = meals.map(m => {
      const txt = (row[m.key] || "").trim();
      const all = txt ? wrapCanvasText(meas, txt, colW - cellPadX * 2) : [];
      const lines = all.slice(0, maxLines);
      return { txt, lines, clipped: all.length > maxLines, warm: m.key === "lunch" && isWarmText(txt) };
    });
    const need = Math.max(1, ...cells.map(c => c.lines.length + (c.warm ? 1 : 0)));
    return { d, cells, h: Math.max(58, cellPadY * 2 + need * lineH) };
  });
  const tableH = headerH + rows.reduce((n, r) => n + r.h, 0);

  meas.font = IMG_FONT(12.5, 500);
  const prepRows = days.map(d => {
    const dd = week[d] || {};
    const parts = [];
    if ((dd.prepNight || "").trim()) parts.push(`전날 밤 ${dd.prepNight.trim()}`);
    if ((dd.prepMorning || "").trim()) parts.push(`아침 ${dd.prepMorning.trim()}`);
    if (!parts.length) return null;
    return { d, lines: wrapCanvasText(meas, parts.join("   ·   "), tableW - 30) };
  }).filter(Boolean);
  const prepH = prepRows.length
    ? prepRows.reduce((n, r) => n + r.lines.length * 18 + 10, 0)
    : 22;

  const shop = [];
  days.forEach(d => splitItems((week[d] || {}).grocery).forEach(i => { if (!shop.includes(i)) shop.push(i); }));
  const shopLines = shop.length ? wrapCanvasList(meas, shop, tableW - 74) : [];

  const bandH = 132;
  const tableTop = bandH + 42;
  const H = tableTop + tableH + 46 + 26 + prepH + (shopLines.length ? 20 + 26 + shopLines.length * 18 : 0) + 58;

  const canvas = document.createElement("canvas");
  canvas.width = W * SCALE;
  canvas.height = Math.round(H) * SCALE;
  const ctx = canvas.getContext("2d");
  ctx.scale(SCALE, SCALE);
  ctx.textBaseline = "alphabetic";

  /* 배경 · 상단 밴드 */
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.band;
  ctx.fillRect(0, 0, W, bandH);
  ctx.fillStyle = C.terra;
  ctx.fillRect(0, 0, W, 7);

  /* 제목 */
  ctx.textAlign = "left";
  ctx.fillStyle = C.terra;
  ctx.font = IMG_FONT(12, 800);
  ctx.fillText("우리 집 주간 식단", PAD, 44);
  ctx.fillStyle = C.ink;
  ctx.font = IMG_FONT(30, 800);
  ctx.fillText(`${withJosa(childName)} 방학도시락 식단표`, PAD, 78);
  ctx.fillStyle = C.muted;
  ctx.font = IMG_FONT(13.5, 500);
  ctx.fillText(`${archiveName} · ${days[0]}~${days[days.length - 1]}요일 ${days.length}일 · ${todayLabel()} 기준`, PAD, 104);

  /* 표 */
  let y = tableTop;
  const lunchIdx = meals.findIndex(m => m.key === "lunch");
  if (lunchIdx >= 0) {
    ctx.fillStyle = C.lunch;
    ctx.fillRect(PAD + dayW + colW * lunchIdx, y, colW, tableH);
  }
  ctx.fillStyle = C.headBg;
  ctx.fillRect(PAD, y, tableW, headerH);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = C.muted;
  ctx.font = IMG_FONT(12, 700);
  ctx.fillText("요일", PAD + dayW / 2, y + headerH / 2);
  meals.forEach((m, i) => {
    ctx.fillText(m.key === "lunch" ? "점심 도시락" : m.label, PAD + dayW + colW * i + colW / 2, y + headerH / 2);
  });

  let ry = y + headerH;
  ctx.textBaseline = "top";
  rows.forEach(r => {
    ctx.textAlign = "center";
    ctx.fillStyle = C.muted;
    ctx.font = IMG_FONT(14, 800);
    ctx.fillText(r.d, PAD + dayW / 2, ry + r.h / 2 - 9);

    r.cells.forEach((c, i) => {
      const cx = PAD + dayW + colW * i + cellPadX;
      ctx.textAlign = "left";
      let ty = ry + cellPadY;
      if (!c.txt) {
        ctx.fillStyle = C.faint;
        ctx.font = IMG_FONT(bodyFont, 600);
        ctx.fillText("—", cx, ty);
      } else {
        ctx.fillStyle = C.body;
        ctx.font = IMG_FONT(bodyFont, 600);
        c.lines.forEach((ln, j) => {
          const last = j === c.lines.length - 1;
          ctx.fillText(last && c.clipped ? ln.slice(0, -1) + "…" : ln, cx, ty + j * lineH);
        });
        ty += c.lines.length * lineH;
      }
      if (c.warm) {
        const bw = 38, bh = 16;
        roundRectPath(ctx, cx, ty + 1, bw, bh, 5);
        ctx.fillStyle = C.terraSoft;
        ctx.fill();
        ctx.fillStyle = "#C9561F";
        ctx.font = IMG_FONT(9.5, 800);
        ctx.textAlign = "center";
        ctx.fillText("보온", cx + bw / 2, ty + 5);
        ctx.textAlign = "left";
        ty += bh + 3;
      }
    });
    ry += r.h;
  });

  /* 격자 */
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  [y, y + headerH].concat(rows.map((_, i) => y + headerH + rows.slice(0, i + 1).reduce((n, r) => n + r.h, 0)))
    .forEach(yy => { ctx.moveTo(PAD, Math.round(yy) + 0.5); ctx.lineTo(PAD + tableW, Math.round(yy) + 0.5); });
  for (let i = 0; i <= meals.length; i++) {
    const xx = PAD + dayW + colW * i;
    ctx.moveTo(Math.round(xx) + 0.5, y);
    ctx.lineTo(Math.round(xx) + 0.5, y + tableH);
  }
  ctx.stroke();
  roundRectPath(ctx, PAD, y, tableW, tableH, 10);
  ctx.stroke();

  /* 준비 메모 */
  let py = tableTop + tableH + 46;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = C.ink;
  ctx.font = IMG_FONT(15, 800);
  ctx.fillText("준비 메모", PAD, py);
  py += 26;
  if (!prepRows.length) {
    ctx.fillStyle = C.faint;
    ctx.font = IMG_FONT(12.5, 500);
    ctx.fillText("아직 준비 메모가 없어요.", PAD, py + 13);
    py += 22;
  } else {
    prepRows.forEach(r => {
      ctx.fillStyle = C.terra;
      ctx.font = IMG_FONT(12.5, 800);
      ctx.fillText(r.d, PAD, py + 13);
      ctx.fillStyle = "#57524B";
      ctx.font = IMG_FONT(12.5, 500);
      r.lines.forEach((ln, j) => ctx.fillText(ln, PAD + 28, py + 13 + j * 18));
      py += r.lines.length * 18 + 10;
    });
  }

  /* 장보기 */
  if (shopLines.length) {
    py += 14;
    ctx.fillStyle = C.ink;
    ctx.font = IMG_FONT(13, 800);
    ctx.fillText("장보기", PAD, py + 12);
    ctx.fillStyle = "#6B655C";
    ctx.font = IMG_FONT(12, 500);
    shopLines.forEach((ln, j) => ctx.fillText(ln, PAD + 58, py + 12 + j * 18));
  }

  /* 하단 */
  ctx.fillStyle = C.faint;
  ctx.font = IMG_FONT(10.5, 600);
  ctx.textAlign = "left";
  ctx.fillText(`방학도시락 식단표 v${APP_VERSION}`, PAD, H - 26);
  ctx.textAlign = "right";
  ctx.fillText(`${days.length}일 식단 · ${todayLabel()}`, W - PAD, H - 26);

  return canvas;
}

/* ────────────────────────────────────────────────────────────
   10. 첫 실행 · 네비게이션
   ──────────────────────────────────────────────────────────── */
function WelcomeModal({ open, name, setName, weekend, setWeekend, onStart }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center px-6">
      <div className="absolute inset-0 bg-[#2B2927]/40 backdrop-blur-sm anim-fade" />
      <div className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl anim-pop">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#E86A33] to-[#C9561F] flex items-center justify-center text-[26px] shadow-sm mb-4">🍱</div>
        <h2 className="text-[19px] font-black text-ink tracking-tight leading-snug">방학 도시락,<br />한 주 단위로 미리 짜두세요</h2>
        <p className="text-[11.5px] text-[#8A8378] font-medium mt-2 leading-relaxed">
          아이 이름을 넣으면 식단표 제목이 바로 바뀌어요.<br />이름은 이 기기 밖으로 나가지 않아요.
        </p>
        <div className="mt-5">
          <label className="text-[10px] font-black text-[#8A8378] tracking-widest uppercase block mb-1.5">아이 이름</label>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={10} placeholder="우리아이"
            className="w-full px-3.5 py-3 bg-[#FAF7F2] rounded-xl text-[14px] font-bold text-[#3F3B36] outline-none focus:bg-white focus:ring-2 focus:ring-[#F1DACB] border border-transparent focus:border-[#F1DACB]" />
        </div>
        <div className="flex items-center justify-between mt-4 px-1">
          <span className="text-[12px] font-bold text-[#57524B]">주말(토·일)도 함께 볼까요?</span>
          <Switch checked={weekend} onChange={setWeekend} label="주말 포함" />
        </div>
        <button onClick={onStart}
          className="w-full mt-5 bg-terra text-white py-3.5 rounded-2xl text-[14px] font-black shadow-sm active:scale-[0.99] transition">
          시작하기
        </button>
      </div>
    </div>
  );
}

function BottomNav({ tab, setTab }) {
  const items = [
    { id: "home", label: "식단", icon: "bowl" },
    { id: "weekly", label: "한눈에", icon: "table" },
    { id: "archive", label: "보관함", icon: "box" },
    { id: "settings", label: "설정", icon: "gear" }
  ];
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white/95 backdrop-blur-md border-t border-line z-30 safe-bottom">
      <div className="flex px-2 pt-1.5">
        {items.map(it => {
          const active = tab === it.id;
          return (
            <button key={it.id} onClick={() => setTab(it.id)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2 rounded-xl transition-colors ${active ? "text-terra" : "text-[#B5AEA2]"}`}
              aria-current={active ? "page" : undefined}>
              <Icon name={it.icon} className="w-[21px] h-[21px]" />
              <span className={`text-[9.5px] font-black ${active ? "" : "text-[#9A9387]"}`}>{it.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

/* ────────────────────────────────────────────────────────────
   11. App
   ──────────────────────────────────────────────────────────── */
const INIT_SETTINGS = cleanSettings(loadJSON(K.settings, {}));
const INIT_ARCHIVES = cleanArchives(loadJSON(K.archives, []));
const INIT_CHECKED = cleanChecked(loadJSON(K.checked, {}));
const INIT_MY_MENUS = cleanMyMenus(loadJSON(K.myMenus, []));
const SAVED_WEEK = loadJSON(K.week, null);
const FIRST_RUN = !storeGet(K.seen);

function buildInitialWeek() {
  if (SAVED_WEEK && typeof SAVED_WEEK === "object" && !Array.isArray(SAVED_WEEK)) return cleanWeek(SAVED_WEEK);
  return cleanWeek(SAMPLE_WEEK);
}

function App() {
  const [tab, setTab] = useState("home");
  const [childName, setChildName] = useState(INIT_SETTINGS.childName);
  const [showWeekend, setShowWeekend] = useState(!!INIT_SETTINGS.showWeekend);
  const [showSnack, setShowSnack] = useState(!!INIT_SETTINGS.showSnack);
  const [currentName, setCurrentName] = useState(INIT_SETTINGS.currentName);
  const [week, setWeek] = useState(buildInitialWeek);
  const [archives, setArchives] = useState(INIT_ARCHIVES);
  const [checked, setChecked] = useState(INIT_CHECKED);
  const [myMenus, setMyMenus] = useState(INIT_MY_MENUS);
  const [selectedDay, setSelectedDay] = useState("월");
  const [archiveName, setArchiveName] = useState(INIT_SETTINGS.currentName);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");

  const [welcome, setWelcome] = useState(FIRST_RUN);
  const [welcomeName, setWelcomeName] = useState(DEFAULT_NAME);
  const [welcomeWeekend, setWelcomeWeekend] = useState(false);

  const [recOpen, setRecOpen] = useState(false);
  const [recTarget, setRecTarget] = useState("lunch");
  const [recCat, setRecCat] = useState("all");

  const fileRef = useRef(null);
  const toastTimer = useRef(null);

  const days = showWeekend ? DAYS : WEEKDAYS;
  const meals = showSnack ? MEALS : MAIN_MEALS;

  const flash = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2000);
  }, []);

  /* 저장 */
  const saveWarned = useRef(false);
  useEffect(() => {
    if (!STORAGE_OK) return;
    const ok = [
      saveJSON(K.week, week),
      saveJSON(K.archives, archives),
      saveJSON(K.checked, checked),
      saveJSON(K.myMenus, myMenus),
      saveJSON(K.settings, { childName, showWeekend, showSnack, currentName })
    ].every(Boolean);
    if (!ok && !saveWarned.current) {
      saveWarned.current = true;
      flash("저장 공간이 부족해요. 백업 후 오래된 보관함을 지워 주세요");
    }
  }, [week, archives, checked, myMenus, childName, showWeekend, showSnack, currentName]);

  /* 선택 요일이 숨겨지면 복구 */
  useEffect(() => {
    if (!days.includes(selectedDay)) setSelectedDay("월");
  }, [showWeekend]);

  const day = week[selectedDay] || EMPTY_DAY;

  const updateDay = (field, value) => {
    setWeek(prev => ({ ...prev, [selectedDay]: { ...prev[selectedDay], [field]: value } }));
  };

  const groceryList = useMemo(() => {
    const out = [];
    days.forEach(d => splitItems(week[d] && week[d].grocery).forEach(item => {
      if (!out.includes(item)) out.push(item);
    }));
    return out;
  }, [week, days]);

  const toggleChecked = (item) => setChecked(prev => {
    const next = { ...prev };
    if (next[item]) delete next[item]; else next[item] = true;
    return next;
  });
  const resetChecked = () => { setChecked({}); flash("장보기 체크를 초기화했어요"); };

  const openRecommend = (target) => {
    setRecTarget(target || "lunch");
    setRecCat("all");
    setRecOpen(true);
  };

  const addedNames = useMemo(() => {
    const meal = (week[selectedDay] || {})[recTarget] || "";
    return splitItems(meal);
  }, [week, selectedDay, recTarget]);

  const addMenu = (menu) => {
    const cur = (week[selectedDay] || {})[recTarget] || "";
    const names = splitItems(cur);
    const willAddMenu = !names.includes(menu.name);
    const groc = splitItems(week[selectedDay].grocery);
    const newIng = menu.ing.filter(i => !groc.includes(i));

    setWeek(prev => {
      const d = prev[selectedDay];
      const nextMeal = willAddMenu ? (cur ? cur + ", " + menu.name : menu.name) : cur;
      const nextGroc = newIng.length ? (d.grocery ? d.grocery + ", " + newIng.join(", ") : newIng.join(", ")) : d.grocery;
      return { ...prev, [selectedDay]: { ...d, [recTarget]: nextMeal, grocery: nextGroc } };
    });
    flash(willAddMenu
      ? `${DAY_FULL[selectedDay]} ${MEALS.find(m => m.key === recTarget).label}에 넣었어요`
      : `${menu.name}은 이미 들어 있어요`);
  };

  /* ⭐ 내 메뉴 */
  const myMenuNames = useMemo(() => myMenus.map(m => m.name), [myMenus]);

  const hasMyMenu = (name) => myMenus.some(m => m.name === name);

  /* 현재 요일 식단 → 내 메뉴로 저장 */
  const saveMealAsMyMenu = (mealKey) => {
    const d = week[selectedDay] || EMPTY_DAY;
    const name = (d[mealKey] || "").trim();
    if (!name) { flash("메뉴를 먼저 입력해 주세요"); return; }
    if (hasMyMenu(name)) { flash("이미 내 메뉴에 있어요"); return; }
    const entry = {
      id: "u" + Date.now(),
      name,
      ing: splitItems(d.grocery),
      tip: mealTipFrom(d),
      savedAt: new Date().toISOString()
    };
    setMyMenus(prev => [entry, ...prev]);
    flash(`‘${name}’을 내 메뉴에 저장했어요`);
  };

  /* 내 메뉴에 직접 추가 */
  const addMyMenuManual = ({ name, ing, tip }) => {
    const n = String(name || "").trim();
    if (!n) { flash("메뉴 이름을 적어 주세요"); return false; }
    if (hasMyMenu(n)) { flash("이미 내 메뉴에 있어요"); return false; }
    const entry = {
      id: "u" + Date.now(),
      name: n,
      ing: splitItems(ing),
      tip: String(tip || "").trim(),
      savedAt: new Date().toISOString()
    };
    setMyMenus(prev => [entry, ...prev]);
    flash(`‘${n}’을 내 메뉴에 담았어요`);
    return true;
  };

  const deleteMyMenu = (m) => {
    if (!window.confirm(`‘${m.name}’을 내 메뉴에서 지울까요?`)) return;
    setMyMenus(prev => prev.filter(x => x.id !== m.id));
    flash("내 메뉴에서 지웠어요");
  };

  /* 보관함 */
  const saveArchive = () => {
    const name = (archiveName || "").trim();
    if (!name) { flash("식단 이름을 먼저 적어 주세요"); return; }
    const entry = { id: "a" + Date.now(), name, savedAt: new Date().toISOString(), week: JSON.parse(JSON.stringify(week)) };
    setArchives(prev => [entry, ...prev.filter(a => a.name !== name)]);
    setCurrentName(name);
    flash(`‘${name}’ 저장했어요`);
  };

  const loadArchive = (a) => {
    if (!window.confirm(`‘${a.name}’ 식단을 불러올까요?\n지금 작성 중인 내용은 덮어써져요.`)) return;
    setWeek(cleanWeek(a.week));
    setCurrentName(a.name);
    setArchiveName(a.name);
    setChecked({});
    setTab("home");
    setSelectedDay("월");
    flash(`‘${a.name}’ 불러왔어요`);
  };

  const deleteArchive = (a) => {
    if (!window.confirm(`‘${a.name}’ 식단을 보관함에서 지울까요?\n이 작업은 되돌릴 수 없어요.`)) return;
    setArchives(prev => prev.filter(x => x.id !== a.id));
    flash("보관함에서 지웠어요");
  };

  const searchResults = useMemo(() => {
    const q = query.trim().replace(/\s/g, "").toLowerCase();
    if (!q) return [];
    const out = [];
    const scan = (label, wk, isCurrent, savedAt) => {
      days.forEach(d => {
        const row = wk[d];
        if (!row) return;
        meals.forEach(m => {
          const txt = row[m.key] || "";
          if (txt && txt.replace(/\s/g, "").toLowerCase().includes(q)) {
            out.push({ label, isCurrent, savedAtLabel: stampLabel(savedAt), day: d, meal: m.label, menu: txt });
          }
        });
      });
    };
    scan("현재 식단", week, true, null);
    archives.forEach(a => scan(a.name, a.week || {}, false, a.savedAt));
    return out;
  }, [query, week, archives, days, meals]);

  /* 백업 */
  const backup = () => {
    const data = {
      app: "vacation-lunchbox-pro",
      version: APP_VERSION,
      exportedAt: new Date().toISOString(),
      settings: { childName, showWeekend, showSnack, currentName },
      week,
      archives,
      checked,
      myMenus
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const d = new Date();
    const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
    a.href = url;
    a.download = `방학도시락_백업_${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    flash("백업 파일을 저장했어요");
  };

  const restoreClick = () => fileRef.current && fileRef.current.click();

  const onFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) { flash("파일이 너무 커요 (5MB 이하 백업만 가능)"); return; }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (!data || typeof data !== "object" || Array.isArray(data) || (!data.week && !Array.isArray(data.archives))) {
          flash("이 앱의 백업 파일이 아니에요");
          return;
        }
        if (!window.confirm("백업 파일로 복원할까요?\n지금 데이터는 백업 파일 내용으로 바뀝니다.")) return;

        if (data.settings && typeof data.settings === "object") {
          const st = cleanSettings(data.settings);
          setChildName(st.childName);
          setShowWeekend(st.showWeekend);
          setShowSnack(st.showSnack);
          setCurrentName(st.currentName);
          setArchiveName(st.currentName);
        }
        if (data.week) setWeek(cleanWeek(data.week));
        if (Array.isArray(data.archives)) setArchives(cleanArchives(data.archives));
        if (data.checked) setChecked(cleanChecked(data.checked));
        if (Array.isArray(data.myMenus)) setMyMenus(cleanMyMenus(data.myMenus));
        storeSet(K.seen, "1");
        setWelcome(false);
        setTab("home");
        flash("백업을 복원했어요");
      } catch (err) {
        flash("파일을 읽을 수 없어요 (.json 확인)");
      }
    };
    reader.readAsText(file);
  };

  const clearDay = () => {
    if (!window.confirm(`${DAY_FULL[selectedDay]} 식단을 비울까요?`)) return;
    setWeek(prev => ({ ...prev, [selectedDay]: { ...EMPTY_DAY } }));
    flash(`${DAY_FULL[selectedDay]}을 비웠어요`);
  };

  const resetAll = () => {
    if (!window.confirm("모든 식단·보관함·설정을 지울까요?\n이 작업은 되돌릴 수 없어요. (먼저 백업을 권해요)")) return;
    Object.values(K).forEach(storeRemove);
    setWeek(cleanWeek(SAMPLE_WEEK));
    setArchives([]);
    setChecked({});
    setMyMenus([]);
    setChildName(DEFAULT_NAME);
    setShowWeekend(false);
    setShowSnack(false);
    setCurrentName(defaultArchiveName());
    setArchiveName(defaultArchiveName());
    setQuery("");
    setTab("home");
    flash("모든 데이터를 지웠어요");
  };

  const startWelcome = () => {
    const n = (welcomeName || "").trim() || DEFAULT_NAME;
    setChildName(n);
    setShowWeekend(welcomeWeekend);
    storeSet(K.seen, "1");
    setWelcome(false);
    flash(`${withJosa(n)} 식단표를 시작할게요`);
  };

  const printPage = () => {
    setTimeout(() => { try { window.print(); } catch (e) {} }, 80);
  };

  /* 주간 식단표 → PNG 이미지 저장 (canvas 2배 렌더링) */
  const saveImage = () => {
    const run = () => {
      try {
        const canvas = buildWeeklyImage({ childName, days, week, archiveName: currentName, meals });
        const fileName = `${((childName || "").trim() || DEFAULT_NAME).replace(/[\\/:*?"<>|]/g, "")}_주간식단표.png`;
        const download = (href, after) => {
          const a = document.createElement("a");
          a.href = href;
          a.download = fileName;
          document.body.appendChild(a);
          a.click();
          a.remove();
          if (after) setTimeout(after, 1500);
          flash("주간 식단표 이미지를 저장했어요");
        };
        if (canvas.toBlob) {
          canvas.toBlob((blob) => {
            if (!blob) { flash("이미지를 만들지 못했어요"); return; }
            const url = URL.createObjectURL(blob);
            download(url, () => URL.revokeObjectURL(url));
          }, "image/png");
        } else {
          download(canvas.toDataURL("image/png"));
        }
      } catch (e) {
        flash("이미지를 만들지 못했어요");
      }
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run).catch(run);
    else run();
  };

  return (
    <React.Fragment>
      <div className="app-shell max-w-md mx-auto min-h-screen bg-cream shadow-[0_0_60px_rgba(15,23,42,0.06)] relative pb-24">
        {/* 헤더 */}
        <header className="sticky top-0 z-20 bg-cream/95 backdrop-blur-md px-5 pt-4 pb-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[10.5px] font-black text-[#8A8378] tracking-[0.16em] flex items-center gap-1.5">
              <span className="text-[13px]">🍱</span> 방학도시락
            </span>
            <div className="flex items-center gap-0.5">
              <button onClick={() => openRecommend("lunch")} aria-label="추천 메뉴 열기"
                className="p-2 rounded-xl text-[#8A8378] hover:text-ink hover:bg-white transition">
                <Icon name="sparkle" className="w-[18px] h-[18px]" />
              </button>
              <button onClick={() => setTab("weekly")} aria-label="한눈에 보기"
                className="p-2 rounded-xl text-[#8A8378] hover:text-ink hover:bg-white transition">
                <Icon name="table" className="w-[18px] h-[18px]" />
              </button>
              <button onClick={() => setTab("settings")} aria-label="설정"
                className="p-2 rounded-xl text-[#8A8378] hover:text-ink hover:bg-white transition">
                <Icon name="gear" className="w-[18px] h-[18px]" />
              </button>
            </div>
          </div>
          <div className="mt-1.5">
            <h1 className="text-[19px] font-black text-ink tracking-tight leading-snug truncate">
              {withJosa(childName)} 방학도시락 식단표
            </h1>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="text-[9.5px] font-bold text-[#B5813F] bg-[#FBF3E6] border border-[#EBD9BE] px-2 py-0.5 rounded-full shrink-0">이번 주 식단</span>
              <span className="text-[10.5px] font-semibold text-[#8A8378] truncate">{currentName}</span>
            </div>
          </div>
        </header>

        {!STORAGE_OK && (
          <div className="mx-5 mb-2 rounded-2xl border border-[#F1DACB] bg-[#FDF7F2] px-4 py-3 text-[13px] leading-relaxed text-[#8A4A22]" role="alert">
            ⚠️ 이 브라우저에서는 저장이 되지 않아요 (개인정보 보호 모드 등).<br />창을 닫으면 내용이 사라지니 일반 모드로 열거나 <b>설정 → 백업 저장</b>을 해 주세요.
          </div>
        )}

        <main>
          {tab === "home" && (
            <HomeTab
              childName={childName} days={days} selectedDay={selectedDay} setSelectedDay={setSelectedDay}
              day={day} updateDay={updateDay}
              groceryList={groceryList} checked={checked} toggleChecked={toggleChecked} resetChecked={resetChecked}
              archiveName={archiveName} setArchiveName={setArchiveName}
              onSaveArchive={saveArchive} onOpenRecommend={openRecommend} onClearDay={clearDay}
              myMenuNames={myMenuNames} onSaveMyMenu={saveMealAsMyMenu}
              showSnack={showSnack} onToggleSnack={() => setShowSnack(v => !v)}
            />
          )}
          {tab === "weekly" && (
            <WeeklyTab days={days} week={week}
              archiveName={currentName} onPrint={printPage} onImage={saveImage} meals={meals} />
          )}
          {tab === "archive" && (
            <ArchiveTab archives={archives} query={query} setQuery={setQuery} results={searchResults}
              onLoad={loadArchive} onDelete={deleteArchive} onGoSave={() => setTab("home")}
              archiveName={currentName} week={week} days={days} />
          )}
          {tab === "settings" && (
            <SettingsTab childName={childName} setChildName={setChildName}
              showWeekend={showWeekend} setShowWeekend={setShowWeekend}
              showSnack={showSnack} setShowSnack={setShowSnack}
              onBackup={backup} onRestoreClick={restoreClick} onResetAll={resetAll}
              fileRef={fileRef} onFileChange={onFileChange} />
          )}
        </main>

        <BottomNav tab={tab} setTab={setTab} />
        <Toast message={toast} top={recOpen || welcome} />
      </div>

      <RecommendSheet open={recOpen} onClose={() => setRecOpen(false)}
        day={selectedDay} target={recTarget} setTarget={setRecTarget}
        cat={recCat} setCat={setRecCat} onAdd={addMenu} addedNames={addedNames}
        myMenus={myMenus} onAddManual={addMyMenuManual} onDeleteMy={deleteMyMenu} meals={meals} />

      <WelcomeModal open={welcome} name={welcomeName} setName={setWelcomeName}
        weekend={welcomeWeekend} setWeekend={setWelcomeWeekend} onStart={startWelcome} />

      <PrintSheet childName={childName} days={days} week={week} archiveName={currentName} meals={meals} />
    </React.Fragment>
  );
}

/* 예기치 못한 오류가 나도 흰 화면 대신 복구 화면을 보여 줌 */
class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { try { console.error(error); } catch (e) {} }
  rescueBackup() {
    const data = { app: "vacation-lunchbox-pro", version: APP_VERSION, rescue: true, exportedAt: new Date().toISOString() };
    data.settings = loadJSON(K.settings, {});
    data.week = loadJSON(K.week, null);
    data.archives = loadJSON(K.archives, []);
    data.checked = loadJSON(K.checked, {});
    data.myMenus = loadJSON(K.myMenus, []);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "방학도시락_긴급백업.json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  resetAndReload() {
    if (!window.confirm("저장된 데이터를 모두 지우고 다시 시작할까요?\n(먼저 '긴급 백업 저장'을 권해요)")) return;
    Object.values(K).forEach(storeRemove);
    window.location.reload();
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="max-w-md mx-auto min-h-screen bg-cream px-6 py-16 text-center">
        <div className="text-[44px]">🍱</div>
        <h1 className="mt-3 text-[20px] font-black text-ink">화면을 불러오지 못했어요</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-[#6B655C]">
          저장된 데이터에 문제가 있을 수 있어요.<br />먼저 긴급 백업을 받아 두고 다시 시도해 주세요.
        </p>
        <div className="mt-8 flex flex-col gap-2.5">
          <button onClick={() => window.location.reload()} className="w-full py-3.5 rounded-2xl bg-ink text-white font-bold text-[15px]">다시 시도</button>
          <button onClick={() => this.rescueBackup()} className="w-full py-3.5 rounded-2xl bg-white border border-line text-ink font-bold text-[15px]">긴급 백업 저장</button>
          <button onClick={() => this.resetAndReload()} className="w-full py-3.5 rounded-2xl text-[#C9561F] font-bold text-[14px]">초기화하고 새로 시작</button>
        </div>
      </div>
    );
  }
}

ReactDOM.createRoot(document.getElementById("root")).render(<ErrorBoundary><App /></ErrorBoundary>);
