/* Flaming Kuma #342 — v31 Virtual Style 4D (Three.js HD-2D) Real-World Accurate Store
 * + Unified Dark-Glass Store Page Theme + Narrow West Corridor Beside Sofa
 * + 3 Real Glowing LED OPEN Signs (IMG_1865 storefront positions, individually toggleable & movable)
 * + EVERY Item = Independent Single Movable 3D Item (Drag + Rotate 90° + Reset + LocalStorage)
 * + Multi-Frame Staff Walk Cycles & Action Animations + Staff-Tap Sci-Fi Hologram Card
 * Zero real staff names, phone numbers, or street addresses included.
 */
(function () {
  'use strict';

  var THREE = window.THREE;
  var LAYOUT_KEY = 'fk_v31_layout_v1';
  var OPEN_SIGNS_KEY = 'fk_v31_open_signs_v1';

  var WALK_URLS = [
    './assets/npc/staff-walk-1.webp',
    './assets/npc/staff-walk-2.webp',
    './assets/npc/staff-walk-3.webp',
    './assets/npc/staff-walk-4.webp'
  ];
  var SEAT_EAT_URLS = ['./assets/npc/seat-eat-a.webp', './assets/npc/seat-eat-b.webp'];
  var SEAT_DRINK_URLS = ['./assets/npc/seat-drink-a.webp', './assets/npc/seat-drink-b.webp'];

  var state = {
    inited: false,
    renderer: null,
    scene: null,
    camera: null,
    canvas: null,
    raycaster: null,
    pointer: null,
    dragPlane: null,
    rafId: 0,
    lastTs: 0,
    elapsed: 0,
    camTarget: { x: -0.15, y: 0.5, z: -0.35 },
    camGoalTarget: { x: -0.15, y: 0.5, z: -0.35 },
    orbit: { az: 0.04, po: 0.56, dist: 25.0 },
    goalOrbit: { az: 0.04, po: 0.56, dist: 25.0 },
    dragging: false,
    dragMoved: false,
    downOnCanvas: false,
    dragStart: { x: 0, y: 0 },
    pinchDist: 0,
    listenersBound: false,
    // Dynamic collections
    tableMeshes: {},
    tableHits: [],
    stationHits: [],
    fridgeDoors: {},
    stationDots: {},
    staffActors: [],
    customerActors: [],
    lights: {},
    particles: null,
    particleData: [],
    holoRing: null,
    holoCone: null,
    holoTargetActor: null,
    activeCrewId: null,
    currentZone: 'all',
    currentPhase: 'peak',
    textures: {},
    texLoader: null,
    animTick: 0,
    // v31 Single Movable Items & Move Mode
    moveMode: false,
    movables: {},
    movableHits: [],
    selectedId: null,
    draggingItem: null,
    moveGrid: null,
    selectRing: null,
    savedLayout: {},
    // v31 3 Real OPEN Signs
    openSignMeshes: {},
    openSignState: { 1: true, 2: true, 3: true },
    corridorCount: 0
  };

  var PRESETS = {
    all:      { t: [-0.15, 0.5, -0.35], az: 0.04, po: 0.56, dist: 22.0, fitW: 14.3 },
    hall:     { t: [0.4,   0.4,  3.1],  az: 0.08, po: 0.68, dist: 14.2, fitW: 11.8 },
    counter:  { t: [0.5,   0.8, -1.1],  az: 0.06, po: 0.80, dist: 11.8, fitW: 11.4 },
    kitchen:  { t: [-0.05, 0.35, -5.25], az: 0.03, po: 0.42, dist: 12.0, fitW: 13.2 },
    restroom: { t: [-5.65, 0.45, -0.15], az: 0.12, po: 0.56, dist: 9.0,  fitW: 4.9 }
  };

  var TABLE_SPECS = [
    { id: 'T6_L', kind: 'T6', x:  1.1, z:  1.5, w: 2.3,  d: 1.55, seats: 6 },
    { id: 'T4_L', kind: 'T4', x:  4.4, z:  1.4, w: 1.55, d: 1.45, seats: 4 },
    { id: 'T6_B', kind: 'T6', x: -1.7, z:  3.0, w: 1.35, d: 1.15, seats: 2 },
    { id: 'T2_6', kind: 'T2', x: -0.2, z:  3.0, w: 1.2,  d: 1.1,  seats: 2 },
    { id: 'T2_1', kind: 'T2', x:  4.4, z:  3.5, w: 1.2,  d: 1.05, seats: 2 },
    { id: 'T2_5', kind: 'T2', x: -4.1, z:  4.9, w: 1.15, d: 1.05, seats: 2 },
    { id: 'T2_4', kind: 'T2', x: -2.2, z:  5.3, w: 1.15, d: 1.05, seats: 2 },
    { id: 'T2_3', kind: 'T2', x:  0.8, z:  5.3, w: 1.15, d: 1.05, seats: 2 },
    { id: 'T2_2', kind: 'T2', x:  2.7, z:  5.3, w: 1.15, d: 1.05, seats: 2 },
    { id: 'T4_B', kind: 'T4', x:  4.5, z:  5.3, w: 1.55, d: 1.4,  seats: 4 }
  ];

  var ZONE_ANCHORS = {
    kitchen: [
      { x: -1.8, z: -4.1, act: 'skewer' },
      { x:  1.8, z: -4.6, act: 'fry' },
      { x:  3.4, z: -4.2, act: 'sauce' }
    ],
    hall: [
      { x: -2.2, z: -0.1, act: 'pos' },
      { x:  0.3, z:  0.2, act: 'boba' },
      { x:  3.4, z:  0.1, act: 'mop' }
    ],
    tables: [
      { x: -0.8, z:  2.2, act: 'mop' },
      { x:  3.0, z:  2.6, act: 'mop' },
      { x:  1.8, z:  4.2, act: 'mop' }
    ],
    prep: [
      { x: -3.2, z: -4.3, act: 'skewer' },
      { x:  4.7, z: -4.2, act: 'ice' }
    ],
    break: [
      { x: -4.0, z: -0.2, act: 'wave' }
    ]
  };

  function isEnMode() {
    try { return typeof isEn !== 'undefined' && !!isEn; } catch (e) { return false; }
  }
  function tr(ko, en) { return isEnMode() ? en : ko; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function getCrewCodeSafe(name) {
    try { if (typeof getCrewCode === 'function') return getCrewCode(name); } catch (e) {}
    return '';
  }

  function loadLayout() {
    try {
      var raw = localStorage.getItem(LAYOUT_KEY);
      if (raw) state.savedLayout = JSON.parse(raw) || {};
    } catch (e) { state.savedLayout = {}; }
    try {
      var os = localStorage.getItem(OPEN_SIGNS_KEY);
      if (os) {
        var p = JSON.parse(os);
        if (p && typeof p === 'object') {
          state.openSignState = { 1: p[1] !== false, 2: p[2] !== false, 3: p[3] !== false };
        }
      }
    } catch (e) {}
  }
  function saveLayout() {
    try { localStorage.setItem(LAYOUT_KEY, JSON.stringify(state.savedLayout)); } catch (e) {}
  }
  function saveOpenSigns() {
    try { localStorage.setItem(OPEN_SIGNS_KEY, JSON.stringify(state.openSignState)); } catch (e) {}
  }

  function injectStyles() {
    if (document.getElementById('kv30-4d-style')) return;
    var st = document.createElement('style');
    st.id = 'kv30-4d-style';
    st.textContent = [
      '#kv27KitchenZone{display:none !important;}',
      '.kv30-hide-legacy{display:none !important;}',
      '.kv30-slim-card > .quad-head{display:none !important;}',
      '.kv30-slim-card > .quad-body{padding:0 !important;}',
      '.kv30-stage-shell{position:relative;width:100%;height:clamp(430px,58vh,540px);border-radius:18px;overflow:hidden;background:#0F141D;border:1.5px solid rgba(56,189,248,.42);box-shadow:0 12px 30px rgba(0,0,0,.48),0 0 18px rgba(14,165,233,.14);touch-action:none;user-select:none;-webkit-user-select:none;}',
      '.kv30-stage-shell.move-on{border-color:#22D3EE;box-shadow:0 0 0 2px rgba(34,211,238,.55),0 12px 30px rgba(0,0,0,.5);}',
      '.kv30-canvas-wrap{position:absolute;inset:0;}',
      '.kv30-canvas-wrap canvas{width:100%!important;height:100%!important;display:block;outline:none;}',
      /* Slim floating game HUD */
      '.kv30-hud-top{position:absolute;top:7px;left:7px;right:7px;z-index:12;display:flex;align-items:center;justify-content:space-between;gap:4px;pointer-events:none;}',
      '.kv30-hud-pills{display:flex;align-items:center;gap:2px;overflow-x:auto;scrollbar-width:none;pointer-events:auto;padding:2.5px;border-radius:999px;background:rgba(11,18,30,.78);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.16);}',
      '.kv30-hud-pills::-webkit-scrollbar{display:none;}',
      '.kv30-pill{border:none;background:transparent;color:#E5E7EB;font-size:9.5px;font-weight:900;padding:4px 5.5px;border-radius:999px;white-space:nowrap;cursor:pointer;display:inline-flex;align-items:center;gap:1.5px;transition:transform .14s,background .18s;}',
      '.kv30-pill:active{transform:scale(.94);}',
      '.kv30-pill.active{background:linear-gradient(135deg,#EA580C,#B91C1C);color:#FFF;box-shadow:0 2px 8px rgba(234,88,12,.45);}',
      '.kv30-hud-right{display:flex;align-items:center;gap:2.5px;pointer-events:auto;flex-shrink:0;}',
      '.kv30-icon-chip{border:1px solid rgba(255,255,255,.22);background:rgba(11,18,30,.82);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#FFF;font-size:9.5px;font-weight:900;height:26px;padding:0 6px;border-radius:999px;display:inline-flex;align-items:center;gap:2px;cursor:pointer;white-space:nowrap;}',
      '.kv30-icon-chip.move-active{background:linear-gradient(135deg,#0891B2,#0284C7);border-color:#67E8F9;color:#ECFEFF;box-shadow:0 0 12px rgba(34,211,238,.6);}',
      '.kv30-icon-chip.alert{background:rgba(185,28,28,.92);border-color:#FCA5A5;animation:kv30AlertPulse 1.6s infinite;}',
      '@keyframes kv30AlertPulse{0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,.55);}50%{box-shadow:0 0 0 6px rgba(239,68,68,0);}}',
      /* Move Mode Floating Bar */
      '.kv31-move-bar{position:absolute;bottom:48px;left:8px;right:8px;z-index:16;display:none;align-items:center;justify-content:space-between;gap:5px;padding:6px 8px;border-radius:14px;background:rgba(8,26,42,.92);border:1.5px solid #22D3EE;box-shadow:0 0 18px rgba(34,211,238,.36);color:#E0F2FE;font-size:10px;font-weight:900;}',
      '.kv31-move-bar.open{display:flex;}',
      '.kv31-mb-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#FDE047;}',
      '.kv31-mb-btn{border:1px solid rgba(103,232,249,.6);background:rgba(14,116,144,.55);color:#ECFEFF;font-size:9.5px;font-weight:900;padding:4px 7px;border-radius:9px;cursor:pointer;white-space:nowrap;}',
      '.kv31-mb-btn.done{background:linear-gradient(135deg,#16A34A,#15803D);border-color:#86EFAC;}',
      '.kv31-mb-btn.rst{background:rgba(153,27,27,.65);border-color:#FCA5A5;}',
      /* Bottom mini bar */
      '.kv30-hud-bot{position:absolute;bottom:7px;left:7px;right:7px;z-index:12;display:flex;align-items:center;justify-content:space-between;gap:5px;pointer-events:none;}',
      '.kv30-crew-dock{display:flex;align-items:center;gap:4px;pointer-events:auto;padding:3px 5px;border-radius:999px;background:rgba(11,18,30,.78);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(34,211,238,.32);max-width:79%;overflow-x:auto;scrollbar-width:none;}',
      '.kv30-crew-dock::-webkit-scrollbar{display:none;}',
      '.kv30-crew-mini{border:1.5px solid rgba(34,211,238,.45);background:rgba(15,30,45,.9);border-radius:999px;padding:2px 6px 2px 2px;display:inline-flex;align-items:center;gap:3px;color:#CFFAFE;font-size:9px;font-weight:900;cursor:pointer;white-space:nowrap;flex-shrink:0;}',
      '.kv30-crew-mini img{width:20px;height:20px;border-radius:999px;object-fit:cover;background:#FFF7ED;}',
      '.kv30-crew-mini.active{border-color:#FACC15;box-shadow:0 0 10px rgba(34,211,238,.7);background:rgba(14,116,144,.85);}',
      '.kv30-reset-btn{pointer-events:auto;border:1px solid rgba(255,255,255,.22);background:rgba(11,18,30,.8);color:#FFF;width:30px;height:30px;border-radius:999px;font-size:13px;font-weight:900;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;}',
      '.kv30-tip-pill{position:absolute;top:40px;left:50%;transform:translateX(-50%);z-index:11;font-size:9.5px;font-weight:800;color:#FEF3C7;background:rgba(15,20,28,.7);border:1px solid rgba(255,255,255,.16);padding:3px 9px;border-radius:999px;pointer-events:none;white-space:nowrap;transition:opacity .6s;}',
      /* Sci-Fi Hologram Staff Info Overlay */
      '.kv30-holo-wrap{position:absolute;inset:0;z-index:30;display:none;align-items:flex-end;justify-content:center;padding:12px 10px 46px;background:radial-gradient(circle at 50% 62%,rgba(34,211,238,.16),rgba(5,12,22,.44) 65%);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);}',
      '.kv30-holo-wrap.open{display:flex;animation:kv30HoloIn .26s cubic-bezier(.16,1.12,.3,1);}',
      '@keyframes kv30HoloIn{0%{opacity:0;transform:translateY(22px) scale(.88);}100%{opacity:1;transform:translateY(0) scale(1);}}',
      '.kv30-holo-card{position:relative;width:100%;max-width:340px;background:linear-gradient(160deg,rgba(8,26,42,.92) 0%,rgba(6,18,30,.95) 65%,rgba(28,14,16,.93) 100%);border:1.5px solid rgba(34,211,238,.8);border-radius:18px;padding:13px 13px 11px;color:#E0F2FE;box-shadow:0 0 28px rgba(34,211,238,.36),inset 0 0 24px rgba(34,211,238,.12);overflow:hidden;}',
      '.kv30-holo-card::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(34,211,238,.06) 0px,rgba(34,211,238,.06) 1px,transparent 1px,transparent 4px);pointer-events:none;}',
      '.kv30-holo-card::after{content:"";position:absolute;left:0;right:0;height:28px;background:linear-gradient(180deg,transparent,rgba(34,211,238,.16),transparent);animation:kv30Scan 2.8s linear infinite;pointer-events:none;}',
      '@keyframes kv30Scan{0%{top:-30px;}100%{top:110%;}}',
      '.kv30-holo-corner{position:absolute;width:14px;height:14px;border-color:#22D3EE;border-style:solid;pointer-events:none;}',
      '.kv30-holo-corner.tl{top:5px;left:5px;border-width:2.5px 0 0 2.5px;border-radius:4px 0 0 0;}',
      '.kv30-holo-corner.tr{top:5px;right:5px;border-width:2.5px 2.5px 0 0;border-radius:0 4px 0 0;}',
      '.kv30-holo-corner.bl{bottom:5px;left:5px;border-width:0 0 2.5px 2.5px;border-radius:0 0 0 4px;}',
      '.kv30-holo-corner.br{bottom:5px;right:5px;border-width:0 2.5px 2.5px 0;border-radius:0 0 4px 0;}',
      '.kv30-holo-head{position:relative;z-index:2;display:flex;align-items:center;gap:10px;margin-bottom:9px;}',
      '.kv30-holo-ava{position:relative;width:56px;height:56px;border-radius:14px;background:radial-gradient(circle,rgba(34,211,238,.28),rgba(15,23,42,.9));border:1.5px solid #22D3EE;display:flex;align-items:center;justify-content:center;flex-shrink:0;}',
      '.kv30-holo-ava img{width:48px;height:48px;object-fit:contain;animation:kv30Breathe 2.1s ease-in-out infinite;}',
      '@keyframes kv30Breathe{0%,100%{transform:translateY(0) scale(1);}50%{transform:translateY(-2.5px) scale(1.04);}}',
      '.kv30-holo-dot{position:absolute;bottom:-3px;right:-3px;width:13px;height:13px;border-radius:999px;border:2px solid #081A2A;background:#22C55E;}',
      '.kv30-holo-dot.break{background:#F59E0B;}',
      '.kv30-holo-dot.off{background:#94A3B8;}',
      '.kv30-holo-grade{display:inline-flex;align-items:center;gap:3px;font-size:10px;font-weight:900;padding:2px 8px;border-radius:999px;}',
      '.kv30-holo-grade.ssr{background:linear-gradient(135deg,#F59E0B,#DC2626);color:#FFFBEB;box-shadow:0 0 10px rgba(245,158,11,.6);}',
      '.kv30-holo-grade.sr{background:linear-gradient(135deg,#0EA5E9,#2563EB);color:#FFF;}',
      '.kv30-holo-grade.r{background:linear-gradient(135deg,#10B981,#047857);color:#FFF;}',
      '.kv30-holo-grade.n{background:#475569;color:#F8FAFC;}',
      '.kv30-holo-close{margin-left:auto;border:1px solid rgba(34,211,238,.5);background:rgba(15,23,42,.7);color:#67E8F9;width:28px;height:28px;border-radius:999px;font-size:13px;font-weight:900;cursor:pointer;}',
      '.kv30-holo-stats{position:relative;z-index:2;display:grid;gap:5px;margin-bottom:9px;}',
      '.kv30-holo-srow{display:flex;align-items:center;gap:7px;font-size:11px;font-weight:900;color:#BAE6FD;}',
      '.kv30-holo-srow .lbl{width:62px;white-space:nowrap;}',
      '.kv30-holo-segs{flex:1;display:grid;grid-template-columns:repeat(5,1fr);gap:3px;}',
      '.kv30-holo-seg{height:8px;border-radius:3px;background:rgba(148,163,184,.2);border:1px solid rgba(34,211,238,.22);}',
      '.kv30-holo-seg.on{background:linear-gradient(90deg,#22D3EE,#38BDF8);box-shadow:0 0 7px rgba(34,211,238,.7);border-color:#67E8F9;}',
      '.kv30-holo-seg.on.hi{background:linear-gradient(90deg,#FACC15,#EA580C);box-shadow:0 0 8px rgba(249,115,22,.75);border-color:#FDE047;}',
      '.kv30-holo-tags{position:relative;z-index:2;display:flex;flex-wrap:wrap;gap:4px;margin-bottom:10px;}',
      '.kv30-holo-tag{font-size:9.5px;font-weight:800;padding:2px 7px;border-radius:999px;background:rgba(34,211,238,.14);border:1px solid rgba(34,211,238,.45);color:#CFFAFE;}',
      '.kv30-holo-tag.fun{background:rgba(234,88,12,.22);border-color:rgba(251,146,60,.6);color:#FFEDD5;}',
      '.kv30-holo-actions{position:relative;z-index:2;display:grid;grid-template-columns:repeat(3,1fr);gap:7px;}',
      '.kv30-hact{border:1.5px solid rgba(34,211,238,.55);background:rgba(12,35,54,.85);color:#E0F2FE;border-radius:12px;padding:7px 4px;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:10px;font-weight:900;cursor:pointer;}',
      '.kv30-hact .ico{font-size:16px;line-height:1;}',
      '.kv30-hact.call{border-color:#FB923C;background:linear-gradient(180deg,rgba(234,88,12,.45),rgba(124,45,18,.7));}',
      '.kv30-hact.zone{border-color:#34D399;background:rgba(6,78,59,.62);}',
      '.kv30-hact.edit{border-color:#38BDF8;background:rgba(12,74,110,.62);}',
      '.kv30-gl-fallback{padding:24px;text-align:center;color:#FEF3C7;font-size:13px;font-weight:800;}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ── Procedural Canvas Textures ── */
  function makeFloorTexture() {
    var c = document.createElement('canvas'); c.width = 512; c.height = 512;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#C7B296'; ctx.fillRect(0, 0, 512, 512);
    var step = 64;
    for (var y = 0; y < 512; y += step) {
      for (var x = 0; x < 512; x += step) {
        ctx.fillStyle = ((x / step + y / step) % 2 === 0) ? '#CCB89E' : '#C1AB8E';
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
        ctx.strokeStyle = 'rgba(82,62,40,0.34)'; ctx.lineWidth = 2;
        ctx.strokeRect(x, y, step, step);
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3.2);
    return tex;
  }

  function makeKitchenTileTexture() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#C7CDD6'; ctx.fillRect(0, 0, 256, 256);
    for (var y = 0; y < 256; y += 32) {
      for (var x = 0; x < 256; x += 32) {
        ctx.fillStyle = ((x / 32 + y / 32) % 2 === 0) ? '#CDD3DC' : '#BCC3CE';
        ctx.fillRect(x + 1, y + 1, 30, 30);
        ctx.strokeStyle = 'rgba(65,75,90,0.28)'; ctx.strokeRect(x, y, 32, 32);
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3.5, 1.4);
    return tex;
  }

  function makeWoodTexture() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 128;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#C48F58'; ctx.fillRect(0, 0, 256, 128);
    for (var i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(135,84,38,0.18)' : 'rgba(255,218,165,0.16)';
      ctx.fillRect(0, i * 21, 256, 19);
      ctx.fillStyle = 'rgba(84,48,20,0.32)'; ctx.fillRect(0, i * 21, 256, 2);
    }
    return new THREE.CanvasTexture(c);
  }

  function makeBlackTileTexture() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 128;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#1E242C'; ctx.fillRect(0, 0, 256, 128);
    for (var y = 0; y < 128; y += 32) {
      for (var x = 0; x < 256; x += 64) {
        ctx.fillStyle = ((x / 64 + y / 32) % 2 === 0) ? '#262D36' : '#1E242C';
        ctx.fillRect(x + 2, y + 2, 60, 28);
        ctx.strokeStyle = 'rgba(255,255,255,0.09)'; ctx.strokeRect(x, y, 64, 32);
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2.5, 1);
    return tex;
  }

  function makeBackWallTexture() {
    var c = document.createElement('canvas'); c.width = 1024; c.height = 256;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#2B221F'; ctx.fillRect(0, 0, 1024, 256);
    var grad = ctx.createLinearGradient(0, 16, 0, 148);
    grad.addColorStop(0, '#7F1D1D'); grad.addColorStop(0.55, '#EA580C'); grad.addColorStop(1, '#FACC15');
    ctx.fillStyle = grad; ctx.fillRect(0, 12, 1024, 134);
    ctx.fillStyle = '#171110';
    var bldgs = [
      [0,55,40],[40,35,34],[74,65,42],[116,40,36],[152,70,40],[192,28,32],[224,52,44],
      [268,14,18],[286,4,14],[300,18,16],[316,58,48],[364,34,34],[398,64,46],[444,44,32],
      [476,22,28],[504,50,42],[546,32,36],[582,66,44],[626,12,18],[644,6,18],[662,18,16],
      [678,52,42],[720,38,40],[760,64,44],[804,30,38],[842,56,42],[884,42,38],[922,60,46],[968,46,56]
    ];
    for (var i = 0; i < bldgs.length; i++) {
      var bx = bldgs[i][0], by = bldgs[i][1] + 20, bw = bldgs[i][2];
      ctx.fillRect(bx, by, bw, 146 - by);
    }
    ctx.fillStyle = '#FEF08A'; ctx.font = '900 18px sans-serif';
    ctx.fillText('CHICAGO', 910, 42);
    ctx.fillStyle = '#A30000'; ctx.fillRect(0, 146, 1024, 52);
    ctx.fillStyle = '#FFA500'; ctx.fillRect(0, 146, 1024, 4); ctx.fillRect(0, 194, 1024, 4);
    ctx.fillStyle = '#FFFBEB'; ctx.font = '900 24px sans-serif';
    for (var x = 22; x < 1024; x += 256) ctx.fillText('🔥 FLAMING KUMA', x, 180);
    ctx.fillStyle = '#3B2C28'; ctx.fillRect(0, 198, 1024, 58);
    return new THREE.CanvasTexture(c);
  }

  function makeCorridorMuralTexture() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#B92B34'; ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#7F1D1D'; ctx.fillRect(0, 180, 256, 76);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 174, 256, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.font = '900 22px sans-serif';
    ctx.fillText('KOREAN', 24, 54);
    ctx.fillText('CORN DOG', 24, 82);
    ctx.fillStyle = '#FEF08A'; ctx.font = '900 18px sans-serif';
    ctx.fillText('HOT CHICKEN', 24, 114);
    var tex = new THREE.CanvasTexture(c);
    var img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = function () { ctx.drawImage(img, 144, 50, 96, 96); tex.needsUpdate = true; };
    img.src = './kumamainlogo2-transparent.png';
    return tex;
  }

  function makeOpenSignTexture(isOn, num) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 128;
    var ctx = c.getContext('2d');
    ctx.fillStyle = isOn ? '#0A0D16' : '#1E242E';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = isOn ? '#38BDF8' : '#475569';
    ctx.lineWidth = 10;
    roundRect(ctx, 10, 10, 236, 108, 22); ctx.stroke();
    if (isOn) {
      ctx.shadowColor = '#EF4444'; ctx.shadowBlur = 18;
      ctx.fillStyle = '#FF3B30';
    } else {
      ctx.fillStyle = '#475569';
    }
    ctx.font = '900 64px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('OPEN', 128, 66);
    ctx.shadowBlur = 0;
    ctx.fillStyle = isOn ? '#7DD3FC' : '#64748B';
    ctx.font = '900 16px sans-serif';
    ctx.fillText('#' + num + (isOn ? ' ON' : ' OFF'), 128, 104);
    return new THREE.CanvasTexture(c);
  }

  function makeMatTexture(labelText, isLarge) {
    var c = document.createElement('canvas'); c.width = 512; c.height = 256;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#181C22'; ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = '#EAB308'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, 492, 236);
    ctx.fillStyle = '#252B34';
    for (var i = -256; i < 768; i += 28) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 128, 256); ctx.lineTo(i + 140, 256); ctx.lineTo(i + 12, 0); ctx.fill();
    }
    ctx.fillStyle = '#A30000';
    ctx.beginPath(); ctx.arc(isLarge ? 140 : 120, 128, isLarge ? 56 : 48, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.font = isLarge ? '900 44px sans-serif' : '900 50px sans-serif';
    ctx.fillText(labelText, isLarge ? 215 : 190, 144);
    var tex = new THREE.CanvasTexture(c);
    var logoImg = new Image(); logoImg.crossOrigin = 'anonymous';
    logoImg.onload = function () {
      ctx.drawImage(logoImg, isLarge ? 80 : 66, isLarge ? 68 : 74, isLarge ? 120 : 108, isLarge ? 120 : 108);
      tex.needsUpdate = true;
    };
    logoImg.src = './kumamainlogo2-transparent.png';
    return tex;
  }

  function makeHoloRingTexture(colorHex) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var ctx = c.getContext('2d');
    var grad = ctx.createRadialGradient(128, 128, 20, 128, 128, 124);
    grad.addColorStop(0, 'rgba(34,211,238,0.52)');
    grad.addColorStop(0.55, 'rgba(34,211,238,0.14)');
    grad.addColorStop(1, 'rgba(34,211,238,0)');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = colorHex || '#67E8F9'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(128, 128, 108, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 4; ctx.setLineDash([20, 14]);
    ctx.beginPath(); ctx.arc(128, 128, 84, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    return new THREE.CanvasTexture(c);
  }

  function makeSoftShadowTexture() {
    var c = document.createElement('canvas'); c.width = 128; c.height = 128;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(64, 64, 6, 64, 64, 58);
    g.addColorStop(0, 'rgba(15,12,10,0.48)');
    g.addColorStop(0.6, 'rgba(15,12,10,0.18)');
    g.addColorStop(1, 'rgba(15,12,10,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  function makeBoxwoodTexture() {
    var c = document.createElement('canvas'); c.width = 128; c.height = 128;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#166534'; ctx.fillRect(0, 0, 128, 128);
    var greens = ['#15803D', '#22C55E', '#14532D', '#4ADE80', '#16A34A'];
    for (var i = 0; i < 220; i++) {
      ctx.fillStyle = greens[i % greens.length];
      ctx.beginPath(); ctx.arc((i * 47) % 128, (i * 73) % 128, 4 + (i % 5), 0, Math.PI * 2); ctx.fill();
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
  }

  function makeGlassDrinkFrontTexture() {
    var c = document.createElement('canvas'); c.width = 128; c.height = 256;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#DFF2FF'; ctx.fillRect(0, 0, 128, 256);
    var rows = ['#EF4444', '#CBD5E1', '#FACC15', '#EA580C', '#60A5FA'];
    for (var r = 0; r < 5; r++) {
      var y = 26 + r * 44;
      ctx.fillStyle = rows[r];
      for (var col = 0; col < 4; col++) ctx.fillRect(14 + col * 26, y, 20, 28);
      ctx.fillStyle = '#94A3B8'; ctx.fillRect(8, y + 30, 112, 4);
    }
    return new THREE.CanvasTexture(c);
  }

  function makeLabelSprite(text, bgColor, textColor) {
    var c = document.createElement('canvas'); c.width = 192; c.height = 56;
    var ctx = c.getContext('2d');
    ctx.fillStyle = bgColor || 'rgba(15,23,42,0.88)';
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 3;
    roundRect(ctx, 4, 4, 184, 48, 20); ctx.fill(); ctx.stroke();
    ctx.fillStyle = textColor || '#FFFBEB';
    ctx.font = '900 23px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, 96, 29);
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    sp.scale.set(1.5, 0.44, 1);
    return sp;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function loadTex(url) {
    if (state.textures[url]) return state.textures[url];
    var t = state.texLoader.load(url);
    t.encoding = THREE.sRGBEncoding;
    state.textures[url] = t;
    return t;
  }

  function tagHit(obj, kind, id) {
    obj.userData.hitKind = kind;
    obj.userData.hitId = id;
    if (kind === 'table') state.tableHits.push(obj);
    else state.stationHits.push(obj);
  }

  /* ── Single Movable Item Registry (EVERY item in store & corridor!) ── */
  function registerMovable(id, group, opts) {
    var saved = state.savedLayout[id];
    var bx = (saved && typeof saved.x === 'number') ? saved.x : opts.defX;
    var bz = (saved && typeof saved.z === 'number') ? saved.z : opts.defZ;
    var bry = (saved && typeof saved.rotY === 'number') ? saved.rotY : (opts.defRotY || 0);
    group.position.set(bx, opts.baseY || 0, bz);
    group.rotation.y = bry;
    group.traverse(function (child) {
      if (child.isMesh || child.isSprite) {
        child.userData.movableId = id;
        state.movableHits.push(child);
      }
    });
    state.movables[id] = {
      id: id, group: group,
      baseY: opts.baseY || 0,
      defX: opts.defX, defZ: opts.defZ, defRotY: opts.defRotY || 0,
      labelKo: opts.labelKo || id, labelEn: opts.labelEn || id,
      kind: opts.kind || 'prop',
      stationKey: opts.stationKey || null,
      bounce: 0
    };
    if (opts.kind === 'corridor') state.corridorCount++;
    state.scene.add(group);
    return group;
  }

  function buildChair(matSeat, matLeg, x, z, rotY) {
    var g = new THREE.Group();
    g.position.set(x, 0, z); g.rotation.y = rotY;
    var seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.44), matSeat);
    seat.position.y = 0.46; seat.castShadow = true; seat.receiveShadow = true; g.add(seat);
    var back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.06), matSeat);
    back.position.set(0, 0.72, -0.19); back.castShadow = true; g.add(back);
    var legGeo = new THREE.CylinderGeometry(0.025, 0.02, 0.46, 6);
    [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]].forEach(function (lp) {
      var leg = new THREE.Mesh(legGeo, matLeg);
      leg.position.set(lp[0], 0.23, lp[1]); leg.castShadow = true; g.add(leg);
    });
    return g;
  }

  function buildTable3D(spec, woodMat, metalMat, chairMat) {
    var g = new THREE.Group();
    var top = new THREE.Mesh(new THREE.BoxGeometry(spec.w, 0.10, spec.d), woodMat.clone());
    top.position.y = 0.76; top.castShadow = true; top.receiveShadow = true;
    tagHit(top, 'table', spec.id); g.add(top);

    var rim = new THREE.Mesh(new THREE.BoxGeometry(spec.w - 0.1, 0.05, spec.d - 0.1), metalMat);
    rim.position.y = 0.69; g.add(rim);

    var lx = spec.w * 0.42, lz = spec.d * 0.40;
    var legGeo = new THREE.BoxGeometry(0.08, 0.72, 0.08);
    [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(function (p) {
      var leg = new THREE.Mesh(legGeo, metalMat);
      leg.position.set(p[0], 0.36, p[1]); leg.castShadow = true; g.add(leg);
    });

    var chairs = [];
    if (spec.seats === 6) [-0.68, 0, 0.68].forEach(function (cx) { chairs.push([cx, -spec.d * 0.56, 0], [cx, spec.d * 0.56, Math.PI]); });
    else if (spec.seats === 4) [-0.4, 0.4].forEach(function (cx) { chairs.push([cx, -spec.d * 0.58, 0], [cx, spec.d * 0.58, Math.PI]); });
    else chairs.push([0, -spec.d * 0.58, 0], [0, spec.d * 0.58, Math.PI]);
    chairs.forEach(function (cs) { g.add(buildChair(chairMat, metalMat, cs[0], cs[1], cs[2])); });

    var propsG = new THREE.Group(); propsG.position.y = 0.82;
    var tray = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.36), new THREE.MeshStandardMaterial({ color: 0xB91C1C, roughness: 0.5 }));
    tray.position.set(-0.1, 0.02, 0); propsG.add(tray);
    var cd = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.28, 8), new THREE.MeshStandardMaterial({ color: 0xF59E0B }));
    cd.rotation.z = Math.PI * 0.42; cd.position.set(-0.1, 0.08, 0); propsG.add(cd);
    var cup = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.22, 10), new THREE.MeshStandardMaterial({ color: 0xFEF08A, transparent: true, opacity: 0.9 }));
    cup.position.set(0.28, 0.11, -0.05); propsG.add(cup);
    propsG.visible = false; g.add(propsG);

    var seatBear = new THREE.Sprite(new THREE.SpriteMaterial({ map: loadTex(spec.seats >= 4 ? SEAT_EAT_URLS[0] : SEAT_DRINK_URLS[0]), transparent: true }));
    seatBear.scale.set(0.84, 0.84, 1); seatBear.position.set(spec.seats >= 4 ? -0.32 : 0, 0.96, -spec.d * 0.48);
    seatBear.visible = false; g.add(seatBear);

    var cleanBadge = makeLabelSprite('✨ CLEAN', 'rgba(202,138,4,0.92)', '#FFFBEB');
    cleanBadge.scale.set(0.92, 0.26, 1); cleanBadge.position.set(0, 1.24, 0); cleanBadge.visible = false; g.add(cleanBadge);

    var idTag = makeLabelSprite(spec.kind, 'rgba(20,24,32,0.78)', '#FEF3C7');
    idTag.scale.set(0.56, 0.18, 1); idTag.position.set(spec.w * 0.34, 0.88, spec.d * 0.3); g.add(idTag);

    registerMovable('tbl_' + spec.id, g, {
      defX: spec.x, defZ: spec.z, baseY: 0, kind: 'table',
      labelKo: spec.kind + ' 테이블', labelEn: spec.kind + ' Table'
    });
    state.tableMeshes[spec.id] = {
      group: g, top: top, props: propsG, seatBear: seatBear, cleanBadge: cleanBadge,
      kind: spec.kind, seats: spec.seats, bounce: 0, lastStatus: ''
    };
  }

  function buildFridge3D(key, x, z, w, h, d, bodyColor, doorMode, isGlass, labelKo, labelEn) {
    var g = new THREE.Group();
    var bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, metalness: bodyColor === 0xFFFFFF ? 0.12 : 0.65, roughness: 0.35 });
    var handleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.25 });
    var box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bodyMat);
    box.position.y = h / 2; box.castShadow = true; box.receiveShadow = true;
    tagHit(box, 'station', key); g.add(box);

    if (doorMode === 'lid') {
      var dp = new THREE.Group(); dp.position.set(0, h, -d / 2);
      var lid = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, 0.08, d * 0.98), new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.3 }));
      lid.position.set(0, 0.04, d / 2); tagHit(lid, 'station', key); dp.add(lid);
      var lHandle = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.08), handleMat);
      lHandle.position.set(0, 0.09, d - 0.12); dp.add(lHandle);
      g.add(dp);
      state.fridgeDoors[key] = { mode: 'lid', pivots: [dp], openAmt: 0, opening: false };
    } else if (doorMode === 'double') {
      var pL = new THREE.Group(); pL.position.set(-w / 2, h / 2, d / 2 + 0.02);
      var pR = new THREE.Group(); pR.position.set(w / 2, h / 2, d / 2 + 0.02);
      var dMat = new THREE.MeshStandardMaterial({ color: 0xDCE3EB, metalness: 0.72, roughness: 0.25 });
      var dL = new THREE.Mesh(new THREE.BoxGeometry(w * 0.47, h * 0.88, 0.06), dMat); dL.position.x = w * 0.24;
      var dR = new THREE.Mesh(new THREE.BoxGeometry(w * 0.47, h * 0.88, 0.06), dMat); dR.position.x = -w * 0.24;
      var hL = new THREE.Mesh(new THREE.BoxGeometry(0.05, Math.min(0.42, h * 0.35), 0.06), handleMat); hL.position.set(w * 0.42, 0.08, 0.05);
      var hR = new THREE.Mesh(new THREE.BoxGeometry(0.05, Math.min(0.42, h * 0.35), 0.06), handleMat); hR.position.set(-w * 0.42, 0.08, 0.05);
      tagHit(dL, 'station', key); tagHit(dR, 'station', key);
      pL.add(dL); pL.add(hL); pR.add(dR); pR.add(hR); g.add(pL); g.add(pR);
      state.fridgeDoors[key] = { mode: 'double', pivots: [pL, pR], openAmt: 0, opening: false };
    } else {
      var pS = new THREE.Group(); pS.position.set(w / 2, h / 2, d / 2 + 0.02);
      var sMat = isGlass
        ? new THREE.MeshStandardMaterial({ map: makeGlassDrinkFrontTexture(), roughness: 0.15, metalness: 0.1 })
        : new THREE.MeshStandardMaterial({ color: 0xDCE3EB, metalness: 0.72, roughness: 0.25 });
      var dS = new THREE.Mesh(new THREE.BoxGeometry(w * 0.90, h * 0.88, 0.06), sMat);
      dS.position.x = -w * 0.45; tagHit(dS, 'station', key); pS.add(dS);
      var hS = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.44, 0.06), handleMat);
      hS.position.set(-w * 0.82, 0.1, 0.05); pS.add(hS);
      g.add(pS);
      state.fridgeDoors[key] = { mode: 'single', pivots: [pS], openAmt: 0, opening: false };
    }

    var led = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.09, 0.04), new THREE.MeshBasicMaterial({ color: 0x4ADE80 }));
    led.position.set(w * 0.22, h - 0.12, d / 2 + 0.05); g.add(led);
    var dot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), new THREE.MeshBasicMaterial({ color: 0x38BDF8 }));
    dot.position.set(0, h + 0.28, 0); g.add(dot);
    state.stationDots[key] = dot;

    registerMovable(key, g, { defX: x, defZ: z, baseY: 0, kind: 'kitchen', stationKey: key, labelKo: labelKo, labelEn: labelEn });
    return g;
  }

  /* ── Single Corridor Item Builders (Beside Sofa — IMG_1865 00:44–00:50) ── */
  function buildHighChair(colorHex) {
    var g = new THREE.Group();
    var wm = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.65 });
    var seat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.30), wm); seat.position.y = 0.56; seat.castShadow = true; g.add(seat);
    var back = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.045), wm); back.position.set(0, 0.70, -0.13); g.add(back);
    var bar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.035), wm); bar.position.set(0, 0.64, 0.12); g.add(bar);
    [[-0.13, -0.12], [0.13, -0.12], [-0.13, 0.12], [0.13, 0.12]].forEach(function (p) {
      var l = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.56, 0.04), wm);
      l.position.set(p[0], 0.28, p[1]); l.castShadow = true; g.add(l);
    });
    return g;
  }

  function buildCorridorItems() {
    // Left (West) corridor wall line (X = -6.48), clean south-to-north spacing with open center aisle!
    // 1. Black "THANK YOU" Trash Bin (by side entrance door)
    var ty = new THREE.Group();
    var tyBody = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.78, 0.38), new THREE.MeshStandardMaterial({ color: 0x18181B, roughness: 0.5 }));
    tyBody.position.y = 0.39; tyBody.castShadow = true; ty.add(tyBody);
    var tySlot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.04), new THREE.MeshBasicMaterial({ color: 0x09090B }));
    tySlot.position.set(0, 0.66, 0.19); ty.add(tySlot);
    var tyLbl = makeLabelSprite('THANK YOU', '#111827', '#E5E7EB');
    tyLbl.scale.set(0.42, 0.13, 1); tyLbl.position.set(0, 0.50, 0.21); ty.add(tyLbl);
    registerMovable('corr_thankyou_bin', ty, { defX: -6.40, defZ: 1.85, baseY: 0, kind: 'corridor', stationKey: 'foh_hall', labelKo: 'THANK YOU 수거함', labelEn: 'Thank You Bin' });

    // 2. Wood High Chair #1
    registerMovable('corr_highchair_1', buildHighChair(0xA66E3E), { defX: -6.46, defZ: 1.08, baseY: 0, kind: 'corridor', stationKey: 'counter_wc', labelKo: '하이체어 #1', labelEn: 'High Chair #1' });
    // 3. Wood High Chair #2
    registerMovable('corr_highchair_2', buildHighChair(0x945D30), { defX: -6.46, defZ: 0.48, baseY: 0, kind: 'corridor', stationKey: 'counter_wc', labelKo: '하이체어 #2', labelEn: 'High Chair #2' });

    // 4. Delivery Box #1
    var b1 = new THREE.Group();
    var bm1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.32), new THREE.MeshStandardMaterial({ color: 0xC69C6D, roughness: 0.88 }));
    bm1.position.y = 0.14; bm1.castShadow = true; b1.add(bm1);
    var tp1 = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.025, 0.05), new THREE.MeshBasicMaterial({ color: 0xE7D5B8 }));
    tp1.position.y = 0.285; b1.add(tp1);
    registerMovable('corr_box_1', b1, { defX: -6.46, defZ: -0.14, baseY: 0, kind: 'corridor', stationKey: 'counter_wc', labelKo: '택배 박스 #1', labelEn: 'Box #1' });

    // 5. Delivery Box #2
    var b2 = new THREE.Group();
    var bm2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.30), new THREE.MeshStandardMaterial({ color: 0xB88B5A, roughness: 0.88 }));
    bm2.position.y = 0.12; bm2.castShadow = true; b2.add(bm2);
    registerMovable('corr_box_2', b2, { defX: -6.46, defZ: -0.66, baseY: 0, kind: 'corridor', stationKey: 'counter_wc', labelKo: '납품 박스 #2', labelEn: 'Box #2' });

    // 6. 1-Gal Sauce Jug #1 (Kuma Orange)
    var j1 = new THREE.Group();
    var jc1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.30, 0.16), new THREE.MeshStandardMaterial({ color: 0xEA580C, roughness: 0.4 }));
    jc1.position.y = 0.15; jc1.castShadow = true; j1.add(jc1);
    var cap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 8), new THREE.MeshBasicMaterial({ color: 0xFFFFFF }));
    cap1.position.y = 0.32; j1.add(cap1);
    registerMovable('corr_jug_1', j1, { defX: -6.54, defZ: -1.12, baseY: 0, kind: 'corridor', stationKey: 'counter_wc', labelKo: '소스통 #1 (1Gal)', labelEn: 'Sauce Jug #1' });

    // 7. 1-Gal Sauce Jug #2 (Mayo White)
    var j2 = new THREE.Group();
    var jc2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.30, 0.16), new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.45 }));
    jc2.position.y = 0.15; jc2.castShadow = true; j2.add(jc2);
    var cap2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 8), new THREE.MeshBasicMaterial({ color: 0xDC2626 }));
    cap2.position.y = 0.32; j2.add(cap2);
    registerMovable('corr_jug_2', j2, { defX: -6.26, defZ: -1.12, baseY: 0, kind: 'corridor', stationKey: 'counter_wc', labelKo: '마요통 #2 (1Gal)', labelEn: 'Mayo Jug #2' });

    // Right (Partition) corridor wall line (X = -5.00), cleanly separated from left wall!
    // 8. Yellow Wet Floor Sign
    var wf = new THREE.Group();
    var wMat = new THREE.MeshStandardMaterial({ color: 0xFACC15, roughness: 0.45 });
    var wl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.46, 0.035), wMat); wl.position.set(0, 0.22, -0.06); wl.rotation.x = -0.2; wf.add(wl);
    var wr = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.46, 0.035), wMat); wr.position.set(0, 0.22, 0.06); wr.rotation.x = 0.2; wf.add(wr);
    registerMovable('corr_wet_sign', wf, { defX: -5.06, defZ: 1.48, baseY: 0, kind: 'corridor', stationKey: 'foh_hall', labelKo: '미끄럼주의 표지', labelEn: 'Wet Floor Sign' });

    // 9. Broom
    var br = new THREE.Group();
    var bh = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.05, 6), new THREE.MeshStandardMaterial({ color: 0xD97706 }));
    bh.position.y = 0.56; bh.rotation.z = 0.10; br.add(bh);
    var bb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.06), new THREE.MeshStandardMaterial({ color: 0x1E293B }));
    bb.position.set(0.05, 0.07, 0); br.add(bb);
    registerMovable('corr_broom', br, { defX: -4.96, defZ: 0.96, baseY: 0, kind: 'corridor', stationKey: 'foh_hall', labelKo: '빗자루', labelEn: 'Broom' });

    // 10. Mop Bucket (Blue lobby bucket)
    var mb = new THREE.Group();
    var mbM = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.28, 0.26), new THREE.MeshStandardMaterial({ color: 0x2563EB, roughness: 0.45 }));
    mbM.position.y = 0.14; mbM.castShadow = true; mb.add(mbM);
    registerMovable('corr_mop_bucket', mb, { defX: -5.06, defZ: 0.30, baseY: 0, kind: 'corridor', stationKey: 'boh_closing', labelKo: '걸레 양동이', labelEn: 'Mop Bucket' });

    // 11. Folding Orange/Wood Step Ladder (IMG_1865 00:49 right side)
    var ld = new THREE.Group();
    var ldMat = new THREE.MeshStandardMaterial({ color: 0xC2410C, roughness: 0.5 });
    var l1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.86, 0.28), ldMat); l1.position.set(-0.14, 0.42, 0); l1.rotation.z = -0.14; ld.add(l1);
    var l2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.86, 0.28), ldMat); l2.position.set(0.14, 0.42, 0); l2.rotation.z = 0.14; ld.add(l2);
    [0.20, 0.44, 0.68].forEach(function (ry) {
      var rg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.035, 0.20), new THREE.MeshStandardMaterial({ color: 0xE7E5E4 }));
      rg.position.set(0, ry, 0); ld.add(rg);
    });
    registerMovable('corr_step_ladder', ld, { defX: -5.06, defZ: -0.46, baseY: 0, kind: 'corridor', stationKey: 'counter_wc', labelKo: '접이식 사다리', labelEn: 'Step Ladder' });

    // 12. Round Gray Brute Trash Bin (Hall side next to sofa)
    var gb = new THREE.Group();
    var gbM = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.54, 14), new THREE.MeshStandardMaterial({ color: 0x6B7280, roughness: 0.6 }));
    gbM.position.y = 0.27; gbM.castShadow = true; gb.add(gbM);
    registerMovable('corr_gray_bin', gb, { defX: -4.15, defZ: 1.02, baseY: 0, kind: 'corridor', stationKey: 'foh_hall', labelKo: '회색 대형 휴지통', labelEn: 'Gray Bin' });
  }

  /* ── 3 Real Glowing LED OPEN Signs (IMG_1865: 00:08, 00:12, 00:20) ── */
  function buildOpenSign(num, x, y, z, rotY, labelKo, labelEn) {
    var g = new THREE.Group();
    var isOn = !!state.openSignState[num];
    var frame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.56, 0.08), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4 }));
    tagHit(frame, 'opensign', num); g.add(frame);
    var tex = makeOpenSignTexture(isOn, num);
    var faceMat = new THREE.MeshBasicMaterial({ map: tex });
    var front = new THREE.Mesh(new THREE.PlaneGeometry(1.10, 0.48), faceMat);
    front.position.z = 0.045; tagHit(front, 'opensign', num); g.add(front);
    var back = new THREE.Mesh(new THREE.PlaneGeometry(1.10, 0.48), faceMat);
    back.position.z = -0.045; back.rotation.y = Math.PI; tagHit(back, 'opensign', num); g.add(back);
    state.openSignMeshes[num] = { group: g, mat: faceMat };
    registerMovable('open_sign_' + num, g, {
      defX: x, defZ: z, defRotY: rotY, baseY: y, kind: 'opensign',
      labelKo: labelKo, labelEn: labelEn
    });
  }

  function toggleOpenSign(num) {
    var n = Number(num);
    if (!state.openSignMeshes[n]) return;
    state.openSignState[n] = !state.openSignState[n];
    saveOpenSigns();
    var on = !!state.openSignState[n];
    state.openSignMeshes[n].mat.map = makeOpenSignTexture(on, n);
    state.openSignMeshes[n].mat.needsUpdate = true;
    try {
      if (typeof showToast === 'function') {
        showToast('OPEN #' + n + (on ? tr(' ON (켜짐)', ' ON') : tr(' OFF (꺼짐 · 플러그 확인!)', ' OFF (unplug check!)')));
      }
    } catch (e) {}
  }

  /* ── Build Complete Real-Store #342 3D Scene ── */
  function buildScene() {
    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x10151F);
    scene.fog = new THREE.Fog(0x10151F, 28, 48);
    state.scene = scene;

    state.camera = new THREE.PerspectiveCamera(40, 390 / 500, 0.1, 100);
    state.dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    var hemi = new THREE.HemisphereLight(0xFFFBEB, 0x3B2F2F, 0.74); scene.add(hemi);
    var dir = new THREE.DirectionalLight(0xFFEBD0, 0.80);
    dir.position.set(7, 14, 8); dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.near = 2; dir.shadow.camera.far = 36;
    dir.shadow.camera.left = -10; dir.shadow.camera.right = 10;
    dir.shadow.camera.top = 10; dir.shadow.camera.bottom = -10;
    dir.shadow.bias = -0.001; scene.add(dir);
    var neonPt = new THREE.PointLight(0xFF6B2C, 0.85, 9); neonPt.position.set(-4.5, 2.5, -2.5); scene.add(neonPt);
    var kitchenPt = new THREE.PointLight(0xE0F2FE, 0.85, 13); kitchenPt.position.set(0, 3.2, -5.4); scene.add(kitchenPt);
    state.lights = { hemi: hemi, dir: dir, neon: neonPt, kitchen: kitchenPt };

    // Architectural Base Floor Slab (extended slightly west for clean corridor walkway)
    var slab = new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.5, 15.0), new THREE.MeshStandardMaterial({ color: 0x302722, roughness: 0.92 }));
    slab.position.set(-0.15, -0.26, -0.2); slab.receiveShadow = true; scene.add(slab);

    var hallFloor = new THREE.Mesh(new THREE.PlaneGeometry(13.8, 10.8), new THREE.MeshStandardMaterial({ map: makeFloorTexture(), roughness: 0.78 }));
    hallFloor.rotation.x = -Math.PI / 2; hallFloor.position.set(-0.15, 0.005, 1.9); hallFloor.receiveShadow = true; scene.add(hallFloor);

    var kitFloor = new THREE.Mesh(new THREE.PlaneGeometry(13.8, 4.2), new THREE.MeshStandardMaterial({ map: makeKitchenTileTexture(), roughness: 0.72 }));
    kitFloor.rotation.x = -Math.PI / 2; kitFloor.position.set(-0.15, 0.006, -5.4); kitFloor.receiveShadow = true; scene.add(kitFloor);

    // Move-Mode Translucent Cyan Grid
    var grid = new THREE.GridHelper(13.6, 14, 0x22D3EE, 0x0EA5E9);
    grid.position.set(-0.15, 0.03, -0.2);
    grid.material.transparent = true; grid.material.opacity = 0.42;
    grid.visible = false; scene.add(grid);
    state.moveGrid = grid;

    // Selection Cyan Ring for Move Mode
    var selRing = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 1.5),
      new THREE.MeshBasicMaterial({ map: makeHoloRingTexture('#FACC15'), transparent: true, depthWrite: false, side: THREE.DoubleSide })
    );
    selRing.rotation.x = -Math.PI / 2; selRing.position.y = 0.05; selRing.visible = false;
    scene.add(selRing); state.selectRing = selRing;

    // ── Perimeter & Feature Walls ──
    var backWall = new THREE.Mesh(new THREE.BoxGeometry(13.8, 2.55, 0.24), new THREE.MeshStandardMaterial({ map: makeBackWallTexture(), roughness: 0.72 }));
    backWall.position.set(-0.15, 1.275, -3.28); backWall.castShadow = true; backWall.receiveShadow = true; scene.add(backWall);

    var outerMat = new THREE.MeshStandardMaterial({ color: 0x2B221F, roughness: 0.85 });
    var northWall = new THREE.Mesh(new THREE.BoxGeometry(13.8, 2.75, 0.22), outerMat);
    northWall.position.set(-0.15, 1.375, -7.52); scene.add(northWall);

    // West Outer Wall (Solid by corridor/WC at X=-6.95, Storefront glass South of side door)
    var westBack = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.0, 4.9), outerMat);
    westBack.position.set(-6.95, 1.0, -5.1); scene.add(westBack);
    var westCorr = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.75, 4.6), new THREE.MeshStandardMaterial({ color: 0x6B2729, roughness: 0.75 }));
    westCorr.position.set(-6.95, 0.875, -0.5); scene.add(westCorr);
    var westGlass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.9, 5.2), new THREE.MeshStandardMaterial({ color: 0x93C5FD, transparent: true, opacity: 0.22, roughness: 0.1 }));
    westGlass.position.set(-6.95, 1.0, 4.6); scene.add(westGlass);
    // Mullion + Blind #3 on West window
    var mullMat = new THREE.MeshStandardMaterial({ color: 0x18181B, metalness: 0.6 });
    [2.0, 4.6, 7.1].forEach(function (mz) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.05, 0.12), mullMat);
      m.position.set(-6.95, 1.02, mz); scene.add(m);
    });
    var blind3 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 2.4), new THREE.MeshStandardMaterial({ color: 0x334155 }));
    blind3.position.set(-6.90, 1.98, 4.6); scene.add(blind3);

    // South Storefront Glass Wall + 2 Window Blinds (low rail cutaway look)
    var sGlassL = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.35, 0.08), new THREE.MeshStandardMaterial({ color: 0x93C5FD, transparent: true, opacity: 0.18 }));
    sGlassL.position.set(-4.55, 0.72, 7.12); scene.add(sGlassL);
    var sGlassR = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.35, 0.08), new THREE.MeshStandardMaterial({ color: 0x93C5FD, transparent: true, opacity: 0.18 }));
    sGlassR.position.set(3.2, 0.72, 7.12); scene.add(sGlassR);
    [-6.9, -2.2, -0.1, 3.2, 6.6].forEach(function (mx) {
      var mp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.05, 0.14), mullMat);
      mp.position.set(mx, 1.02, 7.12); scene.add(mp);
    });
    // Bottom storefront brick sill
    var sill = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.22, 0.24), new THREE.MeshStandardMaterial({ color: 0x8C3D2B, roughness: 0.85 }));
    sill.position.set(-0.15, 0.11, 7.12); scene.add(sill);
    var blind1 = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.22, 0.16), new THREE.MeshStandardMaterial({ color: 0x334155 }));
    blind1.position.set(-4.55, 1.98, 7.06); scene.add(blind1);
    var blind2 = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.22, 0.16), new THREE.MeshStandardMaterial({ color: 0x334155 }));
    blind2.position.set(3.2, 1.98, 7.06); scene.add(blind2);

    // East Wall (Boxwood Green + Coral-Red Display Shelf Wall)
    var eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.1, 14.8), outerMat);
    eastWall.position.set(6.72, 1.05, -0.2); scene.add(eastWall);
    var eastGreen = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.0, 3.6), new THREE.MeshStandardMaterial({ map: makeBoxwoodTexture(), roughness: 0.9 }));
    eastGreen.position.set(6.58, 1.0, -0.8); scene.add(eastGreen);

    // Coral-Red Merch Display Shelf (Single Movable!)
    var shelfG = new THREE.Group();
    var shBack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.95, 2.4), new THREE.MeshStandardMaterial({ color: 0xDC554E, roughness: 0.55 }));
    shBack.position.y = 0.98; shBack.castShadow = true; shelfG.add(shBack);
    [0.52, 1.05, 1.58].forEach(function (sy) {
      var plank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 2.3), new THREE.MeshStandardMaterial({ color: 0xB91C1C }));
      plank.position.set(-0.08, sy, 0); shelfG.add(plank);
    });
    [0xFACC15, 0xFFFBEB, 0xFB923C].forEach(function (bc, bi) {
      var box = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.24), new THREE.MeshStandardMaterial({ color: bc }));
      box.position.set(-0.14, 0.68 + (bi % 2) * 0.52, -0.7 + bi * 0.7); shelfG.add(box);
    });
    registerMovable('item_east_shelf', shelfG, { defX: 6.32, defZ: 2.35, baseY: 0, kind: 'prop', labelKo: '레드 진열 선반', labelEn: 'Red Display Shelf' });

    // Black 3-Tier Supply Cart by East Boxwood Wall (Single Movable!)
    var cartG = new THREE.Group();
    [0.2, 0.62, 1.05].forEach(function (cy) {
      var sh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.70), new THREE.MeshStandardMaterial({ color: 0x1E293B }));
      sh.position.y = cy; sh.castShadow = true; cartG.add(sh);
    });
    [[-0.19, -0.31], [0.19, -0.31], [-0.19, 0.31], [0.19, 0.31]].forEach(function (cp) {
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.10, 6), new THREE.MeshStandardMaterial({ color: 0x64748B }));
      post.position.set(cp[0], 0.55, cp[1]); cartG.add(post);
    });
    registerMovable('item_east_cart', cartG, { defX: 6.18, defZ: 0.48, baseY: 0, kind: 'prop', labelKo: '3단 카트', labelEn: '3-Tier Cart' });

    // ── NARROW WEST CORRIDOR PARTITION WALL (Clean 1.85m cutaway between Tan Sofa & Corridor to WC!) ──
    var partWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.85, 2.35), new THREE.MeshStandardMaterial({ map: makeCorridorMuralTexture(), roughness: 0.68 }));
    partWall.position.set(-4.65, 0.925, -0.18); partWall.castShadow = true; partWall.receiveShadow = true; scene.add(partWall);
    // Clean Corridor Entrance Sign (mounted high on partition corner, not blocking items)
    var corrSign = makeLabelSprite('🚻 WC 복도', 'rgba(15,23,42,0.9)', '#FDE047');
    corrSign.scale.set(0.95, 0.25, 1); corrSign.position.set(-5.78, 1.82, -1.32); tagHit(corrSign, 'station', 'counter_wc'); scene.add(corrSign);

    // ── Clean, Detailed Cutaway Restroom (WC) at North End of Narrow Corridor ──
    var wcG = new THREE.Group(); wcG.position.set(-5.80, 0, -2.35);
    var wcFloor = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.06, 1.75), new THREE.MeshStandardMaterial({ color: 0xE7DBC8 }));
    wcFloor.position.y = 0.03; tagHit(wcFloor, 'station', 'counter_wc'); wcG.add(wcFloor);
    var wcBack = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.50, 0.14), new THREE.MeshStandardMaterial({ color: 0x6B2729, roughness: 0.7 }));
    wcBack.position.set(0, 0.75, -0.82); tagHit(wcBack, 'station', 'counter_wc'); wcG.add(wcBack);
    var wcRightWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.50, 1.75), new THREE.MeshStandardMaterial({ color: 0x6B2729, roughness: 0.7 }));
    wcRightWall.position.set(1.02, 0.75, 0); wcG.add(wcRightWall);
    // Wood-framed mirror + Black Paper Towel (LEFT) + White Hand Soap (RIGHT) + Wall Sink
    var wcMirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.64, 0.04), new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: 0.6 }));
    wcMirrorFrame.position.set(-0.22, 1.05, -0.74); wcG.add(wcMirrorFrame);
    var wcMirror = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.56, 0.05), new THREE.MeshStandardMaterial({ color: 0xBAE6FD, metalness: 0.9, roughness: 0.1 }));
    wcMirror.position.set(-0.22, 1.05, -0.73); wcG.add(wcMirror);
    var wcTowel = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.30, 0.10), new THREE.MeshStandardMaterial({ color: 0x111827 }));
    wcTowel.position.set(-0.72, 0.98, -0.71); wcG.add(wcTowel); // LEFT of mirror
    var wcSoap = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.08), new THREE.MeshStandardMaterial({ color: 0xF8FAFC }));
    wcSoap.position.set(0.20, 0.98, -0.72); wcG.add(wcSoap); // RIGHT of mirror
    var wcSink = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.32), new THREE.MeshStandardMaterial({ color: 0xFFFFFF }));
    wcSink.position.set(-0.22, 0.58, -0.58); wcG.add(wcSink);
    var wcFaucet = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 8), new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.85 }));
    wcFaucet.position.set(-0.22, 0.70, -0.68); wcG.add(wcFaucet);
    // Toilet + Stainless Grab Bars + TP Shelf + Step Trash Can
    var wcToilet = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.40, 0.48), new THREE.MeshStandardMaterial({ color: 0xF8FAFC }));
    wcToilet.position.set(0.56, 0.20, 0.18); wcG.add(wcToilet);
    var wcTank = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.16), new THREE.MeshStandardMaterial({ color: 0xFFFFFF }));
    wcTank.position.set(0.56, 0.48, -0.02); wcG.add(wcTank);
    var grabBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.65), new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.85 }));
    grabBar.position.set(0.92, 0.68, 0.18); wcG.add(grabBar);
    var wcTrash = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.34, 10), new THREE.MeshStandardMaterial({ color: 0x94A3B8, metalness: 0.7 }));
    wcTrash.position.set(-0.74, 0.18, -0.45); wcG.add(wcTrash);
    // Tan wood WC door hinged neatly on left frame, open cleanly without colliding
    var wcDoor = new THREE.Mesh(new THREE.BoxGeometry(0.70, 1.48, 0.05), new THREE.MeshStandardMaterial({ color: 0xC4A747, roughness: 0.6 }));
    wcDoor.position.set(-0.62, 0.74, 0.88); wcDoor.rotation.y = -0.35; tagHit(wcDoor, 'station', 'counter_wc'); wcG.add(wcDoor);
    scene.add(wcG);

    // ── Build ALL 12 Single Corridor Items Beside Sofa! ──
    buildCorridorItems();

    // ── Tan Waiting Sofa (Sitting against Hall side of the red partition wall!) ──
    var sofa = new THREE.Group();
    var sBase = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.42, 1.60), new THREE.MeshStandardMaterial({ color: 0xC28B59, roughness: 0.85 }));
    sBase.position.y = 0.21; sBase.castShadow = true; tagHit(sBase, 'station', 'foh_hall'); sofa.add(sBase);
    var sBack = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.55, 1.60), new THREE.MeshStandardMaterial({ color: 0xA87243, roughness: 0.85 }));
    sBack.position.set(-0.34, 0.55, 0); sBack.castShadow = true; sofa.add(sBack);
    var pillow = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.28, 0.34), new THREE.MeshStandardMaterial({ color: 0xF5EFE6 }));
    pillow.position.set(-0.17, 0.52, -0.38); pillow.rotation.z = -0.2; sofa.add(pillow);
    registerMovable('item_sofa', sofa, { defX: -4.08, defZ: -0.18, baseY: 0, kind: 'prop', stationKey: 'foh_hall', labelKo: '대기 소파', labelEn: 'Waiting Sofa' });

    // Wooden A-Frame Chalkboard Menu Sign (Single Movable!)
    var cb = new THREE.Group();
    var c1 = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.58, 0.05), new THREE.MeshStandardMaterial({ color: 0x1F2937 }));
    c1.position.set(0, 0.30, 0.08); c1.rotation.x = -0.15; cb.add(c1);
    var c2 = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.58, 0.05), new THREE.MeshStandardMaterial({ color: 0x92400E }));
    c2.position.set(0, 0.30, -0.08); c2.rotation.x = 0.15; cb.add(c2);
    registerMovable('item_chalkboard', cb, { defX: -3.92, defZ: -1.35, baseY: 0, kind: 'prop', labelKo: 'A-프레임 메뉴판', labelEn: 'Chalkboard Sign' });

    // ── 3 Overhead TV Menu Boards + Properly Scaled Neon Logo on Back Wall ──
    var tvImgs = ['./assets/menus/board-corndog.webp', './assets/menus/board-sandwich.webp', './assets/menus/board-side-drink.webp'];
    [-3.15, 0.0, 3.15].forEach(function (tx, i) {
      var bezel = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.38, 0.12), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4 }));
      bezel.position.set(tx, 2.52, -3.02); bezel.rotation.x = 0.16;
      var screen = new THREE.Mesh(new THREE.PlaneGeometry(2.50, 1.24), new THREE.MeshBasicMaterial({ map: loadTex(tvImgs[i]) }));
      screen.position.set(0, 0, 0.07); tagHit(screen, 'tv', i); tagHit(bezel, 'tv', i);
      bezel.add(screen); scene.add(bezel);
    });
    var neonLogo = new THREE.Sprite(new THREE.SpriteMaterial({ map: loadTex('./kumamainlogo2-transparent.png'), transparent: true }));
    neonLogo.scale.set(0.86, 0.86, 1); neonLogo.position.set(-5.05, 1.98, -3.06); scene.add(neonLogo);

    // ── L-Shaped Black-Tile Counter + Red Trim Stripe (EXACT VIDEO ORDER: POS → K1 → Lemonade → K2 → Corner → Oolong → Water → Pickup) ──
    var blkTileMat = new THREE.MeshStandardMaterial({ map: makeBlackTileTexture(), roughness: 0.45, metalness: 0.2 });
    var topMat = new THREE.MeshStandardMaterial({ color: 0xC8C3BC, roughness: 0.55 });
    var steelMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.72, roughness: 0.25 });
    var redTrimMat = new THREE.MeshBasicMaterial({ color: 0xDC2626 });

    var mainCtr = new THREE.Mesh(new THREE.BoxGeometry(5.9, 1.05, 1.25), blkTileMat);
    mainCtr.position.set(-0.95, 0.525, -1.18); mainCtr.castShadow = true; mainCtr.receiveShadow = true; scene.add(mainCtr);
    var mainTop = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.08, 1.35), topMat);
    mainTop.position.set(-0.95, 1.09, -1.18); mainTop.receiveShadow = true; scene.add(mainTop);
    var mainStripe = new THREE.Mesh(new THREE.BoxGeometry(6.02, 0.06, 0.04), redTrimMat);
    mainStripe.position.set(-0.95, 1.05, -0.51); scene.add(mainStripe);

    // Single Movable Countertop Equipment (baseY = 1.13!)
    var posG = new THREE.Group();
    var posB = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.45, 0.52), new THREE.MeshStandardMaterial({ color: 0x1E293B }));
    posB.position.y = 0.225; posB.castShadow = true; tagHit(posB, 'station', 'counter_pos'); posG.add(posB);
    var posS = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.06), new THREE.MeshBasicMaterial({ color: 0x38BDF8 }));
    posS.position.set(0, 0.44, 0.24); posS.rotation.x = -0.35; posG.add(posS);
    registerMovable('eq_pos', posG, { defX: -3.1, defZ: -1.2, baseY: 1.13, kind: 'counter', stationKey: 'counter_pos', labelKo: 'POS 단말기', labelEn: 'POS Terminal' });

    function makeKioskGroup() {
      var kg = new THREE.Group();
      var kb = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.72, 0.28), new THREE.MeshStandardMaterial({ color: 0xF8FAFC }));
      kb.position.y = 0.36; kb.castShadow = true; tagHit(kb, 'station', 'counter_kiosks'); kg.add(kb);
      var ks = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.54), new THREE.MeshBasicMaterial({ color: 0x86EFAC }));
      ks.position.set(0, 0.40, 0.145); kg.add(ks);
      return kg;
    }
    registerMovable('eq_kiosk1', makeKioskGroup(), { defX: -1.85, defZ: -0.96, baseY: 1.13, kind: 'counter', stationKey: 'counter_kiosks', labelKo: '키오스크 #1', labelEn: 'Kiosk #1' });

    var lemG = new THREE.Group();
    var lemBase = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.38, 0.65), steelMat);
    lemBase.position.y = 0.19; lemBase.castShadow = true; tagHit(lemBase, 'station', 'counter_lemonade'); lemG.add(lemBase);
    [0xFACC15, 0xFB7185, 0x4ADE80, 0xA855F7].forEach(function (col, ti) {
      var tk = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.66, 0.44), new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: 0.86, roughness: 0.15 }));
      tk.position.set(-0.51 + ti * 0.34, 0.71, 0); tk.castShadow = true; tagHit(tk, 'station', 'counter_lemonade'); lemG.add(tk);
    });
    registerMovable('eq_lemonade', lemG, { defX: -0.58, defZ: -1.16, baseY: 1.13, kind: 'counter', stationKey: 'counter_lemonade', labelKo: '4구 레모네이드', labelEn: '4-Tank Lemonade' });

    registerMovable('eq_kiosk2', makeKioskGroup(), { defX: 0.72, defZ: -0.96, baseY: 1.13, kind: 'counter', stationKey: 'counter_kiosks', labelKo: '키오스크 #2', labelEn: 'Kiosk #2' });

    // East Pickup Counter with Boxwood Green Wall
    var eastCtr = new THREE.Mesh(new THREE.BoxGeometry(3.85, 1.05, 1.25), new THREE.MeshStandardMaterial({ map: makeBoxwoodTexture(), roughness: 0.9 }));
    eastCtr.position.set(4.55, 0.525, -1.18); eastCtr.castShadow = true; eastCtr.receiveShadow = true; scene.add(eastCtr);
    var eastTop = new THREE.Mesh(new THREE.BoxGeometry(3.92, 0.08, 1.35), topMat);
    eastTop.position.set(4.55, 1.09, -1.18); scene.add(eastTop);

    var urnG = new THREE.Group();
    var urn = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.72, 14), steelMat);
    urn.position.y = 0.36; urn.castShadow = true; tagHit(urn, 'station', 'counter_oolong'); urnG.add(urn);
    registerMovable('eq_oolong', urnG, { defX: 3.25, defZ: -1.18, baseY: 1.13, kind: 'counter', stationKey: 'counter_oolong', labelKo: '우롱티 디스펜서', labelEn: 'Oolong Urn' });

    var jugG = new THREE.Group();
    var jug = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.56, 14), new THREE.MeshStandardMaterial({ color: 0xFEF08A, transparent: true, opacity: 0.74, roughness: 0.1 }));
    jug.position.y = 0.28; jug.castShadow = true; tagHit(jug, 'station', 'counter_water'); jugG.add(jug);
    registerMovable('eq_water', jugG, { defX: 4.25, defZ: -1.18, baseY: 1.13, kind: 'counter', stationKey: 'counter_water', labelKo: '레몬 물통', labelEn: 'Lemon Water Jug' });

    var pkG = new THREE.Group();
    var pkSign = makeLabelSprite('PICKUP', '#B91C1C', '#FEF3C7');
    pkSign.scale.set(1.12, 0.32, 1); pkSign.position.set(0, 0.52, 0); tagHit(pkSign, 'station', 'counter_pickup'); pkG.add(pkSign);
    [0xFB923C, 0xF8FAFC, 0xFACC15, 0xEF4444].forEach(function (cc, ci) {
      var pc = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.09, 10), new THREE.MeshStandardMaterial({ color: cc }));
      pc.position.set(-0.33 + ci * 0.22, 0.05, 0.14); tagHit(pc, 'station', 'counter_pickup'); pkG.add(pc);
    });
    registerMovable('eq_pickup_tray', pkG, { defX: 5.45, defZ: -1.12, baseY: 1.13, kind: 'counter', stationKey: 'counter_pickup', labelKo: '픽업·2oz 소스', labelEn: 'Pickup & 2oz Cups' });

    // ── 3 Single Movable Floor Mats ──
    var mainMat = new THREE.Group();
    var mm = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.025, 1.32), new THREE.MeshStandardMaterial({ map: makeMatTexture('FLAMING KUMA', true), roughness: 0.95 }));
    mm.position.y = 0.015; mm.receiveShadow = true; mainMat.add(mm);
    registerMovable('mat_main_kuma', mainMat, { defX: -1.15, defZ: 0.42, baseY: 0, kind: 'mat', labelKo: '대형 쿠마 카펫', labelEn: 'Main Kuma Mat' });

    var dm1 = new THREE.Group();
    var dm1M = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.025, 0.85), new THREE.MeshStandardMaterial({ map: makeMatTexture('#342', false), roughness: 0.95 }));
    dm1M.position.y = 0.015; dm1.add(dm1M);
    registerMovable('mat_door_front', dm1, { defX: -1.15, defZ: 6.42, baseY: 0, kind: 'mat', labelKo: '정문 도어매트', labelEn: 'Front Door Mat' });

    var dm2 = new THREE.Group();
    var dm2M = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.025, 0.88), new THREE.MeshStandardMaterial({ map: makeMatTexture('KUMA', false), roughness: 0.95 }));
    dm2M.position.y = 0.015; dm2.add(dm2M);
    registerMovable('mat_door_side', dm2, { defX: -6.02, defZ: 2.8, baseY: 0, kind: 'mat', labelKo: '측면 도어매트', labelEn: 'Side Door Mat' });

    // ── 3 Real Glowing LED OPEN Signs (IMG_1865: 00:08, 00:12, 00:20) ──
    buildOpenSign(1, -3.7, 1.58, 6.95, 0, '오픈사인 #1 (정면 좌)', 'OPEN Sign #1');
    buildOpenSign(2,  3.1, 1.58, 6.95, 0, '오픈사인 #2 (정면 우)', 'OPEN Sign #2');
    buildOpenSign(3, -6.78, 1.58, 4.15, Math.PI / 2, '오픈사인 #3 (측면문)', 'OPEN Sign #3');

    // ── DETAILED REAL KITCHEN ZONE (IMG_1929 & IMG_1930 Accurate) ──
    // Floor Drain Grates in Kitchen
    [-4.8, 0.2, 2.2].forEach(function (dx) {
      var dr = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.015, 0.32), new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7 }));
      dr.position.set(dx, 0.012, -5.45); scene.add(dr);
    });

    // 1. 3-Compartment Stainless Wash Sink + Gooseneck Faucet (West Kitchen Wall)
    var sinkG = new THREE.Group();
    var sinkBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.88, 1.85), steelMat);
    sinkBody.position.y = 0.44; sinkBody.castShadow = true; tagHit(sinkBody, 'station', 'boh_closing'); sinkG.add(sinkBody);
    var sinkBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 1.85), steelMat);
    sinkBack.position.set(-0.34, 1.02, 0); sinkG.add(sinkBack);
    [-0.52, 0, 0.52].forEach(function (bz) {
      var basin = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.04, 0.44), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6 }));
      basin.position.set(0.04, 0.885, bz); sinkG.add(basin);
    });
    var faucetP = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 8), steelMat);
    faucetP.position.set(-0.26, 1.08, 0); sinkG.add(faucetP);
    var faucetSpout = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.03), steelMat);
    faucetSpout.position.set(-0.14, 1.26, 0); sinkG.add(faucetSpout);
    registerMovable('kit_3sink', sinkG, { defX: -6.32, defZ: -5.42, baseY: 0, kind: 'kitchen', stationKey: 'boh_closing', labelKo: '3구 스텐 싱크대', labelEn: '3-Comp Wash Sink' });

    // 2. Back Row Cold Storage: White Chest Freezer, Upright Freezer, Reach-In Fridge
    buildFridge3D('fridge_chest',   -4.75, -6.72, 1.65, 0.94, 0.95, 0xFFFFFF, 'lid', false, '화이트 체스트냉동고', 'Chest Freezer');
    buildFridge3D('fridge_freezer', -2.95, -6.72, 1.18, 2.05, 0.98, 0xCBD5E1, 'single', false, '스텐 냉동고', 'Upright Freezer');
    buildFridge3D('fridge_reachin', -1.15, -6.72, 1.82, 2.05, 0.98, 0xCBD5E1, 'double', false, '대형 주방냉장고', 'Reach-In Fridge');

    // 3. Detailed Hot Line: Exhaust Hood + Baffle Filters + Ansul + 3 Fryers + Griddle + 4-Well Steam + Ramen
    var hotG = new THREE.Group();
    var darkSteel = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.72, roughness: 0.35 });
    var ironMat = new THREE.MeshStandardMaterial({ color: 0x1F2937, metalness: 0.55, roughness: 0.65 });

    // 3 Distinct Deep Fryers (#1 Corn Dogs 350F, #2 Fries 375F, #3 Chicken 375F)
    [-1.42, -0.78, -0.14].forEach(function (fx, fi) {
      var fBody = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.96, 0.96), steelMat);
      fBody.position.set(fx, 0.48, 0); fBody.castShadow = true; tagHit(fBody, 'station', 'hood_fryers'); hotG.add(fBody);
      var fRiser = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.34, 0.14), steelMat);
      fRiser.position.set(fx, 1.12, -0.41); hotG.add(fRiser);
      // Glowing amber oil vat
      var oil = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.54), new THREE.MeshBasicMaterial({ color: fi === 0 ? 0xFBBF24 : 0xF59E0B }));
      oil.position.set(fx, 0.97, 0.04); hotG.add(oil);
      // Twin wire fry baskets with color-coded handles
      var hCols = [0x3B82F6, 0xEF4444, 0xEAB308];
      [-0.12, 0.12].forEach(function (bx) {
        var bsk = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.32), darkSteel);
        bsk.position.set(fx + bx, 1.04, 0.02); hotG.add(bsk);
        var hdl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.22), new THREE.MeshStandardMaterial({ color: hCols[fi] }));
        hdl.position.set(fx + bx, 1.10, 0.28); hotG.add(hdl);
      });
      // Red Digital Timer on riser
      var tmr = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.10, 0.04), new THREE.MeshBasicMaterial({ color: 0xEF4444 }));
      tmr.position.set(fx, 1.16, -0.32); hotG.add(tmr);
    });

    // Flat-Top Griddle (325F) + Butter Roller + Buns
    var grBody = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.96), steelMat);
    grBody.position.set(0.66, 0.46, 0); grBody.castShadow = true; tagHit(grBody, 'station', 'hood_fryers'); hotG.add(grBody);
    var grPlate = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.05, 0.72), ironMat);
    grPlate.position.set(0.66, 0.945, 0.04); hotG.add(grPlate);
    var grGuard = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.18, 0.06), steelMat);
    grGuard.position.set(0.66, 1.04, -0.34); hotG.add(grGuard);
    var bun1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 10), new THREE.MeshStandardMaterial({ color: 0xD97706 }));
    bun1.position.set(0.50, 1.00, 0.08); hotG.add(bun1);
    var bun2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 10), new THREE.MeshStandardMaterial({ color: 0xF59E0B }));
    bun2.position.set(0.72, 1.00, 0.08); hotG.add(bun2);

    // 4-Well Steam Warmer (Mac & Cheese, Butter, Cheese Sauce, Marinara) + 3-Burner Ramen Pots
    var stmBody = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.92, 0.96), steelMat);
    stmBody.position.set(1.68, 0.46, 0); stmBody.castShadow = true; tagHit(stmBody, 'station', 'hood_fryers'); hotG.add(stmBody);
    [0xFACC15, 0xFEF08A, 0xFB923C, 0xDC2626].forEach(function (sc, si) {
      var pan = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.05, 0.34), new THREE.MeshStandardMaterial({ color: sc, roughness: 0.35 }));
      pan.position.set(1.30 + si * 0.25, 0.945, -0.14); hotG.add(pan);
    });
    // Ramen pot on front corner
    var pot = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.16, 12), new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.85, roughness: 0.2 }));
    pot.position.set(1.52, 1.02, 0.24); hotG.add(pot);
    var avantco = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.24), darkSteel);
    avantco.position.set(1.94, 1.01, 0.24); hotG.add(avantco);

    // Commercial Exhaust Hood with Baffle Filters, Under-Hood Light & Red Ansul Nozzles
    var hood = new THREE.Mesh(new THREE.BoxGeometry(3.95, 0.56, 1.24), new THREE.MeshStandardMaterial({ color: 0x94A3B8, metalness: 0.8, roughness: 0.24 }));
    hood.position.set(0.25, 2.38, 0.02); hood.castShadow = true; tagHit(hood, 'station', 'hood_fryers'); hotG.add(hood);
    [-1.1, -0.35, 0.4, 1.15].forEach(function (bx) {
      var baffle = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.06), darkSteel);
      baffle.position.set(bx, 2.28, -0.44); baffle.rotation.x = 0.35; hotG.add(baffle);
    });
    var hoodLight = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.04, 0.12), new THREE.MeshBasicMaterial({ color: 0xFEF9C3 }));
    hoodLight.position.set(0.25, 2.09, 0.18); hotG.add(hoodLight);
    [-1.1, 0.25, 1.5].forEach(function (ax) {
      var ansul = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 6), new THREE.MeshBasicMaterial({ color: 0xDC2626 }));
      ansul.position.set(ax, 2.04, 0.0); hotG.add(ansul);
    });
    var hotDot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), new THREE.MeshBasicMaterial({ color: 0xFB923C }));
    hotDot.position.set(0.25, 2.86, 0.1); hotG.add(hotDot); state.stationDots['hood_fryers'] = hotDot;
    registerMovable('hood_fryers', hotG, { defX: 1.95, defZ: -6.68, baseY: 0, kind: 'kitchen', stationKey: 'hood_fryers', labelKo: '핫라인·튀김기3·철판', labelEn: 'Hot Line & Fryers' });

    // 4. Back-Right Wire Storage Rack (Supply Boxes + Folded Clean Rags) + Red/Blue Mops
    var rackG = new THREE.Group();
    [0.24, 0.82, 1.40, 1.92].forEach(function (ry) {
      var sh = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.04, 0.62), new THREE.MeshStandardMaterial({ color: 0x94A3B8, metalness: 0.78 }));
      sh.position.y = ry; rackG.add(sh);
    });
    [[-0.64, -0.28], [0.64, -0.28], [-0.64, 0.28], [0.64, 0.28]].forEach(function (rp) {
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.98, 6), darkSteel);
      post.position.set(rp[0], 0.99, rp[1]); rackG.add(post);
    });
    // Stacked boxes + Clean folded rags stack at end of shelf
    var rBox1 = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.34, 0.42), new THREE.MeshStandardMaterial({ color: 0xC69C6D }));
    rBox1.position.set(-0.34, 0.43, 0); rackG.add(rBox1);
    var rBox2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.42), new THREE.MeshStandardMaterial({ color: 0xB88B5A }));
    rBox2.position.set(-0.32, 1.00, 0); rackG.add(rBox2);
    var rags = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.34), new THREE.MeshStandardMaterial({ color: 0xF8FAFC }));
    rags.position.set(0.36, 0.96, 0); rackG.add(rags);
    var ragStripe = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.05, 0.35), new THREE.MeshBasicMaterial({ color: 0x38BDF8 }));
    ragStripe.position.set(0.36, 0.98, 0); rackG.add(ragStripe);
    tagHit(rBox1, 'station', 'boh_closing'); tagHit(rags, 'station', 'boh_closing');
    registerMovable('kit_wire_rack', rackG, { defX: 5.55, defZ: -6.82, baseY: 0, kind: 'kitchen', stationKey: 'boh_closing', labelKo: '뒷선반·깨끗한 행주', labelEn: 'Wire Rack & Rags' });

    // 5-Switch Panel (Top-Right ON Green LED) + Honeywell Thermostat (72F AUTO) + Red/Blue Mops
    var swBoard = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.68, 0.10), new THREE.MeshStandardMaterial({ color: 0x334155 }));
    swBoard.position.set(4.52, 1.55, -7.36); tagHit(swBoard, 'station', 'boh_closing');
    var swOnLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.05), new THREE.MeshBasicMaterial({ color: 0x4ADE80 }));
    swOnLed.position.set(0.15, 0.16, 0.07); swBoard.add(swOnLed); scene.add(swBoard);
    var thermo = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.06), new THREE.MeshStandardMaterial({ color: 0xE2E8F0 }));
    thermo.position.set(4.52, 1.02, -7.36); tagHit(thermo, 'station', 'boh_closing');
    var thScr = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.12), new THREE.MeshBasicMaterial({ color: 0x38BDF8 }));
    thScr.position.set(0, 0, 0.035); thermo.add(thScr); scene.add(thermo);
    // Red Kitchen Mop & Blue Lobby Mop (strictly separated!)
    [[-0.14, 0xDC2626], [0.14, 0x2563EB]].forEach(function (mp) {
      var mHdl = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.25, 6), new THREE.MeshStandardMaterial({ color: mp[1] }));
      mHdl.position.set(6.42, 0.72, -6.15 + mp[0]); scene.add(mHdl);
      var mHead = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.18), new THREE.MeshStandardMaterial({ color: mp[1] }));
      mHead.position.set(6.42, 0.12, -6.15 + mp[0]); scene.add(mHead);
    });

    // 5. Front Kitchen Prep & Service Row (Z = -4.32, right behind TVs)
    // True 2-Door Prep Fridge with White Cutting Board + 6-Color Skewer Top Rail!
    var prepG = buildFridge3D('fridge_prep', -4.55, -4.32, 2.05, 0.96, 0.96, 0xCBD5E1, 'double', false, '트루 프렙냉장고', 'True Prep Fridge');
    var cutBoard = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.04, 0.34), new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.4 }));
    cutBoard.position.set(0, 0.99, 0.28); prepG.add(cutBoard);
    [0xEF4444, 0x3B82F6, 0xFACC15, 0x22C55E, 0xA855F7, 0xF97316].forEach(function (scol, si) {
      var pan = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.10, 0.34), new THREE.MeshStandardMaterial({ color: scol, roughness: 0.35 }));
      pan.position.set(-0.76 + si * 0.30, 1.02, -0.18); prepG.add(pan);
    });

    // Expo Pass-Through & Sauce Line (2 Spicy Mayo + 1 Sweet Chili + Coatings + Ticket Printer + Bell + Heat Lamp)
    var expoG = new THREE.Group();
    var expo = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.94, 0.92), steelMat);
    expo.position.y = 0.47; expo.castShadow = true; tagHit(expo, 'station', 'expo_sauce'); expoG.add(expo);
    // Overhead stainless expo pass shelf + warm heat lamp
    var expoShelf = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.05, 0.36), steelMat);
    expoShelf.position.set(0, 1.56, -0.14); expoG.add(expoShelf);
    var heatLamp = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.04, 0.08), new THREE.MeshBasicMaterial({ color: 0xFB923C }));
    heatLamp.position.set(0, 1.52, -0.14); expoG.add(heatLamp);
    [-0.88, 0.88].forEach(function (px) {
      var ep = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 6), steelMat);
      ep.position.set(px, 1.25, -0.14); expoG.add(ep);
    });
    // 2 Spicy Mayo (orange) + 1 Sweet Chili (red) + Cheetos/Doritos coating trays + Ticket Printer + Service Bell
    [0xFB923C, 0xFB923C, 0xDC2626].forEach(function (bc, bi) {
      var btl = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.24, 8), new THREE.MeshStandardMaterial({ color: bc }));
      btl.position.set(-0.68 + bi * 0.18, 1.07, 0.16); expoG.add(btl);
    });
    var coat1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.28), new THREE.MeshStandardMaterial({ color: 0xEA580C }));
    coat1.position.set(0.02, 0.99, -0.04); expoG.add(coat1);
    var coat2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.28), new THREE.MeshStandardMaterial({ color: 0xF59E0B }));
    coat2.position.set(0.40, 0.99, -0.04); expoG.add(coat2);
    var prt = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.16, 0.22), new THREE.MeshStandardMaterial({ color: 0x111827 }));
    prt.position.set(0.76, 1.03, 0.12); expoG.add(prt);
    var bell = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.9, roughness: 0.1 }));
    bell.position.set(-0.08, 0.98, 0.28); expoG.add(bell);
    registerMovable('expo_sauce', expoG, { defX: -1.72, defZ: -4.32, baseY: 0, kind: 'kitchen', stationKey: 'expo_sauce', labelKo: '엑스포·소스·토핑', labelEn: 'Expo Sauce Line' });

    // Leased Commercial Ice Machine (Slanted Bin Door + Upper Compressor Head + Scoop Tray)
    var iceG = new THREE.Group();
    var iceBin = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.98, 0.92), new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.62, roughness: 0.28 }));
    iceBin.position.y = 0.49; iceBin.castShadow = true; tagHit(iceBin, 'station', 'boba_ice'); iceG.add(iceBin);
    var iceSlant = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.34, 0.22), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 }));
    iceSlant.position.set(0, 0.88, 0.42); iceSlant.rotation.x = -0.55; tagHit(iceSlant, 'station', 'boba_ice'); iceG.add(iceSlant);
    var iceHead = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.62, 0.72), steelMat);
    iceHead.position.set(0, 1.29, -0.08); iceHead.castShadow = true; tagHit(iceHead, 'station', 'boba_ice'); iceG.add(iceHead);
    var iceVent = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.28, 0.04), darkSteel);
    iceVent.position.set(0, 1.32, 0.29); iceG.add(iceVent);
    registerMovable('boba_ice', iceG, { defX: 0.62, defZ: -4.32, baseY: 0, kind: 'kitchen', stationKey: 'boba_ice', labelKo: '제빙기', labelEn: 'Ice Machine' });

    // Boba Undercounter Cooler with Fruit Topping Rail + Syrups
    var bobaG = buildFridge3D('fridge_boba',  2.72, -4.32, 1.82, 0.96, 0.94, 0xCBD5E1, 'double', false, '보바 냉장고', 'Boba Cooler');
    [0xFACC15, 0xFB7185, 0x818CF8, 0xC084FC].forEach(function (fc, fi) {
      var fpan = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.10, 0.28), new THREE.MeshStandardMaterial({ color: fc }));
      fpan.position.set(-0.56 + fi * 0.36, 1.02, -0.18); bobaG.add(fpan);
    });
    var shaker = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.24, 10), steelMat);
    shaker.position.set(0.68, 1.09, 0.20); bobaG.add(shaker);

    buildFridge3D('fridge_drink', 5.15, -4.32, 1.32, 2.15, 0.96,  0x1E293B, 'single', true,  '음료 쇼케이스', 'Drink Fridge');

    // ── 10 Single Movable Real 3D Dining Tables + Chairs ──
    var woodMat = new THREE.MeshStandardMaterial({ map: makeWoodTexture(), roughness: 0.56 });
    var metalMat = new THREE.MeshStandardMaterial({ color: 0x1F2937, metalness: 0.72, roughness: 0.38 });
    var chairMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, metalness: 0.25, roughness: 0.38 });
    TABLE_SPECS.forEach(function (spec) { buildTable3D(spec, woodMat, metalMat, chairMat); });

    // Subtle Overhead Edison Bulbs (No floating black pipe slicing across the corridor view!)
    [[0.2, 1.4], [3.8, 1.4], [0.2, 4.6], [3.8, 4.6]].forEach(function (lp) {
      var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshBasicMaterial({ color: 0xFEF08A }));
      bulb.position.set(lp[0], 3.75, lp[1]); scene.add(bulb);
    });

    // Steam & Cold Sparkle Particles
    var pCount = 36;
    var pPos = new Float32Array(pCount * 3);
    state.particleData = [];
    for (var i = 0; i < pCount; i++) {
      var isSteam = i < 20;
      var px = isSteam ? (1.2 + Math.random() * 1.7) : (4.5 + Math.random() * 1.2);
      var pz = isSteam ? (-6.7 + Math.random() * 0.6) : (-4.5 + Math.random() * 0.8);
      var py = 1.2 + Math.random() * 2.0;
      pPos[i * 3] = px; pPos[i * 3 + 1] = py; pPos[i * 3 + 2] = pz;
      state.particleData.push({ baseX: px, baseZ: pz, vy: 0.35 + Math.random() * 0.35, phase: Math.random() * 6.28 });
    }
    var pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    state.particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xFFFBEB, size: 0.22, transparent: true, opacity: 0.52, depthWrite: false }));
    scene.add(state.particles);

    // 3D Hologram Floor Ring + Light Cone
    var ring = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 1.9),
      new THREE.MeshBasicMaterial({ map: makeHoloRingTexture('#67E8F9'), transparent: true, depthWrite: false, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; ring.visible = false; scene.add(ring); state.holoRing = ring;

    var cone = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 0.55, 2.35, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x22D3EE, transparent: true, opacity: 0.19, side: THREE.DoubleSide, depthWrite: false })
    );
    cone.position.y = 1.2; cone.visible = false; scene.add(cone); state.holoCone = cone;

    initActors();
    applyPhaseMood(getSafePhase());
    syncTablesAndStatus();
  }

  function getSafePhase() {
    try { if (typeof getStorePhase === 'function') return getStorePhase(); } catch (e) {}
    return 'peak';
  }

  function getWorkingCrewList() {
    try {
      if (typeof teamMembers !== 'undefined' && Array.isArray(teamMembers) && teamMembers.length) return teamMembers.slice(0, 6);
    } catch (e) {}
    return [
      { id: 'tm-crew-03', name: 'Crew 03', roleKo: '주방', zone: 'kitchen', status: 'working' },
      { id: 'tm-crew-06', name: 'Crew 06', roleKo: '주방', zone: 'kitchen', status: 'working' },
      { id: 'tm-crew-05', name: 'Crew 05', roleKo: '주방', zone: 'prep', status: 'working' },
      { id: 'tm-crew-09', name: 'Crew 09', roleKo: '홀', zone: 'hall', status: 'working' },
      { id: 'tm-crew-04', name: 'Crew 04', roleKo: '홀', zone: 'tables', status: 'working' },
      { id: 'tm-crew-10', name: 'Crew 10', roleKo: '홀', zone: 'break', status: 'break' }
    ];
  }

  function getActionTexPair(act) {
    if (act === 'fry')    return ['./assets/npc/act-fry-a.webp', './assets/npc/act-fry-b.webp'];
    if (act === 'boba')   return ['./assets/npc/act-boba-a.webp', './assets/npc/act-boba-b.webp'];
    if (act === 'ice')    return ['./assets/npc/ice-smash-a.webp', './assets/npc/ice-smash-b.webp'];
    if (act === 'sauce')  return ['./assets/npc/sauce-wash-a.webp', './assets/npc/sauce-wash-b.webp'];
    if (act === 'skewer') return ['./assets/npc/skewer-chef-a.webp', './assets/npc/skewer-chef-b.webp'];
    if (act === 'mop')    return ['./assets/npc/rag-mop-a.webp', './assets/npc/rag-mop-b.webp'];
    return ['./assets/npc/staff-walk-4.webp', './assets/npc/staff-walk-2.webp'];
  }

  function initActors() {
    var shadowTex = makeSoftShadowTexture();
    WALK_URLS.forEach(loadTex);
    var crew = getWorkingCrewList();
    state.staffActors = crew.map(function (m, idx) {
      var zKey = ZONE_ANCHORS[m.zone] ? m.zone : (idx < 3 ? 'kitchen' : 'hall');
      var spot = ZONE_ANCHORS[zKey][idx % ZONE_ANCHORS[zKey].length];
      var group = new THREE.Group(); group.position.set(spot.x, 0, spot.z);
      var sh = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.52), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
      sh.rotation.x = -Math.PI / 2; sh.position.y = 0.025; group.add(sh);
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: loadTex(getActionTexPair(spot.act)[0]), transparent: true }));
      sp.scale.set(0.98, 0.98, 1); sp.position.y = 0.52; sp.userData.hitKind = 'staff'; sp.userData.hitId = m.id; group.add(sp);
      var code = getCrewCodeSafe(m.name) || m.name.replace('Crew ', 'C');
      var badge = makeLabelSprite(code, 'rgba(8,47,73,0.9)', '#67E8F9');
      badge.scale.set(0.62, 0.19, 1); badge.position.y = 1.18; badge.userData.hitKind = 'staff'; badge.userData.hitId = m.id; group.add(badge);
      state.scene.add(group);
      return { memberId: m.id, memberName: m.name, zone: zKey, act: spot.act, group: group, sprite: sp, shadow: sh, badge: badge, x: spot.x, z: spot.z, tx: spot.x, tz: spot.z, jumpVel: 0, jumpY: 0, walking: false, facing: 1 };
    });

    var custDefs = [
      { id: 'c1', a: './assets/npc/delivery-a.webp', b: './assets/npc/delivery-b.webp', pts: [[-1.1, 6.2], [-1.2, 2.0], [1.0, 0.2], [-2.5, 0.2]] },
      { id: 'c2', a: './assets/npc/kid-a.webp',      b: './assets/npc/kid-b.webp',      pts: [[2.4, 4.2], [2.4, 0.8], [3.5, 0.2], [3.0, 3.8]] },
      { id: 'c3', a: './assets/npc/selfie-a.webp',   b: './assets/npc/selfie-b.webp',   pts: [[-3.2, 2.0], [-2.6, 0.4], [-3.6, 3.6]] },
      { id: 'c4', a: './assets/npc/freeze-a.webp',   b: './assets/npc/freeze-b.webp',   pts: [[0.0, 0.5], [1.2, 0.5], [-0.8, 1.8]] }
    ];
    state.customerActors = custDefs.map(function (cd, i) {
      var group = new THREE.Group(); group.position.set(cd.pts[0][0], 0, cd.pts[0][1]);
      var sh = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.46), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
      sh.rotation.x = -Math.PI / 2; sh.position.y = 0.02; group.add(sh);
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: loadTex(cd.a), transparent: true }));
      sp.scale.set(0.90, 0.90, 1); sp.position.y = 0.48; group.add(sp); state.scene.add(group);
      return { id: cd.id, a: cd.a, b: cd.b, pts: cd.pts, pi: 0, group: group, sprite: sp, shadow: sh, x: cd.pts[0][0], z: cd.pts[0][1], wait: i * 0.7 };
    });
  }

  function applyPhaseMood(phase) {
    state.currentPhase = phase;
    var L = state.lights; if (!L.hemi) return;
    if (phase === 'open') {
      state.scene.background.setHex(0x202A38); state.scene.fog.color.setHex(0x202A38);
      L.hemi.intensity = 0.85; L.dir.color.setHex(0xE0F2FE); L.dir.intensity = 0.82;
      L.neon.intensity = 0.6; L.kitchen.intensity = 0.82;
    } else if (phase === 'night') {
      state.scene.background.setHex(0x090D16); state.scene.fog.color.setHex(0x090D16);
      L.hemi.intensity = 0.42; L.dir.color.setHex(0x93C5FD); L.dir.intensity = 0.38;
      L.neon.intensity = 1.45; L.kitchen.intensity = 0.72;
    } else {
      state.scene.background.setHex(0x10151F); state.scene.fog.color.setHex(0x10151F);
      L.hemi.intensity = 0.72; L.dir.color.setHex(0xFFEBD0); L.dir.intensity = 0.78;
      L.neon.intensity = 0.9; L.kitchen.intensity = 0.65;
    }
  }

  function syncTablesAndStatus() {
    var tables = (typeof floorState !== 'undefined' && floorState && floorState.tables) ? floorState.tables : {};
    Object.keys(state.tableMeshes).forEach(function (id) {
      var tm = state.tableMeshes[id];
      var st = tables[id] || 'empty';
      if (st !== tm.lastStatus) { if (tm.lastStatus) tm.bounce = 1.0; tm.lastStatus = st; }
      if (st === 'occupied') { tm.top.material.color.setHex(0xFCA5A5); tm.props.visible = true; tm.seatBear.visible = true; tm.cleanBadge.visible = false; }
      else if (st === 'dirty') { tm.top.material.color.setHex(0xFDE047); tm.props.visible = true; tm.seatBear.visible = false; tm.cleanBadge.visible = true; }
      else { tm.top.material.color.setHex(0xFFFFFF); tm.props.visible = false; tm.seatBear.visible = false; tm.cleanBadge.visible = false; }
    });

    var totalLow = 0;
    try {
      if (typeof window.fkV26GetProgress === 'function') {
        Object.keys(state.stationDots).forEach(function (k) {
          var p = window.fkV26GetProgress(k);
          var dot = state.stationDots[k];
          if (p && p.low > 0) { totalLow += p.low; dot.material.color.setHex(0xEF4444); }
          else if (p && p.total > 0 && p.done === p.total) dot.material.color.setHex(0x22C55E);
          else dot.material.color.setHex(0x38BDF8);
        });
      }
    } catch (e) {}

    var alertBtn = document.getElementById('kv30AlertChip');
    if (alertBtn) {
      var nextTxt = totalLow > 0 ? ('⚠️ ' + totalLow) : '✓';
      if (alertBtn.textContent !== nextTxt) alertBtn.textContent = nextTxt;
      var hasAlert = totalLow > 0;
      if (alertBtn.classList.contains('alert') !== hasAlert) alertBtn.classList.toggle('alert', hasAlert);
    }

    try {
      if (typeof teamMembers !== 'undefined' && Array.isArray(teamMembers)) {
        state.staffActors.forEach(function (actor, idx) {
          var m = teamMembers.find(function (x) { return x.id === actor.memberId; });
          if (m && m.zone !== actor.zone && ZONE_ANCHORS[m.zone]) {
            actor.zone = m.zone;
            var sp = ZONE_ANCHORS[m.zone][idx % ZONE_ANCHORS[m.zone].length];
            actor.tx = sp.x; actor.tz = sp.z; actor.act = sp.act; actor.walking = true;
          }
        });
      }
    } catch (e) {}
  }

  /* ── Camera, Move Mode & Interaction ── */
  function computeFitDist(p) {
    var d = p.dist || 22.0;
    if (p.fitW && state.camera && state.camera.aspect > 0.2) {
      var halfV = Math.tan((state.camera.fov * Math.PI / 180) * 0.5);
      var needed = (p.fitW * 0.52) / (halfV * state.camera.aspect);
      d = Math.max(d, Math.min(36.0, needed));
    }
    return d;
  }

  function focusZone(zoneKey) {
    var p = PRESETS[zoneKey] || PRESETS.all;
    state.currentZone = zoneKey;
    state.goalOrbit = { az: p.az, po: p.po, dist: computeFitDist(p) };
    state.camGoalTarget = { x: p.t[0], y: p.t[1], z: p.t[2] };
    document.querySelectorAll('.kv30-pill[data-zone]').forEach(function (el) {
      el.classList.toggle('active', el.getAttribute('data-zone') === zoneKey);
    });
  }

  function setMoveMode(on) {
    state.moveMode = !!on;
    state.draggingItem = null;
    if (state.moveGrid) state.moveGrid.visible = state.moveMode;
    if (!state.moveMode && state.selectRing) state.selectRing.visible = false;
    var shell = document.getElementById('kv30StageShell');
    if (shell) shell.classList.toggle('move-on', state.moveMode);
    var btn = document.getElementById('kv31MoveBtn');
    if (btn) btn.classList.toggle('move-active', state.moveMode);
    var bar = document.getElementById('kv31MoveBar');
    if (bar) bar.classList.toggle('open', state.moveMode);
    if (state.moveMode) updateMoveBarLabel();
  }
  function toggleMoveMode() { setMoveMode(!state.moveMode); }

  function updateMoveBarLabel() {
    var el = document.getElementById('kv31MoveName');
    if (!el) return;
    var mv = state.selectedId && state.movables[state.selectedId];
    el.textContent = mv
      ? ('✋ ' + tr(mv.labelKo, mv.labelEn))
      : tr('✋ 아무 아이템이나 드래그해 옮기세요', '✋ Drag any single item');
  }

  function moveItemTo(id, x, z) {
    var mv = state.movables[id]; if (!mv) return false;
    var cx = Math.max(-6.35, Math.min(6.35, x));
    var cz = Math.max(-7.15, Math.min(6.95, z));
    mv.group.position.set(cx, mv.baseY, cz);
    state.savedLayout[id] = { x: Number(cx.toFixed(2)), z: Number(cz.toFixed(2)), rotY: Number(mv.group.rotation.y.toFixed(3)) };
    saveLayout();
    state.selectedId = id;
    if (state.selectRing && state.moveMode) {
      state.selectRing.visible = true;
      state.selectRing.position.set(cx, mv.baseY + 0.05, cz);
    }
    updateMoveBarLabel();
    return true;
  }

  function rotateSelectedItem() {
    var mv = state.selectedId && state.movables[state.selectedId]; if (!mv) return;
    mv.group.rotation.y += Math.PI / 2;
    state.savedLayout[mv.id] = { x: Number(mv.group.position.x.toFixed(2)), z: Number(mv.group.position.z.toFixed(2)), rotY: Number(mv.group.rotation.y.toFixed(3)) };
    saveLayout();
  }

  function resetSelectedItem() {
    var mv = state.selectedId && state.movables[state.selectedId]; if (!mv) return;
    mv.group.position.set(mv.defX, mv.baseY, mv.defZ);
    mv.group.rotation.y = mv.defRotY;
    delete state.savedLayout[mv.id];
    saveLayout();
    if (state.selectRing && state.moveMode) state.selectRing.position.set(mv.defX, mv.baseY + 0.05, mv.defZ);
  }

  function resetItemLayout() {
    Object.keys(state.movables).forEach(function (id) {
      var mv = state.movables[id];
      mv.group.position.set(mv.defX, mv.baseY, mv.defZ);
      mv.group.rotation.y = mv.defRotY;
    });
    state.savedLayout = {};
    saveLayout();
    state.selectedId = null;
    if (state.selectRing) state.selectRing.visible = false;
    updateMoveBarLabel();
  }

  function pulseFridgeDoor(key) { var d = state.fridgeDoors[key]; if (d) d.opening = true; }

  function setPointerFromEvent(clientX, clientY) {
    var rect = state.canvas.getBoundingClientRect();
    state.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    state.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }

  function onPointerDown(e) {
    if (e.target !== state.canvas) { state.downOnCanvas = false; return; }
    if (e.touches && e.touches.length === 2) {
      state.pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      state.dragging = false; state.downOnCanvas = false; state.draggingItem = null;
      return;
    }
    var pt = e.touches ? e.touches[0] : e;
    state.downOnCanvas = true; state.dragging = true; state.dragMoved = false;
    state.dragStart = { x: pt.clientX, y: pt.clientY };

    if (state.moveMode && state.raycaster) {
      setPointerFromEvent(pt.clientX, pt.clientY);
      state.raycaster.setFromCamera(state.pointer, state.camera);
      var hits = state.raycaster.intersectObjects(state.movableHits, false);
      if (hits.length > 0) {
        var mid = hits[0].object.userData.movableId;
        var mv = state.movables[mid];
        if (mv) {
          state.selectedId = mid;
          state.draggingItem = mv;
          state.dragPlane.set(new THREE.Vector3(0, 1, 0), -mv.baseY);
          mv.group.position.y = mv.baseY + 0.22;
          if (state.selectRing) {
            state.selectRing.visible = true;
            state.selectRing.position.set(mv.group.position.x, mv.baseY + 0.05, mv.group.position.z);
          }
          updateMoveBarLabel();
        }
      }
    }
  }

  function onPointerMove(e) {
    if (e.touches && e.touches.length === 2 && state.pinchDist > 0) {
      var nd = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      state.goalOrbit.dist = Math.max(7.5, Math.min(38.0, state.goalOrbit.dist - (nd - state.pinchDist) * 0.04));
      state.pinchDist = nd; return;
    }
    if (!state.dragging) return;
    var pt = e.touches ? e.touches[0] : e;
    var mx = pt.clientX - state.dragStart.x;
    var my = pt.clientY - state.dragStart.y;
    if (Math.hypot(mx, my) > 4) state.dragMoved = true;

    if (state.moveMode && state.draggingItem) {
      setPointerFromEvent(pt.clientX, pt.clientY);
      state.raycaster.setFromCamera(state.pointer, state.camera);
      var hitPt = new THREE.Vector3();
      if (state.raycaster.ray.intersectPlane(state.dragPlane, hitPt)) {
        var cx = Math.max(-6.35, Math.min(6.35, hitPt.x));
        var cz = Math.max(-7.15, Math.min(6.95, hitPt.z));
        state.draggingItem.group.position.set(cx, state.draggingItem.baseY + 0.22, cz);
        if (state.selectRing) state.selectRing.position.set(cx, state.draggingItem.baseY + 0.05, cz);
      }
      return;
    }

    state.dragStart = { x: pt.clientX, y: pt.clientY };
    state.goalOrbit.az = Math.max(-0.78, Math.min(0.78, state.goalOrbit.az - mx * 0.0065));
    state.goalOrbit.po = Math.max(0.48, Math.min(1.15, state.goalOrbit.po - my * 0.0055));
  }

  function onPointerUp(e) {
    if (e.touches && e.touches.length > 0) return;
    var wasDrag = state.dragMoved, wasCanvas = state.downOnCanvas;
    state.dragging = false; state.downOnCanvas = false; state.pinchDist = 0;

    if (state.draggingItem) {
      var mv = state.draggingItem;
      mv.group.position.y = mv.baseY;
      mv.bounce = 1.0;
      state.savedLayout[mv.id] = { x: Number(mv.group.position.x.toFixed(2)), z: Number(mv.group.position.z.toFixed(2)), rotY: Number(mv.group.rotation.y.toFixed(3)) };
      saveLayout();
      state.draggingItem = null;
      return;
    }
    if (!wasCanvas || wasDrag || state.moveMode) return;
    var pt = (e.changedTouches && e.changedTouches[0]) ? e.changedTouches[0] : e;
    if (pt && state.canvas) handleTap(pt.clientX, pt.clientY);
  }

  function onWheel(e) {
    e.preventDefault();
    state.goalOrbit.dist = Math.max(7.5, Math.min(38.0, state.goalOrbit.dist + e.deltaY * 0.012));
  }

  function handleTap(clientX, clientY) {
    setPointerFromEvent(clientX, clientY);
    state.raycaster.setFromCamera(state.pointer, state.camera);

    // 1. Staff Kuma Bears → Sci-Fi Hologram
    var staffObjs = [];
    state.staffActors.forEach(function (a) { staffObjs.push(a.sprite); staffObjs.push(a.badge); });
    var sh = state.raycaster.intersectObjects(staffObjs, true);
    if (sh.length > 0) { openHologram(sh[0].object.userData.hitId); return; }

    // 2. OPEN Signs / Stations / Fridges / TVs
    var stHits = state.raycaster.intersectObjects(state.stationHits, true);
    if (stHits.length > 0) {
      var obj = stHits[0].object;
      if (obj.userData.hitKind === 'opensign') { toggleOpenSign(obj.userData.hitId); return; }
      if (obj.userData.hitKind === 'tv') { if (typeof openTvMenuModal === 'function') openTvMenuModal(obj.userData.hitId); return; }
      var sKey = obj.userData.hitId;
      if (state.fridgeDoors[sKey]) {
        pulseFridgeDoor(sKey);
        setTimeout(function () { if (typeof window.fkV26OpenStation === 'function') window.fkV26OpenStation(sKey); }, 180);
      } else {
        if (typeof window.fkV26OpenStation === 'function') window.fkV26OpenStation(sKey);
      }
      return;
    }

    // 3. Dining Tables
    var tbHits = state.raycaster.intersectObjects(state.tableHits, true);
    if (tbHits.length > 0 && typeof cycleTableStatus === 'function') {
      cycleTableStatus(tbHits[0].object.userData.hitId);
      syncTablesAndStatus();
    }
  }

  /* ── Staff Sci-Fi Hologram Info Card ── */
  function openHologram(memberId) {
    var crew = getWorkingCrewList();
    var m = crew.find(function (x) { return x.id === memberId; }) || crew[0];
    if (!m) return;
    state.activeCrewId = m.id;
    var actor = state.staffActors.find(function (a) { return a.memberId === m.id; }) || state.staffActors[0];
    state.holoTargetActor = actor || null;
    if (actor) {
      actor.jumpVel = 3.2;
      if (state.holoRing) { state.holoRing.visible = true; state.holoRing.position.set(actor.x, 0.045, actor.z); }
      if (state.holoCone) { state.holoCone.visible = true; state.holoCone.position.set(actor.x, 1.2, actor.z); }
      state.camGoalTarget = { x: actor.x * 0.65, y: 0.9, z: actor.z * 0.72 + 0.4 };
    }
    renderHologramCard(m);
    var wrap = document.getElementById('kv30HoloOverlay');
    if (wrap) wrap.classList.add('open');
    document.querySelectorAll('.kv30-crew-mini').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-cid') === m.id); });
  }

  function closeHologram() {
    state.activeCrewId = null; state.holoTargetActor = null;
    if (state.holoRing) state.holoRing.visible = false;
    if (state.holoCone) state.holoCone.visible = false;
    var wrap = document.getElementById('kv30HoloOverlay');
    if (wrap) wrap.classList.remove('open');
    document.querySelectorAll('.kv30-crew-mini').forEach(function (b) { b.classList.remove('active'); });
  }

  function renderHologramCard(m) {
    var wrap = document.getElementById('kv30HoloOverlay'); if (!wrap) return;
    var prof = { traits: [], custom: [], stats: { speed: 3, cook: 3, service: 3, resp: 3 } };
    try { if (typeof getCrewTraitProfile === 'function') prof = getCrewTraitProfile(m.name); } catch (e) {}
    var grade = { cls: 'sr', ko: 'SR 베테랑', en: 'SR Pro' };
    try { if (typeof getCrewGradeInfo === 'function') grade = getCrewGradeInfo(prof.stats); } catch (e) {}
    var presets = [];
    try { if (typeof CREW_TRAIT_PRESETS !== 'undefined') presets = CREW_TRAIT_PRESETS; } catch (e) {}
    var code = getCrewCodeSafe(m.name) || m.name;
    var zLabel = m.zone === 'kitchen' ? tr('🔥 주방', '🔥 Kitchen') : m.zone === 'hall' ? tr('🧾 카운터', '🧾 Counter') : m.zone === 'tables' ? tr('🪑 홀', '🪑 Hall') : m.zone === 'prep' ? tr('🥣 프렙', '🥣 Prep') : tr('☕ 대기', '☕ Standby');
    var portrait = m.zone === 'kitchen' ? './assets/btn-kuma/btn-01-chef.webp' : m.zone === 'prep' ? './assets/btn-kuma/btn-12-boba.webp' : m.zone === 'tables' ? './assets/btn-kuma/btn-06-cleaning.webp' : './assets/btn-kuma/btn-07-pos.webp';
    var statsHtml = [
      { k: 'speed', ico: '⚡', ko: '스피드', en: 'SPD' },
      { k: 'cook', ico: '🍳', ko: '조리력', en: 'COOK' },
      { k: 'service', ico: '😊', ko: '친절도', en: 'SVC' },
      { k: 'resp', ico: '🛡️', ko: '책임감', en: 'REL' }
    ].map(function (st) {
      var val = Math.max(1, Math.min(5, Number((prof.stats || {})[st.k]) || 3));
      var segs = '';
      for (var i = 1; i <= 5; i++) segs += '<span class="kv30-holo-seg ' + (i <= val ? ('on' + (val >= 4 ? ' hi' : '')) : '') + '"></span>';
      return '<div class="kv30-holo-srow"><span class="lbl">' + st.ico + ' ' + tr(st.ko, st.en) + '</span><div class="kv30-holo-segs">' + segs + '</div><span>' + val + '/5</span></div>';
    }).join('');
    var tags = (prof.traits || []).slice(0, 4).map(function (tid) {
      var found = presets.find(function (p) { return p.id === tid; });
      return found ? '<span class="kv30-holo-tag ' + (found.cat === 'fun' ? 'fun' : '') + '">' + esc(tr(found.ko, found.en)) + '</span>' : '';
    }).join('');
    wrap.innerHTML =
      '<div class="kv30-holo-card" onclick="event.stopPropagation()">' +
        '<span class="kv30-holo-corner tl"></span><span class="kv30-holo-corner tr"></span><span class="kv30-holo-corner bl"></span><span class="kv30-holo-corner br"></span>' +
        '<div class="kv30-holo-head">' +
          '<div class="kv30-holo-ava"><img src="' + portrait + '" alt="" /><span class="kv30-holo-dot ' + esc(m.status || 'working') + '"></span></div>' +
          '<div style="min-width:0;"><div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;"><span style="font-size:15.5px;font-weight:900;color:#F0F9FF;">' + esc(code) + '</span><span class="kv30-holo-grade ' + esc(grade.cls) + '">' + esc(tr(grade.ko, grade.en)) + '</span></div>' +
          '<div style="font-size:11px;font-weight:800;color:#7DD3FC;margin-top:3px;">' + zLabel + ' · ' + esc(tr(m.taskKo || '', m.taskEn || '')) + '</div></div>' +
          '<button type="button" class="kv30-holo-close" onclick="window.fkV30.closeHologram()">✕</button>' +
        '</div>' +
        '<div class="kv30-holo-stats">' + statsHtml + '</div>' +
        (tags ? '<div class="kv30-holo-tags">' + tags + '</div>' : '') +
        '<div class="kv30-holo-actions">' +
          '<button type="button" class="kv30-hact call" onclick="window.fkV30.pageCrew(\'' + esc(m.id) + '\')"><span class="ico">📢</span><span>' + tr('호출', 'PAGE') + '</span></button>' +
          '<button type="button" class="kv30-hact zone" onclick="window.fkV30.cycleCrewZone(\'' + esc(m.id) + '\')"><span class="ico">🔄</span><span>' + tr('구역이동', 'MOVE') + '</span></button>' +
          '<button type="button" class="kv30-hact edit" onclick="window.fkV30.editCrew(\'' + esc(m.id) + '\')"><span class="ico">✏️</span><span>' + tr('스탯수정', 'STATS') + '</span></button>' +
        '</div>' +
      '</div>';
  }

  function pageCrew(id) {
    var actor = state.staffActors.find(function (a) { return a.memberId === id; });
    if (actor) actor.jumpVel = 5.2;
    try { if (typeof playCallChime === 'function') playCallChime(false); if (typeof showToast === 'function') showToast(tr('📢 현장 호출 전송 완료!', '📢 Crew page sent!')); } catch (e) {}
  }

  function cycleCrewZone(id) {
    var order = ['kitchen', 'hall', 'tables', 'prep'];
    var m = null;
    try { if (typeof teamMembers !== 'undefined') m = teamMembers.find(function (x) { return x.id === id; }); } catch (e) {}
    if (!m) return;
    m.zone = order[(order.indexOf(m.zone) + 1) % order.length];
    try { if (typeof saveTeamState === 'function') saveTeamState(); } catch (e) {}
    syncTablesAndStatus(); renderHologramCard(m);
    if (typeof showToast === 'function') showToast('🔄 ' + m.name + ' → ' + m.zone.toUpperCase());
  }

  function editCrew(id) {
    try { if (typeof openCrewTraitModal === 'function') openCrewTraitModal(id); } catch (e) {}
  }

  function animate(ts) {
    state.rafId = requestAnimationFrame(animate);
    if (!state.renderer || document.hidden) return;
    var dt = state.lastTs ? Math.min(0.05, (ts - state.lastTs) / 1000) : 0.016;
    state.lastTs = ts; state.elapsed += dt; state.animTick += dt;

    var k = Math.min(1, dt * 6.5);
    state.orbit.az += (state.goalOrbit.az - state.orbit.az) * k;
    state.orbit.po += (state.goalOrbit.po - state.orbit.po) * k;
    state.orbit.dist += (state.goalOrbit.dist - state.orbit.dist) * k;
    state.camTarget.x += (state.camGoalTarget.x - state.camTarget.x) * k;
    state.camTarget.y += (state.camGoalTarget.y - state.camTarget.y) * k;
    state.camTarget.z += (state.camGoalTarget.z - state.camTarget.z) * k;

    var sinP = Math.sin(state.orbit.po), cosP = Math.cos(state.orbit.po);
    state.camera.position.set(
      state.camTarget.x + Math.sin(state.orbit.az) * sinP * state.orbit.dist,
      state.camTarget.y + cosP * state.orbit.dist,
      state.camTarget.z + Math.cos(state.orbit.az) * sinP * state.orbit.dist
    );
    state.camera.lookAt(state.camTarget.x, state.camTarget.y, state.camTarget.z);

    var ph = getSafePhase(); if (ph !== state.currentPhase) applyPhaseMood(ph);

    // Bounce dropped movable single items
    Object.keys(state.movables).forEach(function (id) {
      var mv = state.movables[id];
      if (mv.bounce > 0) {
        mv.bounce = Math.max(0, mv.bounce - dt * 4);
        var sc = 1 + Math.sin(mv.bounce * Math.PI) * 0.1;
        mv.group.scale.set(sc, sc, sc);
      }
    });

    // Hinged fridge door animations
    Object.keys(state.fridgeDoors).forEach(function (fk) {
      var d = state.fridgeDoors[fk];
      if (!d.opening && d.openAmt <= 0.001) return;
      d.openAmt += (d.opening ? 1 : -1) * dt * 3.8;
      if (d.openAmt >= 1) { d.openAmt = 1; d.opening = false; }
      if (d.openAmt <= 0) d.openAmt = 0;
      var ease = 1 - Math.pow(1 - d.openAmt, 2);
      if (d.mode === 'lid') d.pivots[0].rotation.x = -ease * 1.15;
      else if (d.mode === 'double') { d.pivots[0].rotation.y = -ease * 1.25; d.pivots[1].rotation.y = ease * 1.25; }
      else d.pivots[0].rotation.y = ease * 1.3;
    });

    // Tables & seated bears
    var seatAlt = Math.floor(state.elapsed * 1.4) % 2;
    Object.keys(state.tableMeshes).forEach(function (id) {
      var tm = state.tableMeshes[id];
      if (tm.bounce > 0) {
        tm.bounce = Math.max(0, tm.bounce - dt * 3.2);
        var sc = 1 + Math.sin(tm.bounce * Math.PI) * 0.14;
        tm.group.scale.set(sc, 1 + Math.sin(tm.bounce * Math.PI) * 0.22, sc);
      }
      if (tm.seatBear.visible) {
        tm.seatBear.material.map = loadTex(tm.seats >= 4 ? SEAT_EAT_URLS[seatAlt] : SEAT_DRINK_URLS[seatAlt]);
        tm.seatBear.position.y = 0.96 + Math.sin(state.elapsed * 4.5 + tm.group.position.x) * 0.025;
      }
      if (tm.cleanBadge.visible) tm.cleanBadge.position.y = 1.24 + Math.sin(state.elapsed * 3.8) * 0.05;
    });

    // Staff multi-frame animation
    var wf = Math.floor(state.elapsed * 7.5) % 4;
    var af = Math.floor(state.elapsed * 2.4) % 2;
    state.staffActors.forEach(function (a, idx) {
      var dx = a.tx - a.x, dz = a.tz - a.z, dist = Math.hypot(dx, dz);
      if (dist > 0.08) {
        var spd = 2.4 * dt;
        a.x += (dx / dist) * Math.min(dist, spd); a.z += (dz / dist) * Math.min(dist, spd);
        a.walking = true; a.facing = dx >= 0 ? 1 : -1;
        a.sprite.material.map = loadTex(WALK_URLS[wf]);
      } else {
        a.walking = false;
        a.sprite.material.map = loadTex(getActionTexPair(a.act)[af]);
      }
      if (a.jumpY > 0 || a.jumpVel > 0) { a.jumpY += a.jumpVel * dt; a.jumpVel -= 14 * dt; if (a.jumpY <= 0) { a.jumpY = 0; a.jumpVel = 0; } }
      var bob = a.walking ? Math.abs(Math.sin(state.elapsed * 10 + idx)) * 0.11 : Math.sin(state.elapsed * 3.4 + idx) * 0.03;
      a.group.position.set(a.x, 0, a.z);
      a.sprite.position.y = 0.52 + bob + a.jumpY;
      var sq = 1 + (a.walking ? Math.sin(state.elapsed * 10 + idx) * 0.05 : Math.sin(state.elapsed * 3.4 + idx) * 0.025);
      a.sprite.scale.set(a.facing * (0.98 / sq), 0.98 * sq, 1);
      var shSc = Math.max(0.55, 1 - (bob + a.jumpY) * 0.35);
      a.shadow.scale.set(shSc, shSc, 1);
    });

    // Customer bears
    state.customerActors.forEach(function (c, i) {
      if (c.wait > 0) c.wait -= dt;
      else {
        var tgt = c.pts[c.pi], cdx = tgt[0] - c.x, cdz = tgt[1] - c.z, cd = Math.hypot(cdx, cdz);
        if (cd < 0.1) { c.pi = (c.pi + 1) % c.pts.length; c.wait = 1.6 + (i % 2) * 1.1; }
        else { var cs = 1.35 * dt; c.x += (cdx / cd) * Math.min(cd, cs); c.z += (cdz / cd) * Math.min(cd, cs); c.sprite.scale.x = (cdx >= 0 ? 1 : -1) * 0.90; }
      }
      c.group.position.set(c.x, 0, c.z);
      c.sprite.position.y = 0.48 + Math.abs(Math.sin(state.elapsed * 6.5 + i)) * 0.06;
      c.sprite.material.map = loadTex((Math.floor(state.elapsed * 2.8 + i) % 2 === 0) ? c.a : c.b);
    });

    // Particles & Rings
    if (state.particles) {
      var arr = state.particles.geometry.attributes.position.array;
      for (var i = 0; i < state.particleData.length; i++) {
        var pd = state.particleData[i];
        arr[i * 3 + 1] += pd.vy * dt;
        arr[i * 3] = pd.baseX + Math.sin(state.elapsed * 1.8 + pd.phase) * 0.18;
        if (arr[i * 3 + 1] > 3.6) arr[i * 3 + 1] = 1.25;
      }
      state.particles.geometry.attributes.position.needsUpdate = true;
    }
    if (state.holoRing && state.holoRing.visible) {
      state.holoRing.rotation.z += dt * 1.4;
      if (state.holoTargetActor) {
        state.holoRing.position.set(state.holoTargetActor.x, 0.045, state.holoTargetActor.z);
        state.holoCone.position.set(state.holoTargetActor.x, 1.2, state.holoTargetActor.z);
      }
    }
    if (state.selectRing && state.selectRing.visible) state.selectRing.rotation.z -= dt * 1.2;

    var pulse = 0.85 + Math.sin(state.elapsed * 6) * 0.25;
    Object.keys(state.stationDots).forEach(function (k) { state.stationDots[k].scale.setScalar(pulse); });

    if (state.animTick > 0.75) { state.animTick = 0; syncTablesAndStatus(); }
    state.renderer.render(state.scene, state.camera);
  }

  function resizeRenderer() {
    var wrap = document.getElementById('kv30CanvasWrap');
    if (!wrap || !state.renderer || !state.camera) return;
    var w = wrap.clientWidth || 370, h = wrap.clientHeight || 480;
    state.camera.aspect = w / h; state.camera.updateProjectionMatrix();
    state.renderer.setSize(w, h, false);
    var p = PRESETS[state.currentZone] || PRESETS.all;
    var fit = computeFitDist(p);
    state.goalOrbit.dist = fit;
    if (!state.inited) state.orbit.dist = fit;
  }

  function mount() {
    loadLayout();
    injectStyles();
    var oldStage = document.getElementById('kuma3DStoreStage');
    if (!oldStage) return;
    var quadCard = document.getElementById('quad-tables');
    if (quadCard) quadCard.classList.add('kv30-slim-card');
    if (document.getElementById('kv30StageShell')) { syncTablesAndStatus(); return; }

    THREE = window.THREE;
    var shell = document.createElement('div');
    shell.id = 'kv30StageShell'; shell.className = 'kv30-stage-shell';
    var crew = getWorkingCrewList();
    var dockHtml = crew.map(function (m) {
      var code = getCrewCodeSafe(m.name) || m.name.replace('Crew ', 'C');
      var ico = m.zone === 'kitchen' ? './assets/btn-kuma/btn-01-chef.webp' : m.zone === 'prep' ? './assets/btn-kuma/btn-12-boba.webp' : m.zone === 'tables' ? './assets/btn-kuma/btn-06-cleaning.webp' : './assets/btn-kuma/btn-07-pos.webp';
      return '<button type="button" class="kv30-crew-mini" data-cid="' + esc(m.id) + '" onclick="window.fkV30.openHologram(\'' + esc(m.id) + '\')"><img src="' + ico + '" alt="" /><span>' + esc(code) + '</span></button>';
    }).join('');

    shell.innerHTML =
      '<div id="kv30CanvasWrap" class="kv30-canvas-wrap"></div>' +
      '<div class="kv30-hud-top">' +
        '<div class="kv30-hud-pills">' +
          '<button type="button" class="kv30-pill active" data-zone="all" onclick="window.fkV30.focusZone(\'all\')">🏠 ' + tr('전체', 'All') + '</button>' +
          '<button type="button" class="kv30-pill" data-zone="hall" onclick="window.fkV30.focusZone(\'hall\')">🪑 ' + tr('홀', 'Hall') + '</button>' +
          '<button type="button" class="kv30-pill" data-zone="counter" onclick="window.fkV30.focusZone(\'counter\')">🧾 ' + tr('카운터', 'POS') + '</button>' +
          '<button type="button" class="kv30-pill" data-zone="kitchen" onclick="window.fkV30.focusZone(\'kitchen\')">🔥 ' + tr('주방', 'Kit') + '</button>' +
          '<button type="button" class="kv30-pill" data-zone="restroom" onclick="window.fkV30.focusZone(\'restroom\')">🚪' + tr('복도', 'WC') + '</button>' +
        '</div>' +
        '<div class="kv30-hud-right">' +
          '<button type="button" class="kv30-icon-chip" id="kv31MoveBtn" onclick="window.fkV30.toggleMoveMode()" title="Move single items">✋ ' + tr('이동', 'Move') + '</button>' +
          '<button type="button" class="kv30-icon-chip" onclick="if(typeof cycleStorePhasePreview===\'function\')cycleStorePhasePreview();" title="4D Lighting">🌗</button>' +
          '<button type="button" class="kv30-icon-chip" id="kv30AlertChip" onclick="window.fkV30.focusZone(\'kitchen\')">✓</button>' +
        '</div>' +
      '</div>' +
      '<div class="kv30-tip-pill" id="kv30TipPill">' + tr('✋ 이동 탭 → 모든 싱글아이템 드래그 · 회전 가능', '✋ Move mode → Drag & rotate any single item') + '</div>' +
      '<div id="kv30HoloOverlay" class="kv30-holo-wrap" onclick="window.fkV30.closeHologram()"></div>' +
      '<div id="kv31MoveBar" class="kv31-move-bar">' +
        '<span id="kv31MoveName" class="kv31-mb-name">' + tr('✋ 아이템을 드래그하세요', '✋ Drag any item') + '</span>' +
        '<button type="button" class="kv31-mb-btn" onclick="window.fkV30.rotateSelectedItem()">↻ 90°</button>' +
        '<button type="button" class="kv31-mb-btn" onclick="window.fkV30.resetSelectedItem()">↺</button>' +
        '<button type="button" class="kv31-mb-btn rst" onclick="window.fkV30.resetItemLayout()">' + tr('전체초기화', 'Reset All') + '</button>' +
        '<button type="button" class="kv31-mb-btn done" onclick="window.fkV30.setMoveMode(false)">✓</button>' +
      '</div>' +
      '<div class="kv30-hud-bot">' +
        '<div class="kv30-crew-dock">' + dockHtml + '</div>' +
        '<button type="button" class="kv30-reset-btn" onclick="window.fkV30.focusZone(\'all\')" title="Reset camera">↺</button>' +
      '</div>';

    oldStage.classList.add('kv30-hide-legacy');
    oldStage.parentNode.insertBefore(shell, oldStage);
    var liveBar = oldStage.parentNode.querySelector('.kuma-live-bar');
    if (liveBar) liveBar.classList.add('kv30-hide-legacy');

    if (!THREE) { document.getElementById('kv30CanvasWrap').innerHTML = '<div class="kv30-gl-fallback">3D Engine loading...</div>'; return; }

    var wrap = document.getElementById('kv30CanvasWrap');
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true }); }
    catch (err) { wrap.innerHTML = '<div class="kv30-gl-fallback">WebGL unavailable</div>'; oldStage.classList.remove('kv30-hide-legacy'); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
    wrap.appendChild(renderer.domElement);

    state.renderer = renderer; state.canvas = renderer.domElement;
    state.raycaster = new THREE.Raycaster(); state.pointer = new THREE.Vector2();
    state.texLoader = new THREE.TextureLoader();

    buildScene(); resizeRenderer();

    var dom = state.canvas;
    dom.addEventListener('mousedown', onPointerDown);
    dom.addEventListener('touchstart', onPointerDown, { passive: true });
    dom.addEventListener('touchmove', onPointerMove, { passive: true });
    dom.addEventListener('touchend', onPointerUp, { passive: true });
    dom.addEventListener('wheel', onWheel, { passive: false });
    if (!state.listenersBound) {
      window.addEventListener('mousemove', onPointerMove);
      window.addEventListener('mouseup', onPointerUp);
      window.addEventListener('resize', resizeRenderer);
      state.listenersBound = true;
    }

    setTimeout(function () { var tp = document.getElementById('kv30TipPill'); if (tp) tp.style.opacity = '0'; }, 4500);
    state.inited = true; state.lastTs = 0;
    if (state.rafId) cancelAnimationFrame(state.rafId);
    state.rafId = requestAnimationFrame(animate);
  }

  window.fkV30 = {
    mount: mount,
    focusZone: focusZone,
    focus: focusZone,
    openHologram: openHologram,
    closeHologram: closeHologram,
    pageCrew: pageCrew,
    cycleCrewZone: cycleCrewZone,
    editCrew: editCrew,
    refresh3D: syncTablesAndStatus,
    pulseFridgeDoor: pulseFridgeDoor,
    toggleMoveMode: toggleMoveMode,
    setMoveMode: setMoveMode,
    moveItemTo: moveItemTo,
    rotateSelectedItem: rotateSelectedItem,
    resetSelectedItem: resetSelectedItem,
    resetItemLayout: resetItemLayout,
    toggleOpenSign: toggleOpenSign,
    getOpenSignState: function () { return Object.assign({}, state.openSignState); },
    getMovableCount: function () { return Object.keys(state.movables).length; },
    getDebugInfo: function () {
      return {
        inited: state.inited, hasCanvas: !!state.canvas,
        tables: Object.keys(state.tableMeshes).length,
        fridges: Object.keys(state.fridgeDoors).length,
        staff: state.staffActors.length,
        customers: state.customerActors.length,
        movableItems: Object.keys(state.movables).length,
        corridorItems: state.corridorCount,
        openSigns: Object.keys(state.openSignMeshes).length,
        openSignState: Object.assign({}, state.openSignState),
        moveMode: state.moveMode,
        zone: state.currentZone,
        holoOpen: !!state.activeCrewId
      };
    }
  };

  function boot() {
    mount();
    var syncTimer = 0;
    var obs = new MutationObserver(function (muts) {
      var shell = document.getElementById('kv30StageShell');
      var external = false;
      for (var i = 0; i < muts.length; i++) {
        var tgt = muts[i].target;
        if (!shell || !tgt || !shell.contains(tgt)) { external = true; break; }
      }
      if (!external || syncTimer) return;
      syncTimer = setTimeout(function () {
        syncTimer = 0;
        var oldStage = document.getElementById('kuma3DStoreStage');
        if (oldStage && !document.getElementById('kv30StageShell')) {
          if (state.rafId) { cancelAnimationFrame(state.rafId); state.rafId = 0; }
          if (state.renderer) { try { state.renderer.dispose(); } catch (e) {} state.renderer = null; }
          state.tableMeshes = {}; state.tableHits = []; state.stationHits = [];
          state.fridgeDoors = {}; state.stationDots = {}; state.staffActors = [];
          state.customerActors = []; state.movables = {}; state.movableHits = [];
          state.openSignMeshes = {}; state.corridorCount = 0;
          mount();
        } else if (state.inited) {
          syncTablesAndStatus();
        }
      }, 140);
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 120); });
  else setTimeout(boot, 120);
})();
