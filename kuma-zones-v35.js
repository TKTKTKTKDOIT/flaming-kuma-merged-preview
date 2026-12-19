/* Flaming Kuma #3 — v35: 3-Zone 2.5D Real-Store Blueprint Studio + Emoji-First Office Hub */
(function () {
  'use strict';

  var LS_POS = 'fk_v35_pos_v1';
  var LS_DEF = 'fk_v35_owner_default_v1';
  var LS_STOCK = 'fk_v35_item_stock_v1';
  var LS_TOGGLE = 'fk_v35_toggles_v1';
  var LS_OFFICE_DOC = 'fk_v35_office_docs_v1';
  var LS_OFFICE_TASK = 'fk_v35_office_tasks_v1';
  var LS_OFFICE_NOTE = 'fk_v35_office_notes_v1';

  var st = {
    tab: 'hall',       // 'hall' | 'counter' | 'kitchen' | 'office'
    mode3d: false,
    moveMode: false,
    showRef: false,
    officeFreq: 'daily',
    openDocId: null,
    openItemId: null,
    pos: {},
    defPos: {},
    stock: {},         // itemId -> 'ok' | 'low' | 'order'
    toggles: {
      open1: true, open2: true, open3: true,
      blind1: false, blind2: false, blind3: false,
      doorFront: true, doorSide: false
    },
    officeDocs: {},
    officeTasks: {},
    officeNotes: {},
    mounted: false
  };

  function isEn() {
    try { return (localStorage.getItem('fk_lang') || localStorage.getItem('lang') || 'ko') === 'en'; } catch (e) { return false; }
  }
  function tr(ko, en) { return isEn() ? en : ko; }
  function loadJSON(k, fb) {
    try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; }
  }
  function saveJSON(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }

  function initStorage() {
    st.defPos = loadJSON(LS_DEF, {});
    st.pos = loadJSON(LS_POS, {});
    st.stock = loadJSON(LS_STOCK, {});
    var tg = loadJSON(LS_TOGGLE, null);
    if (tg) st.toggles = Object.assign(st.toggles, tg);
    st.officeDocs = loadJSON(LS_OFFICE_DOC, {
      util_elec: 'ok', util_gas: 'ok', util_water: 'ok', util_net: 'ok', util_pos: 'ok',
      lease_main: 'ok', ins_bop: 'ok', ins_wc: 'ok', ins_coi: 'warn',
      health_permit: 'ok', health_inspect: 'ok', tax_sales: 'warn', hr_payroll: 'ok'
    });
    st.officeTasks = loadJSON(LS_OFFICE_TASK, {});
    st.officeNotes = loadJSON(LS_OFFICE_NOTE, {});
  }

  /* ================= 3-ZONE 1:1 REAL STORE ITEM DEFINITIONS ================= */
  var ZONES = {
    hall: {
      icon: '🪑', ko: '매장홀', en: 'Hall',
      refImg: './assets/ref/ref-hall.webp',
      refCapKo: '📹 실제 매장홀 영상 (정문·홀 테이블·사이드문·화장실)',
      refCapEn: '📹 Real Dining Hall Video Frames',
      areas: [
        { x: 3, y: 3, w: 94, h: 12, label: '🪟 전면창 · OPEN · 블라인드', labelEn: '🪟 Front Glass · OPEN · Blinds', cls: 'glass' },
        { x: 24, y: 17, w: 56, h: 15, label: '🧾 키오스크 · 픽업 라인', labelEn: '🧾 Kiosk & Pickup Line', cls: 'counter' },
        { x: 36, y: 34, w: 61, h: 50, label: '🪑 손님 테이블 10개 · 28석', labelEn: '🪑 10 Tables · 28 Seats', cls: 'hall' },
        { x: 3, y: 34, w: 30, h: 32, label: '🛋️ 소파 · 사이드문 · 복도', labelEn: '🛋️ Sofa · Exit · Corridor', cls: 'corridor' },
        { x: 3, y: 68, w: 30, h: 29, label: '🚻 화장실 (1정상 / 2고장)', labelEn: '🚻 Restrooms (1 OK / 2 Out)', cls: 'wc' }
      ],
      items: [
        { id: 'h_open1', x: 16, y: 9, img: './assets/items/v35-open-neon.webp', ko: 'OPEN #1', en: 'OPEN #1', toggle: 'open1', sz: 42 },
        { id: 'h_open2', x: 50, y: 9, img: './assets/items/v35-open-neon.webp', ko: 'OPEN #2', en: 'OPEN #2', toggle: 'open2', sz: 42 },
        { id: 'h_open3', x: 84, y: 9, img: './assets/items/v35-open-neon.webp', ko: 'OPEN #3', en: 'OPEN #3', toggle: 'open3', sz: 42 },
        { id: 'h_blind1', x: 32, y: 9, img: './assets/items/v35-blinds.webp', ko: '블라인드1', en: 'Blind 1', toggle: 'blind1', sz: 36 },
        { id: 'h_blind2', x: 67, y: 9, img: './assets/items/v35-blinds.webp', ko: '블라인드2', en: 'Blind 2', toggle: 'blind2', sz: 36 },
        { id: 'h_door_front', x: 8, y: 23, img: './assets/items/v35-door-lock.webp', ko: '정문', en: 'Front Door', toggle: 'doorFront', sz: 46 },
        { id: 'h_kiosk1', x: 36, y: 24, img: './assets/items/v35-kiosk-receipt.webp', ko: '키오스크1', en: 'Kiosk #1', badge: '🧾영수증!', station: 'counter_kiosks', sz: 50 },
        { id: 'h_lem_view', x: 52, y: 24, img: './assets/items/v35-lemonade4.webp', ko: '레몬에이드', en: 'Lemonade', station: 'counter_lemonade', sz: 48 },
        { id: 'h_kiosk2', x: 68, y: 24, img: './assets/items/v35-kiosk-receipt.webp', ko: '키오스크2', en: 'Kiosk #2', badge: '🧾영수증!', station: 'counter_kiosks', sz: 50 },
        { id: 'h_boxwood', x: 88, y: 40, img: './assets/items/v35-boxwood-shelf.webp', ko: '잔디벽·선반', en: 'Boxwood Wall', sz: 52 },
        { id: 'h_tbl1', x: 48, y: 44, emoji: '🪑', ko: '테이블 1~3', en: 'Tables 1-3', sub: '10석', sz: 44 },
        { id: 'h_tbl2', x: 68, y: 44, emoji: '🪑', ko: '테이블 4~6', en: 'Tables 4-6', sub: '8석', sz: 44 },
        { id: 'h_tbl3', x: 52, y: 64, emoji: '🐻', ko: '쿠마 카펫', en: 'Kuma Rug', sub: '중앙홀', sz: 46 },
        { id: 'h_tbl4', x: 76, y: 64, emoji: '🪑', ko: '테이블 7~10', en: 'Tables 7-10', sub: '10석', sz: 46 },
        { id: 'h_skyline', x: 66, y: 80, emoji: '🏙️', ko: '시카고 벽', en: 'Skyline Wall', sz: 40 },
        { id: 'h_door_side', x: 10, y: 41, img: './assets/items/v35-door-lock.webp', ko: '사이드문', en: 'Exit Door', toggle: 'doorSide', sz: 44 },
        { id: 'h_trash', x: 25, y: 41, img: './assets/items/v35-trash-thankyou.webp', ko: 'THANK YOU', en: 'Trash Bin', sz: 42 },
        { id: 'h_sofa', x: 13, y: 56, img: './assets/items/v35-sofa.webp', ko: '소파', en: 'Sofa', sz: 48 },
        { id: 'h_corridor_box', x: 27, y: 57, img: './assets/items/single-togo-box.webp', ko: '복도박스', en: 'Hall Boxes', sz: 38 },
        { id: 'h_wc_mirror', x: 10, y: 77, img: './assets/items/v35-guitar-mirror.webp', ko: '1번 거울', en: 'WC Mirror', station: 'restroom', sz: 44 },
        { id: 'h_wc_baby', x: 24, y: 76, img: './assets/items/v35-baby-changer.webp', ko: '기저귀대', en: 'Baby Table', station: 'restroom', sz: 40 },
        { id: 'h_wc_towel', x: 10, y: 90, img: './assets/items/v35-paper-towel.webp', ko: '페이퍼타월', en: 'Paper Towel', station: 'restroom', sz: 40 },
        { id: 'h_wc_broken', x: 24, y: 90, img: './assets/items/single-out-of-order.webp', ko: '2번 고장', en: 'WC #2 Out', station: 'restroom', sz: 42 }
      ]
    },
    counter: {
      icon: '🧋', ko: '카운터', en: 'Counter',
      refImg: './assets/ref/ref-counter.webp',
      refCapKo: '📹 실제 홀·카운터 영상 (POS·4구 레몬에이드·제빙기)',
      refCapEn: '📹 Real FOH Counter Video Frames',
      areas: [
        { x: 3, y: 3, w: 94, h: 19, label: '📺 상단 메뉴TV 3대 · FLAMING KUMA 네온', labelEn: '📺 3 Menu TVs · Neon Wall', cls: 'wall' },
        { x: 3, y: 24, w: 94, h: 25, label: '🧋 앞 카운터: POS → 키오스크1 → 4구레몬 → 키오스크2 → 우롱티', labelEn: '🧋 Front Counter Line (L→R)', cls: 'counter' },
        { x: 3, y: 51, w: 94, h: 26, label: '🧊 안쪽 직원 작업대 (제빙기 · 보바/음료냉장고 · 시럽/파우더)', labelEn: '🧊 Staff Bar (Ice · Fridges · Syrups)', cls: 'bar' },
        { x: 3, y: 79, w: 94, h: 18, label: '📦 컵·빨대·2oz/3oz 소스컵 · 설탕통 · 프라이오일', labelEn: '📦 Cups · Sauce Cups · Sugar · Oil', cls: 'supply' }
      ],
      items: [
        { id: 'c_tv1', x: 16, y: 14, emoji: '📺', ko: '메뉴TV 1', en: 'Menu TV 1', sz: 38 },
        { id: 'c_tv2', x: 39, y: 14, emoji: '📺', ko: '메뉴TV 2', en: 'Menu TV 2', sz: 38 },
        { id: 'c_neon', x: 62, y: 14, emoji: '🔥', ko: '쿠마 네온', en: 'Kuma Neon', sz: 38 },
        { id: 'c_tv3', x: 84, y: 14, emoji: '📺', ko: '메뉴TV 3', en: 'Menu TV 3', sz: 38 },
        { id: 'c_pos', x: 13, y: 36, img: './assets/items/v35-pos.webp', ko: 'POS', en: 'POS', station: 'counter_pos', sz: 48 },
        { id: 'c_kiosk1', x: 31, y: 36, img: './assets/items/v35-kiosk-receipt.webp', ko: '키오스크1', en: 'Kiosk #1', badge: '🧾영수증!', station: 'counter_kiosks', sz: 48 },
        { id: 'c_lemon4', x: 50, y: 36, img: './assets/items/v35-lemonade4.webp', ko: '4구 레몬', en: '4-Lemonade', station: 'counter_lemonade', sz: 54 },
        { id: 'c_kiosk2', x: 69, y: 36, img: './assets/items/v35-kiosk-receipt.webp', ko: '키오스크2', en: 'Kiosk #2', badge: '🧾영수증!', station: 'counter_kiosks', sz: 48 },
        { id: 'c_oolong', x: 87, y: 36, img: './assets/items/single-pitcher-4l.webp', ko: '우롱티', en: 'Oolong Tea', station: 'counter_oolong', sz: 44 },
        { id: 'c_ice', x: 13, y: 63, img: './assets/items/v35-ice-machine.webp', ko: '제빙기', en: 'Ice Mach', station: 'ice_machine', sz: 50 },
        { id: 'c_boba_f', x: 30, y: 63, img: './assets/items/v35-boba-cooler.webp', ko: '보바냉장', en: 'Boba Fridge', station: 'fridge_boba', sz: 50 },
        { id: 'c_drink_f', x: 47, y: 63, img: './assets/items/v35-glass-fridge.webp', ko: '음료냉장', en: 'Drink Fridge', station: 'fridge_drink', sz: 50 },
        { id: 'c_syrup1', x: 62, y: 61, img: './assets/items/single-brown-sugar.webp', ko: '브라운슈가', en: 'Brown Sugar', sz: 38 },
        { id: 'c_matcha', x: 73, y: 61, img: './assets/items/single-matcha.webp', ko: '말차', en: 'Matcha', sz: 38 },
        { id: 'c_taro', x: 84, y: 61, img: './assets/items/single-taro-btl.webp', ko: '타로·흑당', en: 'Taro/Black', sz: 38 },
        { id: 'c_spray', x: 93, y: 62, img: './assets/items/v35-spray-bottles.webp', ko: '세정제', en: 'Sprays', sz: 38 },
        { id: 'c_whisk', x: 68, y: 72, img: './assets/items/single-electric-whisk.webp', ko: '전동휘스크', en: 'Whisk', sz: 34 },
        { id: 'c_tools', x: 82, y: 72, img: './assets/items/single-scissors.webp', ko: '가위·테이프', en: 'Tools', sz: 34 },
        { id: 'c_boba_cup', x: 11, y: 88, img: './assets/items/single-boba-cup.webp', ko: '보바컵·빨대', en: 'Boba Cups', sz: 40 },
        { id: 'c_carrier', x: 25, y: 88, img: './assets/items/single-cup-carrier.webp', ko: '컵홀더', en: 'Carrier', sz: 40 },
        { id: 'c_bag', x: 39, y: 88, img: './assets/items/single-plastic-bag.webp', ko: '비닐백', en: 'Bags', sz: 40 },
        { id: 'c_2oz', x: 54, y: 88, img: './assets/items/single-cup2oz-empty.webp', ko: '2oz·리드', en: '2oz Cup/Lid', sz: 40 },
        { id: 'c_3oz', x: 68, y: 88, img: './assets/items/single-cup3oz-empty.webp', ko: '3oz·리드', en: '3oz Cup/Lid', sz: 40 },
        { id: 'c_sugar', x: 81, y: 88, img: './assets/items/single-sugar-bin.webp', ko: '설탕통', en: 'Sugar Bin', sz: 42 },
        { id: 'c_oil', x: 93, y: 88, img: './assets/items/v35-fry-oil.webp', ko: '프라이오일', en: 'Fry Oil', sz: 42 }
      ]
    },
    kitchen: {
      icon: '🔥', ko: '주방', en: 'Kitchen',
      refImg: './assets/ref/ref-kitchen.webp',
      refCapKo: '📹 실제 주방 영상 (프라이어·싱크/온수기/맙·빵가루 롤링빈)',
      refCapEn: '📹 Real BOH Kitchen Video Frames',
      areas: [
        { x: 3, y: 3, w: 94, h: 24, label: '🔥 조리 라인 (후드 · 3구 프라이어 · 꼬치 프렙 쿨러)', labelEn: '🔥 Cooking Line (Fryer · Skewers)', cls: 'cook' },
        { x: 3, y: 29, w: 56, h: 36, label: '❄️ 냉장·냉동 4대 + 위 투고/샌드위치 박스', labelEn: '❄️ 4 Fridges/Freezers + Boxes', cls: 'cold' },
        { x: 61, y: 29, w: 36, h: 36, label: '🥣 도우믹서 · 가루4종 · 구석카트', labelEn: '🥣 Mixer · Flours · Cart', cls: 'prep' },
        { x: 3, y: 67, w: 94, h: 30, label: '🚰 3구 싱크 · 밑 롤링빈 3개 · 맙 · 두꺼비집 · 온수기', labelEn: '🚰 3-Sink · 3 Bins · Mop · Panel', cls: 'wash' }
      ],
      items: [
        { id: 'k_fryer', x: 20, y: 15, img: './assets/items/v35-deep-fryer.webp', ko: '3구 프라이어', en: 'Deep Fryer', station: 'kitchen_fryer', sz: 54 },
        { id: 'k_skewer', x: 48, y: 15, img: './assets/items/v35-skewer-cooler.webp', ko: '꼬치 프렙', en: 'Skewer Prep', station: 'fridge_prep', sz: 52 },
        { id: 'k_oil', x: 72, y: 15, img: './assets/items/v35-fry-oil.webp', ko: '프라이오일', en: 'Fry Oil', sz: 44 },
        { id: 'k_gloves', x: 88, y: 15, img: './assets/items/single-gloves.webp', ko: '장갑·집게', en: 'Gloves/Tongs', sz: 42 },
        { id: 'k_prep_f', x: 15, y: 44, img: './assets/items/v35-reachin-fridge.webp', ko: 'True프렙', en: 'Prep Fridge', station: 'fridge_prep', sz: 48 },
        { id: 'k_reach_f', x: 33, y: 44, img: './assets/items/v35-reachin-fridge.webp', ko: '대형냉장', en: 'Reach-In', station: 'fridge_reachin', sz: 48 },
        { id: 'k_freezer', x: 50, y: 44, img: './assets/items/v35-chest-freezer.webp', ko: '냉동고2대', en: 'Freezers', station: 'freezer_chest', sz: 48 },
        { id: 'k_togo', x: 20, y: 58, img: './assets/items/single-togo-box.webp', ko: '투고박스', en: 'To-go Box', sz: 38 },
        { id: 'k_sand', x: 42, y: 58, img: './assets/items/single-sandwich-box.webp', ko: '샌드박스', en: 'Sand Box', sz: 38 },
        { id: 'k_mixer', x: 71, y: 41, img: './assets/items/v35-dough-mixer.webp', ko: '도우믹서', en: 'Dough Mixer', sz: 48 },
        { id: 'k_cart', x: 88, y: 42, img: './assets/items/v35-corner-cart.webp', ko: '구석카트', en: 'Corner Cart', station: 'kitchen_cart', sz: 48 },
        { id: 'k_flour', x: 70, y: 58, img: './assets/items/single-ap-flour.webp', ko: '밀가루·피자', en: 'AP/Pizza Flr', sz: 38 },
        { id: 'k_rice', x: 87, y: 58, img: './assets/items/single-rice.webp', ko: '쌀·찹쌀', en: 'Rice/Sweet', sz: 38 },
        { id: 'k_sink', x: 16, y: 80, img: './assets/items/v35-sink3.webp', ko: '3구 싱크', en: '3-Comp Sink', sz: 52 },
        { id: 'k_bin1', x: 35, y: 82, img: './assets/items/v35-breadcrumbs-bin.webp', ko: '빵가루통', en: 'Bread Crumbs', sz: 46 },
        { id: 'k_bin2', x: 50, y: 82, img: './assets/items/single-pizza-flour.webp', ko: '밑 롤링빈2·3', en: 'Rolling Bins', sz: 42 },
        { id: 'k_mop', x: 65, y: 81, img: './assets/items/v35-mop-bucket.webp', ko: '노란 맙', en: 'Mop Bucket', sz: 46 },
        { id: 'k_breaker', x: 79, y: 81, img: './assets/items/v35-breaker-panel.webp', ko: '두꺼비집', en: 'Breaker Box', sz: 44 },
        { id: 'k_heater', x: 92, y: 81, img: './assets/items/v35-water-heater.webp', ko: '온수기', en: 'Water Heater', sz: 44 }
      ]
    }
  };

  /* ================= OFFICE HUB (EMOJI-FIRST FOR SENIORS) ================= */
  var OFFICE_DOCS = [
    {
      id: 'util', img: './assets/items/v35-office-utility.webp', emoji: '⚡',
      ko: '전기·가스·월세', en: 'Utilities',
      items: [
        { id: 'util_elec', ico: '⚡', ko: '전기 요금 (매달 자동이체)', en: 'Electric Bill (Monthly)' },
        { id: 'util_gas', ico: '🔥', ko: '가스 요금 (주방 프라이어)', en: 'Gas Bill (Kitchen)' },
        { id: 'util_water', ico: '💧', ko: '수도·하수 요금', en: 'Water & Sewer' },
        { id: 'util_net', ico: '📶', ko: '인터넷·매장 Wi-Fi', en: 'Internet & Wi-Fi' },
        { id: 'util_trash', ico: '🗑️', ko: '쓰레기·폐유(Grease Trap) 수거', en: 'Trash & Grease Trap' },
        { id: 'util_pos', ico: '💳', ko: 'Clover POS · 키오스크 구독', en: 'Clover POS & Kiosk' },
        { id: 'util_storage', ico: '📦', ko: '창고 임대료 (Storage)', en: 'Storage Rent' }
      ]
    },
    {
      id: 'lease', img: './assets/items/v35-office-lease.webp', emoji: '🏢',
      ko: '계약·도면', en: 'Lease',
      items: [
        { id: 'lease_main', ico: '📜', ko: '매장 임대차 계약서 (Lease)', en: 'Store Lease Agreement' },
        { id: 'lease_floor', ico: '🗺️', ko: '매장 공식 도면 (Floor Layout)', en: 'Official Floor Layout' },
        { id: 'lease_repair', ico: '🔧', ko: '시설 수리 (2번 화장실 등)', en: 'Facility Repairs (WC #2)' }
      ]
    },
    {
      id: 'ins', img: './assets/items/v35-office-insurance.webp', emoji: '🛡️',
      ko: '보험·COI', en: 'Insurance',
      items: [
        { id: 'ins_bop', ico: '🛡️', ko: '사업자 종합보험 (BOP Policy)', en: 'BOP Policy' },
        { id: 'ins_wc', ico: '🦺', ko: '산재보험 (Workers Comp)', en: 'Workers Comp (WC)' },
        { id: 'ins_coi', ico: '📄', ko: '보험가입증명서 (COI 만료체크)', en: 'COI Certificate Expiry' },
        { id: 'ins_corp', ico: '🏛️', ko: '법인 결의서 (Directors Res.)', en: 'Corporate Resolution' }
      ]
    },
    {
      id: 'health', img: './assets/items/v35-office-health.webp', emoji: '🩺',
      ko: '보건·허가', en: 'Health',
      items: [
        { id: 'health_permit', ico: '🏅', ko: '식품영업허가증 (Food Permit)', en: 'Retail Food Permit' },
        { id: 'health_inspect', ico: '🔍', ko: '정기 위생검사 리포트', en: 'Health Inspection Report' },
        { id: 'health_emp', ico: '🩺', ko: '직원 건강 설문서', en: 'Employee Health Policy' },
        { id: 'health_cert', ico: '🎓', ko: 'ServSafe 자격증 갱신', en: 'ServSafe Renewal' }
      ]
    },
    {
      id: 'tax', emoji: '💰',
      ko: '세금·매출', en: 'Tax & Bank',
      items: [
        { id: 'tax_bank', ico: '🏦', ko: '월별 은행 명세서 확인', en: 'Monthly Bank Statement' },
        { id: 'tax_sales', ico: '🧾', ko: '월별 Sales Tax 신고', en: 'Monthly Sales Tax' },
        { id: 'tax_1099k', ico: '📑', ko: '1099-K 카드매출 정산', en: '1099-K Settlement' },
        { id: 'tax_delivery', ico: '🛵', ko: '배달앱 (DoorDash/Uber/Grub)', en: 'Delivery Apps Payout' }
      ]
    },
    {
      id: 'hr', emoji: '👥',
      ko: '급여·직원', en: 'Payroll',
      items: [
        { id: 'hr_payroll', ico: '💵', ko: '격주 급여대장 (Payroll)', en: 'Bi-weekly Payroll' },
        { id: 'hr_w4', ico: '📝', ko: '신규 직원 W-4 서류 보관', en: 'Employee W-4 Forms' },
        { id: 'hr_w2', ico: '📮', ko: '연말 W-2 발급', en: 'Annual W-2 Forms' },
        { id: 'hr_sched', ico: '📅', ko: '주간 근무 스케줄 확정', en: 'Weekly Shift Schedule' }
      ]
    }
  ];

  var OFFICE_TASKS = {
    daily: [
      { id: 'td1', ico: '💳', ko: 'Clover 일 마감 매출 확인', en: 'Clover Daily Close' },
      { id: 'td2', ico: '💵', ko: '현금 시재 & 잔돈 확인', en: 'Cash Drawer Count' },
      { id: 'td3', ico: '🧾', ko: '키오스크 영수증 용지 체크', en: 'Kiosk Receipt Paper' },
      { id: 'td4', ico: '🟡', ko: 'OPEN 사인 3개 · 문 잠금 확인', en: 'OPEN Signs & Door Locks' }
    ],
    weekly: [
      { id: 'tw1', ico: '📦', ko: '부족 재료 발주 (시럽·치킨·오일)', en: 'Weekly Inventory Order' },
      { id: 'tw2', ico: '📅', ko: '다음 주 직원 스케줄 공지', en: 'Publish Next Week Schedule' },
      { id: 'tw3', ico: '🪙', ko: '주간 팁 집계 및 분배', en: 'Weekly Tip Split' },
      { id: 'tw4', ico: '🧹', ko: '프라이어 오일 필터 · 화장실 점검', en: 'Oil Filter & Restroom Check' }
    ],
    monthly: [
      { id: 'tm1', ico: '💵', ko: '직원 급여 (Payroll) 이체', en: 'Run Staff Payroll' },
      { id: 'tm2', ico: '⚡', ko: '유틸리티 7종 납부/자동이체 확인', en: 'Check 7 Utility Bills' },
      { id: 'tm3', ico: '🧾', ko: '월별 Sales Tax 신고·납부', en: 'File Monthly Sales Tax' },
      { id: 'tm4', ico: '🏢', ko: '매장 렌트비 & 창고 임대료 확인', en: 'Verify Store & Storage Rent' }
    ],
    yearly: [
      { id: 'ty1', ico: '🛡️', ko: 'BOP · WC · COI 보험 갱신', en: 'Renew BOP/WC/COI' },
      { id: 'ty2', ico: '🏅', ko: '식품영업허가증 갱신', en: 'Renew Food Permit' },
      { id: 'ty3', ico: '📑', ko: 'W-2 · 1099-K 연말 세무 신고', en: 'W-2 & 1099-K Tax Filing' },
      { id: 'ty4', ico: '🔥', ko: '주방 후드 · Grease Trap 대청소', en: 'Hood & Grease Trap Service' }
    ]
  };

  /* ================= CSS INJECTION (BIG EMOJI + SF HOLOGRAM) ================= */
  function injectCSS() {
    if (document.getElementById('kv35Style')) return;
    var css = [
      '#kv35Root{margin:4px 0 8px;color:#E2E8F0;font-family:inherit;}',
      '.kv35-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:7px;}',
      '.kv35-tab{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:8px 4px;border-radius:14px;border:1.5px solid rgba(56,189,248,.32);background:rgba(15,23,42,.88);color:#CBD5E1;cursor:pointer;transition:.16s;min-height:60px;}',
      '.kv35-tab .em{font-size:26px;line-height:1;}',
      '.kv35-tab .lb{font-size:11px;font-weight:800;letter-spacing:-.2px;}',
      '.kv35-tab.on{background:linear-gradient(145deg,rgba(14,165,233,.32),rgba(6,182,212,.18));border-color:#38BDF8;color:#FFFFFF;box-shadow:0 0 14px rgba(56,189,248,.42);transform:translateY(-1px);}',
      '.kv35-tab.office.on{background:linear-gradient(145deg,rgba(245,158,11,.32),rgba(234,88,12,.18));border-color:#FBBF24;box-shadow:0 0 14px rgba(251,191,36,.42);}',
      '.kv35-toolbar{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:7px;}',
      '.kv35-tbtn{display:flex;align-items:center;justify-content:center;gap:4px;padding:7px 4px;border-radius:11px;border:1px solid rgba(56,189,248,.35);background:rgba(15,23,42,.82);color:#E0F2FE;font-size:11px;font-weight:800;cursor:pointer;}',
      '.kv35-tbtn .em{font-size:18px;line-height:1;}',
      '.kv35-tbtn.on{background:#0284C7;border-color:#7DD3FC;color:#FFF;box-shadow:0 0 10px rgba(56,189,248,.5);}',
      '.kv35-tbtn.save{border-color:rgba(52,211,153,.5);color:#A7F3D0;}',
      '.kv35-ref-box{margin-bottom:7px;border-radius:12px;overflow:hidden;border:1.5px solid rgba(56,189,248,.45);background:#09111F;}',
      '.kv35-ref-box img{width:100%;display:block;max-height:165px;object-fit:cover;}',
      '.kv35-ref-cap{padding:5px 9px;font-size:11px;font-weight:700;color:#7DD3FC;display:flex;justify-content:space-between;align-items:center;}',
      '.kv35-stage{position:relative;width:100%;height:clamp(470px,61vh,570px);border-radius:16px;overflow:hidden;border:1.5px solid rgba(56,189,248,.5);background:radial-gradient(circle at 50% 45%,#0F223A 0%,#07101F 100%);box-shadow:inset 0 0 28px rgba(56,189,248,.16),0 8px 24px rgba(0,0,0,.45);touch-action:none;user-select:none;}',
      '.kv35-stage::before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(56,189,248,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(56,189,248,.07) 1px,transparent 1px);background-size:24px 24px;pointer-events:none;}',
      '.kv35-area{position:absolute;border-radius:11px;border:1px dashed rgba(56,189,248,.35);background:rgba(15,35,62,.35);pointer-events:none;}',
      '.kv35-area.counter{border-color:rgba(251,146,60,.55);background:rgba(124,45,18,.22);}',
      '.kv35-area.cook{border-color:rgba(248,113,113,.55);background:rgba(127,29,29,.22);}',
      '.kv35-area.cold{border-color:rgba(56,189,248,.55);background:rgba(12,74,110,.26);}',
      '.kv35-area.wc{border-color:rgba(192,132,252,.48);background:rgba(88,28,135,.2);}',
      '.kv35-area-lb{position:absolute;top:3px;left:7px;font-size:10px;font-weight:800;color:rgba(186,230,253,.88);text-shadow:0 1px 3px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:95%;}',
      '.kv35-item{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;cursor:pointer;z-index:3;transition:transform .12s;}',
      '.kv35-item:active{transform:translate(-50%,-50%) scale(1.12);}',
      '.kv35-item.moving{outline:2px dashed #38BDF8;border-radius:12px;padding:2px;background:rgba(14,165,233,.18);cursor:grab;z-index:8;}',
      '.kv35-item img{object-fit:contain;filter:drop-shadow(0 3px 6px rgba(0,0,0,.65));pointer-events:none;}',
      '.kv35-item .em-ico{font-size:30px;line-height:1;filter:drop-shadow(0 3px 5px rgba(0,0,0,.6));}',
      '.kv35-item .tag{margin-top:1px;padding:1px 5px;border-radius:7px;background:rgba(7,16,31,.86);border:1px solid rgba(56,189,248,.35);color:#F1F5F9;font-size:9.5px;font-weight:800;white-space:nowrap;line-height:1.25;}',
      '.kv35-item .bge{position:absolute;top:-8px;right:-10px;padding:1px 5px;border-radius:8px;background:#FACC15;color:#111827;font-size:9px;font-weight:900;box-shadow:0 0 8px rgba(250,204,21,.85);white-space:nowrap;}',
      '.kv35-item .dot{position:absolute;top:-3px;left:-3px;width:11px;height:11px;border-radius:50%;border:1.5px solid #09111F;}',
      '.kv35-item .dot.ok{background:#22C55E;}',
      '.kv35-item .dot.low{background:#EF4444;box-shadow:0 0 8px #EF4444;}',
      '.kv35-item .dot.order{background:#F59E0B;box-shadow:0 0 8px #F59E0B;}',
      '.kv35-item.t-on img{filter:drop-shadow(0 0 10px rgba(250,204,21,.95));}',
      '.kv35-item.t-off img{opacity:.52;filter:grayscale(.75);}',
      '.kv35-hint{margin-top:6px;text-align:center;font-size:11px;font-weight:700;color:#93C5FD;background:rgba(15,23,42,.78);padding:5px 8px;border-radius:10px;border:1px solid rgba(56,189,248,.25);}',
      /* Office Hub */
      '.kv35-office{background:linear-gradient(160deg,#0A1526,#0F1E36);border:1.5px solid rgba(251,191,36,.48);border-radius:16px;padding:10px;box-shadow:0 8px 24px rgba(0,0,0,.45);}',
      '.kv35-off-hdr{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;}',
      '.kv35-off-title{font-size:14px;font-weight:900;color:#FDE68A;}',
      '.kv35-doc-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-bottom:10px;}',
      '.kv35-doc-card{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:10px 4px;border-radius:14px;border:1.5px solid rgba(56,189,248,.35);background:rgba(15,23,42,.85);color:#F8FAFC;cursor:pointer;min-height:92px;}',
      '.kv35-doc-card img{width:46px;height:46px;object-fit:contain;}',
      '.kv35-doc-card .em{font-size:38px;line-height:1.1;}',
      '.kv35-doc-card .lb{font-size:11px;font-weight:800;text-align:center;}',
      '.kv35-doc-card .cnt{position:absolute;top:5px;right:5px;font-size:10px;font-weight:900;padding:1px 5px;border-radius:8px;background:rgba(34,197,94,.22);color:#86EFAC;border:1px solid rgba(34,197,94,.45);}',
      '.kv35-doc-card .cnt.warn{background:rgba(245,158,11,.24);color:#FDE047;border-color:rgba(245,158,11,.55);}',
      '.kv35-freq-bar{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:8px;}',
      '.kv35-freq{display:flex;flex-direction:column;align-items:center;padding:6px 2px;border-radius:11px;border:1px solid rgba(251,191,36,.3);background:rgba(15,23,42,.75);color:#CBD5E1;font-size:11px;font-weight:800;cursor:pointer;}',
      '.kv35-freq .em{font-size:20px;}',
      '.kv35-freq.on{background:rgba(245,158,11,.28);border-color:#FBBF24;color:#FFF;}',
      '.kv35-task-list{display:flex;flex-direction:column;gap:6px;}',
      '.kv35-task{display:flex;align-items:center;gap:9px;padding:9px 10px;border-radius:12px;border:1px solid rgba(56,189,248,.28);background:rgba(15,23,42,.82);cursor:pointer;font-size:12.5px;font-weight:700;color:#F1F5F9;}',
      '.kv35-task.done{opacity:.65;border-color:rgba(34,197,94,.45);background:rgba(20,83,45,.28);text-decoration:line-through;}',
      '.kv35-task .ck{font-size:22px;line-height:1;}',
      /* Built-in Big-Emoji Modal */
      '#kv35Modal{position:fixed;inset:0;z-index:99990;background:rgba(2,8,23,.78);backdrop-filter:blur(5px);display:none;align-items:center;justify-content:center;padding:14px;}',
      '#kv35Modal.open{display:flex;}',
      '.kv35-mcard{position:relative;width:100%;max-width:360px;max-height:84vh;overflow:auto;border-radius:18px;padding:14px;background:linear-gradient(160deg,#081529,#0E2038);border:1.5px solid #38BDF8;box-shadow:0 0 28px rgba(56,189,248,.35);color:#F8FAFC;}',
      '.kv35-mhdr{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;gap:8px;}',
      '.kv35-mtitle{font-size:15px;font-weight:900;color:#7DD3FC;display:flex;align-items:center;gap:7px;}',
      '.kv35-mclose{width:34px;height:34px;border-radius:10px;border:1px solid rgba(56,189,248,.4);background:rgba(15,23,42,.9);color:#FFF;font-size:16px;font-weight:900;cursor:pointer;}',
      '.kv35-big-btns{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px;}',
      '.kv35-big-btn{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 4px;border-radius:14px;border:1.5px solid rgba(56,189,248,.35);background:rgba(15,23,42,.85);color:#FFF;font-size:12px;font-weight:900;cursor:pointer;}',
      '.kv35-big-btn .em{font-size:28px;}',
      '.kv35-big-btn.on{border-color:#38BDF8;background:rgba(14,165,233,.32);box-shadow:0 0 12px rgba(56,189,248,.45);}',
      '.kv35-note{width:100%;margin-top:8px;padding:8px 10px;border-radius:10px;border:1px solid rgba(56,189,248,.35);background:#07101F;color:#F8FAFC;font-size:12px;}',
      '.kv35-toast{position:fixed;bottom:86px;left:50%;transform:translateX(-50%);z-index:99995;background:#0F172A;border:1.5px solid #38BDF8;color:#FFF;padding:8px 14px;border-radius:999px;font-size:12px;font-weight:800;box-shadow:0 4px 18px rgba(0,0,0,.5);display:none;}'
    ].join('\n');
    var s = document.createElement('style');
    s.id = 'kv35Style';
    s.textContent = css;
    document.head.appendChild(s);
  }

  function toast(msg) {
    var el = document.getElementById('kv35Toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'kv35Toast';
      el.className = 'kv35-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.display = 'block';
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.style.display = 'none'; }, 1800);
  }

  function getItemPos(it) {
    if (st.pos[it.id]) return st.pos[it.id];
    if (st.defPos[it.id]) return st.defPos[it.id];
    return { x: it.x, y: it.y };
  }

  function sync3DVisibility() {
    var shell = document.querySelector('.kv30-stage-shell');
    if (shell) shell.style.display = st.mode3d ? '' : 'none';
  }

  /* ================= RENDER ================= */
  function render() {
    var root = document.getElementById('kv35Root');
    if (!root) return;
    sync3DVisibility();

    var html = '';
    // 1) 4 BIG EMOJI-FIRST ZONE TABS
    var tabs = [
      { id: 'hall', em: '🪑', lb: tr('매장홀', 'Hall') },
      { id: 'counter', em: '🧋', lb: tr('카운터', 'Counter') },
      { id: 'kitchen', em: '🔥', lb: tr('주방', 'Kitchen') },
      { id: 'office', em: '🏢', lb: tr('오피스', 'Office'), cls: 'office' }
    ];
    html += '<div class="kv35-tabs">';
    tabs.forEach(function (t) {
      html += '<button type="button" class="kv35-tab ' + (t.cls || '') + (st.tab === t.id && !st.mode3d ? ' on' : '') + '" data-v35-tab="' + t.id + '">' +
        '<span class="em">' + t.em + '</span><span class="lb">' + t.lb + '</span></button>';
    });
    html += '</div>';

    if (st.mode3d) {
      html += '<div class="kv35-toolbar">' +
        '<button type="button" class="kv35-tbtn on" data-v35-act="toggle3d" style="grid-column:span 4;"><span class="em">🗺️</span><span>' + tr('2.5D 구역 배치도로 돌아가기', 'Back to 2.5D Zones') + '</span></button>' +
        '</div>';
      root.innerHTML = html;
      bindEvents(root);
      return;
    }

    if (st.tab === 'office') {
      html += renderOffice();
      root.innerHTML = html;
      bindEvents(root);
      return;
    }

    // 2) ZONE TOOLBAR (BIG EMOJI ICONS)
    var z = ZONES[st.tab];
    html += '<div class="kv35-toolbar">' +
      '<button type="button" class="kv35-tbtn' + (st.showRef ? ' on' : '') + '" data-v35-act="ref"><span class="em">📷</span><span>' + tr('실제영상', 'Video') + '</span></button>' +
      '<button type="button" class="kv35-tbtn' + (st.moveMode ? ' on' : '') + '" data-v35-act="move"><span class="em">🖐</span><span>' + tr('옮기기', 'Move') + '</span></button>' +
      '<button type="button" class="kv35-tbtn save" data-v35-act="save"><span class="em">📌</span><span>' + tr('저장', 'Save') + '</span></button>' +
      '<button type="button" class="kv35-tbtn" data-v35-act="toggle3d"><span class="em">🌐</span><span>3D</span></button>' +
      '</div>';

    if (st.showRef) {
      html += '<div class="kv35-ref-box"><img src="' + z.refImg + '" alt="real video ref">' +
        '<div class="kv35-ref-cap"><span>' + tr(z.refCapKo, z.refCapEn) + '</span>' +
        '<button type="button" data-v35-act="ref" style="background:none;border:none;color:#FFF;font-size:14px;cursor:pointer;">✕</button></div></div>';
    }

    // 3) 2.5D REAL-STORE BLUEPRINT STAGE
    html += '<div class="kv35-stage" id="kv35Stage">';
    z.areas.forEach(function (a) {
      html += '<div class="kv35-area ' + (a.cls || '') + '" style="left:' + a.x + '%;top:' + a.y + '%;width:' + a.w + '%;height:' + a.h + '%;">' +
        '<div class="kv35-area-lb">' + tr(a.label, a.labelEn) + '</div></div>';
    });

    z.items.forEach(function (it) {
      var p = getItemPos(it);
      var sk = st.stock[it.id] || 'ok';
      var tCls = '';
      var extraBadge = it.badge || '';
      if (it.toggle) {
        var on = !!st.toggles[it.toggle];
        if (it.toggle.indexOf('open') === 0) {
          tCls = on ? ' t-on' : ' t-off';
          extraBadge = on ? '🟡ON' : '⚫OFF';
        } else if (it.toggle.indexOf('blind') === 0) {
          tCls = on ? ' t-off' : '';
          extraBadge = on ? '⬇️내림' : '⬆️열림';
        } else if (it.toggle === 'doorFront') {
          extraBadge = on ? '🟢열림' : '🔒잠금';
        } else if (it.toggle === 'doorSide') {
          extraBadge = on ? '🟢열림' : '🔒잠그기!';
        }
      }
      var sz = it.sz || 44;
      html += '<div class="kv35-item' + (st.moveMode ? ' moving' : '') + tCls + '" data-v35-item="' + it.id + '" style="left:' + p.x + '%;top:' + p.y + '%;">';
      if (!it.toggle) html += '<span class="dot ' + sk + '"></span>';
      if (extraBadge) html += '<span class="bge">' + extraBadge + '</span>';
      if (it.img) html += '<img src="' + it.img + '" alt="' + it.ko + '" style="width:' + sz + 'px;height:' + sz + 'px;">';
      else html += '<span class="em-ico">' + (it.emoji || '📦') + '</span>';
      html += '<span class="tag">' + tr(it.ko, it.en) + (it.sub ? ' ' + it.sub : '') + '</span></div>';
    });
    html += '</div>';

    html += '<div class="kv35-hint">' + (st.moveMode
      ? tr('🖐 아이콘을 손가락으로 끌어서 실제 위치에 놓고 📌저장을 누르세요!', '🖐 Drag icons to real spots & tap 📌Save!')
      : tr('👆 아이콘 터치 → 재고·점검 바로 열기 · 📷실제영상으로 1:1 비교', '👆 Tap any icon to check stock · 📷 Compare with real video')) + '</div>';

    root.innerHTML = html;
    bindEvents(root);
  }

  function renderOffice() {
    var html = '<div class="kv35-office">';
    html += '<div class="kv35-off-hdr"><div class="kv35-off-title">🏢 ' + tr('사장님 오피스 · 문서 & 사무업무', 'Owner Office · Docs & Admin') + '</div>' +
      '<span style="font-size:10px;color:#93C5FD;font-weight:700;">🔒 ' + tr('개인정보 보호', 'Privacy Safe') + '</span></div>';

    // 6 BIG VISUAL DOCUMENT CARDS
    html += '<div class="kv35-doc-grid">';
    OFFICE_DOCS.forEach(function (d) {
      var okN = 0, warnN = 0;
      d.items.forEach(function (it) {
        var v = st.officeDocs[it.id] || 'todo';
        if (v === 'ok') okN++;
        if (v === 'warn') warnN++;
      });
      html += '<button type="button" class="kv35-doc-card" data-v35-doc="' + d.id + '">' +
        '<span class="cnt' + (warnN ? ' warn' : '') + '">' + (warnN ? '⏰' + warnN : okN + '/' + d.items.length) + '</span>' +
        (d.img ? '<img src="' + d.img + '" alt="' + d.ko + '">' : '<span class="em">' + d.emoji + '</span>') +
        '<span class="lb">' + tr(d.ko, d.en) + '</span></button>';
    });
    html += '</div>';

    // 4 BIG EMOJI FREQUENCY TABS
    var freqs = [
      { id: 'daily', em: '☀️', ko: '매일', en: 'Daily' },
      { id: 'weekly', em: '📅', ko: '매주', en: 'Weekly' },
      { id: 'monthly', em: '💳', ko: '매달', en: 'Monthly' },
      { id: 'yearly', em: '🎯', ko: '매년', en: 'Yearly' }
    ];
    html += '<div class="kv35-freq-bar">';
    freqs.forEach(function (f) {
      html += '<button type="button" class="kv35-freq' + (st.officeFreq === f.id ? ' on' : '') + '" data-v35-freq="' + f.id + '">' +
        '<span class="em">' + f.em + '</span><span>' + tr(f.ko, f.en) + '</span></button>';
    });
    html += '</div>';

    // TASK CHECKLIST
    var list = OFFICE_TASKS[st.officeFreq] || [];
    html += '<div class="kv35-task-list">';
    list.forEach(function (t) {
      var done = !!st.officeTasks[t.id];
      html += '<div class="kv35-task' + (done ? ' done' : '') + '" data-v35-task="' + t.id + '">' +
        '<span class="ck">' + (done ? '✅' : '⬜') + '</span>' +
        '<span style="font-size:20px;">' + t.ico + '</span>' +
        '<span>' + tr(t.ko, t.en) + '</span></div>';
    });
    html += '</div></div>';
    return html;
  }

  /* ================= MODALS ================= */
  function ensureModal() {
    var m = document.getElementById('kv35Modal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'kv35Modal';
      m.addEventListener('click', function (e) { if (e.target === m) closeModal(); });
      document.body.appendChild(m);
    }
    return m;
  }
  function closeModal() {
    var m = document.getElementById('kv35Modal');
    if (m) m.classList.remove('open');
    st.openDocId = null;
    st.openItemId = null;
  }

  function openItemModal(it) {
    // If linked to an existing KumaOps station (fridges, kiosks, restroom, pos, lemonade, oolong, ice, etc.), open the full SF Hologram station modal directly!
    if (it.station && typeof window.fkV26OpenStation === 'function') {
      window.fkV26OpenStation(it.station);
      return;
    }
    var m = ensureModal();
    var cur = st.stock[it.id] || 'ok';
    m.innerHTML = '<div class="kv35-mcard">' +
      '<div class="kv35-mhdr"><div class="kv35-mtitle">' +
      (it.img ? '<img src="' + it.img + '" style="width:36px;height:36px;object-fit:contain;">' : '<span style="font-size:28px;">' + (it.emoji || '📦') + '</span>') +
      '<span>' + tr(it.ko, it.en) + '</span></div>' +
      '<button type="button" class="kv35-mclose" id="kv35MClose">✕</button></div>' +
      '<div style="font-size:12px;color:#CBD5E1;text-align:center;">' + tr('현재 상태를 터치하세요 👇', 'Tap status below 👇') + '</div>' +
      '<div class="kv35-big-btns">' +
      '<button type="button" class="kv35-big-btn' + (cur === 'ok' ? ' on' : '') + '" data-v35-sk="ok"><span class="em">✅</span><span>' + tr('충분', 'OK') + '</span></button>' +
      '<button type="button" class="kv35-big-btn' + (cur === 'low' ? ' on' : '') + '" data-v35-sk="low"><span class="em">⚠️</span><span>' + tr('부족', 'Low') + '</span></button>' +
      '<button type="button" class="kv35-big-btn' + (cur === 'order' ? ' on' : '') + '" data-v35-sk="order"><span class="em">📦</span><span>' + tr('발주', 'Order') + '</span></button>' +
      '</div></div>';
    m.classList.add('open');
    document.getElementById('kv35MClose').onclick = closeModal;
    m.querySelectorAll('[data-v35-sk]').forEach(function (b) {
      b.onclick = function () {
        st.stock[it.id] = b.getAttribute('data-v35-sk');
        saveJSON(LS_STOCK, st.stock);
        toast(tr(it.ko, it.en) + ' → ' + b.innerText.replace(/\n/g, ' '));
        closeModal();
        render();
      };
    });
  }

  function openDocModal(docId) {
    var d = OFFICE_DOCS.find(function (x) { return x.id === docId; });
    if (!d) return;
    st.openDocId = docId;
    var m = ensureModal();
    var rows = '';
    d.items.forEach(function (it) {
      var cur = st.officeDocs[it.id] || 'todo';
      var badge = cur === 'ok' ? '✅' : (cur === 'warn' ? '⏰' : '⬜');
      rows += '<div class="kv35-task" data-v35-docitem="' + it.id + '" style="margin-bottom:6px;justify-content:space-between;">' +
        '<div style="display:flex;align-items:center;gap:8px;"><span style="font-size:20px;">' + it.ico + '</span><span>' + tr(it.ko, it.en) + '</span></div>' +
        '<span style="font-size:20px;">' + badge + '</span></div>';
    });
    var note = st.officeNotes[docId] || '';
    m.innerHTML = '<div class="kv35-mcard">' +
      '<div class="kv35-mhdr"><div class="kv35-mtitle">' +
      (d.img ? '<img src="' + d.img + '" style="width:34px;height:34px;object-fit:contain;">' : '<span style="font-size:26px;">' + d.emoji + '</span>') +
      '<span>' + tr(d.ko, d.en) + '</span></div>' +
      '<button type="button" class="kv35-mclose" id="kv35MClose">✕</button></div>' +
      '<div style="font-size:11px;color:#93C5FD;margin-bottom:8px;">' + tr('👆 항목 터치: ⬜미확인 → ✅완료 → ⏰갱신필요', '👆 Tap item: ⬜ → ✅ → ⏰') + '</div>' +
      rows +
      '<input type="text" class="kv35-note" id="kv35DocNote" placeholder="' + tr('📝 간단 메모 (예: 매달 15일 자동이체)', '📝 Quick note...') + '" value="' + note.replace(/"/g, '&quot;') + '">' +
      '</div>';
    m.classList.add('open');
    document.getElementById('kv35MClose').onclick = closeModal;
    m.querySelectorAll('[data-v35-docitem]').forEach(function (row) {
      row.onclick = function () {
        var id = row.getAttribute('data-v35-docitem');
        var cur = st.officeDocs[id] || 'todo';
        st.officeDocs[id] = cur === 'todo' ? 'ok' : (cur === 'ok' ? 'warn' : 'todo');
        saveJSON(LS_OFFICE_DOC, st.officeDocs);
        openDocModal(docId);
        render();
      };
    });
    var inp = document.getElementById('kv35DocNote');
    if (inp) {
      inp.oninput = function () {
        st.officeNotes[docId] = inp.value;
        saveJSON(LS_OFFICE_NOTE, st.officeNotes);
      };
    }
  }

  /* ================= EVENTS & DRAG-AND-DROP ================= */
  function bindEvents(root) {
    root.querySelectorAll('[data-v35-tab]').forEach(function (b) {
      b.onclick = function () {
        st.tab = b.getAttribute('data-v35-tab');
        st.mode3d = false;
        render();
      };
    });
    root.querySelectorAll('[data-v35-act]').forEach(function (b) {
      b.onclick = function () {
        var act = b.getAttribute('data-v35-act');
        if (act === 'ref') { st.showRef = !st.showRef; render(); }
        else if (act === 'move') { st.moveMode = !st.moveMode; render(); }
        else if (act === 'save') {
          st.defPos = Object.assign({}, st.defPos, st.pos);
          saveJSON(LS_DEF, st.defPos);
          st.moveMode = false;
          toast(tr('📌 현재 배치를 사장님 기본값으로 저장했어요!', '📌 Saved as Owner Default!'));
          render();
        } else if (act === 'toggle3d') {
          st.mode3d = !st.mode3d;
          render();
          if (st.mode3d && window.dispatchEvent) window.dispatchEvent(new Event('resize'));
        }
      };
    });
    root.querySelectorAll('[data-v35-doc]').forEach(function (b) {
      b.onclick = function () { openDocModal(b.getAttribute('data-v35-doc')); };
    });
    root.querySelectorAll('[data-v35-freq]').forEach(function (b) {
      b.onclick = function () { st.officeFreq = b.getAttribute('data-v35-freq'); render(); };
    });
    root.querySelectorAll('[data-v35-task]').forEach(function (row) {
      row.onclick = function () {
        var id = row.getAttribute('data-v35-task');
        st.officeTasks[id] = !st.officeTasks[id];
        saveJSON(LS_OFFICE_TASK, st.officeTasks);
        render();
      };
    });

    var stage = document.getElementById('kv35Stage');
    var z = ZONES[st.tab];
    if (!stage || !z) return;

    root.querySelectorAll('[data-v35-item]').forEach(function (el) {
      var id = el.getAttribute('data-v35-item');
      var it = z.items.find(function (x) { return x.id === id; });
      if (!it) return;

      if (!st.moveMode) {
        el.onclick = function () {
          if (it.toggle) {
            st.toggles[it.toggle] = !st.toggles[it.toggle];
            saveJSON(LS_TOGGLE, st.toggles);
            var on = st.toggles[it.toggle];
            if (it.toggle === 'doorSide' && !on) toast(tr('🔒 사이드문 꼭 잠그세요!', '🔒 Lock Side Exit Door!'));
            else toast(tr(it.ko, it.en) + (on ? ' ON' : ' OFF'));
            render();
          } else {
            openItemModal(it);
          }
        };
      } else {
        el.onpointerdown = function (ev) {
          ev.preventDefault();
          el.setPointerCapture(ev.pointerId);
          var rect = stage.getBoundingClientRect();
          function onMove(me) {
            var nx = Math.max(5, Math.min(95, ((me.clientX - rect.left) / rect.width) * 100));
            var ny = Math.max(6, Math.min(94, ((me.clientY - rect.top) / rect.height) * 100));
            el.style.left = nx.toFixed(1) + '%';
            el.style.top = ny.toFixed(1) + '%';
            st.pos[it.id] = { x: Math.round(nx * 10) / 10, y: Math.round(ny * 10) / 10 };
          }
          function onUp() {
            saveJSON(LS_POS, st.pos);
            el.removeEventListener('pointermove', onMove);
            el.removeEventListener('pointerup', onUp);
          }
          el.addEventListener('pointermove', onMove);
          el.addEventListener('pointerup', onUp);
        };
      }
    });
  }

  /* ================= MOUNT INTO STORE TAB ================= */
  function mount() {
    injectCSS();
    initStorage();
    var shell = document.querySelector('.kv30-stage-shell');
    if (!shell || !shell.parentElement) return false;
    var root = document.getElementById('kv35Root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'kv35Root';
      shell.parentElement.insertBefore(root, shell);
    }
    st.mounted = true;
    render();
    return true;
  }

  function boot() {
    mount();
    var obs = new MutationObserver(function () {
      var shell = document.querySelector('.kv30-stage-shell');
      if (shell && !document.getElementById('kv35Root')) {
        mount();
      } else if (shell) {
        sync3DVisibility();
      }
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  window.fkV35 = {
    setTab: function (t) { st.tab = t; st.mode3d = false; render(); },
    toggle3D: function (v) { st.mode3d = typeof v === 'boolean' ? v : !st.mode3d; render(); },
    toggleRef: function (v) { st.showRef = typeof v === 'boolean' ? v : !st.showRef; render(); },
    openDoc: openDocModal,
    getInfo: function () {
      return {
        mounted: st.mounted,
        tab: st.tab,
        mode3d: st.mode3d,
        hallItems: ZONES.hall.items.length,
        counterItems: ZONES.counter.items.length,
        kitchenItems: ZONES.kitchen.items.length,
        officeDocGroups: OFFICE_DOCS.length
      };
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 260); });
  else setTimeout(boot, 260);
})();
