/* Flaming Kuma #342 — v27 Unified Real Store Map (FOH + Compact Always-Visible Kitchen),
 * 6 Nano Banana Fridges/Freezers + POS/Ice/Oolong Icons, Interactive Stock Lists & Checklists,
 * 6 Animated Comic Prep Kuma Characters & Owner <-> Crew Prep Community Hub.
 * Built directly from IMG_1929.MOV (9m28s) + IMG_1930.MOV (31m54s) walkthrough analysis.
 * Zero real staff names, phone numbers, or street addresses included.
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
    { color: '#18181B', border: '#18181B', txt: '#FFFFFF', dotEn: 'BLACK',  dotKo: '검정', itemEn: 'Half & Half (Mozza + Beef)', itemKo: '반반 (모짜+비프)' },
    { color: '#2563EB', border: '#1D4ED8', txt: '#FFFFFF', dotEn: 'BLUE',   dotKo: '파랑', itemEn: 'Whole Mozzarella',           itemKo: '통모짜렐라' },
    { color: '#EAB308', border: '#A16207', txt: '#18181B', dotEn: 'YELLOW', dotKo: '노랑', itemEn: 'Jumbo Hot Polish (Thick)',   itemKo: '점보 소시지 (굵음)' },
    { color: '#16A34A', border: '#15803D', txt: '#FFFFFF', dotEn: 'GREEN',  dotKo: '초록', itemEn: 'Plant-Based',                itemKo: '식물성 소시지' },
    { color: '#DC2626', border: '#991B1B', txt: '#FFFFFF', dotEn: 'RED',    dotKo: '빨강', itemEn: 'Chicken Sausage (Thin/Short)', itemKo: '치킨 소시지 (얇고 짧음)' },
    { color: '#F5EFE6', border: '#92400E', txt: '#44403C', dotEn: 'PLAIN',  dotKo: '무색', itemEn: 'Regular Beef (No Stamp)',    itemKo: '기본 비프 (색 없음)' }
  ];

  /* ── Dynamic Weekday vs Weekend Par Targets ── */
  var PAR_ITEMS = [
    { id: 'dough',     ico: '🥖', nameEn: 'Corn Dog Dough Tubs',     nameKo: '핫도그 도우 통',          wkEn: '3 tubs',       weEn: '5 tubs',       wkKo: '3통',              weKo: '5통',              noteEn: 'Ferment 2h · Label Initials + Date + Time',    noteKo: '2시간 발효 · 이니셜+날짜+시간 필수' },
    { id: 'mozz',      ico: '🧀', nameEn: 'Cut Mozzarella Tubs',     nameKo: '모짜렐라 컷팅 통',        wkEn: '3 tubs',       weEn: '5 tubs',       wkKo: '3통',              weKo: '5통',              noteEn: 'Stored next to dough · Big date label',        noteKo: '도우 바로 옆 보관 · 날짜 크게 표기' },
    { id: 'fries',     ico: '🍟', nameEn: 'French Fries Pulled',     nameKo: '프렌치프라이 사전 해동',   wkEn: '5 bags',       weEn: '10 bags',      wkKo: '5봉',              weKo: '10봉',             noteEn: 'White chest freezer backup · Fryer 375°F',     noteKo: '화이트 냉동고 예비 · 튀김기 375°F' },
    { id: 'potato',    ico: '🥔', nameEn: 'Diced Potato & Sw.Pot',   nameKo: '감자·고구마 큐브',         wkEn: '1 tub ea',     weEn: '1+ tub ea',    wkKo: '각 1통',           weKo: '각 1통+',          noteEn: '600g/batch · 2–3 bags/chop · Chop if thawed!', noteKo: '600g/배치 · 2~3봉지 · 해동 시 바로 썰기' },
    { id: 'sauceline', ico: '🧴', nameEn: 'Spicy Mayo / Sw. Chili',  nameKo: '스파이시마요 / 스위트칠리', wkEn: '2 / 1 btl',    weEn: '2 / 1 btl',    wkKo: '2병 / 1병',        weKo: '2병 / 1병',        noteEn: 'Keep 2 Spicy Mayo + 1 Sweet Chili on line',    noteKo: '라인에 스파이시마요 2병 · 스위트칠리 1병' },
    { id: 'coatings',  ico: '🌶️', nameEn: 'Cheetos / Doritos',      nameKo: '치토스 / 도리토스',        wkEn: '3 / 2',        weEn: '3 / 2',        wkKo: '3통 / 2통',        weKo: '3통 / 2통',        noteEn: 'Check Parmesan shaker lid flap before shaking', noteKo: '파마산 통 구멍 크기 꼭 확인' },
    { id: 'chkpan',    ico: '🍗', nameEn: 'Chicken Drain Pans',      nameKo: '치킨 기름받이 팬',         wkEn: 'M×2 · L2-4×1', weEn: 'M×2 · L2-4×1', wkKo: '순한×2 · 2~4단계×1', weKo: '순한×2 · 2~4단계×1', noteEn: 'Separate wire grate from pan & scrub both!',   noteKo: '철망과 팬 분리해서 둘 다 빡빡 세척!' }
  ];

  /* ── 2-Step Wash-Before-Refill Audit Items ── */
  var WASH_ITEMS = [
    { id: 'spicy_mayo',  en: 'Spicy Mayo (×2)',  ko: '스파이시 마요 (×2)' },
    { id: 'ketchup',     en: 'Ketchup Bottle',   ko: '케첩 병' },
    { id: 'sweet_chili', en: 'Sweet Chili (×1)', ko: '스위트 칠리 (×1)' },
    { id: 'cheeseling',  en: 'Cheese Shaker',    ko: '치즈링 시즈닝통' },
    { id: 'dough_tub',   en: 'Dough Tub',        ko: '도우 통' }
  ];

  /* ── Compact Always-Visible Kitchen & Cold Storage Grid (2 Rows × 5 Tiles) ── */
  var KITCHEN_ROW_1 = [
    { key: 'fridge_chest',   icoImg: './assets/equip/freezer-chest.webp',   labelEn: 'Chest Frz',   labelKo: '화이트냉동', subEn: 'Fries·SwPot',   subKo: '감자·고구마',  isFridge: true },
    { key: 'fridge_freezer', icoImg: './assets/equip/freezer-reachin.webp', labelEn: 'Reach Frz',   labelKo: '스텐냉동고', subEn: 'Tots·Chk·0°F',  subKo: '탓츠·치킨',    isFridge: true },
    { key: 'fridge_reachin', icoImg: './assets/equip/fridge-reachin.webp',  labelEn: 'Large Fridge',labelKo: '대형냉장고', subEn: 'Sauces·Leak!',  subKo: '소스·누수주의', isFridge: true, warn: true },
    { key: 'hood_fryers',    emoji: '🔥',                                   labelEn: 'Hot Line',    labelKo: '핫라인',     subEn: '350/375/325°',  subKo: '튀김·철판·스팀' },
    { key: 'boh_closing',    emoji: '💡',                                   labelEn: '5-Sw·HVAC',   labelKo: '스위치·마감', subEn: 'Auto·Rags',     subKo: '우상단ON·행주', warn: true }
  ];
  var KITCHEN_ROW_2 = [
    { key: 'fridge_prep',    icoImg: './assets/equip/fridge-prep-true.webp',labelEn: 'True Prep',   labelKo: '트루프렙대', subEn: '6-Color·Dough', subKo: '6색꼬치·도우', isFridge: true },
    { key: 'expo_sauce',     emoji: '🧴',                                   labelEn: 'Expo Pass',   labelKo: '엑스포·소스', subEn: 'Wash-1st·Bell', subKo: '세척후리필' },
    { key: 'boba_ice',       icoImg: './assets/equip/ice-machine.webp',     labelEn: 'Ice Machine', labelKo: '제빙기',     subEn: 'Break Ice!',    subKo: '얼음깨기!' },
    { key: 'fridge_boba',    icoImg: './assets/equip/fridge-boba.webp',     labelEn: 'Boba Cooler', labelKo: '보바냉장고', subEn: 'Fruit·4h',      subKo: '과일·4시간',   isFridge: true },
    { key: 'fridge_drink',   icoImg: './assets/equip/fridge-drink.webp',    labelEn: 'Drink Fridge',labelKo: '음료냉장고', subEn: 'Soda·4 Sauce',  subKo: '캔·소스4종',   isFridge: true }
  ];

  var FRIDGE_KEYS = ['fridge_chest', 'fridge_freezer', 'fridge_reachin', 'fridge_prep', 'fridge_boba', 'fridge_drink'];

  /* ── Complete Real-Video Station Specs (Stock Lists + Checklists) ── */
  var STATIONS = {
    fridge_drink: {
      cast: 'sauce',
      equipImg: './assets/equip/fridge-drink.webp',
      titleEn: 'Glass-Door Drink & Sauce Fridge',
      titleKo: '유리문 음료 · 소스 냉장고',
      badgeEn: 'BACK-RIGHT COOLER',
      badgeKo: '우측 뒤 쇼케이스',
      stock: [
        { en: 'Coca-Cola 12oz Can', ko: '코카콜라 12oz 캔' },
        { en: 'Diet Coke 12oz Can', ko: '다이어트 콜라 12oz 캔' },
        { en: 'Sprite 12oz Can', ko: '스프라이트 12oz 캔' },
        { en: 'Pure Life Water Bottle', ko: '생수 페트병' },
        { en: 'Mango Hab Sauce Bottle', ko: '망고하바네로 소스' },
        { en: 'BBQ Sauce Bottle', ko: 'BBQ 소스', invId: 'bbq-sauce' },
        { en: 'Parm Garlic Sauce Bottle', ko: '파마산갈릭 소스' },
        { en: 'Buffalo Sauce Bottle', ko: '버팔로 소스', invId: 'buffalo-sauce' },
        { en: 'Fresh Parmesan Cheese', ko: '생 파마산 치즈' },
        { en: 'Chopped Bacon Tub', ko: '베이컨 찹' },
        { en: '2oz Relish Portion Cup', ko: '2oz 렐리시 컵' },
        { en: '2oz Giardiniera Cup', ko: '2oz 잘디니에라 컵' }
      ],
      checks: [
        { en: 'Face & restock all soda cans & bottled water', ko: '음료 캔 및 생수 앞줄 정리·보충' },
        { en: 'Check Fresh Parmesan scoop & bacon freshness', ko: '파마산 스쿱 및 베이컨 찹 신선도 확인' },
        { en: 'Verify 2oz Relish & Giardiniera date label (remove stale dates)', ko: '렐리시·잘디니에라 2oz 날짜 라벨 확인' }
      ],
      feedTagEn: '🥤 Drink & Sauce Fridge stock & dates checked',
      feedTagKo: '🥤 유리문 음료·소스 냉장고 스탁/날짜 확인'
    },

    fridge_boba: {
      cast: 'ice',
      equipImg: './assets/equip/fridge-boba.webp',
      titleEn: 'Boba Bar Undercounter Cooler & Topping Rail',
      titleKo: '보바바 하부 냉장고 & 토핑 레일',
      badgeEn: '12 SINGLE ITEMS · 4-HR',
      badgeKo: '싱글 12종 · 4시간',
      stock: [
        { en: 'Frozen Mango', ko: '냉동 망고', invId: 'frozen-fruit' },
        { en: 'Frozen Strawberry', ko: '냉동 딸기', invId: 'frozen-fruit' },
        { en: 'Blueberries', ko: '블루베리', invId: 'frozen-fruit' },
        { en: 'Whole Milk 1Gal', ko: '우유 1갤런', invId: 'whole-milk' },
        { en: 'Taro Base Bottle', ko: '타로 베이스 병', invId: 'taro-powder' },
        { en: 'Yogurt Sauce', ko: '요거트 소스' },
        { en: 'Mango Syrup', ko: '망고 시럽', invId: 'fruit-syrups' },
        { en: 'Strawberry Syrup', ko: '딸기 시럽', invId: 'fruit-syrups' },
        { en: 'Kiwi Syrup', ko: '키위 시럽', invId: 'fruit-syrups' },
        { en: 'Blueberry Syrup', ko: '블루베리 시럽', invId: 'fruit-syrups' },
        { en: 'Vanilla Syrup', ko: '바닐라 시럽', invId: 'fruit-syrups' },
        { en: 'Sugar Syrup', ko: '슈가 시럽', invId: 'fruit-syrups' }
      ],
      checks: [
        { en: '4-Hr Boba/Drink batch timer reset & logged', ko: '보바/음료 4시간 타이머 리셋 및 기록' },
        { en: 'Check back storage syrup boxes before marking out!', ko: '품절 체크 전 창고 시럽 박스 재확인!' },
        { en: 'Large Black Nitrile & S/M White gloves stocked + 16oz cups', ko: '검정 큰장갑·흰 S/M 장갑·16oz(500ml) 컵 확인' },
        { en: 'Wipe boba counter spotless & check 3-tier cart (tape refills, scissors)', ko: '보바 카운터 깔끔 정리 · 3단 카트 테이프 리필 확인' }
      ],
      timerAction: 'boba',
      feedTagEn: '🧋 Boba Cooler toppings, 6 single syrups & 4-hr timer checked',
      feedTagKo: '🧋 보바 냉장고 토핑·싱글시럽 6종·4시간 타이머 확인'
    },

    fridge_prep: {
      cast: 'skewer',
      equipImg: './assets/equip/fridge-prep-true.webp',
      titleEn: 'True 2-Door Prep Fridge & 6-Color Skewers',
      titleKo: '트루 2도어 프렙 냉장고 & 6색 꼬치',
      badgeEn: 'NO OVERFLOW · 2-HR DOUGH',
      badgeKo: '과다프렙 금지·2시간 도우',
      showColors: true,
      stock: [
        { en: '6-Color Corn Dog Skewers (Top Rail ONLY)', ko: '6색 핫도그 꼬치 (상단 레일에만)', invId: 'corndog-sticks' },
        { en: 'Cut Mozzarella Cheese Blocks (3 Wkdy / 5 Wknd)', ko: '모짜렐라 치즈 블록 (평일 3 / 주말 5)', invId: 'mozzarella' },
        { en: 'Corn Dog Dough Tubs (3 Wkdy / 5 Wknd · 2h Ferment)', ko: '핫도그 도우 통 (평일 3 / 주말 5 · 2시간)', invId: 'corndog-mix' },
        { en: 'Diced Yellow Potatoes (600g tubs)', ko: '다진 감자 큐브 (600g 통)' },
        { en: 'Diced Sweet Potatoes (600g tubs)', ko: '다진 고구마 큐브 (600g 통)', invId: 'sweet-potato' },
        { en: 'Panko / Breadcrumbs & Batter Rail', ko: '빵가루(팽코) · 배터 레일', invId: 'panko' },
        { en: 'Chicken Rice Container (Lid Kept in Front)', ko: '치킨라이스 통 (뚜껑 앞쪽 보관)' }
      ],
      checks: [
        { en: 'NO extra skewers stuffed in bottom fridge!', ko: '하단 냉장고에 엑스트라 꼬치 쑤셔넣기 금지!' },
        { en: 'Skewers neat, even & STRAIGHT (Maxmark 6-color code)', ko: '꼬치 반듯하게(스트레이트) 꽂기 · 6색 코드 준수' },
        { en: 'BIG visible Initials + Date + Time on every Dough & Mozz tub', ko: '도우·모짜 통에 이니셜+날짜+시간 크게 표기' },
        { en: 'Chop any thawed potatoes / sweet potatoes immediately', ko: '해동된 감자·고구마 있으면 바로 썰기' },
        { en: 'Pull out & wash removable metal rail divider bar', ko: '프렙대 분리형 금속 바 빼서 세척하기' }
      ],
      timerAction: 'dough',
      feedTagEn: '🍢 True Prep Fridge checked (6 colors · Big dates · No overflow)',
      feedTagKo: '🍢 트루 프렙 냉장고 확인 (6색 꼬치 · 날짜 크게 · 과다프렙 없음)'
    },

    fridge_reachin: {
      cast: 'sauce',
      equipImg: './assets/equip/fridge-reachin.webp',
      titleEn: 'Large Stainless Reach-In Kitchen Fridge',
      titleKo: '대형 스텐 주방 냉장고 (싱글 12종)',
      badgeEn: '35–40°F · LEAK WATCH',
      badgeKo: '냉장 온도·누수 주의',
      leakButton: true,
      stock: [
        { en: '1-Gal Kuma Sauce Jug', ko: '1갤런 쿠마 소스' },
        { en: '1-Gal Heavy Mayo Jug', ko: '1갤런 마요네즈', invId: 'mayo-heavy' },
        { en: '1-Gal Soy Sauce Jug', ko: '1갤런 간장', invId: 'soy-sauce' },
        { en: '2oz Honey Mustard Cup', ko: '허니머스타드 2oz' },
        { en: 'Alfredo Squeeze Bottle', ko: '알프레도 소스병' },
        { en: '5 LB Grated Parmesan', ko: '5LB 파마산 치즈' },
        { en: 'Coleslaw Prep Tub', ko: '코울슬로 프렙통' },
        { en: 'Fresh Lettuce Head', ko: '양상추 (디럭스용)' },
        { en: 'Sliced Tomatoes', ko: '슬라이스 토마토' },
        { en: 'Cheddar Cheese Slices', ko: '체다치즈 슬라이스', invId: 'cheddar-sauce' },
        { en: '1-Gal Ranch Jug', ko: '1갤런 랜치 드레싱', invId: 'ranch-dressing' },
        { en: '1-Gal Ketchup Jug', ko: '1갤런 케첩' }
      ],
      checks: [
        { en: 'Verify Upper & Lower Green LED Temps (35–40°F)', ko: '상/하단 녹색 LED 온도 확인 (35~40°F)' },
        { en: 'ALL opened 1-gal jugs kept inside fridge & labeled', ko: '개봉한 1갤런 소스통 전부 냉장 보관 & 라벨 확인' },
        { en: 'Keep fitted lids CLOSED on all cold prep tubs', ko: '모든 냉장 프렙통 뚜껑 꼭 닫아두기' },
        { en: 'Check floor underneath for water leak/flooding (Alert Owner!)', ko: '하부 바닥 물 넘침/누수 확인 (발견 즉시 오너 신고!)' },
        { en: 'Scrub HARD underneath fridge & shelves at close', ko: '마감 시 냉장고 밑·선반 밑 빡빡 닦기' }
      ],
      feedTagEn: '❄️ Large Reach-In Fridge temps, 12 single items & leak checked',
      feedTagKo: '❄️ 대형 스텐 냉장고 온도·싱글 12종·누수 확인'
    },

    fridge_freezer: {
      cast: 'ice',
      equipImg: './assets/equip/freezer-reachin.webp',
      titleEn: 'Tall Stainless Reach-In Freezer',
      titleKo: '스텐 업라이트 냉동고',
      badgeEn: '≤ 0°F · 6 SINGLE ITEMS',
      badgeKo: '0°F 이하 · 싱글 6종',
      stock: [
        { en: 'Frozen French Fries Bag', ko: '프렌치프라이 봉지', invId: 'french-fries' },
        { en: 'Crispy Tater Tots Bag', ko: '테이터 탓츠 봉지' },
        { en: 'Frozen Chicken Tender', ko: '냉동 치킨 텐더', invId: 'chicken-tender' },
        { en: 'Cheddar Cheese Pack', ko: '체다치즈 예비분' },
        { en: 'Frozen Mandu Pack', ko: '냉동 만두' },
        { en: 'Chicken Patty Pack', ko: '치킨 패티', invId: 'chicken-tender' }
      ],
      checks: [
        { en: 'Verify Green LED Freezer Temp (≤ 0°F)', ko: '녹색 LED 냉동 온도 확인 (0°F 이하)' },
        { en: 'Check Weekend French Fry pull par (~10 bags)', ko: '주말 프렌치프라이 사전 수량 확인 (~10봉)' },
        { en: 'Verify power plug & door gasket sealed tight', ko: '전원 플러그 및 문 밀폐 상태 확인' }
      ],
      feedTagEn: '🧊 Reach-In Freezer temp (≤0°F) & fry stock checked',
      feedTagKo: '🧊 스텐 냉동고 온도 및 감자/치킨/패티 재고 확인'
    },

    fridge_chest: {
      cast: 'skewer',
      equipImg: './assets/equip/freezer-chest.webp',
      titleEn: 'White Chest Freezer (Back Storage)',
      titleKo: '화이트 체스트 냉동고 (뒷창고)',
      badgeEn: 'BULK FROZEN · 6 SINGLE',
      badgeKo: '대용량 냉동 · 싱글 6종',
      stock: [
        { en: 'Bulk French Fries Case', ko: '벌크 프렌치프라이', invId: 'french-fries' },
        { en: 'Frozen Sweet Potato Bag', ko: '냉동 고구마', invId: 'sweet-potato' },
        { en: 'Diced Potato Bag (600g)', ko: '다진 감자 (600g)' },
        { en: 'Bulk Tater Tots Case', ko: '예비 테이터 탓츠' },
        { en: 'Beef Sausage Pack', ko: '비프 소시지', invId: 'beef-sausage' },
        { en: 'Bulk Mozzarella Blocks', ko: '모짜렐라 블록', invId: 'mozzarella' }
      ],
      checks: [
        { en: 'Pull fries & potatoes ahead of weekend rush', ko: '주말 피크 전 감자·프라이 미리 꺼내두기' },
        { en: 'Chop thawed sweet potatoes/potatoes into 600g portions', ko: '해동된 고구마·감자 600g씩 썰어 소분' },
        { en: 'Keep ALL tubs & boxes OFF the floor — toss empties', ko: '모든 통/박스 바닥 직적재 금지 · 빈통 즉시 폐기' }
      ],
      feedTagEn: '🧊 White Chest Freezer stock & 600g prep pull checked',
      feedTagKo: '🧊 화이트 체스트 냉동고 재고 및 소시지/모짜 확인'
    },

    boba_ice: {
      cast: 'ice',
      equipImg: './assets/equip/ice-machine.webp',
      titleEn: 'Leased Commercial Ice Machine',
      titleKo: '렌탈 제빙기 (얼음 격파 구역)',
      badgeEn: 'BREAK ICE & PUSH INSIDE!',
      badgeKo: '얼음 깨서 안쪽으로!',
      stock: [
        { en: 'Ice Bin Level (Broken & Pushed Inside)', ko: '얼음 잔량 (뭉침 깨고 안쪽으로 정리)' },
        { en: 'Metal Ice Scoop (Stored Clean on Top)', ko: '금속 얼음 스쿱 (상단 청결 보관)' },
        { en: 'Sam\'s White Forks & Portion Cups Tray on Top', ko: '상단 트레이: 샘스 포크 · 소분컵' }
      ],
      checks: [
        { en: 'BREAK clumped ice & PUSH toward inside!', ko: '뭉친 얼음을 스쿱으로 깨서 안쪽으로 밀어넣기!' },
        { en: 'Keep metal ice scoop outside the ice bin', ko: '스쿱은 얼음 속 말고 바깥/상단에 보관' },
        { en: 'Leased sticker intact (ask Owner for vendor service if broken)', ko: '렌탈 스티커 확인 (고장 시 오너에게 업체 호출 요청)' },
        { en: 'Floor & drain dry around ice machine', ko: '제빙기 주변 바닥·배수 건조 확인' }
      ],
      feedTagEn: '🧊 Ice broken & pushed inside + scoop/floor verified',
      feedTagKo: '🧊 얼음 깨기 & 안쪽 정리 + 스쿱/바닥 확인 완료'
    },

    counter_oolong: {
      cast: 'mop',
      equipImg: './assets/equip/oolong-urn.webp',
      titleEn: 'Stainless Oolong Tea Urn',
      titleKo: '우롱티 스테인리스 디스펜서',
      badgeEn: 'WASH RAG AT CLOSE!',
      badgeKo: '마감 시 행주 손빨래!',
      stock: [
        { en: 'Freshly Brewed Oolong Tea Level', ko: '우롱티 잔량 및 신선도' },
        { en: 'Loose Oolong Tea Leaves Backup', ko: '우롱티 찻잎 예비분' },
        { en: 'Clean Folded Counter Rag under Spigot', ko: '노즐 아래 깨끗한 행주(랙)' }
      ],
      checks: [
        { en: 'Check Oolong Tea brew level & temperature', ko: '우롱티 양 및 온도 체크' },
        { en: 'Wipe spigot & drip area clean', ko: '꼭지 및 물받이 주변 닦기' },
        { en: 'CLOSING RULE: Hand-wash & rinse counter rag before leaving!', ko: '마감 필수: 퇴근 전 우롱티 행주(랙) 꼭 빨아놓기!' }
      ],
      feedTagEn: '🍵 Oolong Tea urn checked & counter rag washed',
      feedTagKo: '🍵 우롱티 디스펜서 확인 및 행주 세척 완료'
    },

    counter_pos: {
      cast: 'sw',
      equipImg: './assets/equip/pos-station.webp',
      titleEn: 'POS Counter · Calendar · Printer · Wi-Fi · Safe',
      titleKo: 'POS · 날짜 달력 · 프린터 · Wi-Fi · 급여금고',
      badgeEn: 'FRONT COMMAND HUB',
      badgeKo: '프론트 메인 허브',
      stock: [
        { en: 'Clover Screen + Feeling Tipsy Tip Jar + Purell', ko: 'Clover 화면 + 팁 병 + 손소독제' },
        { en: 'Wooden Flip Desk Calendar (Set to TODAY!)', ko: '나무 날짜 블록 (오늘 날짜 확인!)' },
        { en: 'Master Black Thermal Printer (DD + UE + POS + Kitchen)', ko: '메인 검정 통합 프린터 (배달+POS+주방)' },
        { en: 'DoorDash Tablet · UberEats Tablet · Yealink Store Phone', ko: '도어대시/우버이츠 태블릿 · 매장 전화기' },
        { en: 'T-Mobile Router/Modem (Blue vs White Cable Reset)', ko: 'T-Mobile 라우터/모뎀 (파란선/흰선)' },
        { en: 'Office: Scotch Tape · Pens · Post-its · Sam\'s Receipt Rolls', ko: '사무: 테이프·볼펜·포스트잇·샘스 영수증 롤' },
        { en: 'Under-Counter: Paycheck Safe · Lysol/Windex/Wood Oil · AA/AAA & Tools', ko: '하부: 급여 금고 · 청소약품(샘스) · AA/AAA·공구함' }
      ],
      checks: [
        { en: 'Flip Wooden Desk Calendar to today\'s date!', ko: '나무 날짜 달력 오늘 날짜로 변경!' },
        { en: 'Check receipt printer paper roll (clear any paper jam!)', ko: '영수증 프린터 용지/페이퍼잼 확인' },
        { en: 'Verify T-Mobile Wi-Fi online (unplug 15s + check Blue cable if down)', ko: 'T-Mobile 인터넷 정상 확인 (끊김 시 재부팅)' },
        { en: 'DoorDash & UberEats tablets charged & online', ko: '도어대시·우버이츠 태블릿 충전/접속 확인' },
        { en: 'Check front/hallway Amazon & vendor delivery boxes', ko: '카운터·복도 택배/납품 박스 확인 및 정리' },
        { en: 'Restock Boba Straws + Red Lid Plugs TOGETHER', ko: '보바 빨대 + 빨간 뚜껑 마개 세트 보충' }
      ],
      calendarAction: true,
      feedTagEn: '💻 POS, calendar, receipt printer, Wi-Fi & deliveries checked',
      feedTagKo: '💻 POS·달력·프린터·Wi-Fi·택배 확인 완료'
    },

    counter_kiosks: {
      cast: 'fan',
      titleEn: 'Self-Order Kiosks #1 & #2 (Lemonade Between)',
      titleKo: '셀프 키오스크 #1 · #2 (사이에 레모네이드)',
      badgeEn: 'POS → K1 → LEMON → K2',
      badgeKo: 'POS → K1 → 레몬 → K2',
      kioskToggles: true,
      stock: [
        { en: 'Kiosk #1 Touch Screen & Tap Reader', ko: '키오스크 #1 터치화면 · 카드리더' },
        { en: 'Kiosk #2 Touch Screen & Tap Reader', ko: '키오스크 #2 터치화면 · 카드리더' },
        { en: 'Receipt Paper Rolls (Both K1 & K2)', ko: '영수증 용지 (키오1·2 모두)' }
      ],
      checks: [
        { en: 'Remind guests: "Grab your receipt or Kuma eats it! 🐻🧾"', ko: '손님 안내: "영수증 꼭 챙기세요! 안 챙기면 쿠마가 먹어버림 🐻🧾"' },
        { en: 'Wipe fingerprints off both screens', ko: '두 기기 화면 지문 닦기' },
        { en: 'Verify no paper jam & test tap-to-order', ko: '용지 걸림 없음 및 터치 주문 정상 확인' }
      ],
      feedTagEn: '📱 Self Kiosks #1 & #2 screens & paper verified OK',
      feedTagKo: '📱 키오스크 #1·#2 화면/용지 정상 확인'
    },

    counter_lemonade: {
      cast: 'ice',
      titleEn: '4-Tank Crathco Lemonade Machine',
      titleKo: '4구 레모네이드 머신 (K1·K2 사이 중앙)',
      badgeEn: 'BETWEEN K1 & K2',
      badgeKo: '키오스크 1·2 사이',
      hallCycle: 'lemonade',
      stock: [
        { en: 'Tank 1 (Yellow): Mango Lemonade', ko: '1번 탱크(노랑): 망고 레모네이드' },
        { en: 'Tank 2 (Pink): Strawberry Lemonade', ko: '2번 탱크(핑크): 딸기 레모네이드' },
        { en: 'Tank 3 (Green): Kiwi Lemonade', ko: '3번 탱크(연두): 키위 레모네이드' },
        { en: 'Tank 4 (Purple): Blueberry Lemonade', ko: '4번 탱크(보라): 블루베리 레모네이드' }
      ],
      checks: [
        { en: 'Check all 4 tank liquid levels & chill temp', ko: '4개 탱크 잔량 및 냉각 확인' },
        { en: 'Wipe stainless front, nozzles & drip grate', ko: '스텐 전면·노즐·물받이 닦기' },
        { en: 'Sanitize tanks on weekly cleaning schedule', ko: '정기 청소 일정에 따라 탱크 세척' }
      ],
      feedTagEn: '🍋 4-Tank Lemonade (Mango·Berry·Kiwi·Blue) checked OK',
      feedTagKo: '🍋 4구 레모네이드 4종 잔량/청결 확인 완료'
    },

    counter_water: {
      cast: 'ice',
      titleEn: 'Self-Serve Lemon Water Jug & Cups',
      titleKo: '셀프 레몬 물통 · 종이컵 · 빨대',
      badgeEn: 'NEXT TO OOLONG TEA',
      badgeKo: '우롱티 바로 오른쪽',
      hallCycle: 'water',
      stock: [
        { en: 'Clear Lemon Water Jug + Fresh Lemon Slices', ko: '투명 레몬 물통 + 생레몬 슬라이스' },
        { en: '4L Clear Measuring Pitcher', ko: '4L 투명 계량 피처' },
        { en: 'Water Cups & Lids + Regular/Boba Straws', ko: '물컵/뚜껑 + 일반·보바 빨대' },
        { en: 'Red Cup-Lid Stopper Plugs (Paired with Straws!)', ko: '빨간 뚜껑 마개(꼭대기 · 빨대 세트!)' }
      ],
      checks: [
        { en: 'Refill chilled lemon water & ice', ko: '시원한 레몬물 및 얼음 보충' },
        { en: 'Restock cups, lids & counter napkins', ko: '물컵·뚜껑·냅킨 보충' },
        { en: 'ALWAYS pair Boba Straws + Red Lid Plugs together', ko: '보바 빨대+빨간 마개 반드시 함께 채우기' }
      ],
      feedTagEn: '💧 Lemon Water jug, cups & straw+plug pair checked',
      feedTagKo: '💧 레몬 물통·컵·빨대/빨간마개 세트 확인 완료'
    },

    counter_pickup: {
      cast: 'sauce',
      titleEn: 'Pickup Bar · Condiments · K-Pop TV',
      titleKo: '픽업바 · 소스컵 · K-POP TV',
      badgeEn: 'BOXWOOD PICKUP CORNER',
      badgeKo: '박스우드 픽업 코너',
      hallCycle: 'pickup',
      stock: [
        { en: '2oz Portion Cups (Marinara · Ranch · Honey Mustard · Sweet Chili)', ko: '2oz 소분컵 (마리나라·랜치·허니머스타드·스위트칠리)' },
        { en: 'Condiment Packets (Ketchup · Mustard · Salt · Pepper)', ko: '소포장 (케첩·머스타드·소금·후추)' },
        { en: '2-Cup & 4-Cup Drink Carriers (Warn: 4-cup bottom is flimsy!)', ko: '2구·4구 컵캐리어 (4구 바닥 약함 주의!)' },
        { en: 'Corn Dog Paper Liners & To-Go Bags', ko: '핫도그 종이 라이너 · 포장봉투' },
        { en: 'K-Pop TV + Sony 65" CRYS Bluetooth Audio (Vol 6–7)', ko: 'K-POP TV · 소니 블루투스 (65" CRYS, 볼륨 6~7)' }
      ],
      checks: [
        { en: 'Refill condiment pans & napkins', ko: '소스·냅킨 통 보충' },
        { en: 'Verify 2oz cup date labels (no stale dates!)', ko: '2oz 소스컵 날짜 라벨 확인' },
        { en: 'Confirm Sony Bluetooth audio connected (Vol 6–7)', ko: '소니 블루투스 오디오 재생 확인 (볼륨 6~7)' }
      ],
      feedTagEn: '🌿 Pickup Bar condiments, carriers & K-Pop TV checked',
      feedTagKo: '🌿 픽업바 소스·캐리어·K-POP TV 확인 완료'
    },

    counter_wc: {
      cast: 'mop',
      restroomScene: './assets/restroom/restroom.webp',
      titleEn: 'Restroom Interior & Corridor Storage',
      titleKo: '화장실 내부 디테일 & 복도 창고',
      badgeEn: 'WEST CORRIDOR · UNISEX',
      badgeKo: '좌측 복도 · 공용 화장실',
      hallCycle: 'restroom',
      stock: [
        { en: 'Paper Towel Dispenser (Left of Mirror)', ko: '페이퍼 타월 디스펜서 (거울 왼쪽)' },
        { en: 'Wall Hand Soap Dispenser (Right of Mirror)', ko: '핸드 솝 디스펜서 (거울 오른쪽)' },
        { en: 'Toilet Paper Rolls & Refill Box (Shelf Rack)', ko: '휴지 롤 · 타월 리필 박스 (선반대)' },
        { en: 'Step Trash Can & Trash Liners', ko: '스텐 페달 휴지통 · 쓰레기 봉투' },
        { en: 'Toilet Seat Covers & Air Freshener', ko: '변기 시트커버 · 방향제' }
      ],
      checks: [
        { en: 'Refill black paper towel dispenser (left of mirror)', ko: '거울 왼쪽 검정 페이퍼타월 보충' },
        { en: 'Refill wall hand soap dispenser (right of mirror)', ko: '거울 오른쪽 핸드솝 보충' },
        { en: 'Wipe wavy wood-frame mirror & porcelain sink', ko: '우드 프레임 거울 · 벽걸이 세면대 닦기' },
        { en: 'Empty steel step trash can & replace liner', ko: '스텐 페달 휴지통 비우기 및 봉투 교체' },
        { en: 'Mop beige tile floor & check floor drain', ko: '베이지 타일 바닥 물걸레질 · 바닥 배수구 확인' },
        { en: 'Check stainless grab bars & baby changing station', ko: '스테인리스 안전바 · 기저귀 교환대 확인' },
        { en: 'Restock TP rolls on shelf & keep corridor tidy', ko: '선반대 휴지 보충 · 복도/하이체어 정리' }
      ],
      feedTagEn: '🚻 Restroom (towels, soap, mirror, sink, TP, trash, drain) checked',
      feedTagKo: '🚻 화장실 내부 (타월·핸드솝·거울·세면대·휴지·배수구) 확인 완료'
    },

    hood_fryers: {
      cast: 'skewer',
      titleEn: 'Hot Line: Hood, 3 Fryers, Steam & Flat-Top',
      titleKo: '핫라인: 후드 · 튀김기 3대 · 스팀 · 철판',
      badgeEn: '350°F · 375°F · 325°F',
      badgeKo: '350°F · 375°F · 325°F',
      stock: [
        { en: 'Fryer #1 (Corn Dogs): 350°F + Batter Tub beside fryer', ko: '튀김기 #1 (핫도그): 350°F + 옆 반죽통' },
        { en: 'Fryer #2 (Fries & Tater Tots): 375°F', ko: '튀김기 #2 (감자/탓츠): 375°F' },
        { en: 'Fryer #3 (All Chicken): 375°F', ko: '튀김기 #3 (치킨 전용): 375°F' },
        { en: 'Flat-Top Griddle: ALWAYS 325°F (NOT 350°!) + Butter Roller & Buns', ko: '철판: 무조건 325°F + 버터롤러·번' },
        { en: '4-Well Steam Warmer (Mac & Cheese, Butter, Cheese Sauce)', ko: '4구 스팀 워머 (맥앤치즈·버터·치즈소스)' },
        { en: 'Avantco Warmer: Setting 3 + Water Bath (Nutella ≠ Cheddar!)', ko: 'Avantco 워머: 다이얼 3 + 물 채움 (누텔라≠체다)' },
        { en: '3-Unit Ramen Stove + Paper Oil Filters & Drain Unclogger Rod', ko: '라면 3구 + 오일 페이퍼필터·드레인 봉' }
      ],
      checks: [
        { en: 'Verify fryer temps: Dogs 350°F · Fries 375°F · Chicken 375°F', ko: '튀김기 온도 확인: 핫도그 350 · 감자/치킨 375' },
        { en: 'Flat-top set to 325°F & finished Mac & Cheese wrapped!', ko: '철판 325°F & 맥앤치즈 랩 밀봉 확인' },
        { en: 'Avantco warmer at #3 with water filled', ko: 'Avantco 워머 3단 및 물 채움 확인' },
        { en: '3 Red Digital Timers active · Exhaust Hood/Ansul (2026 tag)', ko: '빨간 타이머 3대 · 후드/소화기(26년 점검)' }
      ],
      feedTagEn: '🔥 Hot Line temps & warmers verified (350/375/325°F · #3)',
      feedTagKo: '🔥 핫라인 온도/워머 확인 (350/375/325°F · 3단)'
    },

    expo_sauce: {
      cast: 'sauce',
      titleEn: 'Expo Pass-Through, Sauces & Toppings',
      titleKo: '엑스포 · 소스 · 토핑 라인',
      badgeEn: 'WASH BEFORE REFILL!',
      badgeKo: '리필 전 반드시 세척!',
      stock: [
        { en: 'Line Bottles: 2 Spicy Mayo + 1 Sweet Chili (Extra stored away)', ko: '라인 소스병: 스파이시마요 2 + 스위트칠리 1' },
        { en: 'Ketchup · Cheese Seasoning · Member\'s Mark Parmesan Shaker', ko: '케첩 · 치즈링 · 파마산 치즈통' },
        { en: 'Coatings: Cheetos (Par 3) · Doritos (Par 2) · Sugar · Parsley (×2)', ko: '토핑: 치토스 3 · 도리토스 2 · 설탕 · 파슬리 2' },
        { en: 'Paper Boats (2lb / 3lb / 5lb) · Checkered Liners · To-Go Boxes', ko: '보트(2/3/5lb) · 체크라이너 · 투고박스' },
        { en: 'Service Bell · Sharpie · Ticket Printer · Kitchen CCTV', ko: '호출벨 · 샤피 · 주문 프린터 · 주방 CCTV' }
      ],
      checks: [
        { en: 'WASH bottles & dough tubs BEFORE refilling — never top off!', ko: '병·도우통 세척 후 리필! (단순 덧채움 금지)' },
        { en: 'Glaze/garnish goes ONLY on Kuma Tot & Kuma Fry', ko: '글레이즈는 쿠마 탓·쿠마 프라이에만 올리기' },
        { en: 'Check Parmesan shaker lid flap (avoid clumps!)', ko: '파마산 통 뚜껑 구멍 방향 확인' },
        { en: 'Clear random clutter from expo counter', ko: '엑스포 위 잡동사니 정리' }
      ],
      feedTagEn: '🧴 Expo line bottles WASHED & pars checked (Mayo×2 · Chili×1)',
      feedTagKo: '🧴 엑스포 소스병 세척 및 정량 확인 (마요2·칠리1)'
    },

    boh_closing: {
      cast: 'sw',
      titleEn: 'Closing Controls: 5-Switch · Thermostat · Rags & Mops',
      titleKo: '마감 컨트롤: 5구 스위치 · 온도조절기 · 행주/걸레',
      badgeEn: 'TOP-RIGHT ON · 72° AUTO · WASH RAGS',
      badgeKo: '우상단 ON · 72° AUTO · 행주세탁',
      showSwitches: true,
      leakButton: true,
      stock: [
        { en: 'Wall Switch Panel (5 Switches — KEEP TOP-RIGHT ON!)', ko: '5구 벽 스위치 (우상단만 ON 유지!)' },
        { en: 'Honeywell Thermostat (72°F · Heat/Cool · Fan AUTO)', ko: 'Honeywell 온도조절기 (72°F · 팬 AUTO)' },
        { en: 'Clean Rags (End of Back Wire Shelf) · Aprons (No Cintas!)', ko: '깨끗한 행주(뒷선반 끝) · 앞치마 (신타스 중단)' },
        { en: 'Kitchen Mop (RED) & Lobby Mop (BLUE) + Degreaser', ko: '주방용(빨강) · 홀용(파랑) 대걸레 + 디그리서' },
        { en: 'Chicken Drain Pans: Mild ×2, L2/L3/L4 ×1 (Separate Grates)', ko: '치킨 기름받이 팬 (순한×2, 2~4단계×1)' }
      ],
      checks: [
        { en: 'Switch Panel: 4 switches OFF, TOP-RIGHT STAYS ON (-$3 alert!)', ko: '4개 끄고 오른쪽 위 1개만 켜두기 (-$3 주의!)' },
        { en: 'Window OPEN sign: turn OFF switch AND unplug cord', ko: '창문 OPEN 사인 스위치 OFF + 플러그 분리' },
        { en: 'Thermostat: 72°F · NEVER OFF · FAN ALWAYS AUTO', ko: '온도조절기 72°F · 전원 ON · 팬 무조건 AUTO' },
        { en: 'Hand-wash ALL used rags & aprons every night before leaving!', ko: '퇴근 전 사용한 행주·앞치마 전부 손빨래!' },
        { en: 'Keep Kitchen & Lobby mops strictly separate', ko: '주방용·홀용 대걸레 절대 혼용 금지' },
        { en: 'Pre-wash large plates/trays 1 hr before close + separate chicken grates', ko: '마감 1시간 전 대형 트레이 세척 + 치킨 철망 분리 세척' },
        { en: 'Submerge rice paddle in water holder & swap fresh water', ko: '밥주걱 스텐 물통 담금 및 물 교체' },
        { en: 'Sony BT Audio (65" CRYS, Vol 6–7) · Breaker box needs 2 hands', ko: '소니 오디오(65" CRYS, 볼륨 6~7) · 두꺼비집 양손 열기' }
      ],
      feedTagEn: '💡 Closing checked: Top-Right ON · 72°F Auto · Rags washed · 2 Mops separated',
      feedTagKo: '💡 마감 확인: 우상단 ON · 72° Auto · 행주세탁 · 걸레분리'
    },

    foh_hall: {
      cast: 'fan',
      titleEn: 'Hall Details: 3 Blinds, Lights, Outlets, Leak & Steps',
      titleKo: '홀 세부사항: 블라인드 3개 · 조명 · 콘센트 · 누수',
      badgeEn: 'REAL STORE #342 FOH',
      badgeKo: '실매장 #342 홀 디테일',
      leakButton: true,
      stock: [
        { en: '3 Window Blinds (Upper & Lower)', ko: '창문 블라인드 3개 (상/하)' },
        { en: '2 Tray-Return Stations ("DO NOT Throw Trays Away")', ko: '트레이 반납대 2곳' },
        { en: '7 Table Napkin Dispensers + Orange Cubbies (Jenga!)', ko: '테이블 냅킨통 7개 + 주황 수납장(젠가)' },
        { en: 'Ceiling Water Leak Catch Bin (Near Front Door)', ko: '천장 누수 물받이 (입구 근처)' },
        { en: '2 Burnt-Out Pendant Bulbs + Low Window Outlets + CCTV', ko: '고장 전구 2개 · 창가 콘센트 · CCTV' }
      ],
      checks: [
        { en: 'Adjust all 3 window blinds for sunlight/glare', ko: '햇빛 강할 때 블라인드 3개 조정' },
        { en: 'Verify NO broom leaning behind customer sofa!', ko: '소파 뒤에 빗자루 방치 여부 확인' },
        { en: 'Clear baskets/trays at both return stations & refill 7 napkin holders', ko: '반납대 2곳 정리 및 냅킨통 7개 보충' },
        { en: 'Check ceiling leak bin & warn guests on icy steps / heavy door', ko: '누수 물받이 확인 · 무거운 문/미끄러운 계단 안내' }
      ],
      feedTagEn: '🪟 3 blinds, sofa, 2 tray stations & 7 napkin dispensers checked',
      feedTagKo: '🪟 블라인드·소파·반납대 2곳·냅킨통 7개 확인'
    },

    vendors_temps: {
      cast: 'ice',
      titleEn: 'Equipment Temps & Vendor Service Directory',
      titleKo: '장비 적정 온도 & 업체 서비스 안내',
      badgeEn: 'TAP-TO-REFERENCE',
      badgeKo: '장비 기준표',
      stock: [
        { en: 'Corn Dog Fryer #1: 350°F | Fries #2: 375°F | Chicken #3: 375°F', ko: '핫도그 #1: 350°F | 감자 #2: 375°F | 치킨 #3: 375°F' },
        { en: 'Flat-Top: 325°F | Avantco Warmer: Setting 3 + Water Bath', ko: '철판: 325°F | 워머: 3단 + 물 채움' },
        { en: 'Thermostat: 72°F · Fan AUTO | Sony BT: 65" CRYS (Vol 6–7)', ko: '온도: 72°F AUTO | 소니 BT: 65" CRYS (6~7)' },
        { en: 'Leased Ice Machine / Exhaust Hood Cleaning / Cooler Repair (Contact Owner)', ko: '제빙기/후드청소/냉장고 수리 업체 (오너 문의)' },
        { en: 'Cintas Linen Service: INACTIVE (Hand-wash rags & aprons daily)', ko: '신타스(Cintas): 중단 (행주·앞치마 매일 손빨래)' }
      ],
      checks: [
        { en: 'All fryer, griddle & warmer temps verified', ko: '튀김기·철판·워머 온도 정상 확인' },
        { en: 'All fridge/freezer LED readouts verified', ko: '냉장/냉동고 LED 온도 정상 확인' }
      ],
      feedTagEn: '🛠️ Equipment temps & fridge displays verified OK',
      feedTagKo: '🛠️ 전 장비 온도/디스플레이 정상 확인'
    },

    cart_boba_supplies: {
      cast: 'ice',
      titleEn: 'Boba, Cart & Packaging Supplies (20)',
      titleKo: '보바·포장·카트 싱글 아이템 (20종)',
      badgeEn: 'ALL SINGLE CARTOON ICONS',
      badgeKo: '원터치 재고연동 · 20종',
      iconGrid: true,
      stock: [
        { img: './assets/items/single-syrup-mango.webp',    en: 'Mango Syrup',    ko: '망고 시럽',      invId: 'fruit-syrups' },
        { img: './assets/items/single-syrup-berry.webp',    en: 'Berry Syrup',    ko: '딸기 시럽',      invId: 'fruit-syrups' },
        { img: './assets/items/single-syrup-kiwi.webp',     en: 'Kiwi Syrup',     ko: '키위 시럽',      invId: 'fruit-syrups' },
        { img: './assets/items/single-syrup-blue.webp',     en: 'Blue Syrup',     ko: '블루 시럽',      invId: 'fruit-syrups' },
        { img: './assets/items/single-syrup-vanilla.webp',  en: 'Vanilla Syrup',  ko: '바닐라 시럽',    invId: 'fruit-syrups' },
        { img: './assets/items/single-syrup-sugar.webp',    en: 'Sugar Syrup',    ko: '슈가 시럽',      invId: 'fruit-syrups' },
        { img: './assets/items/single-brown-sugar.webp',    en: 'Brown Sugar',    ko: '브라운슈가',     invId: 'tapioca-boba' },
        { img: './assets/items/single-black-sugar.webp',    en: 'Black Sugar',    ko: '흑설탕',         invId: 'tapioca-boba' },
        { img: './assets/items/single-matcha.webp',         en: 'Matcha',         ko: '말차 파우더',    invId: 'matcha-powder' },
        { img: './assets/items/single-electric-whisk.webp', en: 'Elec Whisk',     ko: '전동 휘스크' },
        { img: './assets/items/single-boba-cup.webp',       en: 'Boba Cup',       ko: '보바 컵',        invId: 'boba-cups-lids' },
        { img: './assets/items/single-boba-lid.webp',       en: 'Boba Lid',       ko: '보바 뚜껑',      invId: 'boba-cups-lids' },
        { img: './assets/items/single-boba-straw.webp',     en: 'Boba Straw',     ko: '보바 빨대',      invId: 'boba-straws' },
        { img: './assets/items/single-red-stopper.webp',    en: 'Red Stopper',    ko: '레드 하트마개',  invId: 'boba-straws' },
        { img: './assets/items/single-cup-carrier.webp',    en: 'Cup Carrier',    ko: '컵캐리어',       invId: 'cup-carriers' },
        { img: './assets/items/single-plastic-bag.webp',    en: 'Plastic Bag',    ko: '비닐봉투',       invId: 'customer-bags' },
        { img: './assets/items/single-cup2oz-empty.webp',   en: 'Empty 2oz Cup',  ko: '빈 2oz 컵',      invId: 'sauce-cups-2oz' },
        { img: './assets/items/single-lid2oz.webp',         en: '2oz Lid',        ko: '2oz 뚜껑',       invId: 'sauce-cups-2oz' },
        { img: './assets/items/single-cup3oz-empty.webp',   en: 'Empty 3oz Cup',  ko: '빈 3oz 컵',      invId: 'sauce-cups-2oz' },
        { img: './assets/items/single-lid3oz.webp',         en: '3oz Lid',        ko: '3oz 뚜껑',       invId: 'sauce-cups-2oz' }
      ],
      checks: [
        { en: 'Pair Boba Straws + Red Heart Stoppers together', ko: '보바 빨대와 레드 하트마개 세트 보충' },
        { en: 'Separate empty 2oz / 3oz cups & matching lids', ko: '빈 2oz·3oz 컵과 뚜껑 각각 구분 정리' },
        { en: 'Wipe syrup pump nozzles & restock carriers/bags', ko: '시럽 펌프 노즐 닦기 및 캐리어·봉투 보충' }
      ],
      feedTagEn: '🧋 Boba, Syrup & Packaging Cart (20 single items) checked',
      feedTagKo: '🧋 보바·시럽·포장 카트 싱글 20종 확인 완료'
    },

    kit_dry_mixer: {
      cast: 'skewer',
      titleEn: 'Kitchen Dry Goods, Dough Mixer & Frying Oil',
      titleKo: '주방 드라이·도우믹서·프라이오일·싱크밑 통',
      badgeEn: 'AP + PIZZA FLR + SWEET RICE · 2H',
      badgeKo: '반죽레시피 · 2시간 발효',
      iconGrid: true,
      timerAction: 'dough',
      recipeNoteKo: '🥖 도우 레시피: 중력분(AP) + 피자 밀가루 + 찹쌀가루 → 믹서 반죽 후 2시간 발효 (이니셜+날짜+시간!)',
      recipeNoteEn: '🥖 Dough Recipe: AP Flour + Pizza Flour + Sweet Rice → Mix & Ferment 2h (Label Initials+Date+Time!)',
      stock: [
        { img: './assets/items/single-frying-oil.webp',    en: 'Frying Oil 35lb',  ko: '프라이오일(배달옆)', invId: 'fryer-oil' },
        { img: './assets/items/single-dough-mixer.webp',   en: 'Dough Mixer',      ko: '도우 믹서기',        invId: 'corndog-mix' },
        { img: './assets/items/single-ap-flour.webp',      en: 'AP Flour 50lb',    ko: '중력분 50lb',        invId: 'ap-flour' },
        { img: './assets/items/single-pizza-flour.webp',   en: 'Pizza Flour 50lb', ko: '피자밀가루 50lb',    invId: 'corndog-mix' },
        { img: './assets/items/single-rice.webp',          en: 'White Rice 50lb',  ko: '일반 쌀 50lb' },
        { img: './assets/items/single-sweet-rice.webp',    en: 'Sweet Rice 50lb',  ko: '찹쌀 50lb' },
        { img: './assets/items/single-potato-starch.webp', en: 'Starch Bin',       ko: '싱크밑 전분통',      invId: 'potato-starch' },
        { img: './assets/items/single-sugar-bin.webp',     en: 'Sugar Bin',        ko: '싱크밑 설탕통' },
        { img: './assets/items/single-oil-filter.webp',    en: 'Oil Filter',       ko: '오일 필터페이퍼',    invId: 'oil-filter-paper' },
        { img: './assets/items/single-togo-box.webp',      en: 'To-Go Box',        ko: '투고박스(냉장고위)', invId: 'customer-bags' },
        { img: './assets/items/single-sandwich-box.webp',  en: 'Sandwich Box',     ko: '샌드위치박스(위)',   invId: 'grease-paper' },
        { img: './assets/items/single-paper-boat.webp',    en: 'Paper Boat',       ko: '페이퍼 보트',        invId: 'grease-paper' }
      ],
      checks: [
        { en: 'Keep Frying Oil 35lb stocked right beside delivery area', ko: '배달 수령 구역 옆 프라이 오일 35lb 잔량 확인' },
        { en: 'Verify 3 rolling bins neatly under 3-comp sink (Starch/Flour/Sugar)', ko: '3구 싱크대 밑 바퀴통 3개(전분·밀가루·설탕) 정리' },
        { en: 'Keep To-Go & Sandwich boxes stacked on TOP of Reach-In Fridge', ko: '대형 냉장고 위 투고·샌드위치 박스 정돈 확인' }
      ],
      feedTagEn: '🛢️ Kitchen dry goods, dough mixer, oil & 3 under-sink bins checked',
      feedTagKo: '🛢️ 주방 드라이·도우믹서·프라이오일·싱크밑 통 3개 확인 완료'
    },

    kit_utensils: {
      cast: 'sauce',
      titleEn: 'Kitchen Utensils, Scoops & Cart Tools',
      titleKo: '주방도구·가위·집게·스쿱·카트용품',
      badgeEn: '12 SINGLE TOOLS',
      badgeKo: '싱글 도구 12종',
      iconGrid: true,
      stock: [
        { img: './assets/items/single-scissors.webp',    en: 'Scissors',     ko: '가위' },
        { img: './assets/items/single-tongs.webp',       en: 'Tongs',        ko: '집게' },
        { img: './assets/items/single-ice-scoop.webp',   en: 'Ice Scoop',    ko: '얼음 스쿱' },
        { img: './assets/items/single-flour-scoop.webp', en: 'Flour Scoop',  ko: '밀가루 스쿱' },
        { img: './assets/items/single-long-spoon.webp',  en: 'Long Spoon',   ko: '긴 숟가락' },
        { img: './assets/items/single-spoon.webp',       en: 'Spoon',        ko: '스푼' },
        { img: './assets/items/single-knife-strip.webp', en: 'Knife Strip',  ko: '자석 칼걸이' },
        { img: './assets/items/single-rice-paddle.webp', en: 'Rice Paddle',  ko: '밥주걱(물통)' },
        { img: './assets/items/single-postit.webp',      en: 'Post-it',      ko: '포스트잇' },
        { img: './assets/items/single-tape-refill.webp', en: 'Tape Refill',  ko: '테이프 심 교체' },
        { img: './assets/items/single-pitcher-4l.webp',  en: '4L Pitcher',   ko: '4L 계량피처' },
        { img: './assets/items/single-gloves.webp',      en: 'Gloves',       ko: '니트릴 장갑' }
      ],
      checks: [
        { en: 'Keep rice paddle submerged in clean water holder', ko: '밥주걱 물통에 담그고 신선한 물로 교체' },
        { en: 'Sanitize scissors, tongs, scoops & return to knife strip/crock', ko: '가위·집게·스쿱 세척 후 칼걸이·통에 제자리 보관' },
        { en: 'Check Scotch tape refills & Post-it stack on wood cart', ko: '우드 카트 테이프 심·포스트잇 잔량 확인' }
      ],
      feedTagEn: '✂️ Kitchen utensils, scoops & cart tools (12) checked',
      feedTagKo: '✂️ 주방도구·스쿱·카트용품 12종 확인 완료'
    },

    hub_fridges: {
      cast: 'ice',
      titleEn: '6 Fridges & Supply Quick Hub',
      titleKo: '냉장고 6대 · 싱글용품 퀵 허브',
      badgeEn: '1-TAP HOLOGRAM LAUNCHER',
      badgeKo: '원터치 홀로그램 런처',
      isHub: true,
      stock: [],
      checks: [],
      feedTagEn: '🧊 Quick Hub checked',
      feedTagKo: '🧊 퀵 허브 확인'
    }
  };

  /* ── Quick Community Callout Presets ── */
  var QUICK_POSTS = [
    { ico: '🧊', en: 'Ice broken & pushed inside ✓',      ko: '얼음 깨서 안쪽 정리 완료 ✓' },
    { ico: '🧴', en: 'Washed bottle before refill ✓',     ko: '소스병 세척 후 리필 완료 ✓' },
    { ico: '🌡️', en: 'Thermostat = 72°F Fan AUTO ✓',      ko: '온도조절기 72°F 팬 AUTO ✓' },
    { ico: '💡', en: 'Top-Right Switch left ON ✓',        ko: '마감 우상단 스위치 ON 유지 ✓' },
    { ico: '📅', en: 'Counter calendar flipped ✓',        ko: '카운터 날짜 변경 완료 ✓' },
    { ico: '📦', en: 'Hallway delivery boxes unpacked ✓', ko: '화장실 복도 택배 정리 완료 ✓' },
    { ico: '🧽', en: 'All rags & aprons hand-washed ✓',   ko: '행주·앞치마 손빨래 완료 ✓' },
    { ico: '🚨', en: 'URGENT: Water leak under cooler!',  ko: '긴급: 냉장고 밑 물 넘침/누수!' }
  ];

  /* ── Persistent State ── */
  function defaultState() {
    var dow = new Date().getDay();
    var isWe = (dow === 0 || dow === 5 || dow === 6);
    return {
      parMode: isWe ? 'weekend' : 'weekday',
      bobaTimerEnd: 0,
      bobaBy: '',
      doughTimerEnd: 0,
      doughBy: '',
      doughLabel: '',
      nowPlaying: 'Sony 65" CRYS · Vol 6',
      calendarFlippedDate: '',
      washAudit: {},
      stockState: {},
      checkState: {},
      fridgePos: {},
      postRole: 'owner',
      feed: [
        {
          id: 'seed-1',
          role: 'owner',
          author: 'Owner',
          at: Date.now() - 1800000,
          textEn: 'Welcome to Store #342 Prep Community! Tap any of the 6 Fridges, Ice Machine, POS, or Oolong Tea to check stock & daily chores!',
          textKo: '스토어 #342 프렙 커뮤니티! 6대 냉장고·제빙기·POS·우롱티를 탭해서 스탁과 체크리스트를 바로 확인하세요!',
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
      var st = Object.assign(defaultState(), parsed || {});
      if (!st.stockState || typeof st.stockState !== 'object') st.stockState = {};
      if (!st.checkState || typeof st.checkState !== 'object') st.checkState = {};
      if (!st.fridgePos || typeof st.fridgePos !== 'object') st.fridgePos = {};
      return st;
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

  function getStationProgress(key) {
    var st = STATIONS[key];
    if (!st) return { done: 0, total: 0, low: 0, stockDone: 0, stockTotal: 0 };
    var stock = st.stock || [];
    var checks = st.checks || [];
    var sOk = 0, sLow = 0, cDone = 0;
    for (var i = 0; i < stock.length; i++) {
      var sv = opsState.stockState[key + '::' + i];
      if (sv === 'ok') sOk++;
      else if (sv === 'low') sLow++;
    }
    for (var j = 0; j < checks.length; j++) {
      if (opsState.checkState[key + '::' + j]) cDone++;
    }
    return {
      done: sOk + cDone,
      total: stock.length + checks.length,
      low: sLow,
      stockDone: sOk,
      stockTotal: stock.length
    };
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

  /* ── Inject Scoped v27 Unified Kitchen & Stock CSS Once ── */
  function injectStyles() {
    if (document.getElementById('fk-v27-styles')) return;
    var s = document.createElement('style');
    s.id = 'fk-v27-styles';
    s.textContent = [
      /* Always-Visible Compact Kitchen & 6 Fridges/Freezers Zone */
      '.kv27-kitchen-zone{background:linear-gradient(180deg,#E2E8F0 0%,#CBD5E1 100%);border-bottom:2.5px solid #271C19;padding:4px 5px 5px;position:relative;z-index:13;}',
      '.kv27-kz-head{display:flex;align-items:center;justify-content:space-between;gap:4px;margin-bottom:4px;padding:0 2px;}',
      '.kv27-kz-title{font-size:9px;font-weight:900;color:#1E293B;letter-spacing:.02em;display:flex;align-items:center;gap:4px;}',
      '.kv27-kz-count{font-size:8.5px;font-weight:900;background:#1E293B;color:#FEF08A;border-radius:99px;padding:1px 6px;}',
      '.kv27-kz-row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;}',
      '.kv27-kz-row + .kv27-kz-row{margin-top:4px;}',
      '.kv27-ktile{position:relative;min-width:0;border:2px solid #271C19;border-radius:9px;background:#FFFFFF;padding:4px 2px 3px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;cursor:pointer;font-family:inherit;box-shadow:0 2px 0 #271C19;transition:transform .1s;}',
      '.kv27-ktile:active{transform:translateY(1px);box-shadow:0 1px 0 #271C19;}',
      '.kv27-ktile.fridge{background:linear-gradient(180deg,#F0F9FF 0%,#FFFFFF 62%,#E0F2FE 100%);}',
      '.kv27-ktile.warn{background:linear-gradient(180deg,#FEFCE8 0%,#FEF3C7 100%);}',
      '.kv27-ktile.has-low{border-color:#DC2626;background:linear-gradient(180deg,#FEF2F2 0%,#FEE2E2 100%);}',
      '.kv27-ktile.all-done{border-color:#15803D;background:linear-gradient(180deg,#F0FDF4 0%,#DCFCE7 100%);}',
      '.kv27-ktile img{width:38px;height:38px;object-fit:contain;filter:drop-shadow(0 1.5px 0 rgba(39,28,25,.22));}',
      '.kv27-k-emoji{width:38px;height:38px;display:flex;align-items:center;justify-content:center;font-size:24px;line-height:1;}',
      '.kv27-k-name{font-size:8.5px;font-weight:900;color:#18181B;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;}',
      '.kv27-k-sub{font-size:7px;font-weight:800;color:#57534E;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;}',
      '.kv27-k-badge{position:absolute;top:2px;right:2px;font-size:7.5px;font-weight:900;line-height:1;padding:1.5px 3.5px;border-radius:99px;background:#FDE047;color:#18181B;border:1.2px solid #271C19;z-index:3;}',
      '.kv27-k-badge.ok{background:#22C55E;color:#FFF;}',
      '.kv27-k-badge.low{background:#EF4444;color:#FFF;animation:kv26Pulse 1s infinite;}',

      /* Slim FOH Quick Alert Strip below 4D dining hall */
      '.kv26-foh-strip{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px;padding:6px;border-radius:12px;background:#FFF7ED;border:2px solid #271C19;}',
      '.kv26-foh-pill{flex:1 1 auto;min-height:34px;padding:4px 7px;border-radius:9px;border:1.8px solid #271C19;background:#FFFFFF;color:#271C19;font-family:inherit;font-size:11px;font-weight:900;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:3px;box-shadow:0 2px 0 #271C19;}',
      '.kv26-foh-pill.alert{background:#FEF2F2;border-color:#DC2626;color:#991B1B;}',
      '.kv26-foh-pill.ok{background:#ECFDF5;border-color:#15803D;color:#166534;}',
      '.kv26-foh-pill:active{transform:translateY(1px);}',

      /* Prep Community Hub in #panel-prep */
      '.kv26-comm-wrap{display:flex;flex-direction:column;gap:10px;margin-bottom:14px;}',
      '.kv26-card{background:#FFFDF9;border:2.5px solid #271C19;border-radius:16px;padding:12px;box-shadow:0 4px 0 #271C19;}',
      '.kv26-card-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap;}',
      '.kv26-card-title{font-size:14.5px;font-weight:900;color:#18181B;display:flex;align-items:center;gap:6px;}',
      '.kv26-cast-strip{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;}',
      '.kv26-cast-btn{border:2px solid #271C19;border-radius:11px;background:#FFF7ED;padding:4px 2px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;font-family:inherit;box-shadow:0 2px 0 #271C19;}',
      '.kv26-cast-btn img{width:40px;height:40px;object-fit:contain;}',
      '.kv26-cast-btn span{font-size:8.5px;font-weight:900;color:#271C19;line-height:1.1;text-align:center;}',
      '.kv27-fridge-audit{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;}',
      '.kv27-fa-btn{border:2px solid #271C19;border-radius:11px;background:#F0F9FF;padding:6px 4px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;font-family:inherit;box-shadow:0 2px 0 #271C19;position:relative;}',
      '.kv27-fa-btn.has-low{background:#FEF2F2;border-color:#DC2626;}',
      '.kv27-fa-btn.all-done{background:#F0FDF4;border-color:#15803D;}',
      '.kv27-fa-btn img{width:42px;height:42px;object-fit:contain;}',
      '.kv27-fa-name{font-size:10px;font-weight:900;color:#18181B;line-height:1.1;text-align:center;}',
      '.kv27-fa-stat{font-size:9px;font-weight:800;color:#475569;}',

      '.kv26-par-toggle{display:inline-flex;border:2px solid #271C19;border-radius:10px;overflow:hidden;background:#FAF3E8;}',
      '.kv26-par-toggle button{border:none;background:transparent;padding:5px 10px;font-family:inherit;font-size:11.5px;font-weight:900;cursor:pointer;color:#44403C;}',
      '.kv26-par-toggle button.active{background:#DC2626;color:#FFF;}',
      '.kv26-par-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;}',
      '.kv26-par-chip{border:1.8px solid #D6C7B2;border-radius:11px;background:#FFFFFF;padding:7px 8px;display:flex;flex-direction:column;gap:2px;}',
      '.kv26-par-row{display:flex;align-items:center;justify-content:space-between;gap:4px;font-size:12px;font-weight:900;color:#18181B;}',
      '.kv26-par-val{background:#FEF08A;border:1.5px solid #271C19;border-radius:7px;padding:1px 6px;font-size:11px;font-weight:900;color:#18181B;white-space:nowrap;}',
      '.kv26-par-note{font-size:10px;font-weight:700;color:#57534E;line-height:1.25;}',

      '.kv26-timers{display:grid;grid-template-columns:1fr 1fr;gap:8px;}',
      '.kv26-timer-box{border:2px solid #271C19;border-radius:12px;background:#FFF7ED;padding:8px;display:flex;flex-direction:column;gap:5px;}',
      '.kv26-timer-box.over{background:#FEF2F2;border-color:#DC2626;}',
      '.kv26-timer-lbl{font-size:11.5px;font-weight:900;color:#18181B;}',
      '.kv26-timer-val{font-size:19px;font-weight:900;font-variant-numeric:tabular-nums;color:#B91C1C;}',
      '.kv26-timer-sub{font-size:10px;font-weight:800;color:#57534E;}',
      '.kv26-sm-btn{min-height:34px;border-radius:9px;border:2px solid #271C19;background:#FFFFFF;color:#18181B;font-family:inherit;font-size:11.5px;font-weight:900;cursor:pointer;padding:4px 8px;box-shadow:0 2px 0 #271C19;}',
      '.kv26-sm-btn.primary{background:#DC2626;color:#FFF;}',
      '.kv26-sm-btn.ok{background:#16A34A;color:#FFF;}',

      '.kv26-wash-list{display:flex;flex-direction:column;gap:6px;}',
      '.kv26-wash-row{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;border:1.8px solid #E5D5BE;border-radius:10px;background:#FFF;}',
      '.kv26-wash-name{font-size:12px;font-weight:900;color:#18181B;}',
      '.kv26-wash-btns{display:flex;gap:5px;}',
      '.kv26-wash-b{min-height:32px;padding:3px 8px;border-radius:8px;border:1.8px solid #271C19;background:#FAF3E8;font-family:inherit;font-size:11px;font-weight:900;cursor:pointer;color:#271C19;}',
      '.kv26-wash-b.done{background:#16A34A;color:#FFF;}',
      '.kv26-wash-b:disabled{opacity:.42;cursor:not-allowed;}',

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

      /* v34 Full SF Hologram HUD Modal (Option C — Unified across ALL station & fridge popups!) */
      '.kv26-modal-bg{position:fixed;inset:0;background:radial-gradient(circle at 50% 60%,rgba(14,165,233,.20),rgba(2,8,18,.84) 72%);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);z-index:265;display:none;align-items:flex-end;justify-content:center;padding:10px;}',
      '.kv26-modal-bg.open{display:flex;animation:kv34HoloFade .22s ease-out;}',
      '@keyframes kv34HoloFade{0%{opacity:0;}100%{opacity:1;}}',
      '.kv26-modal{position:relative;width:100%;max-width:460px;max-height:88vh;overflow-y:auto;background:linear-gradient(160deg,rgba(6,24,42,.95) 0%,rgba(4,14,28,.97) 68%,rgba(22,12,26,.95) 100%);border:1.5px solid rgba(34,211,238,.82);border-radius:20px;padding:14px 13px 13px;color:#E0F2FE;box-shadow:0 0 34px rgba(34,211,238,.36),inset 0 0 28px rgba(34,211,238,.12);animation:kv34HoloPop .26s cubic-bezier(.16,1.12,.3,1);}',
      '.kv26-modal::before{content:"";position:fixed;pointer-events:none;inset:0;background:repeating-linear-gradient(0deg,rgba(34,211,238,.035) 0px,rgba(34,211,238,.035) 1px,transparent 1px,transparent 4px);z-index:0;}',
      '@keyframes kv34HoloPop{0%{opacity:0;transform:translateY(20px) scale(.92);}100%{opacity:1;transform:translateY(0) scale(1);}}',
      '.kv34-hc{position:absolute;width:14px;height:14px;border-color:#22D3EE;border-style:solid;pointer-events:none;z-index:5;}',
      '.kv34-hc.tl{top:6px;left:6px;border-width:2.5px 0 0 2.5px;border-radius:4px 0 0 0;}',
      '.kv34-hc.tr{top:6px;right:6px;border-width:2.5px 2.5px 0 0;border-radius:0 4px 0 0;}',
      '.kv34-hc.bl{bottom:6px;left:6px;border-width:0 0 2.5px 2.5px;border-radius:0 0 0 4px;}',
      '.kv34-hc.br{bottom:6px;right:6px;border-width:0 2.5px 2.5px 0;border-radius:0 0 4px 0;}',
      '.kv26-modal .kv26-sm-btn{border:1.5px solid rgba(56,189,248,.55);background:rgba(12,35,56,.88);color:#E0F2FE;box-shadow:0 0 10px rgba(34,211,238,.18);}',
      '.kv26-modal .kv26-sm-btn.primary{background:linear-gradient(135deg,#EA580C,#DC2626);border-color:#FCA5A5;color:#FFF;box-shadow:0 0 12px rgba(239,68,68,.42);}',
      '.kv26-modal .kv26-sm-btn.ok{background:linear-gradient(135deg,#16A34A,#059669);border-color:#86EFAC;color:#FFF;box-shadow:0 0 12px rgba(34,197,94,.42);}',
      '.kv26-m-hero{display:flex;align-items:center;gap:10px;background:rgba(12,34,54,.85);border:1.5px solid rgba(34,211,238,.5);border-radius:14px;padding:8px 10px;margin:8px 0;}',
      '.kv26-m-hero img.eq{width:70px;height:70px;object-fit:contain;flex-shrink:0;}',
      '.kv26-m-hero img.cm{width:62px;height:62px;object-fit:contain;flex-shrink:0;}',
      '.kv26-speech{background:rgba(8,22,38,.9);border:1.5px solid rgba(34,211,238,.55);border-radius:10px;padding:5px 7px;font-size:10.5px;font-weight:900;color:#E0F2FE;line-height:1.25;}',
      '.kv27-sec-title{font-size:11.5px;font-weight:900;color:#67E8F9;text-shadow:0 0 10px rgba(34,211,238,.35);margin:10px 0 5px;display:flex;align-items:center;justify-content:space-between;}',
      '.kv27-list{display:flex;flex-direction:column;gap:5px;}',
      '.kv27-stock-row{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;border:1.5px solid rgba(56,189,248,.32);border-radius:10px;background:rgba(10,25,44,.82);color:#E0F2FE;}',
      '.kv27-stock-row.ok{background:rgba(6,78,59,.45);border-color:#4ADE80;}',
      '.kv27-stock-row.low{background:rgba(127,29,29,.45);border-color:#F87171;}',
      '.kv27-stock-lbl{font-size:11.5px;font-weight:800;color:#F0F9FF;line-height:1.28;flex:1;min-width:0;}',
      '.kv27-sbtns{display:flex;gap:4px;flex-shrink:0;}',
      '.kv27-sbtn{min-height:30px;padding:2px 8px;border-radius:8px;border:1.5px solid rgba(56,189,248,.48);background:rgba(15,35,58,.9);color:#E0F2FE;font-family:inherit;font-size:10.5px;font-weight:900;cursor:pointer;}',
      '.kv27-sbtn.ok.active{background:#16A34A;border-color:#86EFAC;color:#FFF;}',
      '.kv27-sbtn.low.active{background:#DC2626;border-color:#FCA5A5;color:#FFF;}',
      '.kv27-chk-row{display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:7px 9px;border:1.5px solid rgba(56,189,248,.32);border-radius:10px;background:rgba(10,25,44,.82);color:#E0F2FE;font-family:inherit;font-size:11.5px;font-weight:800;cursor:pointer;line-height:1.3;}',
      '.kv27-chk-row.done{background:rgba(6,78,59,.45);border-color:#4ADE80;color:#BBF7D0;text-decoration:line-through;}',
      '.kv27-chk-box{width:19px;height:19px;border-radius:5px;border:1.5px solid #38BDF8;background:rgba(6,18,34,.9);display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;flex-shrink:0;color:#4ADE80;text-decoration:none;}',
      '.kv27-chk-row.done .kv27-chk-box{background:#16A34A;color:#FFF;border-color:#86EFAC;}',
      '.kv26-color-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin:6px 0;}',
      '.kv26-color-row{display:flex;align-items:center;gap:5px;padding:5px 7px;border:1.5px solid rgba(56,189,248,.32);border-radius:9px;background:rgba(10,25,44,.82);color:#E0F2FE;font-size:10.5px;font-weight:800;}',
      '.kv26-color-pill{padding:2px 6px;border-radius:99px;font-size:9.5px;font-weight:900;border:1.5px solid;flex-shrink:0;}',
      '.kv26-sw-diagram{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;padding:8px;border:1.5px solid rgba(56,189,248,.48);border-radius:11px;background:rgba(8,20,36,.88);margin:6px 0;}',
      '.kv26-sw-cell{border:1.5px solid rgba(148,163,184,.4);border-radius:8px;padding:5px;text-align:center;font-size:10px;font-weight:900;background:rgba(30,41,59,.78);color:#94A3B8;}',
      '.kv26-sw-cell.keep-on{background:rgba(113,63,18,.78);border-color:#FACC15;color:#FEF08A;box-shadow:0 0 12px rgba(250,204,21,.45);}',
      '.kv26-m-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;}',
      /* v29/v34 Hologram Open-Door Fridge Stage */
      '.kv29-fridge-wrap{margin:8px 0;display:flex;flex-direction:column;gap:6px;}',
      '.kv29-fridge-stage{position:relative;width:100%;max-width:340px;margin:0 auto;border-radius:14px;overflow:hidden;border:2px solid rgba(34,211,238,.78);background:#061220;perspective:900px;box-shadow:0 0 22px rgba(34,211,238,.30),0 10px 22px rgba(0,0,0,.45);}',
      '.kv29-fridge-stage.tall{aspect-ratio:3/4;max-width:290px;}',
      '.kv29-fridge-stage.wide{aspect-ratio:4/3;max-width:360px;}',
      '.kv29-fridge-img{width:100%;height:100%;object-fit:cover;display:block;}',
      '.kv29-chips-layer{position:absolute;inset:0;pointer-events:none;z-index:2;}',
      '.kv29-chip{position:absolute;transform:translate(-50%,-50%);pointer-events:auto;border:1.5px solid rgba(34,211,238,.65);border-radius:99px;background:rgba(8,22,40,.92);color:#E0F2FE;padding:2px 6px;font-family:inherit;font-size:9.5px;font-weight:900;line-height:1.15;display:inline-flex;align-items:center;gap:3px;cursor:pointer;max-width:44%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 0 8px rgba(34,211,238,.28);opacity:0;transition:opacity .3s ease .45s,transform .12s ease,background .15s;}',
      '.kv29-fridge-stage.open .kv29-chip{opacity:1;}',
      '.kv29-chip:active{transform:translate(-50%,-50%) scale(.93);}',
      '.kv29-chip img.cp-thumb{width:16px;height:16px;object-fit:contain;flex-shrink:0;}',
      '.kv29-chip span.cp-txt{overflow:hidden;text-overflow:ellipsis;}',
      '.kv29-chip.ok{background:rgba(6,78,59,.92);border-color:#4ADE80;color:#DCFCE7;}',
      '.kv29-chip.low{background:rgba(127,29,29,.92);border-color:#F87171;color:#FEF2F2;animation:kv30LowPulse 1.2s infinite;}',
      '.kv29-door{position:absolute;top:0;bottom:0;z-index:5;transition:transform .9s cubic-bezier(.2,.8,.2,1);backface-visibility:hidden;background:linear-gradient(135deg,#E2E8F0 0%,#94A3B8 46%,#CBD5E1 52%,#64748B 100%);border:2.5px solid #1E293B;box-shadow:inset 0 0 18px rgba(255,255,255,.45);display:flex;align-items:center;justify-content:center;pointer-events:none;}',
      '.kv29-door::after{content:"";position:absolute;top:36%;bottom:36%;width:7px;border-radius:99px;background:linear-gradient(180deg,#F8FAFC,#475569);border:1.5px solid #0F172A;box-shadow:0 2px 4px rgba(0,0,0,.35);}',
      '.kv29-door.l{left:0;width:50.2%;transform-origin:left center;transform:rotateY(0deg);}',
      '.kv29-door.l::after{right:9px;}',
      '.kv29-door.r{right:0;width:50.2%;transform-origin:right center;transform:rotateY(0deg);}',
      '.kv29-door.r::after{left:9px;}',
      '.kv29-door.single{left:0;right:0;width:100%;transform-origin:left center;transform:rotateY(0deg);}',
      '.kv29-door.single::after{right:14px;}',
      '.kv29-door.glass{background:linear-gradient(135deg,rgba(224,242,254,.82) 0%,rgba(186,230,253,.52) 48%,rgba(255,255,255,.78) 52%,rgba(125,211,252,.6) 100%);border:8px solid #334155;}',
      '.kv29-door.lid{left:0;right:0;top:0;bottom:0;width:100%;transform-origin:top center;transform:rotateX(0deg);background:linear-gradient(180deg,#FFFFFF 0%,#E2E8F0 75%,#CBD5E1 100%);}',
      '.kv29-door.lid::after{top:auto;bottom:14px;left:35%;right:35%;width:auto;height:9px;}',
      '.kv29-door-tag{background:rgba(8,22,40,.9);color:#FEF08A;font-size:10.5px;font-weight:900;padding:3px 8px;border-radius:99px;border:1.5px solid #FDE047;letter-spacing:.03em;}',
      '.kv29-fridge-stage.open .kv29-door.l,.kv29-fridge-stage.open .kv29-door.single{transform:rotateY(-108deg);}',
      '.kv29-fridge-stage.open .kv29-door.r{transform:rotateY(108deg);}',
      '.kv29-fridge-stage.open .kv29-door.lid{transform:rotateX(102deg);}',
      '.kv29-mist{position:absolute;inset:0;z-index:4;pointer-events:none;background:radial-gradient(ellipse at 50% 60%,rgba(103,232,249,.65) 0%,rgba(224,242,254,.32) 45%,rgba(255,255,255,0) 76%);opacity:0;transition:opacity 1.1s ease-out;}',
      '.kv29-fridge-stage.open .kv29-mist{animation:kv29MistFade 1.5s ease-out forwards;}',
      '@keyframes kv29MistFade{0%{opacity:.95;transform:scale(.96) translateY(6px);}100%{opacity:0;transform:scale(1.08) translateY(-14px);}}',
      '.kv29-fridge-bar{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:0 2px;font-size:10px;font-weight:900;color:#7DD3FC;}',
      '.kv29-stock-row.flash{outline:2.5px solid #FACC15;box-shadow:0 0 0 3px rgba(250,204,21,.35);}',
      /* v29/v34 Hologram Restroom Scene & Pins */
      '.kv29-wc-stage{position:relative;width:100%;max-width:380px;margin:8px auto;border-radius:14px;overflow:hidden;border:2px solid rgba(34,211,238,.72);box-shadow:0 0 18px rgba(34,211,238,.26);}',
      '.kv29-wc-stage img{width:100%;display:block;}',
      '.kv29-wc-pin{position:absolute;transform:translate(-50%,-50%);border:1.5px solid rgba(34,211,238,.75);border-radius:99px;background:rgba(8,22,40,.92);color:#E0F2FE;padding:2px 6px;font-family:inherit;font-size:9px;font-weight:900;line-height:1.15;cursor:pointer;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.45);z-index:4;}',
      '.kv29-wc-pin.ok{background:rgba(6,78,59,.92);border-color:#4ADE80;color:#DCFCE7;}',
      '.kv29-wc-pin.low{background:rgba(127,29,29,.92);border-color:#F87171;color:#FEF2F2;}',
      '.kv29-wc-pin:active{transform:translate(-50%,-50%) scale(.92);}',
      '.kv29-skewer-prop{width:20px;height:20px;object-fit:contain;vertical-align:middle;filter:drop-shadow(0 1px 0 rgba(0,0,0,.22));}',
      /* v30/v34 Hologram Floating Game-Item Slots */
      '.kv30-item-slot{position:absolute;transform:translate(-50%,-50%);pointer-events:auto;width:50px;height:50px;padding:2px;border:1.5px solid rgba(56,189,248,.62);border-radius:12px;background:rgba(6,20,38,.56);backdrop-filter:blur(3px);display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;opacity:0;transition:opacity .32s ease .42s,transform .14s ease,border-color .18s,background .18s;z-index:3;box-shadow:0 0 10px rgba(34,211,238,.25);}',
      '.kv29-fridge-stage.tall .kv30-item-slot{width:38px;height:38px;border-radius:9px;}',
      '.kv29-fridge-stage.tall .kv30-item-slot img.gi{width:29px;height:29px;}',
      '.kv29-fridge-stage.tall .kv30-item-slot .gi-lbl{font-size:6.5px;bottom:-6px;padding:0.5px 3px;}',
      '.kv30-item-slot.dragging{cursor:grabbing;z-index:20!important;transform:translate(-50%,-50%) scale(1.18)!important;border-color:#FACC15!important;background:rgba(15,23,42,.88)!important;box-shadow:0 0 18px rgba(250,204,21,.8)!important;transition:none!important;}',
      '.kv29-fridge-stage.open .kv30-item-slot{opacity:1;}',
      '.kv30-item-slot img.gi{width:38px;height:38px;object-fit:contain;pointer-events:none;filter:drop-shadow(0 0 6px rgba(56,189,248,.45));animation:kv30ItemFloat 2.9s ease-in-out infinite;}',
      '.kv30-item-slot .gi-lbl{position:absolute;bottom:-7px;left:50%;transform:translateX(-50%);background:rgba(6,20,36,.95);color:#E0F2FE;font-size:7px;font-weight:900;padding:1px 4px;border-radius:99px;white-space:nowrap;border:1px solid rgba(56,189,248,.45);pointer-events:none;}',
      '.kv30-item-slot.ok{border-color:#4ADE80;background:rgba(6,78,59,.48);box-shadow:0 0 12px rgba(74,222,128,.55);}',
      '.kv30-item-slot.ok .gi-lbl{background:#166534;color:#DCFCE7;border-color:#4ADE80;}',
      '.kv30-item-slot.low{border:2px dashed #FCA5A5;background:rgba(185,28,28,.36);animation:kv30LowPulse 1.15s ease-in-out infinite;}',
      '.kv30-item-slot.low img.gi{opacity:.42;filter:grayscale(.35) drop-shadow(0 0 7px #EF4444);animation:none;}',
      '.kv30-item-slot.low .gi-lbl{background:#DC2626;color:#FFF;border-color:#FCA5A5;}',
      '.kv30-item-slot.land{animation:kv30LandBounce .42s cubic-bezier(.22,1.5,.36,1)!important;}',
      '.kv31-open-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:7px 0;}',
      '.kv31-open-tile{border:1.5px solid rgba(100,116,139,.55);border-radius:12px;background:rgba(8,20,36,.85);color:#94A3B8;padding:7px 4px;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;font-family:inherit;font-size:9px;font-weight:900;transition:all .15s;}',
      '.kv31-open-tile img.o-ico{width:34px;height:34px;object-fit:contain;}',
      '.kv31-open-tile .o-led{font-size:10.5px;font-weight:900;letter-spacing:.6px;padding:1px 7px;border-radius:6px;border:1.5px solid #334155;background:#1E293B;color:#64748B;}',
      '.kv31-open-tile.on{border-color:#FACC15;background:radial-gradient(circle at 50% 35%,rgba(113,63,18,.72),rgba(8,20,36,.95));color:#FEF9C3;box-shadow:0 0 16px rgba(250,204,21,.55);}',
      '.kv31-open-tile.on .o-led{color:#FEF08A;border-color:#FACC15;background:#1C1917;text-shadow:0 0 8px #FACC15;box-shadow:0 0 8px rgba(250,204,21,.55);}',
      '.kv33-ctrl-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:6px 0;}',
      '.kv33-ctrl-grid.two{grid-template-columns:repeat(2,minmax(0,1fr));}',
      '.kv33-ctrl-btn{border:1.5px solid rgba(56,189,248,.45);border-radius:11px;background:rgba(10,28,48,.86);color:#E0F2FE;padding:7px 5px;font-family:inherit;font-size:10px;font-weight:900;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center;line-height:1.15;box-shadow:0 0 10px rgba(34,211,238,.12);}',
      '.kv33-ctrl-btn.on{background:rgba(113,63,18,.68);border-color:#FACC15;color:#FEF9C3;box-shadow:0 0 12px rgba(250,204,21,.35);}',
      '.kv33-ctrl-btn.ok{background:rgba(6,78,59,.62);border-color:#4ADE80;color:#DCFCE7;box-shadow:0 0 12px rgba(74,222,128,.3);}',
      '.kv33-ctrl-btn.warn{background:rgba(127,29,29,.68);border-color:#F87171;color:#FEF2F2;animation:kv30LowPulse 1.4s ease-in-out infinite;}',
      '.kv33-ooo-card{display:flex;align-items:center;gap:9px;padding:8px 10px;margin:7px 0;border:1.5px solid #F87171;border-radius:13px;background:rgba(127,29,29,.45);color:#FEE2E2;box-shadow:0 0 14px rgba(239,68,68,.28);}',
      '.kv33-ooo-card img{width:46px;height:46px;object-fit:contain;flex-shrink:0;}',
      '.kv33-recipe-note{background:rgba(120,53,15,.48);border:1.5px solid #F59E0B;border-radius:11px;padding:7px 9px;margin:6px 0;font-size:10.5px;font-weight:900;color:#FEF3C7;line-height:1.35;box-shadow:0 0 12px rgba(245,158,11,.22);}',
      '.kv34-receipt-banner{display:flex;align-items:center;gap:9px;padding:9px 11px;margin:7px 0;border:1.5px solid #FACC15;border-radius:13px;background:linear-gradient(135deg,rgba(113,63,18,.65),rgba(124,45,18,.55));color:#FEF9C3;box-shadow:0 0 16px rgba(250,204,21,.32);}',
      '.kv34-receipt-banner .rb-ico{font-size:26px;line-height:1;flex-shrink:0;}',
      '@keyframes kv30ItemFloat{0%,100%{transform:translateY(0);}50%{transform:translateY(-2.8px);}}',
      '@keyframes kv30LowPulse{0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,.55);}50%{box-shadow:0 0 12px 3px rgba(239,68,68,.75);}}',
      '@keyframes kv30LandBounce{0%{transform:translate(-50%,-50%) scale(.72,1.25);}45%{transform:translate(-50%,-50%) scale(1.22,.82);}75%{transform:translate(-50%,-50%) scale(.94,1.08);}100%{transform:translate(-50%,-50%) scale(1,1);}}',
      '.kv30-tray{display:flex;gap:6px;overflow-x:auto;padding:7px 8px;background:rgba(6,18,34,.92);border:1.5px solid rgba(34,211,238,.45);border-radius:12px;scrollbar-width:none;align-items:center;}',
      '.kv30-tray::-webkit-scrollbar{display:none;}',
      '.kv30-tray-lbl{font-size:9px;font-weight:900;color:#67E8F9;white-space:nowrap;writing-mode:horizontal-tb;padding-right:4px;border-right:1px solid rgba(56,189,248,.35);flex-shrink:0;}',
      '.kv30-tray-btn{flex-shrink:0;width:46px;padding:3px 2px;border-radius:10px;border:1.5px solid rgba(56,189,248,.38);background:rgba(12,32,54,.82);color:#E0F2FE;display:flex;flex-direction:column;align-items:center;gap:1px;cursor:pointer;font-family:inherit;}',
      '.kv30-tray-btn.need{border-color:#FCA5A5;background:rgba(220,38,38,.32);box-shadow:0 0 8px rgba(239,68,68,.4);}',
      '.kv30-tray-btn img{width:28px;height:28px;object-fit:contain;}',
      '.kv30-tray-btn span{font-size:7px;font-weight:900;max-width:44px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.kv30-flyer{position:fixed;z-index:9999;pointer-events:none;width:46px;height:46px;object-fit:contain;filter:drop-shadow(0 0 10px rgba(56,189,248,.9));transform:translate(-50%,-50%);}',
      '.kv30-spark{position:fixed;z-index:9999;pointer-events:none;font-size:14px;transform:translate(-50%,-50%);transition:transform .55s ease-out,opacity .55s ease-out;}',
      '.kv30-pop-txt{position:fixed;z-index:9999;pointer-events:none;font-size:12px;font-weight:900;color:#4ADE80;text-shadow:0 2px 6px rgba(0,0,0,.85);background:rgba(6,78,59,.9);border:1.5px solid #4ADE80;padding:2px 7px;border-radius:99px;transform:translate(-50%,-50%);transition:transform .7s ease-out,opacity .7s ease-out;}',
      /* Hologram visual icon-first popup grids */
      '.kv30-kuma-head{display:flex;align-items:center;gap:9px;background:linear-gradient(135deg,rgba(12,38,62,.88),rgba(8,22,40,.92));border:1.5px solid rgba(34,211,238,.58);border-radius:14px;padding:7px 9px;margin:7px 0;box-shadow:0 0 14px rgba(34,211,238,.18);}',
      '.kv30-kuma-head img.bk{width:44px;height:44px;object-fit:contain;flex-shrink:0;filter:drop-shadow(0 0 6px rgba(34,211,238,.45));}',
      '.kv30-visual-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:8px 0;}',
      '.kv30-vgrid-4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:8px 0;}',
      '.kv30-vtile{border:1.5px solid rgba(56,189,248,.38);border-radius:13px;background:linear-gradient(160deg,rgba(12,32,54,.86),rgba(6,18,34,.92));padding:7px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;cursor:pointer;font-family:inherit;position:relative;color:#E0F2FE;box-shadow:0 0 10px rgba(34,211,238,.10);transition:transform .12s,background .15s,border-color .15s,box-shadow .15s;}',
      '.kv30-vtile:active{transform:scale(.92);}',
      '.kv30-vtile.ok{background:linear-gradient(160deg,rgba(6,78,59,.68),rgba(4,47,46,.85));border-color:#4ADE80;box-shadow:0 0 12px rgba(74,222,128,.36);}',
      '.kv30-vtile.low{background:linear-gradient(160deg,rgba(127,29,29,.72),rgba(69,10,10,.88));border-color:#F87171;box-shadow:0 0 12px rgba(239,68,68,.45);animation:kv30LowPulse 1.3s infinite;}',
      '.kv30-vtile img{width:42px;height:42px;object-fit:contain;filter:drop-shadow(0 2px 5px rgba(0,0,0,.45));}',
      '.kv30-vtile .vt-ico{font-size:24px;line-height:1;}',
      '.kv30-vtile .vt-lbl{font-size:9.5px;font-weight:900;color:#F0F9FF;text-align:center;line-height:1.15;}',
      '.kv30-vtile .vt-st{position:absolute;top:3px;right:5px;font-size:9px;font-weight:900;color:#67E8F9;}',
      '.kv30-vtile.ok .vt-st{color:#4ADE80;}',
      '.kv30-vtile.low .vt-st{color:#FCA5A5;}',
      '.kv30-vgrid-4 .kv30-vtile img{width:38px;height:38px;}',
      '.kv30-vgrid-4 .kv30-vtile .vt-lbl{font-size:8.5px;}',
      '.kv30-tank-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:8px 0;}',
      '.kv30-tank{position:relative;height:106px;border:1.5px solid rgba(56,189,248,.6);border-radius:14px;background:rgba(8,22,38,.9);overflow:hidden;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:4px 2px;box-shadow:0 0 12px rgba(34,211,238,.18);}',
      '.kv30-tank .liq{position:absolute;left:0;right:0;bottom:0;transition:height .35s cubic-bezier(.2,.9,.3,1);opacity:.88;}',
      '.kv30-tank .t-txt{position:relative;z-index:2;font-size:9px;font-weight:900;color:#0F172A;background:rgba(255,255,255,.92);padding:1px 5px;border-radius:99px;}',
      '.kv30-tank .t-ico{position:relative;z-index:2;font-size:22px;margin-bottom:2px;}',
      '.kv30-temp-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:8px 0;}',
      '.kv30-gauge{border:1.5px solid rgba(56,189,248,.5);border-radius:13px;background:linear-gradient(180deg,rgba(12,32,54,.92),rgba(6,16,30,.96));color:#F8FAFC;padding:7px 4px;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;font-family:inherit;box-shadow:0 0 12px rgba(34,211,238,.14);}',
      '.kv30-gauge.ok{background:linear-gradient(180deg,rgba(6,78,59,.85),rgba(4,47,46,.95));border-color:#4ADE80;box-shadow:0 0 14px rgba(74,222,128,.35);}',
      '.kv30-gauge .g-num{font-size:14px;font-weight:900;color:#FACC15;}',
      '.kv30-gauge .g-lbl{font-size:9px;font-weight:800;color:#E2E8F0;text-align:center;}',
      '.kv30-wash-flow{display:flex;align-items:center;justify-content:center;gap:10px;padding:7px;border:1.5px dashed #38BDF8;border-radius:12px;background:rgba(12,38,62,.75);margin:6px 0;font-size:11px;font-weight:900;color:#7DD3FC;}',
      '.kv30-details{margin-top:9px;border:1.5px solid rgba(56,189,248,.35);border-radius:12px;background:rgba(8,22,38,.78);padding:6px 9px;color:#E0F2FE;}',
      '.kv30-details summary{cursor:pointer;font-size:11px;font-weight:900;color:#7DD3FC;list-style:none;display:flex;align-items:center;justify-content:space-between;padding:2px 0;}',
      '.kv30-details summary::-webkit-details-marker{display:none;}',
      '.kv30-details[open] summary{margin-bottom:6px;border-bottom:1px solid rgba(56,189,248,.3);padding-bottom:5px;}',
      '@media (prefers-reduced-motion:reduce){.kv29-door,.kv29-chip,.kv29-mist,.kv30-item-slot,.kv30-item-slot img.gi{transition:none!important;animation:none!important;}.kv29-fridge-stage.open .kv29-door{display:none;}}',
      '@keyframes kv26Pulse{0%,100%{opacity:1;}50%{opacity:.55;}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ── Interactive Stock & Checklist Modal ── */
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

  /* ── v30 1:1 Empty-Shelf Fridge Visual Config (Movable Game-Item Sprites on Exact Real Shelves) ── */
  var FRIDGE_OPEN_META = {
    fridge_drink: {
      img: './assets/fridge-open/drink.webp',
      shape: 'tall', doorMode: 'single-glass',
      kuma: './assets/btn-kuma/btn-12-boba.webp',
      chips: [
        { x: 34, y: 27, img: './assets/items/single-coke.webp', ko: '콜라', en: 'Coke' },
        { x: 48, y: 27, img: './assets/items/single-diet.webp', ko: '다이어트', en: 'Diet' },
        { x: 62, y: 27, img: './assets/items/single-sprite.webp', ko: '스프라이트', en: 'Sprite' },
        { x: 34, y: 42, img: './assets/items/single-water.webp', ko: '생수', en: 'Water' },
        { x: 48, y: 42, img: './assets/props/sauce-mangohab.webp', ko: '망고하바', en: 'MangoHab' },
        { x: 62, y: 42, img: './assets/props/sauce-bbq.webp', ko: 'BBQ', en: 'BBQ' },
        { x: 34, y: 57, img: './assets/props/sauce-parmgarlic.webp', ko: '파마갈릭', en: 'ParmGrl' },
        { x: 48, y: 57, img: './assets/props/sauce-buffalo.webp', ko: '버팔로', en: 'Buffalo' },
        { x: 62, y: 57, img: './assets/items/item-parm.webp', ko: '파마산', en: 'Parm' },
        { x: 34, y: 73, img: './assets/items/item-bacon.webp', ko: '베이컨', en: 'Bacon' },
        { x: 48, y: 73, img: './assets/props/cup2oz-relish.webp', ko: '렐리시', en: 'Relish' },
        { x: 62, y: 73, img: './assets/props/cup2oz-giardiniera.webp', ko: '잘디니', en: 'Giard' }
      ]
    },
    fridge_boba: {
      img: './assets/fridge-open/boba.webp',
      shape: 'wide', doorMode: 'double',
      kuma: './assets/btn-kuma/btn-12-boba.webp',
      chips: [
        { x: 26, y: 30, img: './assets/items/item-mango.webp',          ko: '망고',    en: 'Mango' },
        { x: 42, y: 30, img: './assets/items/item-strawberry.webp',     ko: '딸기',    en: 'Berry' },
        { x: 58, y: 30, img: './assets/items/item-blueberry.webp',      ko: '블루베리', en: 'Blue' },
        { x: 74, y: 30, img: './assets/items/single-milk-gal.webp',     ko: '우유1G',  en: 'Milk 1G' },
        { x: 26, y: 52, img: './assets/items/single-taro-btl.webp',     ko: '타로',    en: 'Taro' },
        { x: 42, y: 52, img: './assets/props/cup2oz-yogurt.webp',       ko: '요거트',  en: 'Yogurt' },
        { x: 58, y: 52, img: './assets/items/single-syrup-mango.webp',  ko: '망고시럽', en: 'Mango Syr' },
        { x: 74, y: 52, img: './assets/items/single-syrup-berry.webp',  ko: '딸기시럽', en: 'Berry Syr' },
        { x: 26, y: 74, img: './assets/items/single-syrup-kiwi.webp',   ko: '키위시럽', en: 'Kiwi Syr' },
        { x: 42, y: 74, img: './assets/items/single-syrup-blue.webp',   ko: '블루시럽', en: 'Blue Syr' },
        { x: 58, y: 74, img: './assets/items/single-syrup-vanilla.webp',ko: '바닐라',  en: 'Vanilla' },
        { x: 74, y: 74, img: './assets/items/single-syrup-sugar.webp',  ko: '슈가시럽', en: 'Sugar Syr' }
      ]
    },
    fridge_prep: {
      img: './assets/fridge-open/prep.webp',
      shape: 'wide', doorMode: 'double',
      kuma: './assets/btn-kuma/btn-01-chef.webp',
      chips: [
        { x: 31, y: 34, img: './assets/props/skewers.webp', ko: '6색꼬치', en: 'Skewers' },
        { x: 33, y: 57, img: './assets/items/item-mozz.webp', ko: '모짜', en: 'Mozz' },
        { x: 33, y: 74, img: './assets/items/item-dough.webp', ko: '도우통', en: 'Dough' },
        { x: 48, y: 34, img: './assets/items/item-potato.webp', ko: '감자', en: 'Potato' },
        { x: 64, y: 34, img: './assets/items/item-sweetpotato.webp', ko: '고구마', en: 'SwPot' },
        { x: 63, y: 57, img: './assets/items/item-panko.webp', ko: '빵가루', en: 'Panko' },
        { x: 63, y: 74, img: './assets/items/item-rice.webp', ko: '치킨라이스', en: 'Rice' }
      ]
    },
    fridge_reachin: {
      img: './assets/fridge-open/reachin.webp',
      shape: 'tall', doorMode: 'double',
      kuma: './assets/btn-kuma/btn-11-thermo.webp',
      chips: [
        { x: 34, y: 25, img: './assets/items/single-kuma-gal.webp',    ko: '쿠마1G',  en: 'Kuma 1G' },
        { x: 48, y: 25, img: './assets/items/single-mayo-gal.webp',    ko: '마요1G',  en: 'Mayo 1G' },
        { x: 62, y: 25, img: './assets/items/single-soy-gal.webp',     ko: '간장1G',  en: 'Soy 1G' },
        { x: 34, y: 41, img: './assets/props/cup2oz-honeymustard.webp',ko: '머스타드', en: 'H.Must' },
        { x: 48, y: 41, img: './assets/props/sauce-alfredo.webp',      ko: '알프레도', en: 'Alfredo' },
        { x: 62, y: 41, img: './assets/items/item-parm.webp',          ko: '5LB파마', en: 'Parm5lb' },
        { x: 34, y: 57, img: './assets/items/item-slaw.webp',          ko: '코울슬로', en: 'Slaw' },
        { x: 48, y: 57, img: './assets/items/single-lettuce.webp',     ko: '양상추',  en: 'Lettuce' },
        { x: 62, y: 57, img: './assets/items/single-tomato.webp',      ko: '토마토',  en: 'Tomato' },
        { x: 34, y: 73, img: './assets/items/single-cheddar.webp',     ko: '체다치즈', en: 'Cheddar' },
        { x: 48, y: 73, img: './assets/items/single-ranch-gal.webp',   ko: '랜치1G',  en: 'Ranch 1G' },
        { x: 62, y: 73, img: './assets/items/single-ketchup-gal.webp', ko: '케첩1G',  en: 'Ketchup' }
      ]
    },
    fridge_freezer: {
      img: './assets/fridge-open/freezer.webp',
      shape: 'tall', doorMode: 'single',
      kuma: './assets/btn-kuma/btn-05-ice.webp',
      chips: [
        { x: 38, y: 29, img: './assets/items/item-fries.webp',        ko: '감자튀김', en: 'Fries' },
        { x: 56, y: 29, img: './assets/items/item-tots.webp',         ko: '탓츠',    en: 'Tots' },
        { x: 38, y: 50, img: './assets/items/single-tender.webp',     ko: '텐더',    en: 'Tender' },
        { x: 56, y: 50, img: './assets/items/single-cheddar.webp',    ko: '체다',    en: 'Cheddar' },
        { x: 38, y: 72, img: './assets/items/single-mandu.webp',      ko: '만두',    en: 'Mandu' },
        { x: 56, y: 72, img: './assets/items/single-chix-patty.webp', ko: '치킨패티', en: 'ChixPatty' }
      ]
    },
    fridge_chest: {
      img: './assets/fridge-open/chest.webp',
      shape: 'wide', doorMode: 'lid',
      kuma: './assets/btn-kuma/btn-05-ice.webp',
      chips: [
        { x: 32, y: 46, img: './assets/items/item-fries.webp',          ko: '벌크감자', en: 'Bulk Fry' },
        { x: 50, y: 46, img: './assets/items/item-sweetpotato.webp',    ko: '고구마',   en: 'SwPot' },
        { x: 68, y: 46, img: './assets/items/item-potato.webp',         ko: '다진감자', en: 'Diced' },
        { x: 32, y: 66, img: './assets/items/item-tots.webp',           ko: '예비탓츠', en: 'Tots' },
        { x: 50, y: 66, img: './assets/items/single-beef-sausage.webp', ko: '비프소시지', en: 'Beef Ssg' },
        { x: 68, y: 66, img: './assets/items/item-mozz.webp',           ko: '모짜블록', en: 'Mozz Blk' }
      ]
    }
  };

  /* ── 12 Nano Banana 2oz Sauce Portion Cups ── */
  var TWO_OZ_CUPS = [
    { id: 'spicymayo',    img: './assets/props/cup2oz-spicymayo.webp',    ko: '스파이시마요', en: 'Spicy Mayo' },
    { id: 'ranch',        img: './assets/props/cup2oz-ranch.webp',        ko: '랜치',       en: 'Ranch' },
    { id: 'honeymustard', img: './assets/props/cup2oz-honeymustard.webp', ko: '허니머스타드', en: 'Honey Must' },
    { id: 'sweetchili',   img: './assets/props/cup2oz-sweetchili.webp',   ko: '스위트칠리',  en: 'Sweet Chili' },
    { id: 'marinara',     img: './assets/props/cup2oz-marinara.webp',     ko: '마리나라',   en: 'Marinara' },
    { id: 'kuma',         img: './assets/props/cup2oz-kuma.webp',         ko: '쿠마소스',   en: 'Kuma' },
    { id: 'buffalo',      img: './assets/props/cup2oz-buffalo.webp',      ko: '버팔로',     en: 'Buffalo' },
    { id: 'bbq',          img: './assets/props/cup2oz-bbq.webp',          ko: 'BBQ',        en: 'BBQ' },
    { id: 'relish',       img: './assets/props/cup2oz-relish.webp',       ko: '렐리시',     en: 'Relish' },
    { id: 'giardiniera',  img: './assets/props/cup2oz-giardiniera.webp',  ko: '잘디니에라', en: 'Giardiniera' },
    { id: 'cheese',       img: './assets/props/cup2oz-cheese.webp',       ko: '체다치즈',   en: 'Cheese' },
    { id: 'yogurt',       img: './assets/props/cup2oz-yogurt.webp',       ko: '요거트',     en: 'Yogurt' }
  ];

  var STATION_KUMA = {
    fridge_drink: './assets/btn-kuma/btn-12-boba.webp',
    fridge_boba: './assets/btn-kuma/btn-12-boba.webp',
    fridge_prep: './assets/btn-kuma/btn-01-chef.webp',
    fridge_reachin: './assets/btn-kuma/btn-11-thermo.webp',
    fridge_freezer: './assets/btn-kuma/btn-05-ice.webp',
    fridge_chest: './assets/btn-kuma/btn-05-ice.webp',
    boba_ice: './assets/btn-kuma/btn-05-ice.webp',
    counter_oolong: './assets/btn-kuma/btn-12-boba.webp',
    counter_pos: './assets/btn-kuma/btn-07-pos.webp',
    counter_kiosks: './assets/btn-kuma/btn-07-pos.webp',
    counter_lemonade: './assets/btn-kuma/btn-12-boba.webp',
    counter_water: './assets/btn-kuma/btn-05-ice.webp',
    counter_pickup: './assets/btn-kuma/btn-02-delivery.webp',
    counter_wc: './assets/btn-kuma/btn-06-cleaning.webp',
    hood_fryers: './assets/btn-kuma/btn-01-chef.webp',
    expo_sauce: './assets/btn-kuma/btn-04-alarm.webp',
    boh_closing: './assets/btn-kuma/btn-09-sleepy.webp',
    cart_boba_supplies: './assets/btn-kuma/btn-12-boba.webp',
    kit_dry_mixer: './assets/btn-kuma/btn-01-chef.webp',
    kit_utensils: './assets/btn-kuma/btn-06-cleaning.webp'
  };

  var RESTROOM_PINS = [
    { kind: 'stock', idx: 0, x: 33, y: 38, ko: '🧻 페이퍼타월', en: 'Towels' },
    { kind: 'stock', idx: 1, x: 61, y: 40, ko: '🧼 핸드솝', en: 'Soap' },
    { kind: 'check', idx: 2, x: 49, y: 27, ko: '🪞 거울', en: 'Mirror' },
    { kind: 'check', idx: 2, x: 46, y: 58, ko: '🚰 싱크대', en: 'Sink' },
    { kind: 'stock', idx: 2, x: 59, y: 76, ko: '🧻 휴지선반', en: 'TP Shelf' },
    { kind: 'stock', idx: 4, x: 78, y: 62, ko: '🚽 변기', en: 'Toilet' },
    { kind: 'stock', idx: 3, x: 87, y: 82, ko: '🗑️ 휴지통', en: 'Trash' },
    { kind: 'check', idx: 5, x: 78, y: 48, ko: '🤝 안전바', en: 'Grab Bar' }
  ];

  var closingTimer = null;

  function prefersReducedMotion() {
    try { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  function closeStationModal(instant) {
    var bg = document.getElementById('kumaV26Modal');
    var stage = bg ? bg.querySelector('.kv29-fridge-stage') : null;
    if (closingTimer) { clearTimeout(closingTimer); closingTimer = null; }
    if (!instant && stage && stage.classList.contains('open') && !prefersReducedMotion()) {
      stage.classList.remove('open');
      closingTimer = setTimeout(function () {
        if (bg) bg.classList.remove('open');
        activeModalKey = null;
        closingTimer = null;
      }, 480);
      return;
    }
    if (bg) bg.classList.remove('open');
    activeModalKey = null;
  }

  function spawnSparkles(x, y, labelTxt) {
    var icons = ['❄️', '✨', '⭐', '💧'];
    for (var i = 0; i < 8; i++) {
      var sp = document.createElement('span');
      sp.className = 'kv30-spark';
      sp.textContent = icons[i % icons.length];
      sp.style.left = x + 'px';
      sp.style.top = y + 'px';
      document.body.appendChild(sp);
      var ang = (Math.PI * 2 * i) / 8;
      var dist = 28 + Math.random() * 24;
      (function (el, dx, dy) {
        requestAnimationFrame(function () {
          el.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(1.2)';
          el.style.opacity = '0';
        });
        setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 580);
      })(sp, Math.cos(ang) * dist, Math.sin(ang) * dist);
    }
    if (labelTxt) {
      var pop = document.createElement('div');
      pop.className = 'kv30-pop-txt';
      pop.textContent = labelTxt;
      pop.style.left = x + 'px';
      pop.style.top = (y - 12) + 'px';
      document.body.appendChild(pop);
      requestAnimationFrame(function () {
        pop.style.transform = 'translate(-50%, -44px) scale(1.06)';
        pop.style.opacity = '0';
      });
      setTimeout(function () { if (pop.parentNode) pop.parentNode.removeChild(pop); }, 720);
    }
  }

  /* ── v33 1-Tap Auto-Sync to Inventory Tab (flaming_kuma_inventory_v1) ── */
  function syncInvFromStock(key, idx, nextStatus) {
    try {
      var st = STATIONS[key];
      var item = st && st.stock && st.stock[idx];
      if (!item || !item.invId || typeof setInvQtyDirect !== 'function') return;
      var par = 2;
      if (typeof INV_ITEMS !== 'undefined' && Array.isArray(INV_ITEMS)) {
        var found = INV_ITEMS.find(function (x) { return x.id === item.invId; });
        if (found && found.par) par = found.par;
      }
      if (nextStatus === 'low') setInvQtyDirect(item.invId, 0);
      else if (nextStatus === 'ok') setInvQtyDirect(item.invId, par);
    } catch (e) {}
  }

  /* Game-item parabolic flying arc from Restock Tray into Fridge Shelf Slot */
  window.fkV30FlyItemToSlot = function (key, idx, sourceEl) {
    var fMeta = FRIDGE_OPEN_META[key];
    var chipMeta = fMeta && fMeta.chips[idx];
    var slotEl = document.getElementById('kv30-slot-' + idx);
    var sk = key + '::' + idx;
    var nextOk = function () {
      opsState.stockState[sk] = 'ok';
      syncInvFromStock(key, idx, 'ok');
      saveState();
      renderKitchenZone();
      renderPrepCommunity();
      if (window.fkV30 && window.fkV30.refresh3D) window.fkV30.refresh3D();
      if (activeModalKey === key) {
        openStationModal(key, true);
        var landed = document.getElementById('kv30-slot-' + idx);
        if (landed) landed.classList.add('land');
      }
    };

    if (!chipMeta || !slotEl || !sourceEl || prefersReducedMotion()) {
      nextOk();
      return;
    }

    var sr = sourceEl.getBoundingClientRect();
    var trR = slotEl.getBoundingClientRect();
    var x0 = sr.left + sr.width / 2, y0 = sr.top + sr.height / 2;
    var x2 = trR.left + trR.width / 2, y2 = trR.top + trR.height / 2;
    var x1 = (x0 + x2) / 2 + (x0 < x2 ? -35 : 35);
    var y1 = Math.min(y0, y2) - 70;

    var flyer = document.createElement('img');
    flyer.src = chipMeta.img || './assets/props/cup2oz-kuma.webp';
    flyer.className = 'kv30-flyer';
    flyer.style.left = x0 + 'px';
    flyer.style.top = y0 + 'px';
    document.body.appendChild(flyer);

    var t0 = performance.now();
    var dur = 440;
    function step(now) {
      var u = Math.min(1, (now - t0) / dur);
      var e = 1 - Math.pow(1 - u, 2.2);
      var bx = (1 - e) * (1 - e) * x0 + 2 * (1 - e) * e * x1 + e * e * x2;
      var by = (1 - e) * (1 - e) * y0 + 2 * (1 - e) * e * y1 + e * e * y2;
      flyer.style.left = bx + 'px';
      flyer.style.top = by + 'px';
      flyer.style.transform = 'translate(-50%,-50%) scale(' + (1 + Math.sin(u * Math.PI) * 0.35) + ') rotate(' + (Math.sin(u * Math.PI * 2) * 14) + 'deg)';
      if (u < 1) {
        requestAnimationFrame(step);
      } else {
        if (flyer.parentNode) flyer.parentNode.removeChild(flyer);
        spawnSparkles(x2, y2, '+1 FULL ✨');
        nextOk();
      }
    }
    requestAnimationFrame(step);
  };

  window.fkV29TapChip = function (key, idx) {
    var sk = key + '::' + idx;
    var cur = opsState.stockState[sk] || '';
    // If empty or low inside fridge, trigger bouncy game-item refill flight from tray!
    var trayBtn = document.getElementById('kv30-tray-' + idx);
    if ((cur === '' || cur === 'low') && trayBtn && FRIDGE_OPEN_META[key]) {
      window.fkV30FlyItemToSlot(key, idx, trayBtn);
      return;
    }
    var next = cur === 'ok' ? 'low' : 'ok';
    opsState.stockState[sk] = next;
    syncInvFromStock(key, idx, next);
    saveState();
    renderKitchenZone();
    renderPrepCommunity();
    if (window.fkV30 && window.fkV30.refresh3D) window.fkV30.refresh3D();
    if (activeModalKey === key) {
      openStationModal(key, true);
      var el = document.getElementById('kv30-slot-' + idx);
      if (el) {
        el.classList.add('land');
        var rc = el.getBoundingClientRect();
        spawnSparkles(rc.left + rc.width / 2, rc.top + rc.height / 2, next === 'ok' ? 'OK ✓' : 'LOW !');
      }
    }
  };

  window.fkV30ToggleCup2oz = function (cupId, el) {
    var k = 'cup2oz::' + cupId;
    var cur = opsState.stockState[k] || 'ok';
    var next = cur === 'ok' ? 'low' : 'ok';
    opsState.stockState[k] = next;
    saveState();
    if (el) {
      el.classList.toggle('ok', next === 'ok');
      el.classList.toggle('low', next === 'low');
      var stEl = el.querySelector('.vt-st');
      if (stEl) stEl.textContent = next === 'ok' ? '✓' : '!';
      var r = el.getBoundingClientRect();
      spawnSparkles(r.left + r.width / 2, r.top + r.height / 2, next === 'ok' ? 'FULL ✓' : 'LOW !');
    }
  };

  function openStationModal(key, skipDoorAnim) {
    var st = STATIONS[key];
    if (!st) return;
    if (closingTimer) { clearTimeout(closingTimer); closingTimer = null; }
    activeModalKey = key;
    var bg = ensureModal();
    var inner = document.getElementById('kumaV26ModalInner');
    var cast = COMIC_CAST[st.cast] || COMIC_CAST.ice;
    var spriteSrc = animFrame % 2 === 0 ? cast.a : cast.b;
    var prog = getStationProgress(key);
    var fMeta = FRIDGE_OPEN_META[key] || null;
    var reduced = prefersReducedMotion();
    var btnKuma = STATION_KUMA[key] || './assets/btn-kuma/btn-01-chef.webp';

    /* ── 1:1 Authentic Empty-Shelf Fridge Stage + Floating Movable Game Items + Restock Tray ── */
    var fridgeStageHtml = '';
    if (fMeta) {
      var doorHtml = fMeta.doorMode === 'lid'
        ? '<div class="kv29-door lid"><span class="kv29-door-tag">' + t('뚜껑 열기 ❄️', 'OPEN LID ❄️') + '</span></div>'
        : (fMeta.doorMode === 'single' || fMeta.doorMode === 'single-glass'
          ? '<div class="kv29-door single ' + (fMeta.doorMode === 'single-glass' ? 'glass' : '') + '"><span class="kv29-door-tag">' + t('문 열기 ❄️', 'OPEN ❄️') + '</span></div>'
          : '<div class="kv29-door l"></div><div class="kv29-door r"></div>');
      var chipsHtml = (st.stock || []).map(function (it, idx) {
        var c = fMeta.chips[idx] || { x: 50, y: 25 + (idx * 10) % 55, img: './assets/props/cup2oz-kuma.webp', ko: it.ko.slice(0, 5), en: it.en.slice(0, 7) };
        var savedPos = opsState.fridgePos && opsState.fridgePos[key + '::' + idx];
        var px = (savedPos && typeof savedPos.x === 'number') ? savedPos.x : c.x;
        var py = (savedPos && typeof savedPos.y === 'number') ? savedPos.y : c.y;
        var v = opsState.stockState[key + '::' + idx] || '';
        return '<button type="button" id="kv30-slot-' + idx + '" class="kv30-item-slot ' + v + '" data-fk-key="' + esc(key) + '" data-fk-idx="' + idx + '" style="left:' + px + '%;top:' + py + '%;animation-delay:' + (idx * 0.25) + 's;" title="' + esc(t(it.ko, it.en)) + '">' +
          '<img class="gi" src="' + (c.img || './assets/props/cup2oz-kuma.webp') + '" style="animation-delay:' + (idx * 0.35) + 's;" alt="" />' +
          '<span class="gi-lbl">' + esc(t(c.ko, c.en)) + (v === 'ok' ? ' ✓' : (v === 'low' ? ' !' : '')) + '</span>' +
        '</button>';
      }).join('');
      var trayHtml = '<div class="kv30-tray"><span class="kv30-tray-lbl">🎮<br/>' + t('채우기', 'FILL') + '</span>' +
        (st.stock || []).map(function (it, idx) {
          var c = fMeta.chips[idx] || { img: './assets/props/cup2oz-kuma.webp', ko: it.ko.slice(0, 4), en: it.en.slice(0, 5) };
          var v = opsState.stockState[key + '::' + idx] || '';
          return '<button type="button" id="kv30-tray-' + idx + '" class="kv30-tray-btn ' + (v === 'low' || !v ? 'need' : '') + '" onclick="window.fkV30FlyItemToSlot(\'' + key + '\',' + idx + ',this)">' +
            '<img src="' + (c.img || './assets/props/cup2oz-kuma.webp') + '" alt="" />' +
            '<span>' + esc(t(c.ko, c.en)) + '</span>' +
          '</button>';
        }).join('') +
      '</div>';
      var openCls = (skipDoorAnim || reduced) ? ' open' : '';
      fridgeStageHtml =
        '<div class="kv29-fridge-wrap">' +
          '<div class="kv29-fridge-stage ' + fMeta.shape + openCls + '" id="kv29FridgeStage">' +
            '<img class="kv29-fridge-img" src="' + fMeta.img + '" alt="' + esc(t(st.titleKo, st.titleEn)) + '" />' +
            '<div class="kv29-chips-layer">' + chipsHtml + '</div>' +
            '<div class="kv29-mist" aria-hidden="true"></div>' +
            doorHtml +
          '</div>' +
          trayHtml +
          '<div class="kv29-fridge-bar">' +
            '<span>' + t('✋ 드래그=이동 · 탭=체크 · 트레이=쏙!', '✋ Drag=move · Tap=status · Tray=fill') + '</span>' +
            '<span style="display:flex;gap:4px;flex-shrink:0;">' +
              '<button type="button" class="kv26-sm-btn" style="min-height:26px;font-size:10px;padding:2px 7px;" onclick="window.fkV31ResetFridgePos(\'' + key + '\')">' + t('↺ 배치초기화', '↺ Reset') + '</button>' +
              '<button type="button" class="kv26-sm-btn" style="min-height:26px;font-size:10px;padding:2px 8px;" onclick="window.fkV26CloseModal()">' + t('닫기', 'Close') + '</button>' +
            '</span>' +
          '</div>' +
        '</div>';
    }

    /* ── Visual Specialized Widgets for Every Station (Icon/Character First!) ── */
    var specialVisualHtml = '';
    if (key === 'counter_pickup') {
      specialVisualHtml = '<div class="kv27-sec-title"><span>🥫 ' + t('2oz 소스통 (탭=가득/부족)', '2oz Sauce Cups (Tap)') + '</span><span>12종</span></div>' +
        '<div class="kv30-vgrid-4">' + TWO_OZ_CUPS.map(function (c) {
          var v = opsState.stockState['cup2oz::' + c.id] || 'ok';
          return '<button type="button" class="kv30-vtile ' + v + '" onclick="window.fkV30ToggleCup2oz(\'' + c.id + '\',this)">' +
            '<span class="vt-st">' + (v === 'ok' ? '✓' : '!') + '</span>' +
            '<img src="' + c.img + '" alt="" />' +
            '<span class="vt-lbl">' + esc(t(c.ko, c.en)) + '</span>' +
          '</button>';
        }).join('') + '</div>';
    } else if (key === 'expo_sauce') {
      var expoPick = ['spicymayo', 'ranch', 'sweetchili', 'kuma', 'buffalo', 'honeymustard'];
      specialVisualHtml = '<div class="kv30-wash-flow"><span>🧼 1. ' + t('세척', 'WASH') + '</span><span>➜</span><span>🧴 2. ' + t('리필', 'REFILL') + '</span><span>✨</span></div>' +
        '<div class="kv30-vgrid-4">' + expoPick.map(function (id) {
          var c = TWO_OZ_CUPS.find(function (x) { return x.id === id; });
          var v = opsState.stockState['cup2oz::' + id] || 'ok';
          return '<button type="button" class="kv30-vtile ' + v + '" onclick="window.fkV30ToggleCup2oz(\'' + id + '\',this)">' +
            '<span class="vt-st">' + (v === 'ok' ? '✓' : '!') + '</span>' +
            '<img src="' + c.img + '" alt="" />' +
            '<span class="vt-lbl">' + esc(t(c.ko, c.en)) + '</span>' +
          '</button>';
        }).join('') +
        '<button type="button" class="kv30-vtile ' + (opsState.stockState['cup2oz::guac'] || 'ok') + '" onclick="window.fkV30ToggleCup2oz(\'guac\',this)">' +
          '<span class="vt-st">' + ((opsState.stockState['cup2oz::guac'] || 'ok') === 'ok' ? '✓' : '!') + '</span>' +
          '<img src="./assets/items/single-guac.webp" alt="" />' +
          '<span class="vt-lbl">' + esc(t('과카몰리', 'Guac')) + '</span>' +
        '</button>' +
        '<button type="button" class="kv30-vtile ' + (opsState.stockState['cup2oz::sriracha'] || 'ok') + '" onclick="window.fkV30ToggleCup2oz(\'sriracha\',this)">' +
          '<span class="vt-st">' + ((opsState.stockState['cup2oz::sriracha'] || 'ok') === 'ok' ? '✓' : '!') + '</span>' +
          '<img src="./assets/items/single-sriracha.webp" alt="" />' +
          '<span class="vt-lbl">' + esc(t('스리라차', 'Sriracha')) + '</span>' +
        '</button>' +
        '</div>';
    } else if (key === 'counter_lemonade') {
      var tks = [
        { idx: 0, ico: '🥭', ko: '망고', en: 'Mango', col: 'linear-gradient(180deg,#FDE047,#EAB308)' },
        { idx: 1, ico: '🍓', ko: '딸기', en: 'Berry', col: 'linear-gradient(180deg,#FDA4AF,#E11D48)' },
        { idx: 2, ico: '🥝', ko: '키위', en: 'Kiwi', col: 'linear-gradient(180deg,#86EFAC,#16A34A)' },
        { idx: 3, ico: '🫐', ko: '블루베리', en: 'Blue', col: 'linear-gradient(180deg,#C084FC,#7E22CE)' }
      ];
      specialVisualHtml = '<div class="kv30-tank-grid">' + tks.map(function (tk) {
        var v = opsState.stockState[key + '::' + tk.idx] || 'ok';
        var h = v === 'low' ? '26%' : '82%';
        return '<button type="button" class="kv30-tank" onclick="window.fkV29TapChip(\'' + key + '\',' + tk.idx + ')">' +
          '<div class="liq" style="height:' + h + ';background:' + tk.col + ';"></div>' +
          '<span class="t-ico">' + tk.ico + '</span>' +
          '<span class="t-txt">' + esc(t(tk.ko, tk.en)) + (v === 'low' ? ' !' : ' ✓') + '</span>' +
        '</button>';
      }).join('') + '</div>';
    } else if (key === 'hood_fryers') {
      var gauges = [
        { idx: 0, ico: '🌭', num: '350°F', ko: '#1 핫도그', en: '#1 Dogs' },
        { idx: 1, ico: '🍟', num: '375°F', ko: '#2 감튀', en: '#2 Fries' },
        { idx: 2, ico: '🍗', num: '375°F', ko: '#3 치킨', en: '#3 Chkn' },
        { idx: 3, ico: '🍳', num: '325°F', ko: '철판', en: 'Griddle' },
        { idx: 4, ico: '♨️', num: 'STEAM', ko: '4구스팀', en: 'Steam' },
        { idx: 5, ico: '💧', num: '#3+물', ko: '워머', en: 'Warmer' }
      ];
      specialVisualHtml = '<div class="kv30-temp-grid">' + gauges.map(function (g) {
        var v = opsState.stockState[key + '::' + g.idx] || '';
        return '<button type="button" class="kv30-gauge ' + (v === 'ok' ? 'ok' : '') + '" onclick="window.fkV29TapChip(\'' + key + '\',' + g.idx + ')">' +
          '<span style="font-size:20px;">' + g.ico + '</span>' +
          '<span class="g-num">' + g.num + '</span>' +
          '<span class="g-lbl">' + esc(t(g.ko, g.en)) + (v === 'ok' ? ' ✓' : '') + '</span>' +
        '</button>';
      }).join('') + '</div>';
    } else if (st.iconGrid) {
      var recHtml = st.recipeNoteKo
        ? '<div class="kv33-recipe-note">' + esc(t(st.recipeNoteKo, st.recipeNoteEn)) + '</div>'
        : '';
      specialVisualHtml = recHtml +
        '<div class="kv27-sec-title"><span>✨ ' + t('싱글 아이템 (탭 = ✓/! · 재고 자동연동)', 'Tap Single Icons (Auto-Sync Inventory)') + '</span><span>' + (st.stock || []).length + '종</span></div>' +
        '<div class="kv30-vgrid-4">' + (st.stock || []).map(function (it, idx) {
          var v = opsState.stockState[key + '::' + idx] || '';
          return '<button type="button" class="kv30-vtile ' + v + '" onclick="window.fkV29TapChip(\'' + key + '\',' + idx + ')">' +
            '<span class="vt-st">' + (v === 'ok' ? '✓' : (v === 'low' ? '!' : '')) + '</span>' +
            '<img src="' + (it.img || './assets/props/cup2oz-kuma.webp') + '" alt="" />' +
            '<span class="vt-lbl">' + esc(t(it.ko, it.en)) + '</span>' +
          '</button>';
        }).join('') + '</div>';
    } else if (!fMeta && !st.restroomScene && !st.showSwitches && !st.showColors) {
      // Visual icon tile grid for POS / Kiosk / Ice / Oolong / Water / Hall
      var hallCtrlHtml = '';
      if (key === 'foh_hall') {
        var bSt = (window.fkV30 && window.fkV30.getBlindState) ? window.fkV30.getBlindState() : { 1: false, 2: false, 3: false };
        var dSt = (window.fkV30 && window.fkV30.getDoorState) ? window.fkV30.getDoorState() : { front: true, side: false };
        hallCtrlHtml =
          '<div class="kv27-sec-title"><span>🪟 ' + t('블라인드 3개 (탭 = 내림/올림)', '3 Window Blinds (Tap)') + '</span></div>' +
          '<div class="kv33-ctrl-grid">' + [1, 2, 3].map(function (n) {
            var dn = !!bSt[n];
            return '<button type="button" class="kv33-ctrl-btn ' + (dn ? 'on' : '') + '" onclick="window.fkV33ToggleBlind(' + n + ')">' +
              '<span>' + (dn ? '🪟↓' : '☀️↑') + '</span><span>#' + n + ' ' + (dn ? t('내림', 'Down') : t('올림', 'Up')) + '</span></button>';
          }).join('') + '</div>' +
          '<div class="kv27-sec-title"><span>🚪 ' + t('출입문 잠금 (2곳)', '2 Lockable Doors') + '</span></div>' +
          '<div class="kv33-ctrl-grid two">' +
            '<button type="button" class="kv33-ctrl-btn ' + (dSt.front ? 'ok' : 'warn') + '" onclick="window.fkV33ToggleDoor(\'front\')"><span>' + (dSt.front ? '🔓 OPEN' : '🔒 LOCKED') + '</span><span>' + t('정문 (Main)', 'Front Door') + '</span></button>' +
            '<button type="button" class="kv33-ctrl-btn ' + (dSt.side ? 'ok' : 'warn') + '" onclick="window.fkV33ToggleDoor(\'side\')"><span>' + (dSt.side ? '🔒 LOCKED ✓' : '🔓 락하세요!') + '</span><span>' + t('소파 옆 EXIT', 'Side EXIT') + '</span></button>' +
          '</div>';
      }
      var quickIcons = ['💻','📅','🖨️','📶','📱','🧊','🍵','💧','🥤','🧻','🔔','⚡'];
      specialVisualHtml = hallCtrlHtml + '<div class="kv30-visual-grid">' + (st.stock || []).map(function (it, idx) {
        var v = opsState.stockState[key + '::' + idx] || '';
        var shortTxt = t(it.ko, it.en).split('(')[0].trim().slice(0, 11);
        return '<button type="button" class="kv30-vtile ' + v + '" onclick="window.fkV29TapChip(\'' + key + '\',' + idx + ')">' +
          '<span class="vt-st">' + (v === 'ok' ? '✓' : (v === 'low' ? '!' : '')) + '</span>' +
          '<span class="vt-ico">' + quickIcons[idx % quickIcons.length] + '</span>' +
          '<span class="vt-lbl">' + esc(shortTxt) + '</span>' +
        '</button>';
      }).join('') + '</div>';
    }

    var restroomHtml = '';
    if (st.restroomScene) {
      var pinsHtml = RESTROOM_PINS.map(function (p) {
        var stCls = '';
        if (p.kind === 'stock') stCls = opsState.stockState[key + '::' + p.idx] || '';
        else stCls = opsState.checkState[key + '::' + p.idx] ? 'ok' : '';
        var handler = p.kind === 'stock'
          ? 'window.fkV29TapChip(\'' + key + '\',' + p.idx + ')'
          : 'window.fkV27ToggleCheck(\'' + key + '\',' + p.idx + ')';
        return '<button type="button" class="kv29-wc-pin ' + stCls + '" style="left:' + p.x + '%;top:' + p.y + '%;" onclick="' + handler + '">' + esc(t(p.ko, p.en)) + (stCls === 'ok' ? ' ✓' : (stCls === 'low' ? ' !' : '')) + '</button>';
      }).join('');
      restroomHtml =
        '<div class="kv29-wc-stage">' +
          '<img src="' + st.restroomScene + '" alt="' + esc(t(st.titleKo, st.titleEn)) + '" />' +
          pinsHtml +
        '</div>' +
        '<div class="kv29-fridge-bar" style="margin-bottom:4px;"><span>' + t('📍 타월(왼) · 핸드솝(오른) · 핀 탭=체크', '📍 Towels(L) · Soap(R) · Tap pins') + '</span></div>' +
        '<div class="kv33-ooo-card">' +
          '<img src="./assets/items/single-out-of-order.webp" alt="OUT OF ORDER" />' +
          '<div style="font-size:11px;font-weight:900;line-height:1.3;">' +
            '<div>🚫 ' + t('고장난 여자화장실 (OUT OF ORDER)', 'Broken Women\'s WC (OUT OF ORDER)') + '</div>' +
            '<div style="font-size:9.5px;color:#7F1D1D;margin-top:2px;">' + t('출입 금지 · 문 앞 Karat 컵 박스 보관 중', 'Closed · Karat cup storage box placed outside') + '</div>' +
          '</div>' +
        '</div>';
    }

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

    var switchHtml = '';
    if (st.showSwitches) {
      var osState = (window.fkV30 && window.fkV30.getOpenSignState) ? window.fkV30.getOpenSignState() : { 1: true, 2: true, 3: true };
      var dSt2 = (window.fkV30 && window.fkV30.getDoorState) ? window.fkV30.getDoorState() : { front: true, side: false };
      var bSt2 = (window.fkV30 && window.fkV30.getBlindState) ? window.fkV30.getBlindState() : { 1: false, 2: false, 3: false };
      var openTiles = [
        { num: 1, ko: '정면 좌창', en: 'Front-L' },
        { num: 2, ko: '정면 우창', en: 'Front-R' },
        { num: 3, ko: '서쪽 옆창', en: 'West Side' }
      ].map(function (o) {
        var isOn = osState[o.num] !== false;
        var ico = isOn ? './assets/items/single-open-on.webp' : './assets/items/single-open-off.webp';
        return '<button type="button" class="kv31-open-tile ' + (isOn ? 'on' : '') + '" onclick="window.fkV31ToggleOpenSign(' + o.num + ')">' +
          '<img class="o-ico" src="' + ico + '" alt="OPEN" />' +
          '<span class="o-led">' + (isOn ? '🟡 ON' : 'OFF') + '</span>' +
          '<span>#' + o.num + ' ' + esc(t(o.ko, o.en)) + '</span>' +
        '</button>';
      }).join('');
      switchHtml =
        '<div class="kv27-sec-title"><span>🟡 ' + t('매장 OPEN 사인 3개 (노란 LED · 탭 ON/OFF)', '3 Yellow OPEN Signs (Tap ON/OFF)') + '</span></div>' +
        '<div class="kv31-open-grid">' + openTiles + '</div>' +
        '<div class="kv27-sec-title"><span>🚪 ' + t('출입문 잠금 체크', 'Door Locks') + '</span></div>' +
        '<div class="kv33-ctrl-grid two">' +
          '<button type="button" class="kv33-ctrl-btn ' + (dSt2.front ? 'ok' : 'warn') + '" onclick="window.fkV33ToggleDoor(\'front\')"><span>' + (dSt2.front ? '🔓 OPEN' : '🔒 LOCKED') + '</span><span>' + t('정문 (Main)', 'Front Door') + '</span></button>' +
          '<button type="button" class="kv33-ctrl-btn ' + (dSt2.side ? 'ok' : 'warn') + '" onclick="window.fkV33ToggleDoor(\'side\')"><span>' + (dSt2.side ? '🔒 LOCKED ✓' : '🔓 락하세요!') + '</span><span>' + t('소파 옆 EXIT', 'Side EXIT') + '</span></button>' +
        '</div>' +
        '<div class="kv27-sec-title"><span>🪟 ' + t('창문 블라인드 3개', '3 Window Blinds') + '</span></div>' +
        '<div class="kv33-ctrl-grid">' + [1, 2, 3].map(function (n) {
          var dn = !!bSt2[n];
          return '<button type="button" class="kv33-ctrl-btn ' + (dn ? 'on' : '') + '" onclick="window.fkV33ToggleBlind(' + n + ')">' +
            '<span>' + (dn ? '🪟↓' : '☀️↑') + '</span><span>#' + n + ' ' + (dn ? t('내림', 'Down') : t('올림', 'Up')) + '</span></button>';
        }).join('') + '</div>' +
        '<div class="kv26-sw-diagram">' +
          '<div class="kv26-sw-cell">⬇️ ' + t('좌상단 OFF', 'Top-L OFF') + '</div>' +
          '<div class="kv26-sw-cell keep-on" style="grid-column:span 2;">⬆️ ' + t('우상단 ON! (-$3)', 'TOP-R ON! (-$3)') + '</div>' +
          '<div class="kv26-sw-cell">⬇️ ' + t('하단1 OFF', 'Bot1 OFF') + '</div>' +
          '<div class="kv26-sw-cell">⬇️ ' + t('하단2 OFF', 'Bot2 OFF') + '</div>' +
          '<div class="kv26-sw-cell">⬇️ ' + t('하단3 OFF', 'Bot3 OFF') + '</div>' +
        '</div>' +
        '<div class="kv30-vgrid-4">' +
          '<div class="kv30-vtile ok"><span class="vt-ico">🌡️</span><span class="vt-lbl">72°F AUTO</span></div>' +
          '<div class="kv30-vtile"><img src="./assets/items/single-breaker-box.webp" alt="" /><span class="vt-lbl">' + t('두꺼비집', 'Breaker') + '</span></div>' +
          '<div class="kv30-vtile"><span class="vt-ico">🟥</span><span class="vt-lbl">' + t('주방 걸레', 'Kit Mop') + '</span></div>' +
          '<div class="kv30-vtile"><span class="vt-ico">🟦</span><span class="vt-lbl">' + t('홀 걸레', 'Hall Mop') + '</span></div>' +
        '</div>';
    }

    // Collapse text checklists inside sleek <details> drawer by default!
    var stockList = st.stock || [];
    var stockHtml = stockList.length ? (
      '<div class="kv27-sec-title"><span>📦 ' + t('보관 스탁', 'Stock') + '</span><span>' + prog.stockDone + '/' + prog.stockTotal + (prog.low ? ' · !' + prog.low : '') + '</span></div>' +
      '<div class="kv27-list">' +
        stockList.map(function (it, idx) {
          var v = opsState.stockState[key + '::' + idx] || '';
          return '<div class="kv27-stock-row ' + v + '" id="kv29-sr-' + idx + '">' +
            '<span class="kv27-stock-lbl">' + esc(t(it.ko, it.en)) + '</span>' +
            '<span class="kv27-sbtns">' +
              '<button type="button" class="kv27-sbtn ok ' + (v === 'ok' ? 'active' : '') + '" onclick="window.fkV27SetStock(\'' + key + '\',' + idx + ',\'ok\')">✓</button>' +
              '<button type="button" class="kv27-sbtn low ' + (v === 'low' ? 'active' : '') + '" onclick="window.fkV27SetStock(\'' + key + '\',' + idx + ',\'low\')">!</button>' +
            '</span>' +
          '</div>';
        }).join('') +
      '</div>'
    ) : '';

    var checks = st.checks || [];
    var checksHtml = checks.length ? (
      '<div class="kv27-sec-title"><span>✅ ' + t('체크리스트', 'Checklist') + '</span></div>' +
      '<div class="kv27-list">' +
        checks.map(function (ch, idx) {
          var done = !!opsState.checkState[key + '::' + idx];
          return '<button type="button" class="kv27-chk-row ' + (done ? 'done' : '') + '" onclick="window.fkV27ToggleCheck(\'' + key + '\',' + idx + ')">' +
            '<span class="kv27-chk-box">' + (done ? '✓' : '') + '</span>' +
            '<span>' + esc(t(ch.ko, ch.en)) + '</span>' +
          '</button>';
        }).join('') +
      '</div>'
    ) : '';

    var detailsDrawer = (stockHtml || checksHtml)
      ? '<details class="kv30-details"><summary><span>📋 ' + t('상세 목록 · 체크리스트', 'Details & SOP List') + '</span><span>' + prog.done + '/' + prog.total + ' ▾</span></summary>' + stockHtml + checksHtml + '</details>'
      : '';

    var extraBtns = '';
    if (st.timerAction === 'boba') extraBtns += '<button type="button" class="kv26-sm-btn primary" onclick="window.fkV26StartTimer(\'boba\')">⏱️ ' + t('4h 보바', '4h Boba') + '</button>';
    if (st.timerAction === 'dough') extraBtns += '<button type="button" class="kv26-sm-btn primary" onclick="window.fkV26StartTimer(\'dough\')">⏱️ ' + t('2h 도우', '2h Dough') + '</button>';
    if (st.calendarAction) extraBtns += '<button type="button" class="kv26-sm-btn primary" onclick="window.fkV26PostQuick(4);window.fkV26CloseModal();">📅 ' + t('달력OK', 'Calendar') + '</button>';
    if (st.kioskToggles) {
      extraBtns += '<button type="button" class="kv26-sm-btn" onclick="if(typeof cycleHallStation===\'function\'){cycleHallStation(\'kiosk\');window.fkV26OpenStation(\'counter_kiosks\');}">📱 K1</button>';
      extraBtns += '<button type="button" class="kv26-sm-btn" onclick="if(typeof cycleHallStation===\'function\'){cycleHallStation(\'kiosk2\');window.fkV26OpenStation(\'counter_kiosks\');}">📱 K2</button>';
    }
    if (st.leakButton) extraBtns += '<button type="button" class="kv26-sm-btn" style="background:#FEE2E2;color:#991B1B;border-color:#DC2626;" onclick="window.fkV26PostQuick(7);window.fkV26CloseModal();">🚨 ' + t('누수신고', 'Leak!') + '</button>';
    if (prog.low > 0) extraBtns += '<button type="button" class="kv26-sm-btn primary" onclick="window.fkV27PostLowItems(\'' + key + '\')">📣 ' + prog.low + ' LOW</button>';

    var hubHtml = '';
    if (st.isHub) {
      var hubItems = [
        { k: 'fridge_drink',       img: './assets/equip/fridge-drink.webp',      ko: '음료 쇼케이스', en: 'Drink Fridge' },
        { k: 'fridge_boba',        img: './assets/equip/fridge-boba.webp',       ko: '보바 냉장고',   en: 'Boba Cooler' },
        { k: 'fridge_prep',        img: './assets/equip/fridge-prep-true.webp',  ko: '트루 프렙대',   en: 'True Prep' },
        { k: 'fridge_reachin',     img: './assets/equip/fridge-reachin.webp',    ko: '대형 냉장고',   en: 'Reach-In' },
        { k: 'fridge_freezer',     img: './assets/equip/freezer-reachin.webp',   ko: '스텐 냉동고',   en: 'Freezer' },
        { k: 'fridge_chest',       img: './assets/equip/freezer-chest.webp',     ko: '화이트 냉동',   en: 'Chest Frz' },
        { k: 'cart_boba_supplies', img: './assets/items/single-boba-cup.webp',   ko: '보바·포장(20)', en: 'Boba·Pack' },
        { k: 'kit_dry_mixer',      img: './assets/items/single-frying-oil.webp', ko: '드라이·오일',   en: 'Dry·Oil' },
        { k: 'kit_utensils',       img: './assets/items/single-scissors.webp',   ko: '주방도구(12)',  en: 'Tools(12)' }
      ];
      hubHtml = '<div class="kv27-sec-title"><span>✨ ' + t('원하는 냉장고·장비를 탭하세요', 'Tap any Fridge or Supply Station') + '</span><span>9곳</span></div>' +
        '<div class="kv30-visual-grid">' + hubItems.map(function (hi) {
          var hp = getStationProgress(hi.k);
          var cls = hp.low > 0 ? 'low' : (hp.total > 0 && hp.done === hp.total ? 'ok' : '');
          var stTxt = hp.low > 0 ? ('!' + hp.low) : (hp.stockDone + '/' + hp.stockTotal);
          return '<button type="button" class="kv30-vtile ' + cls + '" onclick="window.fkV26OpenStation(\'' + hi.k + '\')">' +
            '<span class="vt-st">' + esc(stTxt) + '</span>' +
            '<img src="' + hi.img + '" alt="" />' +
            '<span class="vt-lbl">' + esc(t(hi.ko, hi.en)) + '</span>' +
          '</button>';
        }).join('') + '</div>';
    }

    var receiptBannerHtml = (key === 'counter_kiosks') ? (
      '<div class="kv34-receipt-banner">' +
        '<span class="rb-ico">🧾</span>' +
        '<div style="font-size:11px;font-weight:900;line-height:1.35;">' +
          '<div style="color:#FEF08A;">' + t('영수증 꼭 챙기세요! 🐻🔥', 'GRAB YOUR RECEIPT! 🐻🔥') + '</div>' +
          '<div style="font-size:10px;color:#FFEDD5;margin-top:2px;">' + t('안 챙기면 배고픈 불곰 쿠마가 몰래 먹어버림! 주문번호 확인 필수!', 'Don\'t leave it behind — hungry Kuma eats unclaimed receipts! Check your order #!') + '</div>' +
        '</div>' +
      '</div>'
    ) : '';

    var heroHtml = '<div class="kv30-kuma-head">' +
      '<img class="bk" src="' + btnKuma + '" alt="" />' +
      '<div style="flex:1;min-width:0;">' +
        '<div style="font-size:10px;font-weight:900;color:#67E8F9;letter-spacing:.02em;">' + esc(t(st.badgeKo, st.badgeEn)) + (prog.total ? (' · ' + prog.done + '/' + prog.total) : '') + '</div>' +
        '<div style="font-size:11px;font-weight:900;color:#FEF9C3;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(t(cast.bubbleKo, cast.bubbleEn)) + '</div>' +
      '</div>' +
      '<img src="' + spriteSrc + '" data-kv26-cast="' + cast.id + '" alt="" style="width:36px;height:36px;object-fit:contain;flex-shrink:0;" />' +
    '</div>';

    inner.innerHTML =
      '<span class="kv34-hc tl"></span><span class="kv34-hc tr"></span><span class="kv34-hc bl"></span><span class="kv34-hc br"></span>' +
      '<div style="position:relative;z-index:2;">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
        '<div style="font-size:14.5px;font-weight:900;color:#F0F9FF;text-shadow:0 0 12px rgba(34,211,238,.45);line-height:1.2;">' + esc(t(st.titleKo, st.titleEn)) + '</div>' +
        '<button type="button" class="kv26-sm-btn" onclick="window.fkV26CloseModal()" aria-label="Close">✕</button>' +
      '</div>' +
      heroHtml +
      receiptBannerHtml +
      hubHtml +
      fridgeStageHtml +
      restroomHtml +
      (st.isHub ? '' : specialVisualHtml) +
      colorsHtml +
      switchHtml +
      detailsDrawer +
      (st.isHub ? '' : (
      '<div class="kv26-m-actions">' +
        '<button type="button" class="kv26-sm-btn ok" onclick="window.fkV27CheckAllStation(\'' + key + '\')">✅ ' + t('전체 OK', 'All OK') + '</button>' +
        extraBtns +
        '<button type="button" class="kv26-sm-btn" onclick="window.fkV26CloseModal(true);if(typeof openTabById===\'function\')openTabById(\'prep\');">🥣 ' + t('프렙', 'Prep') + '</button>' +
      '</div>'
      )) +
      '</div>';

    bg.classList.add('open');
    if (fMeta) bindFridgeDrag(key);
    if (fMeta && !skipDoorAnim && !reduced) {
      setTimeout(function () {
        var stg = document.getElementById('kv29FridgeStage');
        if (stg) stg.classList.add('open');
      }, 60);
    }
  }

  /* ── v31 Single-Item Pointer Drag inside all 6 Fridges (tap <7px, drag >=7px) ── */
  function bindFridgeDrag(key) {
    var stage = document.getElementById('kv29FridgeStage');
    if (!stage) return;
    var slots = stage.querySelectorAll('.kv30-item-slot');
    slots.forEach(function (el) {
      el.addEventListener('pointerdown', function (e) {
        if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
        if (!stage.classList.contains('open')) return;
        var idx = parseInt(el.getAttribute('data-fk-idx'), 10);
        if (isNaN(idx)) return;
        var startX = e.clientX, startY = e.clientY;
        var moved = false;
        var rect = stage.getBoundingClientRect();
        var pid = e.pointerId;
        try { el.setPointerCapture(pid); } catch (err) {}

        function onMove(ev) {
          if (ev.pointerId !== pid) return;
          var dx = ev.clientX - startX, dy = ev.clientY - startY;
          if (!moved && Math.hypot(dx, dy) >= 7) {
            moved = true;
            el.classList.add('dragging');
          }
          if (moved && rect.width > 0 && rect.height > 0) {
            ev.preventDefault();
            var px = Math.round(Math.max(16, Math.min(84, ((ev.clientX - rect.left) / rect.width) * 100)) * 10) / 10;
            var py = Math.round(Math.max(18, Math.min(84, ((ev.clientY - rect.top) / rect.height) * 100)) * 10) / 10;
            el.style.left = px + '%';
            el.style.top = py + '%';
          }
        }
        function onEnd(ev) {
          if (ev.pointerId !== pid) return;
          el.removeEventListener('pointermove', onMove);
          el.removeEventListener('pointerup', onEnd);
          el.removeEventListener('pointercancel', onEnd);
          try { el.releasePointerCapture(pid); } catch (err) {}
          el.classList.remove('dragging');
          if (moved) {
            var px = parseFloat(el.style.left) || 50;
            var py = parseFloat(el.style.top) || 50;
            if (!opsState.fridgePos || typeof opsState.fridgePos !== 'object') opsState.fridgePos = {};
            opsState.fridgePos[key + '::' + idx] = { x: px, y: py };
            saveState();
            spawnSparkles(ev.clientX || startX, ev.clientY || startY, t('배치 저장 ✓', 'Saved ✓'));
          } else {
            window.fkV29TapChip(key, idx);
          }
        }
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerup', onEnd);
        el.addEventListener('pointercancel', onEnd);
      });
    });
  }

  window.fkV31ResetFridgePos = function (key) {
    if (opsState.fridgePos && typeof opsState.fridgePos === 'object') {
      Object.keys(opsState.fridgePos).forEach(function (k) {
        if (k.indexOf(key + '::') === 0) delete opsState.fridgePos[k];
      });
      saveState();
    }
    toast(t('↺ 냉장고 아이템 배치 초기화 완료', '↺ Fridge item positions reset'));
    if (activeModalKey === key) openStationModal(key, true);
  };

  window.fkV31ToggleOpenSign = function (num) {
    if (window.fkV30 && window.fkV30.toggleOpenSign) {
      window.fkV30.toggleOpenSign(num);
    }
    if (activeModalKey === 'boh_closing') openStationModal('boh_closing', true);
  };

  window.fkV33ToggleBlind = function (num) {
    if (window.fkV30 && window.fkV30.toggleBlind) {
      window.fkV30.toggleBlind(num);
    }
    if (activeModalKey === 'boh_closing' || activeModalKey === 'foh_hall') openStationModal(activeModalKey, true);
  };

  window.fkV33ToggleDoor = function (which) {
    if (window.fkV30 && window.fkV30.toggleDoorLock) {
      window.fkV30.toggleDoorLock(which);
    }
    if (activeModalKey === 'boh_closing' || activeModalKey === 'foh_hall') openStationModal(activeModalKey, true);
  };

  /* ── Render Always-Visible Compact Kitchen & 6 Fridges/Freezers Zone ── */
  function renderKitchenZone() {
    var mount = document.getElementById('kv27KitchenZone');
    if (!mount) return;

    var allTiles = KITCHEN_ROW_1.concat(KITCHEN_ROW_2);
    var sumDone = 0, sumTotal = 0, sumLow = 0;
    allTiles.forEach(function (tile) {
      var p = getStationProgress(tile.key);
      sumDone += p.done;
      sumTotal += p.total;
      sumLow += p.low;
    });

    function tileHtml(tile) {
      var p = getStationProgress(tile.key);
      var allDone = p.total > 0 && p.done === p.total && p.low === 0;
      var cls = 'kv27-ktile';
      if (tile.isFridge) cls += ' fridge';
      if (tile.warn) cls += ' warn';
      if (p.low > 0) cls += ' has-low';
      else if (allDone) cls += ' all-done';

      var badgeCls = 'kv27-k-badge';
      var badgeTxt = p.done + '/' + p.total;
      if (p.low > 0) {
        badgeCls += ' low';
        badgeTxt = '!' + p.low;
      } else if (allDone) {
        badgeCls += ' ok';
        badgeTxt = '✓';
      }

      var art = tile.icoImg
        ? '<img src="' + tile.icoImg + '" alt="' + esc(t(tile.labelKo, tile.labelEn)) + '" />'
        : '<span class="kv27-k-emoji" aria-hidden="true">' + tile.emoji + '</span>';

      var extraProp = tile.key === 'fridge_prep'
        ? '<img src="./assets/props/skewers.webp" class="kv29-skewer-prop" style="position:absolute;top:2px;left:2px;width:16px;height:16px;" alt="" />'
        : '';

      return '<button type="button" class="' + cls + '" data-kv27-tile="' + tile.key + '" onclick="window.fkV26OpenStation(\'' + tile.key + '\')" title="' + esc(t(tile.labelKo, tile.labelEn)) + '">' +
        extraProp +
        '<span class="' + badgeCls + '">' + esc(badgeTxt) + '</span>' +
        art +
        '<span class="kv27-k-name">' + esc(t(tile.labelKo, tile.labelEn)) + '</span>' +
        '<span class="kv27-k-sub">' + esc(t(tile.subKo, tile.subEn)) + '</span>' +
      '</button>';
    }

    mount.innerHTML =
      '<div class="kv27-kz-head">' +
        '<span class="kv27-kz-title">🔥 ' + t('주방 · 냉장고 6대 (문 열림 스탁 체크)', 'KITCHEN & 6 FRIDGES (Tap to Open Doors)') + ' <img src="./assets/props/skewers.webp" class="kv29-skewer-prop" alt="" /></span>' +
        '<span class="kv27-kz-count">' + (sumLow > 0 ? ('!' + sumLow + ' LOW · ') : '') + sumDone + '/' + sumTotal + '</span>' +
      '</div>' +
      '<div class="kv27-kz-row">' + KITCHEN_ROW_1.map(tileHtml).join('') + '</div>' +
      '<div class="kv27-kz-row">' + KITCHEN_ROW_2.map(tileHtml).join('') + '</div>';
  }

  /* ── Render Slim FOH Quick-Alert Strip below 4D Store Stage ── */
  function renderStoreInteriorUpgrade() {
    var oldTabs = document.getElementById('kv26FloorViewTabs');
    if (oldTabs) oldTabs.remove();
    var oldBoh = document.getElementById('kv26BohStage');
    if (oldBoh) oldBoh.remove();

    var stage = document.getElementById('kuma3DStoreStage');
    if (!stage) return;
    stage.style.display = '';

    renderKitchenZone();

    var fohStrip = document.getElementById('kv26FohStrip');
    if (!fohStrip) {
      fohStrip = document.createElement('div');
      fohStrip.id = 'kv26FohStrip';
      fohStrip.className = 'kv26-foh-strip';
      stage.insertAdjacentElement('afterend', fohStrip);
    }
    var todayKey = new Date().toISOString().slice(0, 10);
    var calOk = opsState.calendarFlippedDate === todayKey;
    fohStrip.innerHTML =
      '<button type="button" class="kv26-foh-pill" onclick="window.fkV26OpenStation(\'hub_fridges\')">🧊 ' + t('냉장고·용품', 'Fridges·Gear') + '</button>' +
      '<button type="button" class="kv26-foh-pill" onclick="window.fkV26OpenStation(\'boh_closing\')">🟡 ' + t('OPEN·문·마감', 'OPEN·Doors') + '</button>' +
      '<button type="button" class="kv26-foh-pill ' + (calOk ? 'ok' : 'alert') + '" onclick="if(typeof openTabById===\'function\')openTabById(\'orders\');">📦 ' + t('부족·발주', 'Orders') + '</button>';
  }

  /* ── Render Owner <-> Crew Prep Community Hub inside #panel-prep ── */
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
      /* Card 1: 6 Fridges & Freezers Stock Status (One-Tap Jump) */
      '<div class="kv26-card">' +
        '<div class="kv26-card-head">' +
          '<div class="kv26-card-title">🧊 ' + t('냉장·냉동고 6대 스탁 현황 (탭해서 점검)', '6 Fridges & Freezers Stock Audit') + '</div>' +
        '</div>' +
        '<div class="kv27-fridge-audit">' +
          FRIDGE_KEYS.map(function (fk) {
            var st = STATIONS[fk];
            var p = getStationProgress(fk);
            var allDone = p.total > 0 && p.done === p.total && p.low === 0;
            var cls = 'kv27-fa-btn' + (p.low > 0 ? ' has-low' : (allDone ? ' all-done' : ''));
            var shortName = {
              fridge_chest:   t('화이트냉동', 'Chest Frz'),
              fridge_freezer: t('스텐냉동고', 'Reach Frz'),
              fridge_reachin: t('대형냉장고', 'Large Fridge'),
              fridge_prep:    t('트루프렙대', 'True Prep'),
              fridge_boba:    t('보바냉장고', 'Boba Cooler'),
              fridge_drink:   t('음료냉장고', 'Drink Fridge')
            }[fk];
            return '<button type="button" class="' + cls + '" onclick="window.fkV26OpenStation(\'' + fk + '\')">' +
              '<img src="' + st.equipImg + '" alt="" />' +
              '<span class="kv27-fa-name">' + esc(shortName) + '</span>' +
              '<span class="kv27-fa-stat">' + (p.low > 0 ? ('!' + p.low + ' LOW') : (p.stockDone + '/' + p.stockTotal + ' OK')) + '</span>' +
            '</button>';
          }).join('') +
        '</div>' +
      '</div>' +

      /* Card 2: Comic Nano Banana Prep Cast */
      '<div class="kv26-card">' +
        '<div class="kv26-card-head">' +
          '<div class="kv26-card-title">🎭 ' + t('쿠마 코믹 프렙·정리 가이드', 'Comic Kuma Prep & Chore Cast') + '</div>' +
        '</div>' +
        '<div class="kv26-cast-strip">' +
          [
            ['boba_ice', 'ice'],
            ['fridge_prep', 'skewer'],
            ['expo_sauce', 'sauce'],
            ['boh_closing', 'fan'],
            ['counter_pos', 'sw'],
            ['counter_oolong', 'mop']
          ].map(function (pair) {
            var c = COMIC_CAST[pair[1]];
            return '<button type="button" class="kv26-cast-btn" onclick="window.fkV26OpenStation(\'' + pair[0] + '\')">' +
              '<img src="' + (animFrame % 2 ? c.b : c.a) + '" data-kv26-cast="' + c.id + '" alt="' + esc(t(c.nameKo, c.nameEn)) + '" />' +
              '<span>' + esc(t(c.tagKo, c.tagEn)) + '</span>' +
            '</button>';
          }).join('') +
        '</div>' +
        '<div class="kv26-ref-bar" style="margin-top:8px;">' +
          '<button type="button" class="kv26-sm-btn" onclick="window.fkV26OpenStation(\'fridge_prep\')">🎨 ' + t('6색 꼬치표', '6-Color Sticks') + '</button>' +
          '<button type="button" class="kv26-sm-btn" onclick="window.fkV26OpenStation(\'vendors_temps\')">🌡️ ' + t('온도·업체표', 'Temps·Vendors') + '</button>' +
          '<button type="button" class="kv26-sm-btn" onclick="window.fkV26OpenStation(\'counter_pos\')">🖨️ ' + t('POS·Wi-Fi', 'POS·Wi-Fi') + '</button>' +
        '</div>' +
      '</div>' +

      /* Card 3: Owner <-> Crew Prep Community Feed */
      '<div class="kv26-card">' +
        '<div class="kv26-card-head">' +
          '<div class="kv26-card-title">💬 ' + t('오너 ↔ 크루 프렙 커뮤니티', 'Owner ↔ Crew Prep Community') + '</div>' +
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
          '<input type="text" id="kv26FeedInput" placeholder="' + esc(t('프렙 필요 품목, 날짜 라벨, 인수인계 메모...', 'Post prep note, low item, or shift handoff...')) + '" onkeydown="if(event.key===\'Enter\')window.fkV26PostCustom()" />' +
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

      /* Card 4: Live 4-Hr Boba & 2-Hr Dough Timers + Dynamic Weekday/Weekend Par */
      '<div class="kv26-card">' +
        '<div class="kv26-card-head">' +
          '<div class="kv26-card-title">⏱️ ' + t('실시간 배치 타이머 & 요일별 적정량(Par)', 'Live Timers & Dynamic Par') + '</div>' +
          '<div class="kv26-par-toggle">' +
            '<button type="button" class="' + (!isWe ? 'active' : '') + '" onclick="window.fkV26SetParMode(\'weekday\')">' + t('평일', 'Weekday') + '</button>' +
            '<button type="button" class="' + (isWe ? 'active' : '') + '" onclick="window.fkV26SetParMode(\'weekend\')">' + t('주말', 'Weekend') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="kv26-timers" style="margin-bottom:10px;">' +
          '<div class="kv26-timer-box ' + (bobaCd && bobaCd.over ? 'over' : '') + '">' +
            '<div class="kv26-timer-lbl">🧋 ' + t('4시간 보바·음료 타이머', '4-Hr Boba Timer') + '</div>' +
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

      /* Card 5: 2-Step "Wash Before Refill" Hygiene Audit */
      '<div class="kv26-card">' +
        '<div class="kv26-card-head">' +
          '<div class="kv26-card-title">🧴 ' + t('2단계 위생 체크: 세척 후 리필 인증', '2-Step: Wash BEFORE Refill') + '</div>' +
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
  window.fkV26OpenStation = openStationModal;
  window.fkV26CloseModal = closeStationModal;
  window.fkV26GetProgress = getStationProgress;

  window.fkV27SetStock = function (key, idx, val) {
    var sk = key + '::' + idx;
    if (opsState.stockState[sk] === val) delete opsState.stockState[sk];
    else {
      opsState.stockState[sk] = val;
      syncInvFromStock(key, idx, val);
    }
    saveState();
    renderKitchenZone();
    renderPrepCommunity();
    if (window.fkV30 && window.fkV30.refresh3D) window.fkV30.refresh3D();
    if (activeModalKey === key) openStationModal(key, true);
  };

  window.fkV27ToggleCheck = function (key, idx) {
    var ck = key + '::' + idx;
    opsState.checkState[ck] = !opsState.checkState[ck];
    saveState();
    renderKitchenZone();
    renderPrepCommunity();
    if (activeModalKey === key) openStationModal(key, true);
  };

  window.fkV27CheckAllStation = function (key) {
    var st = STATIONS[key];
    if (!st) return;
    (st.stock || []).forEach(function (_, i) { opsState.stockState[key + '::' + i] = 'ok'; });
    (st.checks || []).forEach(function (_, j) { opsState.checkState[key + '::' + j] = true; });
    if (key === 'counter_pos') {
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
    toast(t('✅ 전체 확인 & 프렙 피드 공유 완료!', '✅ All checked & posted to Prep Feed!'));
  };

  window.fkV27PostLowItems = function (key) {
    var st = STATIONS[key];
    if (!st) return;
    var lowsEn = [], lowsKo = [];
    (st.stock || []).forEach(function (it, i) {
      if (opsState.stockState[key + '::' + i] === 'low') {
        lowsEn.push(it.en);
        lowsKo.push(it.ko);
      }
    });
    if (!lowsEn.length) return;
    opsState.feed.unshift({
      id: 'low-' + Date.now(),
      role: opsState.postRole,
      author: opsState.postRole === 'crew' ? 'Crew' : 'Owner',
      at: Date.now(),
      textEn: '⚠️ LOW in ' + st.titleEn + ': ' + lowsEn.join(', '),
      textKo: '⚠️ 부족 [' + st.titleKo + ']: ' + lowsKo.join(', '),
      ack: false,
      urgent: true
    });
    opsState.feed = opsState.feed.slice(0, 30);
    saveState();
    closeStationModal();
    renderPrepCommunity();
    toast(t('📣 부족 품목을 프렙 커뮤니티에 올렸습니다!', '📣 Low stock items posted to Prep Community!'));
  };

  window.fkV26SetParMode = function (mode) {
    opsState.parMode = (mode === 'weekend') ? 'weekend' : 'weekday';
    saveState();
    renderPrepCommunity();
    renderKitchenZone();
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
    if (activeModalKey) openStationModal(activeModalKey, true);
  };

  /* ── Animate Nano Banana 2-Frame Comic Kuma Sprites + Tick Live Timers ── */
  setInterval(function () {
    animFrame = (animFrame + 1) % 2;
    document.querySelectorAll('img[data-kv26-cast]').forEach(function (img) {
      var k = img.getAttribute('data-kv26-cast');
      var c = COMIC_CAST[k];
      if (!c) return;
      img.src = animFrame === 0 ? c.a : c.b;
    });
  }, 680);

  setInterval(function () {
    var bEl = document.getElementById('kv26BobaTimerVal');
    var dEl = document.getElementById('kv26DoughTimerVal');
    var bCd = fmtCountdown(opsState.bobaTimerEnd);
    var dCd = fmtCountdown(opsState.doughTimerEnd);
    if (bEl && bCd) bEl.textContent = bCd.text;
    if (dEl && dCd) dEl.textContent = dCd.text;
  }, 1000);

  /* ── Non-Destructive Hook into Existing Renderers ── */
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
