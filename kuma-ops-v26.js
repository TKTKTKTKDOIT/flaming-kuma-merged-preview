/* Flaming Kuma #342 — v26 Real Store Interior (FOH + BOH Kitchen Blueprint),
 * Nano Banana Animated Comic Prep Characters & Owner <-> Staff Prep Community Hub.
 * Built directly from IMG_1929.MOV (9m28s) + IMG_1930.MOV (31m54s) walkthrough analysis.
 * Supports both English-only (window.FK_ENGLISH_ONLY) and Korean/English modes cleanly.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'fk_v26_ops_state_v1';

  function isEnMode() {
    try {
      if (window.FK_ENGLISH_ONLY) return true;
      return typeof isEn !== 'undefined' && !!isEn;
    } catch (e) {
      return true;
    }
  }
  function t(ko, en) { return isEnMode() ? en : ko; }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ── 6 Nano Banana 2-Frame Comic Logo-Kuma Characters ── */
  var COMIC_CAST = {
    ice: {
      id: 'ice',
      a: './assets/npc/ice-smash-a.webp',
      b: './assets/npc/ice-smash-b.webp',
      nameEn: 'Ice-Smash Kuma',
      nameKo: '얼음격파 쿠마',
      tagEn: 'Boba & Ice',
      tagKo: '얼음·보바',
      bubbleEn: 'BREAK THE ICE & PUSH IT INSIDE!!',
      bubbleKo: '얼음 꽉 깨서 안쪽으로 밀어 넣어!!'
    },
    sauce: {
      id: 'sauce',
      a: './assets/npc/sauce-wash-a.webp',
      b: './assets/npc/sauce-wash-b.webp',
      nameEn: 'Wash-First Kuma',
      nameKo: '세척필수 쿠마',
      tagEn: 'Wash & Refill',
      tagKo: '세척·리필',
      bubbleEn: 'WASH THE BOTTLE BEFORE REFILLING!',
      bubbleKo: '리필만 금지! 병 닦고 나서 채워!'
    },
    sw: {
      id: 'sw',
      a: './assets/npc/switch-guard-a.webp',
      b: './assets/npc/switch-guard-b.webp',
      nameEn: 'Switch-Guard Kuma',
      nameKo: '스위치수호 쿠마',
      tagEn: 'Top-Right ON',
      tagKo: '우상단 ON',
      bubbleEn: 'KEEP TOP-RIGHT SWITCH ON! (-$3 ALERT!)',
      bubbleKo: '오른쪽 위 스위치 절대 끄지 마! (-$3!)'
    },
    fan: {
      id: 'fan',
      a: './assets/npc/auto-fan-a.webp',
      b: './assets/npc/auto-fan-b.webp',
      nameEn: 'Auto-Fan Kuma',
      nameKo: '팬오토 쿠마',
      tagEn: '72°F Auto',
      tagKo: '72°F 오토',
      bubbleEn: 'FAN ALWAYS AUTO!! NEVER TURN OFF!',
      bubbleKo: '팬은 항상 AUTO!! 절대 끄지 마!'
    },
    skewer: {
      id: 'skewer',
      a: './assets/npc/skewer-chef-a.webp',
      b: './assets/npc/skewer-chef-b.webp',
      nameEn: 'Skewer-Chef Kuma',
      nameKo: '꼬치쉐프 쿠마',
      tagEn: '6 Colors + Date',
      tagKo: '6색 꼬치·날짜',
      bubbleEn: 'STRAIGHT SKEWERS! BIG DATE + INITIALS!',
      bubbleKo: '꼬치 반듯하게! 날짜·이니셜 크게!'
    },
    mop: {
      id: 'mop',
      a: './assets/npc/rag-mop-a.webp',
      b: './assets/npc/rag-mop-b.webp',
      nameEn: 'Rag & Mop Kuma',
      nameKo: '행주·대걸레 쿠마',
      tagEn: 'Wash Rags + 2 Mops',
      tagKo: '행주세탁·걸레분리',
      bubbleEn: 'NO CINTAS! WASH ALL RAGS & SEPARATE MOPS!',
      bubbleKo: '신타스 없음! 행주·앞치마 매일 손빨래 & 걸레 분리!'
    }
  };

  /* ── 6-Color Corn Dog Skewer Reference (IMG_1930 11:03–14:42) ── */
  var SKEWER_COLORS = [
    { color: '#18181B', border: '#18181B', txt: '#FFFFFF', dotEn: 'BLACK', dotKo: '검정', itemEn: 'Half & Half (Mozza + Beef)', itemKo: '반반 (모짜+비프)' },
    { color: '#2563EB', border: '#1D4ED8', txt: '#FFFFFF', dotEn: 'BLUE',  dotKo: '파랑', itemEn: 'Whole Mozzarella', itemKo: '통모짜렐라' },
    { color: '#EAB308', border: '#A16207', txt: '#18181B', dotEn: 'YELLOW', dotKo: '노랑', itemEn: 'Jumbo Hot Polish (Thick)', itemKo: '점보 소시지 (굵음)' },
    { color: '#16A34A', border: '#15803D', txt: '#FFFFFF', dotEn: 'GREEN', dotKo: '초록', itemEn: 'Plant-Based', itemKo: '식물성 소시지' },
    { color: '#DC2626', border: '#991B1B', txt: '#FFFFFF', dotEn: 'RED',   dotKo: '빨강', itemEn: 'Chicken Sausage (Thin/Short)', itemKo: '치킨 소시지 (얇고 짧음)' },
    { color: '#F5EFE6', border: '#92400E', txt: '#44403C', dotEn: 'PLAIN', dotKo: '무색', itemEn: 'Regular Beef (No Stamp)', itemKo: '기본 비프 (색 없음)' }
  ];

  /* ── Dynamic Weekday vs Weekend Par Targets (IMG_1930 25:14–29:15) ── */
  var PAR_ITEMS = [
    { id: 'dough',    ico: '🥖', nameEn: 'Corn Dog Dough Tubs',    nameKo: '핫도그 도우 통',       wkEn: '3 tubs',   weEn: '5 tubs',   wkKo: '3통',   weKo: '5통',   noteEn: 'Ferment 2h · Label Initials + Date + Time', noteKo: '2시간 발효 · 이니셜+날짜+시간 필수' },
    { id: 'mozz',     ico: '🧀', nameEn: 'Cut Mozzarella Tubs',    nameKo: '모짜렐라 컷팅 통',     wkEn: '3 tubs',   weEn: '5 tubs',   wkKo: '3통',   weKo: '5통',   noteEn: 'Stored right next to dough · Big date label', noteKo: '도우 바로 옆 보관 · 날짜 크게 표기' },
    { id: 'fries',    ico: '🍟', nameEn: 'French Fries Pulled',    nameKo: '프렌치프라이 사전 해동', wkEn: '5 bags',   weEn: '10 bags',  wkKo: '5봉',   weKo: '10봉',  noteEn: 'White chest freezer backup · Fryer 375°F', noteKo: '화이트 냉동고 예비 · 튀김기 375°F' },
    { id: 'potato',   ico: '🥔', nameEn: 'Diced Potato & Sw.Pot',  nameKo: '감자·고구마 큐브',      wkEn: '1 tub ea', weEn: '1+ tub ea', wkKo: '각 1통', weKo: '각 1통+', noteEn: '600g/batch · 2–3 bags/chop · Chop if thawed!', noteKo: '600g/배치 · 2~3봉지 · 해동돼있으면 바로 썰기' },
    { id: 'sauceline',ico: '🧴', nameEn: 'Spicy Mayo / Sw. Chili', nameKo: '스파이시마요 / 스위트칠리', wkEn: '2 / 1 btl', weEn: '2 / 1 btl', wkKo: '2병 / 1병', weKo: '2병 / 1병', noteEn: 'Keep 2 Spicy Mayo + 1 Sweet Chili on line', noteKo: '라인에 스파이시마요 2병 · 스위트칠리 1병' },
    { id: 'coatings', ico: '🌶️', nameEn: 'Cheetos / Doritos',     nameKo: '치토스 / 도리토스',     wkEn: '3 / 2',    weEn: '3 / 2',    wkKo: '3통 / 2통', weKo: '3통 / 2통', noteEn: 'Check Parmesan shaker lid flap before shaking', noteKo: '파마산 통 구멍 크기 꼭 확인' },
    { id: 'chkpan',   ico: '🍗', nameEn: 'Chicken Drain Pans',     nameKo: '치킨 기름받이 팬',      wkEn: 'M×2 · L2-4×1', weEn: 'M×2 · L2-4×1', wkKo: '순한×2 · 2~4단계×1', weKo: '순한×2 · 2~4단계×1', noteEn: 'Separate wire grate from pan & scrub both!', noteKo: '철망과 팬 분리해서 둘 다 빡빡 세척!' }
  ];

  /* ── 2-Step Wash-Before-Refill Audit Items (IMG_1930 28:25–28:49) ── */
  var WASH_ITEMS = [
    { id: 'spicy_mayo', en: 'Spicy Mayo (×2)', ko: '스파이시 마요 (×2)' },
    { id: 'ketchup',    en: 'Ketchup Bottle',  ko: '케첩 병' },
    { id: 'sweet_chili',en: 'Sweet Chili (×1)',ko: '스위트 칠리 (×1)' },
    { id: 'cheeseling', en: 'Cheese Shaker',   ko: '치즈링 시즈닝통' },
    { id: 'dough_tub',  en: 'Dough Tub',       ko: '도우 통' }
  ];

  /* ── Station Deep-Dive Specs (FOH + BOH) ── */
  var STATIONS = {
    hood_fryers: {
      cast: 'skewer',
      titleEn: '🔥 Hot Line: Hood, 3 Fryers, Steam & Flat-Top',
      titleKo: '🔥 핫라인: 후드 · 튀김기 3대 · 스팀 · 철판',
      badgeEn: '350°F · 375°F · 325°F',
      badgeKo: '350°F · 375°F · 325°F',
      rulesEn: [
        'Fryer #1 (Corn Dogs): 350°F exact — keep batter tub right beside fryer.',
        'Fryer #2 (Fries & Tater Tots): 375°F · Fryer #3 (All Chicken): 375°F.',
        '3 Red Digital Timers above line · Use paper filters & drain unclogger rod when filtering oil.',
        'Flat-Top Griddle: ALWAYS 325°F (350°F is too hot!) — butter roller + hamburger buns beside it.',
        '4-Well Steam Table: Keep finished Mac & Cheese tightly covered with plastic wrap.',
        'Avantco Countertop Warmer: ALWAYS Setting 3 + keep water bath filled! Warning: Nutella & Cheddar tubs look identical.',
        'Exhaust Hood & Ansul (2026 tag): Tap "Vendor & Repair" for Hood/Fan cleaning company contact.'
      ],
      rulesKo: [
        '튀김기 #1 (핫도그): 350°F 고정 — 반죽(도우) 통은 튀김기 바로 옆에 두기.',
        '튀김기 #2 (감자/탓츠): 375°F · 튀김기 #3 (치킨 전용): 375°F.',
        '상단 빨간 타이머 3대 · 오일 필터링 시 페이퍼 필터 + 드레인 뚫는 봉 사용.',
        '플랫탑 철판: 무조건 325°F (350°F는 너무 높음!) — 버터 롤러 & 번 옆에 배치.',
        '4구 스팀 워머: 완성된 맥앤치즈는 반드시 랩 씌워 보관.',
        'Avantco 워머: 항상 다이얼 3 + 물 채움 유지! 주의: 누텔라통과 체다치즈통 모양 동일.',
        '배기 후드 & 소화기(26년 점검): "수리·업체 연락처"에서 팬 청소 업체 확인.'
      ],
      feedTagEn: '🔥 Hot Line temps verified (350°F / 375°F / 325°F · Avantco #3)',
      feedTagKo: '🔥 핫라인 온도 확인 완료 (350°F / 375°F / 325°F · 워머 3단)'
    },
    boba_ice: {
      cast: 'ice',
      titleEn: '🧊 Boba Bar & Leased Ice Machine',
      titleKo: '🧊 보바·음료바 & 렌탈 제빙기',
      badgeEn: '4-HR TIMER + BREAK ICE',
      badgeKo: '4시간 타이머 + 얼음 깨기',
      rulesEn: [
        'ICE RULE: Chop up clumped ice with the metal scoop and push ice toward the inside — do NOT leave frozen chunks!',
        '4-HOUR TIMER: Reset/replace boba & drink batch timer every 4 hours and log initials below.',
        'Taro SOP: Prep large batch tub, then decant into small service bottle.',
        'Boba Straws + Red Lid Plugs: ALWAYS restock together as a pair!',
        'Gloves: Large = Black Nitrile · Small/Medium = White · Standard cup = 16 oz (500 ml).',
        'Syrups check: Check boxes in storage before saying we are out! Keep boba counter wiped spotless.',
        'Leased Ice Machine: Check vendor sticker / Owner Vendor Directory for service · Drink-bar sink scheduled for replacement.',
        '3-Tier Rolling Cart: Scissors, Post-its, Scotch tape refills, stapler refills (and keep mystery Pokémon cards tidy!).'
      ],
      rulesKo: [
        '얼음 규칙: 스쿱으로 뭉친 얼음을 빡빡 깨서 안쪽으로 밀어 넣어 두기!',
        '4시간 타이머: 보바/음료 4시간마다 교체하고 이니셜 기록 필수.',
        '타로 SOP: 큰 통에 제조 후 작은 작업통으로 덜어 쓰기.',
        '보바 빨대 + 빨간 뚜껑 마개(꼭대기): 반드시 세트로 함께 채우기!',
        '장갑: 큰 사이즈 = 검은 니트릴 · S/M = 흰 장갑 · 기준 컵 = 500ml (16oz).',
        '시럽 체크: 창고 박스째 있는 시럽 빠뜨리지 말기! 보바 카운터 상시 깔끔하게 닦기.',
        '렌탈 제빙기: 고장 시 업체 연락처 확인 · 음료바 싱크대 교체 예정.',
        '3단 카트: 가위, 포스트잇, 스카치테이프 리필, 스테이플러 리필 (포켓몬 카드 정리!).'
      ],
      timerAction: 'boba',
      feedTagEn: '🧊 Ice broken & pushed inside + 4-hr Boba timer checked',
      feedTagKo: '🧊 얼음 깨기 & 안쪽 정리 + 4시간 보바 타이머 확인 완료'
    },
    prep_rail: {
      cast: 'skewer',
      titleEn: '🍢 True 2-Door Prep Rail & 6-Color Skewers',
      titleKo: '🍢 트루 냉장 프렙테이블 & 6색 꼬치',
      badgeEn: 'NO OVERFLOW · 2-HR DOUGH',
      badgeKo: '과다프렙 금지 · 2시간 도우',
      rulesEn: [
        '6-Color Stick Code (Maxmark ink): Black=Half&Half · Blue=Whole Mozza · Yellow=Jumbo · Green=Plant-Based · Red=Chicken · Plain=Regular Beef.',
        'Skewering QC: Keep every skewer neat, even, and STRAIGHT!',
        'NO OVERFLOW: Only prep what fits cleanly in the top cold rail — do NOT stash extra skewers in the bottom fridge!',
        'Dough Fermentation: Rest ~2 hours (1 scoop yeast ≈ 8g). Write BIG Initials + Date + Time on every tub!',
        'Dynamic Par: Dough & Mozzarella = 3 Weekday / 5 Weekend · Diced Potato/Sweet Potato = 600g batches (chop if thawed!).',
        'Cleaning: Pull out the removable metal rail divider bar and wash underneath. Keep lids closed on all cold tubs!'
      ],
      rulesKo: [
        '6색 꼬치 코드(Maxmark): 검정=반반 · 파랑=통모짜 · 노랑=점보 · 초록=식물성 · 빨강=치킨 · 무색=기본비프.',
        '꼬치 품질: 일정하고 반듯하게(스트레이트하게) 꽂기!',
        '과다 프렙 금지: 상단 냉장 레일에 딱 맞게만 준비 — 하단 냉장고에 엑스트라 쑤셔넣지 말기!',
        '도우 발효: 약 2시간 숙성(이스트 1스쿱 ≈ 8g). 모든 통에 이니셜+날짜+시간 크게 표기!',
        '요일별 적정량: 도우·모짜 평일 3통 / 주말 5통 · 감자/고구마 600g(해동 시 바로 썰기).',
        '청소: 프렙테이블 길쭉한 분리 바 빼서 세척 · 모든 냉장통 뚜껑 꼭 닫아두기!'
      ],
      showColors: true,
      timerAction: 'dough',
      feedTagEn: '🍢 Cold prep rail checked (Straight skewers · Dates labeled · No overflow)',
      feedTagKo: '🍢 냉장 프렙 레일 확인 완료 (꼬치 정돈 · 날짜 표기 · 과다프렙 없음)'
    },
    expo_sauce: {
      cast: 'sauce',
      titleEn: '🧴 Expo Counter, Sauces & Topping Line',
      titleKo: '🧴 엑스포 · 소스 · 토핑 라인',
      badgeEn: 'WASH BEFORE REFILL!',
      badgeKo: '리필 전 반드시 세척!',
      rulesEn: [
        'CRITICAL RULE: NEVER just top off squeeze bottles or dough tubs — WASH clean first, then refill & check off!',
        'Sauce Line Par: Keep 2 Spicy Mayo + 1 Sweet Chili on the line (store extra Sweet Chili away).',
        'Opened Sauce Jugs: Once opened, ALL 1-gal jugs (Mayo, Kuma, Soy, Honey Mustard, Alfredo) MUST go into the reach-in fridge with clear tape labels!',
        'Plating Rule: Glaze/topping goes ONLY on Kuma Tot & Kuma Fry.',
        'Parmesan Shaker Tip: Check which lid flap is open so giant clumps do not dump out!',
        'Coating Pars: 3 Cheetos · 2 Doritos · Paper boats: 2 lb, 3 lb, 5 lb · Keep expo clutter-free (no random stashing!).',
        'Expo Hub: Service bell, Sharpie, receipt printer & Kitchen CCTV mounted overhead.'
      ],
      rulesKo: [
        '필수 위생 규칙: 소스병·도우통 리필만 절대 금지! 반드시 씻고 말린 뒤 리필 후 체크!',
        '소스 라인 배치: 스파이시 마요 2병 · 스위트 칠리 1병 유지.',
        '개봉 소스 보관: 개봉한 1갤런 소스통은 모두 라벨 붙여서 냉장고 보관 필수!',
        '플레이팅 규칙: 글레이즈/토핑은 쿠마 탓·쿠마 프라이에만 올리기.',
        '파마산 팁: 큰 구멍 열려있지 않은지 뚜껑 방향 확인!',
        '토핑 기준: 치토스 3 · 도리토스 2 · 보트 2lb/3lb/5lb · 엑스포 잡동사니 쌓아두지 말기.',
        '엑스포 허브: 호출벨, 샤피, 영수증 프린터, 주방 CCTV 위치.'
      ],
      feedTagEn: '🧴 Line bottles WASHED before refill (Spicy Mayo ×2 · Sweet Chili ×1)',
      feedTagKo: '🧴 라인 소스병 세척 후 리필 완료 (스파이시마요 ×2 · 스위트칠리 ×1)'
    },
    thermostat: {
      cast: 'fan',
      titleEn: '🌡️ Honeywell ProSeries Thermostat SOP',
      titleKo: '🌡️ Honeywell 온도조절기 필수 규칙',
      badgeEn: 'FAN ALWAYS AUTO!',
      badgeKo: '팬 무조건 AUTO!',
      rulesEn: [
        'Winter = HEAT (72°F) · Summer = COOL.',
        'NEVER turn the thermostat OFF!',
        'FAN MUST ALWAYS BE SET TO "AUTO" (never "Circ" or "On"!).',
        'Verify screen at open and close — snap a quick check-in below.'
      ],
      rulesKo: [
        '겨울 = Heat (72°F) · 여름 = Cool.',
        '전원은 절대 OFF로 끄지 말 것!',
        '팬(Fan)은 무조건 항상 AUTO (Circ / On 금지!).',
        '오픈·마감 시 화면 확인 후 아래 체크 버튼 클릭.'
      ],
      feedTagEn: '🌡️ Honeywell Thermostat verified: 72°F + FAN AUTO (Not Off)',
      feedTagKo: '🌡️ 온도조절기 확인 완료: 72°F + FAN AUTO'
    },
    switches_audio: {
      cast: 'sw',
      titleEn: '💡 5-Switch Closing Lockout, Audio & Breaker',
      titleKo: '💡 마감 5구 스위치 · 소니 오디오 · 두꺼비집',
      badgeEn: 'TOP-RIGHT STAYS ON (-$3!)',
      badgeKo: '우상단 ON 유지 (-$3 주의!)',
      rulesEn: [
        'CLOSING 5-SWITCH WALL PANEL: Turn the other 4 switches OFF (Down), and KEEP ONLY THE TOP-RIGHT SWITCH ON (Up)!',
        'Warning: Do NOT flip the Top-Right switch off (-$3 penalty reminder from owner!).',
        'Sony Bluetooth Receiver (65" CRYS): Press Bluetooth button once to reconnect store music · Ideal volume: 6–7.',
        'Window OPEN Sign: Turn off BOTH ways — inline switch AND unplug/disconnect.',
        'Electrical Breaker Panels: Latch is stiff — press with scissors/pointy tool, push in, and pull open with TWO hands.'
      ],
      rulesKo: [
        '마감 5구 스위치 규칙: 나머지 4개는 모두 끄고(DOWN), 오른쪽 위 스위치 1개만 무조건 켜두기(UP)!',
        '주의: 오른쪽 위 스위치 끄면 안 됨 (오너 -$3 경고 규칙!).',
        '소니 블루투스 리시버 (65" CRYS): 블루투스 버튼 1회 눌러 연결 · 적정 볼륨 6~7.',
        '창문 OPEN 네온사인: 인라인 스위치 끄기 + 전원 플러그 뽑기 둘 다 실행.',
        '두꺼비집(차단기): 걸쇠가 빡빡하므로 가위 등으로 누른 뒤 양손으로 당겨 열기.'
      ],
      showSwitches: true,
      feedTagEn: '💡 Closing switches checked: Top-Right left ON, other 4 OFF + OPEN sign unplugged',
      feedTagKo: '💡 마감 스위치 확인: 우상단 ON 유지 · 나머지 4개 OFF + OPEN 사인 분리'
    },
    dish_mop_rag: {
      cast: 'mop',
      titleEn: '🧽 Rags, Aprons, 2-Mop Rule, Dish & Cooler Leak',
      titleKo: '🧽 행주·앞치마 손빨래 · 대걸레 분리 · 누수 신고',
      badgeEn: 'NO CINTAS · WASH DAILY',
      badgeKo: '신타스 중단 · 매일 손빨래',
      rulesEn: [
        'DAILY RAG & APRON WASH: Cintas service is INACTIVE right now! Conserve rags, keep clean rags at the end of the back wire shelf, and hand-wash ALL used rags & aprons EVERY night before leaving (including Oolong Tea urn rags!).',
        'STRICT MOP SEPARATION: RED = Kitchen Mop ONLY · BLUE = Lobby/Hall Mop ONLY — NEVER cross-use! Degreaser sits beside mops.',
        'PRE-CLOSE (1 Hour Before Close): Wash large plates/trays 1 hour before closing.',
        'Chicken Drain Pans: Mild ×2, Levels 2/3/4 ×1 — ALWAYS separate the wire grate from the stainless pan and scrub both!',
        'Boba Pots & Strainers: Scrub hard to clear sticky residue.',
        'Deep Floor Scrub: Scrub HARD underneath coolers, wire shelves, and bread/bun rack. Keep ALL tubs OFF the floor!',
        'Rice Cooker: Keep rice paddle submerged in its stainless water holder & change water regularly.',
        'COOLER WATER LEAK ALERT: If water overflows/floods under the reach-in cooler, tap "Report Leak to Owner" IMMEDIATELY!'
      ],
      rulesKo: [
        '매일 행주·앞치마 손빨래: 현재 신타스 중단 상태! 행주 아껴 쓰고, 깨끗한 행주는 뒷선반 끝 보관, 사용한 행주(우롱티 앞 포함)·앞치마는 퇴근 전 매일 손빨래!',
        '대걸레 엄격 분리: 주방용 걸레와 홀/로비용 걸레 절대 혼용 금지! 옆에 디그리서 비치.',
        '마감 1시간 전: 큰 접시·트레이 미리 설거지.',
        '치킨 기름받이 팬: 순한맛 2개, 2·3·4단계 각 1개 — 철망과 팬 분리해 둘 다 빡빡 세척!',
        '보바 냄비·거름망: 끈적한 찌꺼기 없게 빡빡 문질러 세척.',
        '바닥 딥클린: 냉장고 밑·선반 밑·빵 밑까지 빡빡 닦기 · 모든 통 바닥 직적재 금지!',
        '밥통 주걱: 스텐 물통에 항상 담그고 물 자주 갈아주기.',
        '냉장고 밑 누수 경고: 물이 넘치면 즉시 오너에게 누수 신고!'
      ],
      leakButton: true,
      feedTagEn: '🧽 Rags & aprons hand-washed · Kitchen/Lobby mops separated · Under-cooler scrubbed',
      feedTagKo: '🧽 행주·앞치마 손빨래 완료 · 주방/홀 걸레 분리 · 냉장고 하부 세척 완료'
    },
    foh_calendar: {
      cast: 'skewer',
      titleEn: '📅 Front Counter Calendar & Delivery Intake',
      titleKo: '📅 카운터 날짜 블록 & 택배 입고 체크',
      badgeEn: 'DAILY FRONT CHECK',
      badgeKo: '매일 프론트 체크',
      rulesEn: [
        'Wooden Flip Calendar at POS: Flip to today\'s exact date every morning!',
        'Amazon / Vendor Deliveries: Always inspect boxes dropped near the front counter or restroom hallway alcove and put stock away immediately.',
        'Boba Straws + Red Lid Plugs: Always restock both together at front counter.'
      ],
      rulesKo: [
        'POS 앞 나무 달력 블록: 매일 오픈 시 오늘 날짜로 꼭 변경!',
        '아마존·벤더 배송 박스: 카운터 앞이나 화장실 복도에 놓인 박스 확인 후 즉시 정리.',
        '보바 빨대 + 빨간 마개(꼭대기): 항상 세트로 함께 보충.'
      ],
      feedTagEn: '📅 Counter wooden calendar flipped to today + hallway deliveries checked',
      feedTagKo: '📅 카운터 달력 오늘 날짜 변경 + 복도 택배 확인 완료'
    },
    foh_pos_wifi: {
      cast: 'switch',
      titleEn: '🖨️ POS Printer Paper-Jam & T-Mobile Wi-Fi Guide',
      titleKo: '🖨️ 영수증 페이퍼잼 & T-Mobile 와이파이 복구',
      badgeEn: 'TECH TROUBLESHOOTING',
      badgeKo: '장비 장애 대응',
      rulesEn: [
        'Master Black Thermal Printer prints ALL orders combined: DoorDash + Uber Eats + Clover POS + Kitchen.',
        'Frequent Paper Jam Fix: Pop lid, pull jammed loop straight out, reload Sam\'s Club thermal roll glossy-side down, close firmly & test print.',
        'T-Mobile Internet Drops: Inspect Blue vs. White cables behind router/modem — unplug power for 15 sec, re-seat Blue WAN cable firmly, power back on.',
        'Office Stock: Scotch tape, pens, Post-its & Sam\'s receipt rolls are kept right behind POS.'
      ],
      rulesKo: [
        '메인 검정 프린터가 도어대시 + 우버이츠 + POS + 주방 주문 전체를 통합 출력합니다.',
        '페이퍼잼 해결: 커버 열고 걸린 용지 제거 → 샘스클럽 영수증 용지 방향 맞춰 재장착.',
        'T-Mobile 인터넷 끊김: 파란선·흰선 연결 확인 → 전원 15초 분리 후 재부팅.',
        '비품: 스카치테이프, 볼펜, 포스트잇, 샘스 영수증 롤은 POS 바로 뒤에 보관.'
      ],
      feedTagEn: '🖨️ POS printer paper checked & T-Mobile Wi-Fi online',
      feedTagKo: '🖨️ POS 프린터 용지 및 T-Mobile 인터넷 정상 확인'
    },
    foh_safe: {
      cast: 'sw',
      titleEn: '🔐 Under-Counter Paycheck Safe & Supplies',
      titleKo: '🔐 카운터 하부 급여 금고 & 청소·공구 비품',
      badgeEn: 'PAYCHECK PICKUP · SUPPLIES',
      badgeKo: '급여 체크 · 하부 비품',
      rulesEn: [
        'Black Digital Safe: Staff pick up paychecks here (confirm pickup with owner).',
        'Cleaning Bay (Sam\'s Club): Lysol, Windex, Old English Wood Oil (+ refills) for wood tables.',
        'Tools & Batteries: AA / AAA batteries, cordless drill & toolbox under counter.',
        'Restroom Status: Women\'s restroom is OUT OF ORDER — operating as Unisex; 2 high chairs & overflow cups/flour/macaroni in corridor.'
      ],
      rulesKo: [
        '검정 디지털 금고: 직원 급여 체크(Paycheck) 수령 위치.',
        '청소 약품(샘스클럽): 라이솔, 윈덱스, 올드잉글리시 우드오일(+리필).',
        '공구함: AA/AAA 건전지, 전동드릴, 공구통 보관.',
        '화장실 현황: 여자화장실 고장(OUT OF ORDER)으로 공용 운영 중 · 복도에 하이체어 2개 및 여분 컵/밀가루/마카로니 보관.'
      ],
      feedTagEn: '🔐 Paycheck safe / under-counter supplies checked',
      feedTagKo: '🔐 카운터 하부 비품 및 급여 금고 확인'
    },
    foh_hall: {
      cast: 'fan',
      titleEn: '🪟 Hall Details: 3 Blinds, Lights, Outlets, Leak & Patio',
      titleKo: '🪟 홀 세부사항: 블라인드 3개 · 조명 · 콘센트 · 누수',
      badgeEn: 'REAL STORE #342 FOH',
      badgeKo: '실제 매장 #342 홀 디테일',
      rulesEn: [
        '3 Window Blinds (plus upper/lower): Staff often forgets! Pull blinds during afternoon glare.',
        'Sofa Cleanup: NEVER leave broom leaning behind customer sofa — store broom in restroom alcove.',
        '2 Tray-Return Stations: Keep red baskets & black trays cleared ("Please DO NOT Throw Trays Away" + "30% OFF Hot Dog Tuesday").',
        '7 Table Napkin Dispensers: Rotate & refill across all tables · Jenga available in orange cubbies!',
        'Ceiling Water Leak: Check plastic catch liner near front door during rain/thaw.',
        'Lighting & Power: 2 pendant bulbs currently burnt out (needs replacement) · Wall outlets mounted low along black window pillars · CCTV cameras overhead.',
        'Front Door & Steps: Door is heavy (apologize to guests!) & warn guests to watch concrete steps in snow/rain · 4-cup drink carriers have weak bottoms (handle with care!).'
      ],
      rulesKo: [
        '창문 블라인드 3개(상/하): 오후 햇빛 강할 때 꼭 내리기!',
        '소파 정리: 손님 소파 뒤에 빗자루 세워두지 말기 — 화장실 복도 코너에 보관.',
        '트레이 반납대 2곳: 빨간 바구니·검정 트레이 수시 정리 ("트레이 버리지 마세요" + 화요일 핫도그 30% 할인).',
        '냅킨통 7개 순환 보충 · 주황 수납장에 손님용 젠가(Jenga) 비치!',
        '천장 누수: 비/눈 올 때 입구 앞 비닐 물받이 확인.',
        '조명/콘센트: 고장난 전구 2개 교체 필요 · 창가 검정 기둥 하단에 충전 콘센트 · 상단 CCTV.',
        '출입문·계단: 문이 무거움 + 눈/비 올 때 계단 미끄럼 주의 안내 · 4구 컵캐리어 바닥 약함 주의!'
      ],
      leakButton: true,
      feedTagEn: '🪟 3 blinds adjusted · Sofa clear · 2 tray stations & 7 napkin dispensers checked',
      feedTagKo: '🪟 블라인드 3개 조정 · 소파 정리 · 트레이 반납대 2곳 및 냅킨통 7개 확인'
    },
    vendors_temps: {
      cast: 'ice',
      titleEn: '🛠️ Equipment Temps & Vendor Service Directory',
      titleKo: '🛠️ 장비 적정 온도 & 수리/렌탈 업체 디렉토리',
      badgeEn: 'TAP-TO-REFERENCE',
      badgeKo: '장비별 기준표',
      rulesEn: [
        '🔥 Corn Dog Fryer #1: 350°F  |  🍟 Fries Fryer #2: 375°F  |  🍗 Chicken Fryer #3: 375°F',
        '🍳 Flat-Top Griddle: 325°F  |  🧀 Avantco Warmer: Setting 3 + Water Bath',
        '🌡️ Honeywell Thermostat: 72°F Heat (Winter) / Cool (Summer) · Fan ALWAYS AUTO · Never OFF',
        '🎵 Sony Bluetooth Receiver (65" CRYS): Press BT button once · Volume 6–7',
        '🧊 Leased Ice Machine: Contact vendor listed on front machine sticker (ask Owner)',
        '🌬️ Exhaust Hood & Fan Cleaning: Scheduled vendor (contact Owner for cleaning dispatch)',
        '❄️ Reach-In Coolers & Freezers: Check upper & lower green LED temp displays daily; call Refrigeration repair via Owner if warm or leaking',
        '🧻 Cintas Linen/Dispenser: Currently INACTIVE / Discontinued (hand-wash all rags & aprons daily!)'
      ],
      rulesKo: [
        '🔥 핫도그 튀김기 #1: 350°F  |  🍟 감자 튀김기 #2: 375°F  |  🍗 치킨 튀김기 #3: 375°F',
        '🍳 플랫탑 철판: 325°F  |  🧀 Avantco 워머: 다이얼 3 + 물 채움',
        '🌡️ Honeywell 온도조절기: 72°F 난방/냉방 · 팬 항상 AUTO · 절대 끄지 않기',
        '🎵 소니 블루투스 (65" CRYS): BT 버튼 1회 · 볼륨 6~7',
        '🧊 렌탈 제빙기: 기기 전면 스티커 업체 또는 오너에게 수리 요청',
        '🌬️ 주방 후드·팬 청소 업체: 정기 청소 및 오너 연락처 통해 호출',
        '❄️ 냉장·냉동고: 상/하단 녹색 LED 온도 매일 체크 · 이상/누수 시 오너에게 수리 요청',
        '🧻 신타스(Cintas): 현재 서비스 중단 상태 (행주·앞치마 매일 손빨래 필수!)'
      ],
      feedTagEn: '🛠️ Equipment temps & fridge displays verified OK',
      feedTagKo: '🛠️ 전 장비 온도 및 냉장/냉동고 디스플레이 정상 확인'
    }
  };
  STATIONS.foh_pos_wifi.cast = 'sw';

  /* ── Quick Community Callout Presets ── */
  var QUICK_POSTS = [
    { ico: '🧊', en: 'Ice broken & pushed inside ✓',         ko: '얼음 깨서 안쪽 정리 완료 ✓' },
    { ico: '🧴', en: 'Washed bottle before refill ✓',        ko: '소스병 세척 후 리필 완료 ✓' },
    { ico: '🌡️', en: 'Thermostat = 72°F Fan AUTO ✓',         ko: '온도조절기 72°F 팬 AUTO ✓' },
    { ico: '💡', en: 'Top-Right Switch left ON ✓',           ko: '마감 우상단 스위치 ON 유지 ✓' },
    { ico: '📅', en: 'Counter calendar flipped ✓',           ko: '카운터 날짜 변경 완료 ✓' },
    { ico: '📦', en: 'Hallway delivery boxes unpacked ✓',    ko: '화장실 복도 택배 정리 완료 ✓' },
    { ico: '🧽', en: 'All rags & aprons hand-washed ✓',      ko: '행주·앞치마 손빨래 완료 ✓' },
    { ico: '🚨', en: 'URGENT: Water leak under cooler!',     ko: '긴급: 냉장고 밑 물 넘침/누수!' }
  ];

  /* ── Persistent State ── */
  function defaultState() {
    var dow = new Date().getDay();
    var isWe = (dow === 0 || dow === 5 || dow === 6);
    return {
      floorView: 'foh', // 'foh' | 'boh'
      parMode: isWe ? 'weekend' : 'weekday',
      bobaTimerEnd: 0,
      bobaBy: '',
      doughTimerEnd: 0,
      doughBy: '',
      doughLabel: '',
      nowPlaying: 'K-Pop Store Mix · Vol 6',
      calendarFlippedDate: '',
      washAudit: {},
      postRole: 'owner',
      feed: [
        {
          id: 'seed-1',
          role: 'owner',
          author: 'Owner',
          at: Date.now() - 1800000,
          textEn: 'Welcome to Store #342 Prep Community! Remember: Break & push ice inside, wash bottles BEFORE refilling, Fan ALWAYS Auto, and keep Top-Right switch ON at close!',
          textKo: '스토어 #342 프렙 커뮤니티 오픈! 얼음 깨서 밀어넣기, 소스병 세척 후 리필, 팬 항상 AUTO, 마감 시 우상단 스위치 ON 유지 꼭 지켜주세요!',
          ack: false,
          urgent: false
        }
      ]
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed || {});
    } catch (e) {
      return defaultState();
    }
  }

  var opsState = loadState();
  var animFrame = 0;
  var activeModalKey = null;

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(opsState)); } catch (e) {}
  }

  function fmtTimeShort(ts) {
    try {
      var d = new Date(ts);
      var h = d.getHours();
      var m = String(d.getMinutes()).padStart(2, '0');
      var ampm = h >= 12 ? (isEnMode() ? 'PM' : '오후') : (isEnMode() ? 'AM' : '오전');
      var h12 = (h % 12) || 12;
      return isEnMode() ? (h12 + ':' + m + ' ' + ampm) : (ampm + ' ' + h12 + ':' + m);
    } catch (e) { return ''; }
  }

  function fmtCountdown(endTs) {
    if (!endTs) return null;
    var diff = Math.floor((endTs - Date.now()) / 1000);
    var over = diff <= 0;
    var abs = Math.abs(diff);
    var hh = Math.floor(abs / 3600);
    var mm = Math.floor((abs % 3600) / 60);
    var ss = abs % 60;
    var str = String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
    return { over: over, text: (over ? '-' : '') + str };
  }

  function toast(msg) {
    if (typeof window.showToast === 'function') window.showToast(msg);
  }

  /* ── Inject Scoped v26 Comic CSS Once ── */
  function injectStyles() {
    if (document.getElementById('fk-v26-styles')) return;
    var s = document.createElement('style');
    s.id = 'fk-v26-styles';
    s.textContent = [
      '.kv26-view-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;}',
      '.kv26-vtab{min-height:42px;border-radius:12px;border:2.5px solid #271C19;background:#FAF3E8;color:#271C19;font-family:inherit;font-size:13px;font-weight:900;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;box-shadow:0 3px 0 #271C19;transition:transform .1s;}',
      '.kv26-vtab.active{background:linear-gradient(180deg,#EF4444 0%,#B91C1C 100%);color:#FFF;}',
      '.kv26-vtab.boh.active{background:linear-gradient(180deg,#F97316 0%,#C2410C 100%);color:#FFF;}',
      '.kv26-vtab:active{transform:translateY(2px);box-shadow:0 1px 0 #271C19;}',

      '.kv26-foh-strip{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px;padding:7px;border-radius:12px;background:#FFF7ED;border:2px solid #271C19;}',
      '.kv26-foh-pill{flex:1 1 auto;min-height:34px;padding:4px 8px;border-radius:9px;border:1.8px solid #271C19;background:#FFFFFF;color:#271C19;font-family:inherit;font-size:11.5px;font-weight:900;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:4px;box-shadow:0 2px 0 #271C19;}',
      '.kv26-foh-pill.alert{background:#FEF2F2;border-color:#DC2626;color:#991B1B;}',
      '.kv26-foh-pill.ok{background:#ECFDF5;border-color:#15803D;color:#166534;}',
      '.kv26-foh-pill:active{transform:translateY(1px);}',

      /* BOH 4D Comic Kitchen Blueprint */
      '.kv26-boh-stage{border:3px solid #271C19;border-radius:16px;overflow:hidden;background:linear-gradient(180deg,#FFF8EB 0%,#F5E6CC 100%);box-shadow:0 5px 0 #271C19;}',
      '.kv26-boh-hood{background:linear-gradient(180deg,#334155 0%,#1E293B 100%);color:#F8FAFC;padding:7px 10px;border-bottom:2.5px solid #271C19;display:flex;align-items:center;justify-content:space-between;gap:6px;cursor:pointer;}',
      '.kv26-boh-hood-title{font-size:12px;font-weight:900;display:flex;align-items:center;gap:5px;}',
      '.kv26-boh-hood-pills{display:flex;gap:4px;flex-wrap:wrap;}',
      '.kv26-temp-pill{background:#FDE047;color:#18181B;border:1.5px solid #18181B;border-radius:99px;padding:2px 6px;font-size:10px;font-weight:900;}',
      '.kv26-boh-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:8px;}',
      '.kv26-boh-card{position:relative;border:2.5px solid #271C19;border-radius:14px;background:#FFFFFF;padding:8px 8px 9px;text-align:left;cursor:pointer;font-family:inherit;box-shadow:0 3px 0 #271C19;display:flex;flex-direction:column;gap:4px;transition:transform .1s;}',
      '.kv26-boh-card:active{transform:translateY(2px);box-shadow:0 1px 0 #271C19;}',
      '.kv26-boh-card.hot{background:linear-gradient(180deg,#FFF7ED 0%,#FFEDD5 100%);grid-column:span 2;}',
      '.kv26-boh-card.warn-card{background:linear-gradient(180deg,#FEFCE8 0%,#FEF3C7 100%);}',
      '.kv26-boh-card.danger-card{background:linear-gradient(180deg,#FEF2F2 0%,#FEE2E2 100%);}',
      '.kv26-boh-top{display:flex;align-items:center;justify-content:space-between;gap:6px;}',
      '.kv26-boh-name{font-size:12.5px;font-weight:900;color:#18181B;line-height:1.2;}',
      '.kv26-boh-badge{font-size:9.5px;font-weight:900;padding:2px 6px;border-radius:99px;background:#271C19;color:#FEF08A;white-space:nowrap;}',
      '.kv26-boh-badge.over{background:#DC2626;color:#FFF;animation:kv26Pulse 1s infinite;}',
      '.kv26-boh-hero{display:flex;align-items:center;gap:6px;margin-top:2px;}',
      '.kv26-kuma-sprite{width:56px;height:56px;object-fit:contain;flex-shrink:0;filter:drop-shadow(0 2px 0 rgba(39,28,25,.25));transition:transform .18s;}',
      '.kv26-kuma-sprite.bob{transform:translateY(-2px) rotate(-2deg);}',
      '.kv26-speech{position:relative;flex:1;min-width:0;background:#FFFBEB;border:2px solid #271C19;border-radius:10px;padding:5px 7px;font-size:10.5px;font-weight:900;color:#18181B;line-height:1.25;}',
      '.kv26-boh-meta{font-size:10.5px;font-weight:800;color:#57534E;line-height:1.3;}',

      /* Prep Community Hub in #panel-prep */
      '.kv26-comm-wrap{display:flex;flex-direction:column;gap:10px;margin-bottom:14px;}',
      '.kv26-card{background:#FFFDF9;border:2.5px solid #271C19;border-radius:16px;padding:12px;box-shadow:0 4px 0 #271C19;}',
      '.kv26-card-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap;}',
      '.kv26-card-title{font-size:15px;font-weight:900;color:#18181B;display:flex;align-items:center;gap:6px;}',
      '.kv26-cast-strip{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;}',
      '.kv26-cast-btn{border:2px solid #271C19;border-radius:11px;background:#FFF7ED;padding:4px 2px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;font-family:inherit;box-shadow:0 2px 0 #271C19;}',
      '.kv26-cast-btn img{width:42px;height:42px;object-fit:contain;}',
      '.kv26-cast-btn span{font-size:9px;font-weight:900;color:#271C19;line-height:1.1;text-align:center;}',
      '.kv26-par-toggle{display:inline-flex;border:2px solid #271C19;border-radius:10px;overflow:hidden;background:#FAF3E8;}',
      '.kv26-par-toggle button{border:none;background:transparent;padding:5px 10px;font-family:inherit;font-size:11.5px;font-weight:900;cursor:pointer;color:#44403C;}',
      '.kv26-par-toggle button.active{background:#DC2626;color:#FFF;}',
      '.kv26-par-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;}',
      '.kv26-par-chip{border:1.8px solid #D6C7B2;border-radius:11px;background:#FFFFFF;padding:7px 8px;display:flex;flex-direction:column;gap:2px;}',
      '.kv26-par-row{display:flex;align-items:center;justify-content:space-between;gap:4px;font-size:12px;font-weight:900;color:#18181B;}',
      '.kv26-par-val{background:#FEF08A;border:1.5px solid #271C19;border-radius:7px;padding:1px 6px;font-size:11px;font-weight:900;color:#18181B;white-space:nowrap;}',
      '.kv26-par-note{font-size:10px;font-weight:700;color:#57534E;line-height:1.25;}',

      /* Timers */
      '.kv26-timers{display:grid;grid-template-columns:1fr 1fr;gap:8px;}',
      '.kv26-timer-box{border:2px solid #271C19;border-radius:12px;background:#FFF7ED;padding:8px;display:flex;flex-direction:column;gap:5px;}',
      '.kv26-timer-box.over{background:#FEF2F2;border-color:#DC2626;}',
      '.kv26-timer-lbl{font-size:11.5px;font-weight:900;color:#18181B;}',
      '.kv26-timer-val{font-size:19px;font-weight:900;font-variant-numeric:tabular-nums;color:#B91C1C;}',
      '.kv26-timer-sub{font-size:10px;font-weight:800;color:#57534E;}',
      '.kv26-sm-btn{min-height:34px;border-radius:9px;border:2px solid #271C19;background:#FFFFFF;color:#18181B;font-family:inherit;font-size:11.5px;font-weight:900;cursor:pointer;padding:4px 8px;box-shadow:0 2px 0 #271C19;}',
      '.kv26-sm-btn.primary{background:#DC2626;color:#FFF;}',
      '.kv26-sm-btn.ok{background:#16A34A;color:#FFF;}',

      /* 2-Step Wash Audit */
      '.kv26-wash-list{display:flex;flex-direction:column;gap:6px;}',
      '.kv26-wash-row{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;border:1.8px solid #E5D5BE;border-radius:10px;background:#FFF;}',
      '.kv26-wash-name{font-size:12px;font-weight:900;color:#18181B;}',
      '.kv26-wash-btns{display:flex;gap:5px;}',
      '.kv26-wash-b{min-height:32px;padding:3px 8px;border-radius:8px;border:1.8px solid #271C19;background:#FAF3E8;font-family:inherit;font-size:11px;font-weight:900;cursor:pointer;color:#271C19;}',
      '.kv26-wash-b.done{background:#16A34A;color:#FFF;}',
      '.kv26-wash-b:disabled{opacity:.42;cursor:not-allowed;}',

      /* Community Feed */
      '.kv26-quick-pills{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px;}',
      '.kv26-qpill{min-height:32px;padding:4px 8px;border-radius:99px;border:1.8px solid #271C19;background:#FFFBEB;font-family:inherit;font-size:11px;font-weight:900;color:#18181B;cursor:pointer;}',
      '.kv26-qpill.urgent{background:#FEE2E2;color:#991B1B;border-color:#DC2626;}',
      '.kv26-composer{display:flex;gap:6px;margin-bottom:8px;}',
      '.kv26-composer input{flex:1;min-width:0;min-height:40px;border:2px solid #271C19;border-radius:10px;padding:6px 10px;font-family:inherit;font-size:13px;font-weight:700;background:#FFF;}',
      '.kv26-feed-list{display:flex;flex-direction:column;gap:6px;max-height:260px;overflow-y:auto;}',
      '.kv26-post{border:2px solid #E5D5BE;border-radius:12px;background:#FFFFFF;padding:8px 10px;display:flex;align-items:flex-start;justify-content:space-between;gap:8px;}',
      '.kv26-post.urgent{border-color:#DC2626;background:#FEF2F2;}',
      '.kv26-post.acked{opacity:.68;background:#F5F5F4;}',
      '.kv26-post-meta{font-size:10.5px;font-weight:900;color:#78716C;margin-bottom:2px;display:flex;gap:6px;align-items:center;}',
      '.kv26-post-role{padding:1px 6px;border-radius:99px;background:#271C19;color:#FEF08A;font-size:9.5px;}',
      '.kv26-post-role.crew{background:#2563EB;color:#FFF;}',
      '.kv26-post-txt{font-size:12.5px;font-weight:800;color:#18181B;line-height:1.35;}',
      '.kv26-ref-bar{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;}',
      '.kv26-ref-bar .kv26-sm-btn{white-space:nowrap;padding:4px 4px;font-size:11px;display:inline-flex;align-items:center;justify-content:center;gap:3px;}',

      /* Station Detail Modal */
      '.kv26-modal-bg{position:fixed;inset:0;background:rgba(24,24,27,.68);z-index:265;display:none;align-items:flex-end;justify-content:center;padding:12px;}',
      '.kv26-modal-bg.open{display:flex;}',
      '.kv26-modal{width:100%;max-width:460px;max-height:86vh;overflow-y:auto;background:#FFFDF9;border:3px solid #271C19;border-radius:20px;padding:14px;box-shadow:0 10px 30px rgba(0,0,0,.35);}',
      '.kv26-m-hero{display:flex;align-items:center;gap:10px;background:#FFF7ED;border:2.5px solid #271C19;border-radius:14px;padding:10px;margin:8px 0;}',
      '.kv26-m-hero img{width:84px;height:84px;object-fit:contain;flex-shrink:0;}',
      '.kv26-m-rules{margin:8px 0;padding-left:18px;display:flex;flex-direction:column;gap:5px;font-size:12.5px;font-weight:800;color:#18181B;line-height:1.4;}',
      '.kv26-color-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:8px 0;}',
      '.kv26-color-row{display:flex;align-items:center;gap:6px;padding:6px 8px;border:1.8px solid #E5D5BE;border-radius:10px;background:#FFF;font-size:11.5px;font-weight:800;}',
      '.kv26-color-pill{padding:2px 7px;border-radius:99px;font-size:10px;font-weight:900;border:1.5px solid;}',
      '.kv26-sw-diagram{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:10px;border:2px solid #271C19;border-radius:12px;background:#F3F4F6;margin:8px 0;}',
      '.kv26-sw-cell{border:2px solid #9CA3AF;border-radius:9px;padding:6px;text-align:center;font-size:11px;font-weight:900;background:#E5E7EB;color:#52525B;}',
      '.kv26-sw-cell.keep-on{background:#FEF08A;border-color:#B45309;color:#991B1B;box-shadow:0 0 0 2px #DC2626;}',
      '.kv26-m-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;}',
      '@keyframes kv26Pulse{0%,100%{opacity:1;}50%{opacity:.55;}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ── Ensure Station Detail Modal Exists ── */
  function ensureModal() {
    var bg = document.getElementById('kumaV26Modal');
    if (!bg) {
      bg = document.createElement('div');
      bg.id = 'kumaV26Modal';
      bg.className = 'kv26-modal-bg';
      bg.addEventListener('click', function (e) {
        if (e.target === bg) closeStationModal();
      });
      bg.innerHTML = '<div class="kv26-modal" id="kumaV26ModalInner" role="dialog" aria-modal="true"></div>';
      document.body.appendChild(bg);
    }
    return bg;
  }

  function closeStationModal() {
    var bg = document.getElementById('kumaV26Modal');
    if (bg) bg.classList.remove('open');
    activeModalKey = null;
  }

  function openStationModal(key) {
    var st = STATIONS[key];
    if (!st) return;
    activeModalKey = key;
    var bg = ensureModal();
    var inner = document.getElementById('kumaV26ModalInner');
    var cast = COMIC_CAST[st.cast] || COMIC_CAST.ice;
    var spriteSrc = animFrame % 2 === 0 ? cast.a : cast.b;
    var rules = isEnMode() ? st.rulesEn : st.rulesKo;

    var colorsHtml = st.showColors ? (
      '<div class="kv26-color-grid">' +
        SKEWER_COLORS.map(function (c) {
          return '<div class="kv26-color-row">' +
            '<span class="kv26-color-pill" style="background:' + c.color + ';border-color:' + c.border + ';color:' + c.txt + ';">' + t(c.dotKo, c.dotEn) + '</span>' +
            '<span>' + esc(t(c.itemKo, c.itemEn)) + '</span>' +
          '</div>';
        }).join('') +
      '</div>'
    ) : '';

    var switchHtml = st.showSwitches ? (
      '<div class="kv26-sw-diagram">' +
        '<div class="kv26-sw-cell">⬇️ ' + t('좌상단 OFF', 'Top-Left OFF') + '</div>' +
        '<div class="kv26-sw-cell keep-on" style="grid-column:span 2;">⬆️ ' + t('우상단 ON 유지! (-$3 금지)', 'TOP-RIGHT STAY ON! (-$3!)') + '</div>' +
        '<div class="kv26-sw-cell">⬇️ ' + t('하단 1 OFF', 'Bot-1 OFF') + '</div>' +
        '<div class="kv26-sw-cell">⬇️ ' + t('하단 2 OFF', 'Bot-2 OFF') + '</div>' +
        '<div class="kv26-sw-cell">⬇️ ' + t('하단 3 OFF', 'Bot-3 OFF') + '</div>' +
      '</div>'
    ) : '';

    var timerBtn = '';
    if (st.timerAction === 'boba') {
      timerBtn = '<button type="button" class="kv26-sm-btn primary" onclick="window.fkV26StartTimer(\'boba\')">⏱️ ' + t('4시간 보바 타이머 시작', 'Start 4-Hr Boba Timer') + '</button>';
    } else if (st.timerAction === 'dough') {
      timerBtn = '<button type="button" class="kv26-sm-btn primary" onclick="window.fkV26StartTimer(\'dough\')">⏱️ ' + t('2시간 도우 발효 타이머', 'Start 2-Hr Dough Timer') + '</button>';
    }

    var leakBtn = st.leakButton
      ? '<button type="button" class="kv26-sm-btn" style="background:#FEE2E2;color:#991B1B;border-color:#DC2626;" onclick="window.fkV26PostQuick(7);window.fkV26CloseModal();">🚨 ' + t('오너에게 누수 신고', 'Report Leak to Owner') + '</button>'
      : '';

    inner.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
        '<div style="font-size:16px;font-weight:900;color:#18181B;">' + esc(t(st.titleKo, st.titleEn)) + '</div>' +
        '<button type="button" class="kv26-sm-btn" onclick="window.fkV26CloseModal()" aria-label="Close">✕</button>' +
      '</div>' +
      '<div class="kv26-m-hero">' +
        '<img src="' + spriteSrc + '" data-kv26-cast="' + cast.id + '" alt="' + esc(t(cast.nameKo, cast.nameEn)) + '" />' +
        '<div>' +
          '<div style="font-size:11px;font-weight:900;color:#B91C1C;margin-bottom:4px;">' + esc(t(cast.nameKo, cast.nameEn)) + ' · ' + esc(t(st.badgeKo, st.badgeEn)) + '</div>' +
          '<div class="kv26-speech">"' + esc(t(cast.bubbleKo, cast.bubbleEn)) + '"</div>' +
        '</div>' +
      '</div>' +
      colorsHtml +
      switchHtml +
      '<ul class="kv26-m-rules">' +
        rules.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') +
      '</ul>' +
      '<div class="kv26-m-actions">' +
        '<button type="button" class="kv26-sm-btn ok" onclick="window.fkV26VerifyStation(\'' + key + '\')">✅ ' + t('확인 완료 & 프렙 피드 공유', 'Verify & Post to Prep Feed') + '</button>' +
        timerBtn +
        leakBtn +
        '<button type="button" class="kv26-sm-btn" onclick="window.fkV26CloseModal();if(typeof openTabById===\'function\')openTabById(\'prep\');">🥣 ' + t('프렙 커뮤니티 열기', 'Open Prep Community') + '</button>' +
      '</div>';

    bg.classList.add('open');
  }

  /* ── Render FOH/BOH Switcher + BOH Blueprint + FOH Interior Strip on Store Tab ── */
  function renderStoreInteriorUpgrade() {
    var quad = document.getElementById('quad-tables');
    var stage = document.getElementById('kuma3DStoreStage');
    if (!quad || !stage) return;
    var body = stage.parentElement;
    if (!body) return;

    // 1. FOH / BOH Toggle Bar above #kuma3DStoreStage
    var tabs = document.getElementById('kv26FloorViewTabs');
    if (!tabs) {
      tabs = document.createElement('div');
      tabs.id = 'kv26FloorViewTabs';
      tabs.className = 'kv26-view-tabs';
      stage.parentElement.insertBefore(tabs, stage);
    }
    tabs.innerHTML =
      '<button type="button" class="kv26-vtab ' + (opsState.floorView === 'foh' ? 'active' : '') + '" onclick="window.fkV26SetFloorView(\'foh\')">🏪 ' + t('홀 · 카운터 (FOH)', 'Front Hall (FOH)') + '</button>' +
      '<button type="button" class="kv26-vtab boh ' + (opsState.floorView === 'boh' ? 'active' : '') + '" onclick="window.fkV26SetFloorView(\'boh\')">🔥 ' + t('주방 · 프렙 (BOH)', 'Kitchen & Prep (BOH)') + '</button>';

    // 2. BOH 4D Comic Kitchen Container right after #kuma3DStoreStage
    var boh = document.getElementById('kv26BohStage');
    if (!boh) {
      boh = document.createElement('div');
      boh.id = 'kv26BohStage';
      boh.className = 'kv26-boh-stage';
      stage.insertAdjacentElement('afterend', boh);
    }

    // 3. FOH Realistic Interior Details Strip right after BOH container
    var fohStrip = document.getElementById('kv26FohStrip');
    if (!fohStrip) {
      fohStrip = document.createElement('div');
      fohStrip.id = 'kv26FohStrip';
      fohStrip.className = 'kv26-foh-strip';
      boh.insertAdjacentElement('afterend', fohStrip);
    }

    var showBoh = opsState.floorView === 'boh';
    stage.style.display = showBoh ? 'none' : '';
    boh.style.display = showBoh ? 'block' : 'none';
    fohStrip.style.display = showBoh ? 'none' : 'flex';

    // Populate FOH realistic detail buttons (straight from IMG_1929 & IMG_1930)
    var todayKey = new Date().toISOString().slice(0, 10);
    var calOk = opsState.calendarFlippedDate === todayKey;
    fohStrip.innerHTML =
      '<button type="button" class="kv26-foh-pill ' + (calOk ? 'ok' : 'alert') + '" onclick="window.fkV26OpenStation(\'foh_calendar\')">📅 ' + (calOk ? t('달력 오늘 ✓', 'Date Today ✓') : t('달력 변경!', 'Flip Date!')) + '</button>' +
      '<button type="button" class="kv26-foh-pill" onclick="window.fkV26OpenStation(\'foh_pos_wifi\')">🖨️ ' + t('프린터·Wi-Fi', 'Printer·Wi-Fi') + '</button>' +
      '<button type="button" class="kv26-foh-pill" onclick="window.fkV26OpenStation(\'foh_safe\')">🔐 ' + t('급여금고·비품', 'Safe·Supplies') + '</button>' +
      '<button type="button" class="kv26-foh-pill" onclick="window.fkV26OpenStation(\'foh_hall\')">🪟 ' + t('블라인드3·누수·전구', 'Blinds·Leak·Outlets') + '</button>' +
      '<button type="button" class="kv26-foh-pill" onclick="window.fkV26OpenStation(\'switches_audio\')">🎵 ' + esc(opsState.nowPlaying) + '</button>';

    // Populate BOH 4D Comic Kitchen Blueprint
    var bobaCd = fmtCountdown(opsState.bobaTimerEnd);
    var doughCd = fmtCountdown(opsState.doughTimerEnd);
    var bobaBadge = bobaCd ? (bobaCd.over ? 'OVERDUE ' + bobaCd.text : '⏱️ ' + bobaCd.text) : t('4시간 타이머', '4-Hr Timer');
    var doughBadge = doughCd ? (doughCd.over ? 'READY ' + doughCd.text : '⏱️ ' + doughCd.text) : (opsState.parMode === 'weekend' ? t('주말 5통', 'Wknd Par 5') : t('평일 3통', 'Wkdy Par 3'));

    function castImg(key) {
      var c = COMIC_CAST[key];
      return '<img class="kv26-kuma-sprite' + (animFrame % 2 ? ' bob' : '') + '" src="' + (animFrame % 2 ? c.b : c.a) + '" data-kv26-cast="' + key + '" alt="' + esc(t(c.nameKo, c.nameEn)) + '" />';
    }

    boh.innerHTML =
      '<div class="kv26-boh-hood" onclick="window.fkV26OpenStation(\'hood_fryers\')">' +
        '<div class="kv26-boh-hood-title">🌬️ ' + t('주방 후드 · 튀김기 3대 · 철판 · 스팀', 'EXHAUST HOOD · 3 FRYERS · FLAT-TOP · STEAM') + '</div>' +
        '<div class="kv26-boh-hood-pills">' +
          '<span class="kv26-temp-pill">Dogs 350°F</span>' +
          '<span class="kv26-temp-pill">Fries/Chk 375°F</span>' +
          '<span class="kv26-temp-pill">Grill 325°F</span>' +
        '</div>' +
      '</div>' +
      '<div class="kv26-boh-grid">' +
        '<button type="button" class="kv26-boh-card hot" onclick="window.fkV26OpenStation(\'hood_fryers\')">' +
          '<div class="kv26-boh-top">' +
            '<span class="kv26-boh-name">🔥 ' + t('핫라인 (튀김기 #1·#2·#3 · 스팀 4구 · Avantco 3단 · 라면 3구)', 'Hot Line: 3 Fryers · 4-Well Steam · Avantco #3 · 3-Ramen') + '</span>' +
            '<span class="kv26-boh-badge">' + t('탭해서 온도표', 'Tap Specs') + '</span>' +
          '</div>' +
          '<div class="kv26-boh-meta">' + t('3대 빨간 타이머 · 맥앤치즈 랩 필수 · 누텔라↔체다 혼동 주의 · 후드 청소 업체', '3 Red Timers · Wrap Mac & Cheese · Nutella vs Cheddar alert · Hood Vendor') + '</div>' +
        '</button>' +

        '<button type="button" class="kv26-boh-card" onclick="window.fkV26OpenStation(\'boba_ice\')">' +
          '<div class="kv26-boh-top">' +
            '<span class="kv26-boh-name">🧊 ' + t('보바·제빙기', 'Boba & Ice') + '</span>' +
            '<span class="kv26-boh-badge ' + (bobaCd && bobaCd.over ? 'over' : '') + '" id="kv26BohBobaBadge">' + esc(bobaBadge) + '</span>' +
          '</div>' +
          '<div class="kv26-boh-hero">' + castImg('ice') + '<div class="kv26-speech">' + esc(t('얼음 깨서 안으로!!', 'BREAK & PUSH ICE!')) + '</div></div>' +
          '<div class="kv26-boh-meta">' + t('렌탈 제빙기 · 빨대+빨간마개 세트', 'Leased Ice · Straw+Red Plug') + '</div>' +
        '</button>' +

        '<button type="button" class="kv26-boh-card" onclick="window.fkV26OpenStation(\'prep_rail\')">' +
          '<div class="kv26-boh-top">' +
            '<span class="kv26-boh-name">🍢 ' + t('트루 프렙대', 'True Prep Rail') + '</span>' +
            '<span class="kv26-boh-badge ' + (doughCd && doughCd.over ? 'over' : '') + '" id="kv26BohDoughBadge">' + esc(doughBadge) + '</span>' +
          '</div>' +
          '<div class="kv26-boh-hero">' + castImg('skewer') + '<div class="kv26-speech">' + esc(t('6색 꼬치 · 날짜 크게!', '6 COLORS · BIG DATE!')) + '</div></div>' +
          '<div class="kv26-boh-meta">' + t('하단 과다프렙 금지 · 2시간 도우', 'No bottom overflow · 2h Dough') + '</div>' +
        '</button>' +

        '<button type="button" class="kv26-boh-card" onclick="window.fkV26OpenStation(\'expo_sauce\')">' +
          '<div class="kv26-boh-top">' +
            '<span class="kv26-boh-name">🧴 ' + t('엑스포·소스', 'Expo & Sauces') + '</span>' +
            '<span class="kv26-boh-badge">' + t('세척후 리필', 'Wash First') + '</span>' +
          '</div>' +
          '<div class="kv26-boh-hero">' + castImg('sauce') + '<div class="kv26-speech">' + esc(t('병 닦고 리필해!', 'WASH BEFORE REFILL!')) + '</div></div>' +
          '<div class="kv26-boh-meta">' + t('마요×2·칠리×1 · 치토스3·도리2', 'Mayo×2·Chili×1 · Cheet 3/Dor 2') + '</div>' +
        '</button>' +

        '<button type="button" class="kv26-boh-card warn-card" onclick="window.fkV26OpenStation(\'thermostat\')">' +
          '<div class="kv26-boh-top">' +
            '<span class="kv26-boh-name">🌡️ ' + t('온도조절기', 'Thermostat') + '</span>' +
            '<span class="kv26-boh-badge">72°F AUTO</span>' +
          '</div>' +
          '<div class="kv26-boh-hero">' + castImg('fan') + '<div class="kv26-speech">' + esc(t('팬 항상 AUTO!', 'FAN ALWAYS AUTO!')) + '</div></div>' +
          '<div class="kv26-boh-meta">' + t('절대 OFF 금지 · 겨울 Heat', 'Never OFF · Heat/Cool') + '</div>' +
        '</button>' +

        '<button type="button" class="kv26-boh-card danger-card" onclick="window.fkV26OpenStation(\'switches_audio\')">' +
          '<div class="kv26-boh-top">' +
            '<span class="kv26-boh-name">💡 ' + t('마감 스위치', '5 Switches') + '</span>' +
            '<span class="kv26-boh-badge">-$3 ALERT</span>' +
          '</div>' +
          '<div class="kv26-boh-hero">' + castImg('sw') + '<div class="kv26-speech">' + esc(t('우상단만 ON!!', 'TOP-RIGHT ON!')) + '</div></div>' +
          '<div class="kv26-boh-meta">' + t('소니 65" CRYS · 두꺼비집 양손', 'Sony 65" CRYS · 2-Hand Panel') + '</div>' +
        '</button>' +

        '<button type="button" class="kv26-boh-card" onclick="window.fkV26OpenStation(\'dish_mop_rag\')">' +
          '<div class="kv26-boh-top">' +
            '<span class="kv26-boh-name">🧽 ' + t('행주·걸레·누수', 'Rags · 2 Mops') + '</span>' +
            '<span class="kv26-boh-badge">' + t('매일 세탁', 'Wash Daily') + '</span>' +
          '</div>' +
          '<div class="kv26-boh-hero">' + castImg('mop') + '<div class="kv26-speech">' + esc(t('행주 빨래 · 걸레 분리!', 'WASH RAGS · 2 MOPS!')) + '</div></div>' +
          '<div class="kv26-boh-meta">' + t('신타스 중단 · 치킨팬 분리세척', 'No Cintas · Cooler Leak Pin') + '</div>' +
        '</button>' +
      '</div>';
  }

  /* ── Render Owner <-> Staff Prep Community Hub inside #panel-prep ── */
  function renderPrepCommunity() {
    var panel = document.getElementById('panel-prep');
    if (!panel) return;
    var mount = document.getElementById('kumaPrepCommunityMount');
    if (!mount) {
      mount = document.createElement('div');
      mount.id = 'kumaPrepCommunityMount';
      mount.className = 'kv26-comm-wrap';
      var tabs = document.getElementById('prepZoneTabs');
      if (tabs && tabs.parentElement === panel) {
        panel.insertBefore(mount, tabs);
      } else {
        panel.appendChild(mount);
      }
    }

    var bobaCd = fmtCountdown(opsState.bobaTimerEnd);
    var doughCd = fmtCountdown(opsState.doughTimerEnd);
    var isWe = opsState.parMode === 'weekend';

    mount.innerHTML =
      /* Card 1: Comic Nano Banana Prep Cast & Reference Shortcuts */
      '<div class="kv26-card">' +
        '<div class="kv26-card-head">' +
          '<div class="kv26-card-title">🎭 ' + t('쿠마 코믹 프렙·정리 가이드 (탭해서 보기)', 'Comic Kuma Prep & Chore Cast (Tap Any)') + '</div>' +
        '</div>' +
        '<div class="kv26-cast-strip">' +
          [
            ['boba_ice', 'ice'],
            ['prep_rail', 'skewer'],
            ['expo_sauce', 'sauce'],
            ['thermostat', 'fan'],
            ['switches_audio', 'sw'],
            ['dish_mop_rag', 'mop']
          ].map(function (pair) {
            var stKey = pair[0];
            var c = COMIC_CAST[pair[1]];
            return '<button type="button" class="kv26-cast-btn" onclick="window.fkV26OpenStation(\'' + stKey + '\')">' +
              '<img src="' + (animFrame % 2 ? c.b : c.a) + '" data-kv26-cast="' + c.id + '" alt="' + esc(t(c.nameKo, c.nameEn)) + '" />' +
              '<span>' + esc(t(c.tagKo, c.tagEn)) + '</span>' +
            '</button>';
          }).join('') +
        '</div>' +
        '<div class="kv26-ref-bar" style="margin-top:8px;">' +
          '<button type="button" class="kv26-sm-btn" onclick="window.fkV26OpenStation(\'prep_rail\')">🎨 ' + t('6색 꼬치표', '6-Color Sticks') + '</button>' +
          '<button type="button" class="kv26-sm-btn" onclick="window.fkV26OpenStation(\'vendors_temps\')">🌡️ ' + t('온도·업체표', 'Temps·Vendors') + '</button>' +
          '<button type="button" class="kv26-sm-btn" onclick="window.fkV26OpenStation(\'foh_pos_wifi\')">🛠️ ' + t('프린터·Wi-Fi', 'Printer·Wi-Fi') + '</button>' +
        '</div>' +
      '</div>' +

      /* Card 2: Owner <-> Crew Prep Community Feed */
      '<div class="kv26-card">' +
        '<div class="kv26-card-head">' +
          '<div class="kv26-card-title">💬 ' + t('오너 ↔ 크루 프렙 커뮤니티 (인수인계 보드)', 'Owner ↔ Crew Prep Community Board') + '</div>' +
          '<div class="kv26-par-toggle">' +
            '<button type="button" class="' + (opsState.postRole === 'owner' ? 'active' : '') + '" onclick="window.fkV26SetPostRole(\'owner\')">👑 ' + t('오너', 'Owner') + '</button>' +
            '<button type="button" class="' + (opsState.postRole === 'crew' ? 'active' : '') + '" onclick="window.fkV26SetPostRole(\'crew\')">🧑‍🍳 ' + t('크루', 'Crew') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="kv26-quick-pills">' +
          QUICK_POSTS.map(function (q, idx) {
            return '<button type="button" class="kv26-qpill ' + (idx === 7 ? 'urgent' : '') + '" onclick="window.fkV26PostQuick(' + idx + ')">' + q.ico + ' ' + esc(t(q.ko, q.en)) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="kv26-composer">' +
          '<input type="text" id="kv26FeedInput" placeholder="' + esc(t('프렙 필요 품목, 날짜 라벨, 인수인계 메모 남기기...', 'Post prep note, low item, or shift handoff...')) + '" onkeydown="if(event.key===\'Enter\')window.fkV26PostCustom()" />' +
          '<button type="button" class="kv26-sm-btn primary" onclick="window.fkV26PostCustom()">' + t('등록', 'Post') + '</button>' +
        '</div>' +
        '<div class="kv26-feed-list">' +
          opsState.feed.slice(0, 12).map(function (p) {
            var txt = p.custom ? p.custom : t(p.textKo || p.textEn, p.textEn || p.textKo);
            return '<div class="kv26-post ' + (p.urgent ? 'urgent ' : '') + (p.ack ? 'acked' : '') + '">' +
              '<div style="min-width:0;flex:1;">' +
                '<div class="kv26-post-meta">' +
                  '<span class="kv26-post-role ' + (p.role === 'crew' ? 'crew' : '') + '">' + (p.role === 'crew' ? t('크루', 'CREW') : t('오너', 'OWNER')) + '</span>' +
                  '<span>' + esc(fmtTimeShort(p.at)) + '</span>' +
                '</div>' +
                '<div class="kv26-post-txt">' + esc(txt) + '</div>' +
              '</div>' +
              '<button type="button" class="kv26-sm-btn ' + (p.ack ? 'ok' : '') + '" onclick="window.fkV26ToggleAck(\'' + esc(p.id) + '\')">' + (p.ack ? '✓ ' + t('확인됨', 'Done') : t('확인', 'Got It')) + '</button>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>' +

      /* Card 3: Live 4-Hr Boba & 2-Hr Dough Timers + Dynamic Weekday/Weekend Par */
      '<div class="kv26-card">' +
        '<div class="kv26-card-head">' +
          '<div class="kv26-card-title">⏱️ ' + t('실시간 배치 타이머 & 요일별 적정량(Par)', 'Live Batch Timers & Dynamic Par') + '</div>' +
          '<div class="kv26-par-toggle">' +
            '<button type="button" class="' + (!isWe ? 'active' : '') + '" onclick="window.fkV26SetParMode(\'weekday\')">' + t('평일', 'Weekday') + '</button>' +
            '<button type="button" class="' + (isWe ? 'active' : '') + '" onclick="window.fkV26SetParMode(\'weekend\')">' + t('주말', 'Weekend') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="kv26-timers" style="margin-bottom:10px;">' +
          '<div class="kv26-timer-box ' + (bobaCd && bobaCd.over ? 'over' : '') + '">' +
            '<div class="kv26-timer-lbl">🧋 ' + t('4시간 보바·음료 타이머', '4-Hr Boba Batch Timer') + '</div>' +
            '<div class="kv26-timer-val" id="kv26BobaTimerVal">' + (bobaCd ? esc(bobaCd.text) : '04:00:00') + '</div>' +
            '<div class="kv26-timer-sub">' + (opsState.bobaBy ? (t('담당: ', 'By: ') + esc(opsState.bobaBy)) : t('4시간마다 교체 필수!', 'Replace every 4 hrs!')) + '</div>' +
            '<button type="button" class="kv26-sm-btn primary" onclick="window.fkV26StartTimer(\'boba\')">▶ ' + t('4시간 시작/리셋', 'Start / Reset 4h') + '</button>' +
          '</div>' +
          '<div class="kv26-timer-box ' + (doughCd && doughCd.over ? 'over' : '') + '">' +
            '<div class="kv26-timer-lbl">🥖 ' + t('2시간 도우 발효 타이머', '2-Hr Dough Ferment') + '</div>' +
            '<div class="kv26-timer-val" id="kv26DoughTimerVal">' + (doughCd ? esc(doughCd.text) : '02:00:00') + '</div>' +
            '<div class="kv26-timer-sub">' + (opsState.doughLabel ? esc(opsState.doughLabel) : t('이니셜+날짜+시간 라벨!', 'Label Initials+Date+Time')) + '</div>' +
            '<button type="button" class="kv26-sm-btn primary" onclick="window.fkV26StartTimer(\'dough\')">▶ ' + t('2시간 시작/라벨', 'Start 2h + Label') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="kv26-par-grid">' +
          PAR_ITEMS.map(function (p) {
            var val = isWe ? t(p.weKo, p.weEn) : t(p.wkKo, p.wkEn);
            return '<div class="kv26-par-chip">' +
              '<div class="kv26-par-row"><span>' + p.ico + ' ' + esc(t(p.nameKo, p.nameEn)) + '</span><span class="kv26-par-val">' + esc(val) + '</span></div>' +
              '<div class="kv26-par-note">' + esc(t(p.noteKo, p.noteEn)) + '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>' +

      /* Card 4: 2-Step "Wash Before Refill" Hygiene Audit */
      '<div class="kv26-card">' +
        '<div class="kv26-card-head">' +
          '<div class="kv26-card-title">🧴 ' + t('2단계 위생 체크: 세척 후 리필 인증', '2-Step Hygiene: Wash BEFORE Refill') + '</div>' +
          '<button type="button" class="kv26-sm-btn" onclick="window.fkV26ResetWash()">' + t('초기화', 'Reset') + '</button>' +
        '</div>' +
        '<div class="kv26-wash-list">' +
          WASH_ITEMS.map(function (w) {
            var st = opsState.washAudit[w.id] || { washed: false, refilled: false };
            return '<div class="kv26-wash-row">' +
              '<span class="kv26-wash-name">' + esc(t(w.ko, w.en)) + '</span>' +
              '<div class="kv26-wash-btns">' +
                '<button type="button" class="kv26-wash-b ' + (st.washed ? 'done' : '') + '" onclick="window.fkV26ToggleWash(\'' + w.id + '\',\'washed\')">🧼 ' + (st.washed ? t('세척됨 ✓', 'Washed ✓') : t('1. 세척', '1. Wash')) + '</button>' +
                '<button type="button" class="kv26-wash-b ' + (st.refilled ? 'done' : '') + '" ' + (st.washed ? '' : 'disabled') + ' onclick="window.fkV26ToggleWash(\'' + w.id + '\',\'refilled\')">🧴 ' + (st.refilled ? t('리필완료 ✓', 'Refilled ✓') : t('2. 리필', '2. Refill')) + '</button>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>';
  }

  /* ── Public Action Handlers ── */
  window.fkV26SetFloorView = function (mode) {
    opsState.floorView = (mode === 'boh') ? 'boh' : 'foh';
    saveState();
    renderStoreInteriorUpgrade();
  };

  window.fkV26OpenStation = openStationModal;
  window.fkV26CloseModal = closeStationModal;

  window.fkV26VerifyStation = function (key) {
    var st = STATIONS[key];
    if (!st) return;
    if (key === 'foh_calendar') {
      opsState.calendarFlippedDate = new Date().toISOString().slice(0, 10);
    }
    opsState.feed.unshift({
      id: 'st-' + Date.now(),
      role: opsState.postRole,
      author: opsState.postRole === 'crew' ? 'Crew' : 'Owner',
      at: Date.now(),
      textEn: st.feedTagEn,
      textKo: st.feedTagKo,
      ack: false,
      urgent: false
    });
    opsState.feed = opsState.feed.slice(0, 30);
    saveState();
    closeStationModal();
    renderStoreInteriorUpgrade();
    renderPrepCommunity();
    toast(t('✅ 프렙 커뮤니티에 확인 완료를 기록했습니다!', '✅ Verified & posted to Prep Community!'));
  };

  window.fkV26SetParMode = function (mode) {
    opsState.parMode = (mode === 'weekend') ? 'weekend' : 'weekday';
    saveState();
    renderPrepCommunity();
    renderStoreInteriorUpgrade();
  };

  window.fkV26SetPostRole = function (role) {
    opsState.postRole = (role === 'crew') ? 'crew' : 'owner';
    saveState();
    renderPrepCommunity();
  };

  window.fkV26PostQuick = function (idx) {
    var q = QUICK_POSTS[idx];
    if (!q) return;
    if (idx === 4) opsState.calendarFlippedDate = new Date().toISOString().slice(0, 10);
    opsState.feed.unshift({
      id: 'q-' + Date.now(),
      role: opsState.postRole,
      author: opsState.postRole === 'crew' ? 'Crew' : 'Owner',
      at: Date.now(),
      textEn: q.ico + ' ' + q.en,
      textKo: q.ico + ' ' + q.ko,
      ack: false,
      urgent: idx === 7
    });
    opsState.feed = opsState.feed.slice(0, 30);
    saveState();
    renderPrepCommunity();
    renderStoreInteriorUpgrade();
    toast(idx === 7 ? t('🚨 오너 긴급 누수 알림이 등록되었습니다!', '🚨 Urgent cooler leak alert posted!') : t('💬 커뮤니티에 공유되었습니다!', '💬 Posted to Prep Community!'));
  };

  window.fkV26PostCustom = function () {
    var inp = document.getElementById('kv26FeedInput');
    if (!inp) return;
    var val = (inp.value || '').trim();
    if (!val) return;
    opsState.feed.unshift({
      id: 'c-' + Date.now(),
      role: opsState.postRole,
      author: opsState.postRole === 'crew' ? 'Crew' : 'Owner',
      at: Date.now(),
      custom: val,
      ack: false,
      urgent: /leak|flood|urgent|broken|누수|고장|긴급/i.test(val)
    });
    opsState.feed = opsState.feed.slice(0, 30);
    inp.value = '';
    saveState();
    renderPrepCommunity();
    toast(t('💬 메모가 등록되었습니다!', '💬 Note posted!'));
  };

  window.fkV26ToggleAck = function (id) {
    var item = opsState.feed.find(function (p) { return p.id === id; });
    if (!item) return;
    item.ack = !item.ack;
    saveState();
    renderPrepCommunity();
  };

  window.fkV26StartTimer = function (kind) {
    var now = Date.now();
    var who = opsState.postRole === 'owner' ? 'TK' : 'Crew';
    var stamp = new Date(now).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' }) + ' ' + fmtTimeShort(now);
    if (kind === 'boba') {
      opsState.bobaTimerEnd = now + 4 * 3600 * 1000;
      opsState.bobaBy = who + ' · ' + stamp;
      opsState.feed.unshift({
        id: 'tb-' + now,
        role: opsState.postRole,
        author: who,
        at: now,
        textEn: '⏱️ Started 4-Hr Boba/Drink Batch Timer (' + opsState.bobaBy + ')',
        textKo: '⏱️ 4시간 보바·음료 타이머 시작 (' + opsState.bobaBy + ')',
        ack: false,
        urgent: false
      });
      toast(t('⏱️ 4시간 보바 타이머 시작!', '⏱️ 4-Hr Boba Timer started!'));
    } else {
      opsState.doughTimerEnd = now + 2 * 3600 * 1000;
      opsState.doughBy = who;
      opsState.doughLabel = who + ' · ' + stamp;
      opsState.feed.unshift({
        id: 'td-' + now,
        role: opsState.postRole,
        author: who,
        at: now,
        textEn: '🥖 Dough Fermentation Started (2h) — Label: ' + opsState.doughLabel,
        textKo: '🥖 도우 2시간 발효 시작 — 라벨: ' + opsState.doughLabel,
        ack: false,
        urgent: false
      });
      toast(t('🥖 2시간 도우 발효 타이머 시작!', '🥖 2-Hr Dough Timer started!'));
    }
    opsState.feed = opsState.feed.slice(0, 30);
    saveState();
    renderPrepCommunity();
    renderStoreInteriorUpgrade();
  };

  window.fkV26ToggleWash = function (id, step) {
    var cur = opsState.washAudit[id] || { washed: false, refilled: false };
    if (step === 'washed') {
      cur.washed = !cur.washed;
      if (!cur.washed) cur.refilled = false;
    } else if (step === 'refilled' && cur.washed) {
      cur.refilled = !cur.refilled;
      if (cur.refilled) {
        var meta = WASH_ITEMS.find(function (x) { return x.id === id; });
        opsState.feed.unshift({
          id: 'w-' + Date.now(),
          role: opsState.postRole,
          author: opsState.postRole === 'crew' ? 'Crew' : 'Owner',
          at: Date.now(),
          textEn: '🧴 Verified WASHED + REFILLED: ' + (meta ? meta.en : id),
          textKo: '🧴 세척 후 리필 인증 완료: ' + (meta ? meta.ko : id),
          ack: false,
          urgent: false
        });
        opsState.feed = opsState.feed.slice(0, 30);
      }
    }
    opsState.washAudit[id] = cur;
    saveState();
    renderPrepCommunity();
  };

  window.fkV26ResetWash = function () {
    opsState.washAudit = {};
    saveState();
    renderPrepCommunity();
    toast(t('🧴 세척·리필 체크가 초기화되었습니다', '🧴 Wash-before-refill audit reset'));
  };

  window.renderKumaOpsV26 = function () {
    injectStyles();
    renderStoreInteriorUpgrade();
    renderPrepCommunity();
    if (activeModalKey) openStationModal(activeModalKey);
  };

  /* ── Animate Nano Banana 2-Frame Sprites + Tick Live Timers ── */
  setInterval(function () {
    animFrame = (animFrame + 1) % 2;
    document.querySelectorAll('img[data-kv26-cast]').forEach(function (img) {
      var k = img.getAttribute('data-kv26-cast');
      var c = COMIC_CAST[k];
      if (!c) return;
      img.src = animFrame === 0 ? c.a : c.b;
      img.classList.toggle('bob', animFrame === 1);
    });
  }, 680);

  setInterval(function () {
    var bEl = document.getElementById('kv26BobaTimerVal');
    var dEl = document.getElementById('kv26DoughTimerVal');
    var bBadge = document.getElementById('kv26BohBobaBadge');
    var dBadge = document.getElementById('kv26BohDoughBadge');
    var bCd = fmtCountdown(opsState.bobaTimerEnd);
    var dCd = fmtCountdown(opsState.doughTimerEnd);
    if (bEl && bCd) bEl.textContent = bCd.text;
    if (dEl && dCd) dEl.textContent = dCd.text;
    if (bBadge && bCd) {
      bBadge.textContent = bCd.over ? 'OVERDUE ' + bCd.text : '⏱️ ' + bCd.text;
      bBadge.classList.toggle('over', bCd.over);
    }
    if (dBadge && dCd) {
      dBadge.textContent = dCd.over ? 'READY ' + dCd.text : '⏱️ ' + dCd.text;
      dBadge.classList.toggle('over', dCd.over);
    }
  }, 1000);

  /* ── Hook into Existing Renderers Non-Destructively ── */
  function wrapFn(name) {
    var orig = window[name];
    if (typeof orig !== 'function' || orig.__fkV26Wrapped) return;
    var wrapped = function () {
      var res = orig.apply(this, arguments);
      try { window.renderKumaOpsV26(); } catch (e) {}
      return res;
    };
    wrapped.__fkV26Wrapped = true;
    window[name] = wrapped;
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && activeModalKey) closeStationModal();
  });

  function bootV26() {
    injectStyles();
    wrapFn('renderProgressUI');
    wrapFn('renderPrepPanel');
    wrapFn('toggleLang');
    wrapFn('openTabById');
    window.renderKumaOpsV26();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootV26);
  } else {
    bootV26();
  }
})();
