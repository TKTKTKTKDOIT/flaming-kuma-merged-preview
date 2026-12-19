/* Flaming Kuma #342 — v30 Virtual Style 4D (Three.js HD-2D) Interactive Store
 * + Real 3D Tables/Chairs/Counter/Kitchen/Restroom/Chicago Wall
 * + Multi-Frame Staff Walk Cycles & Action Animations
 * + Staff-Tap Sci-Fi Hologram Info Card (Crew 01~21 pseudonyms, 0 real names/contact info)
 */
(function () {
  'use strict';

  var THREE = window.THREE;
  var state = {
    inited: false,
    renderer: null,
    scene: null,
    camera: null,
    canvas: null,
    raycaster: null,
    pointer: null,
    rafId: 0,
    lastTs: 0,
    elapsed: 0,
    // Spherical orbit controls
    camTarget: { x: 0, y: 0.7, z: -0.4 },
    camGoalTarget: { x: 0, y: 0.7, z: -0.4 },
    orbit: { az: 0.32, po: 0.82, dist: 24.5 },
    goalOrbit: { az: 0.32, po: 0.82, dist: 24.5 },
    dragging: false,
    dragMoved: false,
    dragStart: { x: 0, y: 0 },
    pinchDist: 0,
    // Dynamic groups
    tableMeshes: {},
    tableHits: [],
    stationHits: [],
    fridgeDoors: {},
    stationDots: {},
    staffActors: [],
    customerActors: [],
    tvMeshes: [],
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
    animTick: 0
  };

  var PRESETS = {
    all:      { t: [0.0, 0.7, -0.3],  az: 0.32, po: 0.82, dist: 24.5 },
    hall:     { t: [0.4, 0.5,  2.8],  az: 0.28, po: 0.84, dist: 14.5 },
    counter:  { t: [0.2, 0.9, -1.0],  az: 0.14, po: 0.95, dist: 12.2 },
    kitchen:  { t: [0.0, 1.0, -5.0],  az: 0.16, po: 0.86, dist: 14.2 },
    restroom: { t: [-4.6, 0.8, 1.8],  az: 0.52, po: 0.78, dist: 10.6 }
  };

  // Real store #342 table coordinates mapped cleanly in 3D world space (X: -6..+6, Z: -7..+7)
  var TABLE_SPECS = [
    { id: 'T6_L', kind: 'T6', x:  1.1, z:  1.5, w: 2.3, d: 1.55, seats: 6 },
    { id: 'T4_L', kind: 'T4', x:  4.5, z:  1.4, w: 1.55, d: 1.45, seats: 4 },
    { id: 'T6_B', kind: 'T6', x: -1.6, z:  3.0, w: 1.35, d: 1.15, seats: 2 },
    { id: 'T2_6', kind: 'T2', x: -0.2, z:  3.0, w: 1.2, d: 1.1, seats: 2 },
    { id: 'T2_1', kind: 'T2', x:  4.5, z:  3.5, w: 1.2, d: 1.05, seats: 2 },
    { id: 'T2_5', kind: 'T2', x: -4.4, z:  4.9, w: 1.15, d: 1.05, seats: 2 },
    { id: 'T2_4', kind: 'T2', x: -2.4, z:  5.4, w: 1.15, d: 1.05, seats: 2 },
    { id: 'T2_3', kind: 'T2', x:  0.8, z:  5.4, w: 1.15, d: 1.05, seats: 2 },
    { id: 'T2_2', kind: 'T2', x:  2.7, z:  5.4, w: 1.15, d: 1.05, seats: 2 },
    { id: 'T4_B', kind: 'T4', x:  4.6, z:  5.4, w: 1.55, d: 1.4, seats: 4 }
  ];

  // Zone anchors for staff walking/working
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
      { x: -5.0, z: -0.8, act: 'wave' }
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

  function injectStyles() {
    if (document.getElementById('kv30-4d-style')) return;
    var st = document.createElement('style');
    st.id = 'kv30-4d-style';
    st.textContent = [
      '/* v30 Minimal Virtual Style 4D Viewport */',
      '#kv27KitchenZone{display:none !important;}',
      '.kv30-hide-legacy{display:none !important;}',
      '.kv30-slim-card > .quad-head{display:none !important;}',
      '.kv30-slim-card > .quad-body{padding:6px !important;}',
      '.kv30-stage-shell{position:relative;width:100%;height:clamp(500px,71vh,650px);border-radius:20px;overflow:hidden;background:#161920;border:2px solid #2C2320;box-shadow:0 12px 28px rgba(0,0,0,.32);touch-action:none;user-select:none;-webkit-user-select:none;}',
      '.kv30-canvas-wrap{position:absolute;inset:0;}',
      '.kv30-canvas-wrap canvas{width:100%!important;height:100%!important;display:block;outline:none;}',
      /* Slim floating game HUD */
      '.kv30-hud-top{position:absolute;top:8px;left:8px;right:8px;z-index:12;display:flex;align-items:center;justify-content:space-between;gap:5px;pointer-events:none;}',
      '.kv30-hud-pills{display:flex;align-items:center;gap:4px;overflow-x:auto;scrollbar-width:none;pointer-events:auto;padding:3px;border-radius:999px;background:rgba(17,22,30,.72);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.16);}',
      '.kv30-hud-pills::-webkit-scrollbar{display:none;}',
      '.kv30-pill{border:none;background:transparent;color:#E5E7EB;font-size:10.5px;font-weight:900;padding:5px 8px;border-radius:999px;white-space:nowrap;cursor:pointer;display:inline-flex;align-items:center;gap:3px;transition:transform .14s,background .18s,color .18s;}',
      '.kv30-pill:active{transform:scale(.94);}',
      '.kv30-pill.active{background:linear-gradient(135deg,#EA580C,#B91C1C);color:#FFF;box-shadow:0 2px 8px rgba(234,88,12,.45);}',
      '.kv30-hud-right{display:flex;align-items:center;gap:4px;pointer-events:auto;flex-shrink:0;}',
      '.kv30-icon-chip{border:1px solid rgba(255,255,255,.22);background:rgba(17,22,30,.76);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#FFF;font-size:11px;font-weight:900;height:30px;padding:0 8px;border-radius:999px;display:inline-flex;align-items:center;gap:3px;cursor:pointer;}',
      '.kv30-icon-chip.alert{background:rgba(185,28,28,.9);border-color:#FCA5A5;animation:kv30AlertPulse 1.6s infinite;}',
      '@keyframes kv30AlertPulse{0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,.55);}50%{box-shadow:0 0 0 6px rgba(239,68,68,0);}}',
      /* Bottom mini bar */
      '.kv30-hud-bot{position:absolute;bottom:8px;left:8px;right:8px;z-index:12;display:flex;align-items:center;justify-content:space-between;gap:6px;pointer-events:none;}',
      '.kv30-crew-dock{display:flex;align-items:center;gap:4px;pointer-events:auto;padding:3px 5px;border-radius:999px;background:rgba(12,18,28,.74);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(34,211,238,.32);max-width:78%;overflow-x:auto;scrollbar-width:none;}',
      '.kv30-crew-dock::-webkit-scrollbar{display:none;}',
      '.kv30-crew-mini{position:relative;border:1.5px solid rgba(34,211,238,.45);background:rgba(15,30,45,.88);border-radius:999px;padding:2px 6px 2px 2px;display:inline-flex;align-items:center;gap:3px;color:#CFFAFE;font-size:9.5px;font-weight:900;cursor:pointer;white-space:nowrap;flex-shrink:0;}',
      '.kv30-crew-mini img{width:22px;height:22px;border-radius:999px;object-fit:cover;background:#FFF7ED;}',
      '.kv30-crew-mini.active{border-color:#FACC15;box-shadow:0 0 10px rgba(34,211,238,.7);background:rgba(14,116,144,.85);}',
      '.kv30-reset-btn{pointer-events:auto;border:1px solid rgba(255,255,255,.22);background:rgba(17,22,30,.75);color:#FFF;width:32px;height:32px;border-radius:999px;font-size:14px;font-weight:900;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;}',
      /* Sci-fi floating hint pill */
      '.kv30-tip-pill{position:absolute;top:44px;left:50%;transform:translateX(-50%);z-index:11;font-size:10px;font-weight:800;color:#FEF3C7;background:rgba(15,20,28,.62);border:1px solid rgba(255,255,255,.15);padding:3px 10px;border-radius:999px;pointer-events:none;white-space:nowrap;transition:opacity .6s;}',
      /* Sci-Fi Hologram Staff Info Overlay */
      '.kv30-holo-wrap{position:absolute;inset:0;z-index:30;display:none;align-items:flex-end;justify-content:center;padding:12px 10px 46px;background:radial-gradient(circle at 50% 62%,rgba(34,211,238,.16),rgba(5,12,22,.42) 65%);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);}',
      '.kv30-holo-wrap.open{display:flex;animation:kv30HoloIn .26s cubic-bezier(.16,1.12,.3,1);}',
      '@keyframes kv30HoloIn{0%{opacity:0;transform:translateY(22px) scale(.88);}100%{opacity:1;transform:translateY(0) scale(1);}}',
      '.kv30-holo-card{position:relative;width:100%;max-width:340px;background:linear-gradient(160deg,rgba(8,26,42,.92) 0%,rgba(6,18,30,.94) 65%,rgba(28,14,16,.92) 100%);border:1.5px solid rgba(34,211,238,.78);border-radius:18px;padding:13px 13px 11px;color:#E0F2FE;box-shadow:0 0 28px rgba(34,211,238,.36),inset 0 0 24px rgba(34,211,238,.12);overflow:hidden;}',
      '.kv30-holo-card::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(34,211,238,.06) 0px,rgba(34,211,238,.06) 1px,transparent 1px,transparent 4px);pointer-events:none;}',
      '.kv30-holo-card::after{content:"";position:absolute;left:0;right:0;height:28px;background:linear-gradient(180deg,transparent,rgba(34,211,238,.16),transparent);animation:kv30Scan 2.8s linear infinite;pointer-events:none;}',
      '@keyframes kv30Scan{0%{top:-30px;}100%{top:110%;}}',
      '.kv30-holo-corner{position:absolute;width:14px;height:14px;border-color:#22D3EE;border-style:solid;pointer-events:none;}',
      '.kv30-holo-corner.tl{top:5px;left:5px;border-width:2.5px 0 0 2.5px;border-radius:4px 0 0 0;}',
      '.kv30-holo-corner.tr{top:5px;right:5px;border-width:2.5px 2.5px 0 0;border-radius:0 4px 0 0;}',
      '.kv30-holo-corner.bl{bottom:5px;left:5px;border-width:0 0 2.5px 2.5px;border-radius:0 0 0 4px;}',
      '.kv30-holo-corner.br{bottom:5px;right:5px;border-width:0 2.5px 2.5px 0;border-radius:0 0 4px 0;}',
      '.kv30-holo-head{position:relative;z-index:2;display:flex;align-items:center;gap:10px;margin-bottom:9px;}',
      '.kv30-holo-ava{position:relative;width:58px;height:58px;border-radius:14px;background:radial-gradient(circle,rgba(34,211,238,.28),rgba(15,23,42,.9));border:1.5px solid #22D3EE;display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 0 14px rgba(34,211,238,.4);}',
      '.kv30-holo-ava img{width:50px;height:50px;object-fit:contain;animation:kv30Breathe 2.1s ease-in-out infinite;}',
      '@keyframes kv30Breathe{0%,100%{transform:translateY(0) scale(1);}50%{transform:translateY(-2.5px) scale(1.04);}}',
      '.kv30-holo-dot{position:absolute;bottom:-3px;right:-3px;width:13px;height:13px;border-radius:999px;border:2px solid #081A2A;background:#22C55E;}',
      '.kv30-holo-dot.break{background:#F59E0B;}',
      '.kv30-holo-dot.off{background:#94A3B8;}',
      '.kv30-holo-grade{display:inline-flex;align-items:center;gap:3px;font-size:10px;font-weight:900;padding:2px 8px;border-radius:999px;letter-spacing:.04em;}',
      '.kv30-holo-grade.ssr{background:linear-gradient(135deg,#F59E0B,#DC2626);color:#FFFBEB;box-shadow:0 0 10px rgba(245,158,11,.6);}',
      '.kv30-holo-grade.sr{background:linear-gradient(135deg,#0EA5E9,#2563EB);color:#FFF;box-shadow:0 0 8px rgba(14,165,233,.5);}',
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
      '.kv30-hact{border:1.5px solid rgba(34,211,238,.55);background:rgba(12,35,54,.85);color:#E0F2FE;border-radius:12px;padding:7px 4px;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:10px;font-weight:900;cursor:pointer;transition:transform .12s,box-shadow .18s;}',
      '.kv30-hact .ico{font-size:16px;line-height:1;}',
      '.kv30-hact:active{transform:scale(.93);}',
      '.kv30-hact.call{border-color:#FB923C;background:linear-gradient(180deg,rgba(234,88,12,.45),rgba(124,45,18,.7));box-shadow:0 0 12px rgba(234,88,12,.35);}',
      '.kv30-hact.zone{border-color:#34D399;background:rgba(6,78,59,.62);}',
      '.kv30-hact.edit{border-color:#38BDF8;background:rgba(12,74,110,.62);}',
      /* WebGL fallback */
      '.kv30-gl-fallback{padding:24px;text-align:center;color:#FEF3C7;font-size:13px;font-weight:800;}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ── Procedural Canvas Textures ── */
  function makeFloorTexture() {
    var c = document.createElement('canvas'); c.width = 512; c.height = 512;
    var ctx = c.getContext('2d');
    // Warm beige ceramic tile grid matching real store (rich contrast under ACES tone mapping)
    ctx.fillStyle = '#C7B296';
    ctx.fillRect(0, 0, 512, 512);
    var step = 64;
    for (var y = 0; y < 512; y += step) {
      for (var x = 0; x < 512; x += step) {
        var shade = ((x / step + y / step) % 2 === 0) ? '#CCB89E' : '#C1AB8E';
        ctx.fillStyle = shade;
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
        ctx.strokeStyle = 'rgba(82,62,40,0.34)';
        ctx.lineWidth = 2;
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
    ctx.fillStyle = '#CFD5DC';
    ctx.fillRect(0, 0, 256, 256);
    for (var y = 0; y < 256; y += 32) {
      for (var x = 0; x < 256; x += 32) {
        ctx.fillStyle = ((x/32 + y/32) % 2 === 0) ? '#D4DAE1' : '#C7CED6';
        ctx.fillRect(x + 1, y + 1, 30, 30);
        ctx.strokeStyle = 'rgba(70,80,95,0.22)';
        ctx.strokeRect(x, y, 32, 32);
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
    ctx.fillStyle = '#C9965F';
    ctx.fillRect(0, 0, 256, 128);
    for (var i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(145,94,46,0.16)' : 'rgba(255,222,173,0.14)';
      ctx.fillRect(0, i * 21, 256, 19);
      ctx.fillStyle = 'rgba(92,56,24,0.28)';
      ctx.fillRect(0, i * 21, 256, 2);
    }
    return new THREE.CanvasTexture(c);
  }

  function makeBlackTileTexture() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 128;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#1F242B'; ctx.fillRect(0, 0, 256, 128);
    for (var y = 0; y < 128; y += 32) {
      for (var x = 0; x < 256; x += 64) {
        ctx.fillStyle = ((x/64 + y/32)%2 === 0) ? '#272E37' : '#20262E';
        ctx.fillRect(x + 2, y + 2, 60, 28);
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.strokeRect(x, y, 64, 32);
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
    // Warm cream upper wall
    ctx.fillStyle = '#2B221F'; ctx.fillRect(0, 0, 1024, 256);
    // Flame sunset sky behind Chicago skyline
    var grad = ctx.createLinearGradient(0, 20, 0, 150);
    grad.addColorStop(0, '#7F1D1D');
    grad.addColorStop(0.55, '#EA580C');
    grad.addColorStop(1, '#FACC15');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 12, 1024, 134);
    // Chicago skyline silhouette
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
    ctx.fillStyle = '#FEF08A';
    ctx.font = '900 18px sans-serif';
    ctx.fillText('CHICAGO', 910, 42);

    // Red Flaming Kuma Logo Band
    ctx.fillStyle = '#A30000';
    ctx.fillRect(0, 146, 1024, 52);
    ctx.fillStyle = '#FFA500';
    ctx.fillRect(0, 146, 1024, 4);
    ctx.fillRect(0, 194, 1024, 4);
    ctx.fillStyle = '#FFFBEB';
    ctx.font = '900 24px sans-serif';
    for (var x = 22; x < 1024; x += 256) {
      ctx.fillText('🔥 FLAMING KUMA', x, 180);
    }
    // Warm dark lower wall
    ctx.fillStyle = '#3B2C28';
    ctx.fillRect(0, 198, 1024, 58);

    return new THREE.CanvasTexture(c);
  }

  function makeMatTexture(labelText, isLarge) {
    var c = document.createElement('canvas'); c.width = 512; c.height = 256;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#181C22';
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = '#EAB308';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 492, 236);
    ctx.fillStyle = '#252B34';
    for (var i = -256; i < 768; i += 28) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 128, 256); ctx.lineTo(i + 140, 256); ctx.lineTo(i + 12, 0); ctx.fill();
    }
    // Logo bear silhouette circle
    ctx.fillStyle = '#A30000';
    ctx.beginPath(); ctx.arc(isLarge ? 140 : 120, 128, isLarge ? 56 : 48, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFF';
    ctx.beginPath(); ctx.arc(isLarge ? 140 : 120, 134, isLarge ? 38 : 32, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#A30000';
    ctx.beginPath(); ctx.arc(isLarge ? 126 : 108, 130, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(isLarge ? 154 : 132, 130, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.font = isLarge ? '900 44px sans-serif' : '900 50px sans-serif';
    ctx.fillText(labelText, isLarge ? 215 : 190, 144);
    var tex = new THREE.CanvasTexture(c);
    var logoImg = new Image();
    logoImg.crossOrigin = 'anonymous';
    logoImg.onload = function () {
      ctx.drawImage(logoImg, isLarge ? 80 : 66, isLarge ? 68 : 74, isLarge ? 120 : 108, isLarge ? 120 : 108);
      tex.needsUpdate = true;
    };
    logoImg.src = './kumamainlogo2-transparent.png';
    return tex;
  }

  function makeHoloRingTexture() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);
    var grad = ctx.createRadialGradient(128, 128, 22, 128, 128, 124);
    grad.addColorStop(0, 'rgba(34,211,238,0.55)');
    grad.addColorStop(0.5, 'rgba(34,211,238,0.16)');
    grad.addColorStop(1, 'rgba(34,211,238,0)');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#67E8F9'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(128, 128, 108, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 4;
    ctx.setLineDash([20, 14]);
    ctx.beginPath(); ctx.arc(128, 128, 86, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#22D3EE'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(128, 128, 60, 0, Math.PI * 2); ctx.stroke();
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
    for (var i = 0; i < 240; i++) {
      ctx.fillStyle = greens[i % greens.length];
      var x = (i * 47) % 128;
      var y = (i * 73) % 128;
      ctx.beginPath(); ctx.arc(x, y, 4 + (i % 5), 0, Math.PI * 2); ctx.fill();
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
    var rows = ['#EF4444', '#CBD5E1', '#22C55E', '#EA580C', '#60A5FA'];
    for (var r = 0; r < 5; r++) {
      var y = 26 + r * 44;
      ctx.fillStyle = rows[r];
      for (var col = 0; col < 4; col++) {
        ctx.fillRect(14 + col * 26, y, 20, 28);
      }
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(8, y + 30, 112, 4);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(18, 8); ctx.lineTo(66, 248); ctx.stroke();
    return new THREE.CanvasTexture(c);
  }

  function makeLabelSprite(text, bgColor, textColor) {
    var c = document.createElement('canvas'); c.width = 192; c.height = 56;
    var ctx = c.getContext('2d');
    ctx.fillStyle = bgColor || 'rgba(15,23,42,0.88)';
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 3;
    roundRect(ctx, 4, 4, 184, 48, 20);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = textColor || '#FFFBEB';
    ctx.font = '900 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 96, 29);
    var tex = new THREE.CanvasTexture(c);
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.scale.set(1.55, 0.45, 1);
    return sp;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function loadTex(url) {
    if (state.textures[url]) return state.textures[url];
    var t = state.texLoader.load(url);
    t.encoding = THREE.sRGBEncoding;
    state.textures[url] = t;
    return t;
  }

  /* ── 3D Building Helpers ── */
  function tagHit(obj, kind, id) {
    obj.userData.hitKind = kind;
    obj.userData.hitId = id;
    if (kind === 'table') state.tableHits.push(obj);
    else state.stationHits.push(obj);
  }

  function buildChair(matSeat, matLeg, x, z, rotY) {
    var g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    var seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.44), matSeat);
    seat.position.y = 0.46; seat.castShadow = true; seat.receiveShadow = true;
    g.add(seat);
    var back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.06), matSeat);
    back.position.set(0, 0.72, -0.19); back.castShadow = true;
    g.add(back);
    var legGeo = new THREE.CylinderGeometry(0.025, 0.02, 0.46, 6);
    [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]].forEach(function (lp) {
      var leg = new THREE.Mesh(legGeo, matLeg);
      leg.position.set(lp[0], 0.23, lp[1]);
      leg.castShadow = true;
      g.add(leg);
    });
    return g;
  }

  function buildTable3D(spec, woodMat, metalMat, chairMat) {
    var g = new THREE.Group();
    g.position.set(spec.x, 0, spec.z);

    // Table top (real thick wood slab)
    var top = new THREE.Mesh(new THREE.BoxGeometry(spec.w, 0.10, spec.d), woodMat.clone());
    top.position.y = 0.76;
    top.castShadow = true; top.receiveShadow = true;
    tagHit(top, 'table', spec.id);
    g.add(top);

    // Subtle dark metal rim under top
    var rim = new THREE.Mesh(new THREE.BoxGeometry(spec.w - 0.1, 0.05, spec.d - 0.1), metalMat);
    rim.position.y = 0.69;
    g.add(rim);

    // 4 real black metal legs
    var lx = spec.w * 0.42, lz = spec.d * 0.40;
    var legGeo = new THREE.BoxGeometry(0.08, 0.72, 0.08);
    [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(function (p) {
      var leg = new THREE.Mesh(legGeo, metalMat);
      leg.position.set(p[0], 0.36, p[1]);
      leg.castShadow = true;
      g.add(leg);
    });

    // Real 3D white/silver cafe chairs around the table
    var chairSpots = [];
    if (spec.seats === 6) {
      [-0.68, 0, 0.68].forEach(function (cx) {
        chairSpots.push([cx, -spec.d * 0.56, 0]);
        chairSpots.push([cx,  spec.d * 0.56, Math.PI]);
      });
    } else if (spec.seats === 4) {
      [-0.4, 0.4].forEach(function (cx) {
        chairSpots.push([cx, -spec.d * 0.58, 0]);
        chairSpots.push([cx,  spec.d * 0.58, Math.PI]);
      });
    } else {
      chairSpots.push([0, -spec.d * 0.58, 0]);
      chairSpots.push([0,  spec.d * 0.58, Math.PI]);
    }
    chairSpots.forEach(function (cs) {
      g.add(buildChair(chairMat, metalMat, cs[0], cs[1], cs[2]));
    });

    // Occupied Food Tray + Drink Cup props
    var propsG = new THREE.Group();
    propsG.position.y = 0.82;
    var tray = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.36), new THREE.MeshStandardMaterial({ color: 0xB91C1C, roughness: 0.5 }));
    tray.position.set(-0.1, 0.02, 0);
    propsG.add(tray);
    var cd = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.28, 8), new THREE.MeshStandardMaterial({ color: 0xF59E0B, roughness: 0.65 }));
    cd.rotation.z = Math.PI * 0.42; cd.position.set(-0.1, 0.08, 0);
    propsG.add(cd);
    var cup = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.22, 10), new THREE.MeshStandardMaterial({ color: 0xFEF08A, transparent: true, opacity: 0.9 }));
    cup.position.set(0.28, 0.11, -0.05);
    propsG.add(cup);
    propsG.visible = false;
    g.add(propsG);

    // Seated animated bear sprite (behind tabletop on far chair)
    var eatTexA = loadTex('./assets/npc/seat-eat-a.webp');
    var drinkTexA = loadTex('./assets/npc/seat-drink-a.webp');
    var seatTex = (spec.seats >= 4) ? eatTexA : drinkTexA;
    var seatMat = new THREE.SpriteMaterial({ map: seatTex, transparent: true });
    var seatBear = new THREE.Sprite(seatMat);
    seatBear.scale.set(1.15, 1.15, 1);
    seatBear.position.set(spec.seats >= 4 ? -0.35 : 0, 1.12, -spec.d * 0.52);
    seatBear.visible = false;
    g.add(seatBear);

    // Dirty sparkle badge
    var cleanBadge = makeLabelSprite('✨ CLEAN', 'rgba(202,138,4,0.92)', '#FFFBEB');
    cleanBadge.position.set(0, 1.38, 0);
    cleanBadge.visible = false;
    g.add(cleanBadge);

    // Tiny table ID tag hovering softly on corner
    var idTag = makeLabelSprite(spec.kind, 'rgba(20,24,32,0.72)', '#FEF3C7');
    idTag.scale.set(0.76, 0.24, 1);
    idTag.position.set(spec.w * 0.36, 0.94, spec.d * 0.32);
    g.add(idTag);

    // Bounce ring for status changes
    state.scene.add(g);
    state.tableMeshes[spec.id] = {
      group: g, top: top, props: propsG, seatBear: seatBear,
      cleanBadge: cleanBadge, kind: spec.kind, seats: spec.seats, bounce: 0,
      lastStatus: ''
    };
  }

  function buildFridge3D(key, x, z, w, h, d, bodyColor, doorMode, isGlass) {
    var g = new THREE.Group();
    g.position.set(x, 0, z);

    var bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, metalness: bodyColor === 0xFFFFFF ? 0.12 : 0.65, roughness: 0.35 });
    var box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bodyMat);
    box.position.y = h / 2;
    box.castShadow = true; box.receiveShadow = true;
    tagHit(box, 'station', key);
    g.add(box);

    // Hinged door(s) / lid mesh that swings briefly open when tapped
    var doorPivot = new THREE.Group();
    if (doorMode === 'lid') {
      doorPivot.position.set(0, h, -d / 2);
      var lid = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, 0.08, d * 0.98), new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.3 }));
      lid.position.set(0, 0.04, d / 2);
      tagHit(lid, 'station', key);
      doorPivot.add(lid);
      g.add(doorPivot);
      state.fridgeDoors[key] = { mode: 'lid', pivots: [doorPivot], openAmt: 0, opening: false };
    } else if (doorMode === 'double') {
      var pL = new THREE.Group(); pL.position.set(-w / 2, h / 2, d / 2 + 0.02);
      var pR = new THREE.Group(); pR.position.set( w / 2, h / 2, d / 2 + 0.02);
      var dMat = new THREE.MeshStandardMaterial({ color: 0xDCE3EB, metalness: 0.72, roughness: 0.25 });
      var dL = new THREE.Mesh(new THREE.BoxGeometry(w * 0.47, h * 0.88, 0.06), dMat); dL.position.x = w * 0.24;
      var dR = new THREE.Mesh(new THREE.BoxGeometry(w * 0.47, h * 0.88, 0.06), dMat); dR.position.x = -w * 0.24;
      tagHit(dL, 'station', key); tagHit(dR, 'station', key);
      pL.add(dL); pR.add(dR);
      g.add(pL); g.add(pR);
      state.fridgeDoors[key] = { mode: 'double', pivots: [pL, pR], openAmt: 0, opening: false };
    } else {
      doorPivot.position.set(w / 2, h / 2, d / 2 + 0.02);
      var sMat = isGlass
        ? new THREE.MeshStandardMaterial({ map: makeGlassDrinkFrontTexture(), roughness: 0.15, metalness: 0.1 })
        : new THREE.MeshStandardMaterial({ color: 0xDCE3EB, metalness: 0.72, roughness: 0.25 });
      var dS = new THREE.Mesh(new THREE.BoxGeometry(w * 0.90, h * 0.88, 0.06), sMat);
      dS.position.x = -w * 0.45;
      tagHit(dS, 'station', key);
      doorPivot.add(dS);
      g.add(doorPivot);
      state.fridgeDoors[key] = { mode: 'single', pivots: [doorPivot], openAmt: 0, opening: false };
    }

    // Tiny glowing green LED temperature indicator
    var led = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.09, 0.04),
      new THREE.MeshBasicMaterial({ color: 0x4ADE80 })
    );
    led.position.set(w * 0.22, h - 0.14, d / 2 + 0.05);
    g.add(led);

    // Status beacon dot hovering above fridge
    var dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x38BDF8 })
    );
    dot.position.set(0, h + 0.36, 0);
    g.add(dot);
    state.stationDots[key] = dot;

    state.scene.add(g);
    return g;
  }

  /* ── Build Complete Store #342 3D Scene ── */
  function buildScene() {
    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x161922);
    scene.fog = new THREE.Fog(0x161922, 24, 42);
    state.scene = scene;

    // Camera
    var cam = new THREE.PerspectiveCamera(34, 390 / 560, 0.1, 100);
    state.camera = cam;

    // Lights (dynamic 4D mood)
    var hemi = new THREE.HemisphereLight(0xFFFBEB, 0x3B2F2F, 0.85);
    scene.add(hemi);
    var dir = new THREE.DirectionalLight(0xFFF3D6, 0.92);
    dir.position.set(7, 14, 8);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.near = 2; dir.shadow.camera.far = 36;
    dir.shadow.camera.left = -10; dir.shadow.camera.right = 10;
    dir.shadow.camera.top = 10; dir.shadow.camera.bottom = -10;
    dir.shadow.bias = -0.001;
    scene.add(dir);
    var neonPt = new THREE.PointLight(0xFF6B2C, 1.0, 9);
    neonPt.position.set(0, 2.5, -2.5);
    scene.add(neonPt);
    var kitchenPt = new THREE.PointLight(0xE0F2FE, 0.7, 11);
    kitchenPt.position.set(0, 3.2, -5.2);
    scene.add(kitchenPt);
    state.lights = { hemi: hemi, dir: dir, neon: neonPt, kitchen: kitchenPt };

    // Architectural Base Floor Slab
    var slab = new THREE.Mesh(
      new THREE.BoxGeometry(13.6, 0.5, 14.8),
      new THREE.MeshStandardMaterial({ color: 0x3C302A, roughness: 0.9 })
    );
    slab.position.set(0, -0.26, -0.3);
    slab.receiveShadow = true;
    scene.add(slab);

    // Hall Floor (warm tile)
    var hallFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(13.2, 10.6),
      new THREE.MeshStandardMaterial({ map: makeFloorTexture(), roughness: 0.72 })
    );
    hallFloor.rotation.x = -Math.PI / 2;
    hallFloor.position.set(0, 0.005, 1.8);
    hallFloor.receiveShadow = true;
    scene.add(hallFloor);

    // Kitchen Floor (cool stainless-gray tile)
    var kitFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(13.2, 4.0),
      new THREE.MeshStandardMaterial({ map: makeKitchenTileTexture(), roughness: 0.68 })
    );
    kitFloor.rotation.x = -Math.PI / 2;
    kitFloor.position.set(0, 0.006, -5.4);
    kitFloor.receiveShadow = true;
    scene.add(kitFloor);

    // Enlarged Kuma Logo Carpet in front of Counter + 2 Door Mats
    var mainCarpet = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.025, 1.35),
      new THREE.MeshStandardMaterial({ map: makeMatTexture('FLAMING KUMA', true), roughness: 0.95 })
    );
    mainCarpet.position.set(-1.35, 0.015, 0.48);
    mainCarpet.receiveShadow = true;
    scene.add(mainCarpet);

    var doorMatMain = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.025, 0.85),
      new THREE.MeshStandardMaterial({ map: makeMatTexture('#342', false), roughness: 0.95 })
    );
    doorMatMain.position.set(-1.15, 0.015, 6.45);
    scene.add(doorMatMain);

    var doorMatSide = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.025, 0.95),
      new THREE.MeshStandardMaterial({ map: makeMatTexture('KUMA', false), roughness: 0.95 })
    );
    doorMatSide.position.set(-5.65, 0.015, 0.42);
    scene.add(doorMatSide);

    // ── Divider Back Wall (Chicago Skyline + Kuma Logo Band) ──
    var wallMat = new THREE.MeshStandardMaterial({ map: makeBackWallTexture(), roughness: 0.72 });
    var backWall = new THREE.Mesh(new THREE.BoxGeometry(13.4, 2.75, 0.24), wallMat);
    backWall.position.set(0, 1.38, -3.28);
    backWall.castShadow = true; backWall.receiveShadow = true;
    scene.add(backWall);

    // Low outer perimeter walls (side cutaway diorama style)
    var outerMat = new THREE.MeshStandardMaterial({ color: 0x2B221F, roughness: 0.82 });
    var northWall = new THREE.Mesh(new THREE.BoxGeometry(13.4, 2.9, 0.22), outerMat);
    northWall.position.set(0, 1.45, -7.52);
    scene.add(northWall);
    var westWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.5, 14.8), outerMat);
    westWall.position.set(-6.68, 0.75, -0.3);
    scene.add(westWall);
    var eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.5, 14.8), outerMat);
    eastWall.position.set(6.68, 0.75, -0.3);
    scene.add(eastWall);

    // ── 3 Overhead TV Menu Boards on Back Wall ──
    var tvImgs = ['./assets/menus/board-corndog.webp', './assets/menus/board-sandwich.webp', './assets/menus/board-side-drink.webp'];
    var tvXs = [-3.35, 0.0, 3.35];
    tvXs.forEach(function (tx, i) {
      var bezel = new THREE.Mesh(
        new THREE.BoxGeometry(2.75, 1.45, 0.12),
        new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4 })
      );
      bezel.position.set(tx, 2.72, -3.02);
      bezel.rotation.x = 0.18;
      var screen = new THREE.Mesh(
        new THREE.PlaneGeometry(2.58, 1.30),
        new THREE.MeshBasicMaterial({ map: loadTex(tvImgs[i]) })
      );
      screen.position.set(0, 0, 0.07);
      screen.userData.tvIdx = i;
      tagHit(screen, 'tv', i);
      tagHit(bezel, 'tv', i);
      bezel.add(screen);
      scene.add(bezel);
      state.tvMeshes.push(bezel);
    });

    // Glowing Neon Sign Logo between TVs & Counter
    var neonMat = new THREE.SpriteMaterial({ map: loadTex('./kumamainlogo2-transparent.png'), transparent: true });
    var neonLogo = new THREE.Sprite(neonMat);
    neonLogo.scale.set(1.25, 1.25, 1);
    neonLogo.position.set(-5.35, 2.05, -2.95);
    scene.add(neonLogo);

    // ── L-Shaped Black-Tile Counter — EXACT VIDEO ORDER (IMG_1865): SOFA | POS → K1 → 4-Tank Lemonade → K2 → Corner → Oolong → Water → Pickup ──
    var blkTileMat = new THREE.MeshStandardMaterial({ map: makeBlackTileTexture(), roughness: 0.45, metalness: 0.2 });
    var topMat = new THREE.MeshStandardMaterial({ color: 0xC8C3BC, roughness: 0.55 });
    var steelMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, metalness: 0.72, roughness: 0.25 });

    // West Sofa
    var sofa = new THREE.Group();
    sofa.position.set(-5.2, 0, -1.25);
    var sBase = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.44, 0.92), new THREE.MeshStandardMaterial({ color: 0xC28B59, roughness: 0.85 }));
    sBase.position.y = 0.22; sBase.castShadow = true;
    var sBack = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.56, 0.24), new THREE.MeshStandardMaterial({ color: 0xA87243, roughness: 0.85 }));
    sBack.position.set(0, 0.58, -0.34); sBack.castShadow = true;
    tagHit(sBase, 'station', 'counter_pos');
    sofa.add(sBase); sofa.add(sBack);
    scene.add(sofa);

    // Main Front Counter Body (POS → K1 → Lemonade → K2)
    var mainCtr = new THREE.Mesh(new THREE.BoxGeometry(6.0, 1.05, 1.25), blkTileMat);
    mainCtr.position.set(-1.05, 0.525, -1.18);
    mainCtr.castShadow = true; mainCtr.receiveShadow = true;
    scene.add(mainCtr);
    var mainTop = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.08, 1.35), topMat);
    mainTop.position.set(-1.05, 1.09, -1.18); mainTop.receiveShadow = true;
    scene.add(mainTop);

    // 1. POS Station (x=-3.25)
    var posBase = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.45, 0.52), new THREE.MeshStandardMaterial({ color: 0x1E293B }));
    posBase.position.set(-3.25, 1.35, -1.2); posBase.castShadow = true;
    tagHit(posBase, 'station', 'counter_pos');
    scene.add(posBase);
    var posScreen = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.06), new THREE.MeshBasicMaterial({ color: 0x38BDF8 }));
    posScreen.position.set(-3.25, 1.56, -0.96); posScreen.rotation.x = -0.35;
    scene.add(posScreen);

    // 2. Kiosk #1 (x=-1.95)
    var k1 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.72, 0.28), new THREE.MeshStandardMaterial({ color: 0xF8FAFC }));
    k1.position.set(-1.95, 1.48, -0.96); k1.castShadow = true;
    tagHit(k1, 'station', 'counter_kiosks');
    var k1Scr = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.54), new THREE.MeshBasicMaterial({ color: 0x86EFAC }));
    k1Scr.position.set(0, 0.04, 0.145); k1.add(k1Scr);
    scene.add(k1);

    // 3. 4-Tank Crathco Lemonade Machine (x=-0.65)
    var lemBase = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.38, 0.65), steelMat);
    lemBase.position.set(-0.65, 1.32, -1.16); lemBase.castShadow = true;
    tagHit(lemBase, 'station', 'counter_lemonade');
    scene.add(lemBase);
    var tankColors = [0xFACC15, 0xFB7185, 0x4ADE80, 0xA855F7];
    tankColors.forEach(function (col, ti) {
      var tk = new THREE.Mesh(
        new THREE.BoxGeometry(0.30, 0.66, 0.44),
        new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: 0.85, roughness: 0.15 })
      );
      tk.position.set(-1.16 + ti * 0.34, 1.84, -1.16);
      tk.castShadow = true;
      tagHit(tk, 'station', 'counter_lemonade');
      scene.add(tk);
    });

    // 4. Kiosk #2 (x=+0.68)
    var k2 = k1.clone();
    k2.position.set(0.68, 1.48, -0.96);
    k2.userData = { hitKind: 'station', hitId: 'counter_kiosks' };
    state.stationHits.push(k2);
    scene.add(k2);

    // East Pickup Counter with Boxwood Green Wall (Oolong → Water → Pickup)
    var eastCtr = new THREE.Mesh(new THREE.BoxGeometry(3.85, 1.05, 1.25), new THREE.MeshStandardMaterial({ map: makeBoxwoodTexture(), roughness: 0.9 }));
    eastCtr.position.set(4.55, 0.525, -1.18);
    eastCtr.castShadow = true; eastCtr.receiveShadow = true;
    scene.add(eastCtr);
    var eastTop = new THREE.Mesh(new THREE.BoxGeometry(3.92, 0.08, 1.35), topMat);
    eastTop.position.set(4.55, 1.09, -1.18);
    scene.add(eastTop);

    // Oolong Stainless Urn
    var urn = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.72, 14), steelMat);
    urn.position.set(3.25, 1.48, -1.18); urn.castShadow = true;
    tagHit(urn, 'station', 'counter_oolong');
    scene.add(urn);

    // Clear Lemon Water Jug
    var jug = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.56, 14), new THREE.MeshStandardMaterial({ color: 0xFEF08A, transparent: true, opacity: 0.72, roughness: 0.1 }));
    jug.position.set(4.25, 1.40, -1.18); jug.castShadow = true;
    tagHit(jug, 'station', 'counter_water');
    scene.add(jug);

    // Pickup Sign + 2oz Sauce Cup Display
    var pkSign = makeLabelSprite('PICKUP', '#B91C1C', '#FEF3C7');
    pkSign.scale.set(1.15, 0.34, 1);
    pkSign.position.set(5.45, 1.65, -1.12);
    tagHit(pkSign, 'station', 'counter_pickup');
    scene.add(pkSign);
    var cupColors = [0xFB923C, 0xF8FAFC, 0xFACC15, 0xEF4444];
    cupColors.forEach(function (cc, ci) {
      var pc = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.09, 10), new THREE.MeshStandardMaterial({ color: cc }));
      pc.position.set(5.1 + ci * 0.22, 1.18, -1.05);
      tagHit(pc, 'station', 'counter_pickup');
      scene.add(pc);
    });

    // ── Kitchen Zone Behind Divider Wall (ALL 6 3D Fridges + Hot Line + Ice + Expo + Switch Panel) ──
    buildFridge3D('fridge_chest',   -5.1, -6.5, 1.85, 0.98, 1.05, 0xFFFFFF, 'lid', false);
    buildFridge3D('fridge_freezer', -2.9, -6.5, 1.25, 2.15, 1.05, 0xCBD5E1, 'single', false);
    buildFridge3D('fridge_reachin', -0.9, -6.5, 1.95, 2.15, 1.05, 0xCBD5E1, 'double', false);

    // Hot Line (3 Fryers + Hood)
    var fryerBank = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.05, 1.1), steelMat);
    fryerBank.position.set(2.05, 0.525, -6.5); fryerBank.castShadow = true;
    tagHit(fryerBank, 'station', 'hood_fryers');
    scene.add(fryerBank);
    var hood = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.58, 1.3), new THREE.MeshStandardMaterial({ color: 0x94A3B8, metalness: 0.78, roughness: 0.28 }));
    hood.position.set(2.05, 2.55, -6.48); hood.castShadow = true;
    tagHit(hood, 'station', 'hood_fryers');
    scene.add(hood);
    [-0.7, 0, 0.7].forEach(function (ox) {
      var oil = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.05, 0.62), new THREE.MeshBasicMaterial({ color: 0xF59E0B }));
      oil.position.set(2.05 + ox, 1.07, -6.5);
      scene.add(oil);
    });
    var hotDot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), new THREE.MeshBasicMaterial({ color: 0xFB923C }));
    hotDot.position.set(2.05, 3.05, -6.4); scene.add(hotDot);
    state.stationDots['hood_fryers'] = hotDot;

    // 5-Switch & Thermostat Panel
    var swBoard = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.95, 0.14), new THREE.MeshStandardMaterial({ color: 0x334155 }));
    swBoard.position.set(4.85, 1.65, -7.25);
    tagHit(swBoard, 'station', 'boh_closing');
    var swOnLed = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.06), new THREE.MeshBasicMaterial({ color: 0x4ADE80 }));
    swOnLed.position.set(0.22, 0.24, 0.09); swBoard.add(swOnLed);
    scene.add(swBoard);

    // Kitchen Front Row (True Prep | Expo | Ice Machine | Boba Cooler | Glass Drink Fridge)
    buildFridge3D('fridge_prep',  -4.6, -4.25, 2.15, 1.05, 1.0, 0xCBD5E1, 'double', false);
    // 6-color skewer dots on True Prep top
    [0x18181B, 0x2563EB, 0xEAB308, 0x16A34A, 0xDC2626, 0xF5EFE6].forEach(function (sc, si) {
      var dot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.25), new THREE.MeshStandardMaterial({ color: sc }));
      dot.position.set(-5.3 + si * 0.24, 1.12, -4.35);
      scene.add(dot);
    });

    // Expo Pass + Sauce Bottles
    var expo = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.0, 0.92), steelMat);
    expo.position.set(-1.7, 0.5, -4.25); expo.castShadow = true;
    tagHit(expo, 'station', 'expo_sauce');
    scene.add(expo);
    [0xFB923C, 0xEA580C, 0xDC2626].forEach(function (bc, bi) {
      var btl = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.26, 8), new THREE.MeshStandardMaterial({ color: bc }));
      btl.position.set(-2.1 + bi * 0.22, 1.13, -4.25);
      scene.add(btl);
    });

    // Commercial Ice Machine
    var iceM = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.65, 0.95), new THREE.MeshStandardMaterial({ color: 0xE2E8F0, metalness: 0.65, roughness: 0.28 }));
    iceM.position.set(0.65, 0.825, -4.25); iceM.castShadow = true;
    tagHit(iceM, 'station', 'boba_ice');
    scene.add(iceM);

    // Boba Undercounter Cooler
    buildFridge3D('fridge_boba',  2.75, -4.25, 1.85, 1.02, 0.95, 0xCBD5E1, 'double', false);

    // Glass-Door Drink & Sauce Fridge
    buildFridge3D('fridge_drink', 5.15, -4.25, 1.35, 2.25, 1.0, 0x1E293B, 'single', true);

    // ── West Restroom Cutaway (Exact Interior Details: Maroon Wainscot, Mirror, Left Towel, Right Soap, Sink, Toilet) ──
    var wcG = new THREE.Group();
    wcG.position.set(-5.45, 0, 2.15);
    var wcFloor = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.06, 2.45), new THREE.MeshStandardMaterial({ color: 0xD6C7B2 }));
    wcFloor.position.y = 0.03;
    tagHit(wcFloor, 'station', 'counter_wc');
    wcG.add(wcFloor);
    var wainscotMat = new THREE.MeshStandardMaterial({ color: 0x6B2729, roughness: 0.7 });
    var wcBack = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.4, 0.14), wainscotMat);
    wcBack.position.set(0, 0.7, -1.16);
    tagHit(wcBack, 'station', 'counter_wc');
    wcG.add(wcBack);
    var mirror = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.64, 0.05), new THREE.MeshStandardMaterial({ color: 0xBAE6FD, metalness: 0.9, roughness: 0.1 }));
    mirror.position.set(-0.2, 1.02, -1.07); wcG.add(mirror);
    var towel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.12), new THREE.MeshStandardMaterial({ color: 0x111827 }));
    towel.position.set(-0.68, 0.94, -1.04); wcG.add(towel); // LEFT of mirror
    var soap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.09), new THREE.MeshStandardMaterial({ color: 0xE2E8F0 }));
    soap.position.set(0.2, 0.94, -1.05); wcG.add(soap); // RIGHT of mirror
    var sink = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.34), new THREE.MeshStandardMaterial({ color: 0xFFFFFF }));
    sink.position.set(-0.2, 0.56, -0.92); wcG.add(sink);
    var toilet = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.52), new THREE.MeshStandardMaterial({ color: 0xF8FAFC }));
    toilet.position.set(0.62, 0.22, 0.32); wcG.add(toilet);
    var wcLbl = makeLabelSprite('🚻 WC', 'rgba(30,27,26,0.85)', '#FEF3C7');
    wcLbl.scale.set(0.95, 0.3, 1);
    wcLbl.position.set(0, 1.65, -0.95);
    tagHit(wcLbl, 'station', 'counter_wc');
    wcG.add(wcLbl);
    scene.add(wcG);

    // ── 10 Real 3D Dining Tables + Chairs ──
    var woodMat = new THREE.MeshStandardMaterial({ map: makeWoodTexture(), roughness: 0.52 });
    var metalMat = new THREE.MeshStandardMaterial({ color: 0x1F2937, metalness: 0.72, roughness: 0.38 });
    var chairMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, metalness: 0.25, roughness: 0.38 });
    TABLE_SPECS.forEach(function (spec) { buildTable3D(spec, woodMat, metalMat, chairMat); });

    // ── Warm Hanging Pendant Lamps ──
    [[-3.0, 0.2], [0.2, 1.2], [3.8, 1.2], [0.2, 4.6], [3.8, 4.6]].forEach(function (lp) {
      var bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xFEF08A })
      );
      bulb.position.set(lp[0], 3.85, lp[1]);
      scene.add(bulb);
    });

    // ── Lightweight 3D Atmosphere Particles (fryer steam + cold sparkles) ──
    var pCount = 36;
    var pPos = new Float32Array(pCount * 3);
    state.particleData = [];
    for (var i = 0; i < pCount; i++) {
      var isSteam = i < 20;
      var px = isSteam ? (1.2 + Math.random() * 1.7) : (4.5 + Math.random() * 1.2);
      var pz = isSteam ? (-6.7 + Math.random() * 0.6) : (-4.5 + Math.random() * 0.8);
      var py = 1.2 + Math.random() * 2.0;
      pPos[i * 3] = px; pPos[i * 3 + 1] = py; pPos[i * 3 + 2] = pz;
      state.particleData.push({ baseX: px, baseZ: pz, vy: 0.35 + Math.random() * 0.35, phase: Math.random() * 6.28, isSteam: isSteam });
    }
    var pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    var pMat = new THREE.PointsMaterial({ color: 0xFFFBEB, size: 0.22, transparent: true, opacity: 0.55, depthWrite: false });
    state.particles = new THREE.Points(pGeo, pMat);
    scene.add(state.particles);

    // ── 3D Hologram Floor Ring + Expanding Light Cone (Hidden until staff tapped) ──
    var ring = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 1.9),
      new THREE.MeshBasicMaterial({ map: makeHoloRingTexture(), transparent: true, depthWrite: false, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;
    ring.visible = false;
    scene.add(ring);
    state.holoRing = ring;

    var cone = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 0.55, 2.35, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x22D3EE, transparent: true, opacity: 0.19, side: THREE.DoubleSide, depthWrite: false })
    );
    cone.position.y = 1.2;
    cone.visible = false;
    scene.add(cone);
    state.holoCone = cone;

    // ── Populate Multi-Frame Staff Kuma Bears + Customer Kuma Bears ──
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
      if (typeof teamMembers !== 'undefined' && Array.isArray(teamMembers) && teamMembers.length) {
        return teamMembers.slice(0, 6);
      }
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
    var walkUrls = [
      './assets/npc/staff-walk-1.webp',
      './assets/npc/staff-walk-2.webp',
      './assets/npc/staff-walk-3.webp',
      './assets/npc/staff-walk-4.webp'
    ];
    walkUrls.forEach(loadTex);

    var crew = getWorkingCrewList();
    state.staffActors = crew.map(function (m, idx) {
      var zKey = ZONE_ANCHORS[m.zone] ? m.zone : (idx < 3 ? 'kitchen' : 'hall');
      var anchors = ZONE_ANCHORS[zKey];
      var spot = anchors[idx % anchors.length];

      var group = new THREE.Group();
      group.position.set(spot.x, 0, spot.z);

      var sh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.15, 0.72),
        new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
      );
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = 0.025;
      group.add(sh);

      var pair = getActionTexPair(spot.act);
      var spMat = new THREE.SpriteMaterial({ map: loadTex(pair[0]), transparent: true });
      var sp = new THREE.Sprite(spMat);
      sp.scale.set(1.38, 1.38, 1);
      sp.position.y = 0.72;
      sp.userData.hitKind = 'staff';
      sp.userData.hitId = m.id;
      group.add(sp);

      // Tiny cyan Crew pill hovering above staff bear
      var code = getCrewCodeSafe(m.name) || m.name.replace('Crew ', 'C');
      var badge = makeLabelSprite(code, 'rgba(8,47,73,0.9)', '#67E8F9');
      badge.scale.set(0.78, 0.24, 1);
      badge.position.y = 1.62;
      badge.userData.hitKind = 'staff';
      badge.userData.hitId = m.id;
      group.add(badge);

      state.scene.add(group);
      return {
        memberId: m.id,
        memberName: m.name,
        zone: zKey,
        act: spot.act,
        group: group,
        sprite: sp,
        shadow: sh,
        badge: badge,
        x: spot.x, z: spot.z,
        tx: spot.x, tz: spot.z,
        frameT: idx * 0.23,
        jumpVel: 0, jumpY: 0,
        walking: false,
        facing: 1
      };
    });

    // Roaming Customer Kuma Bears (cheese, delivery, kid, selfie)
    var custDefs = [
      { id: 'c1', a: './assets/npc/delivery-a.webp', b: './assets/npc/delivery-b.webp', pts: [[-1.1, 6.2], [-1.2, 2.0], [1.0, 0.2], [-2.5, 0.2]] },
      { id: 'c2', a: './assets/npc/kid-a.webp',      b: './assets/npc/kid-b.webp',      pts: [[2.4, 4.2], [2.4, 0.8], [3.5, 0.2], [3.0, 3.8]] },
      { id: 'c3', a: './assets/npc/selfie-a.webp',   b: './assets/npc/selfie-b.webp',   pts: [[-3.4, 2.0], [-2.6, 0.4], [-3.8, 3.8]] },
      { id: 'c4', a: './assets/npc/freeze-a.webp',   b: './assets/npc/freeze-b.webp',   pts: [[0.0, 0.5], [1.2, 0.5], [-0.8, 1.8]] }
    ];
    state.customerActors = custDefs.map(function (cd, i) {
      var group = new THREE.Group();
      group.position.set(cd.pts[0][0], 0, cd.pts[0][1]);
      var sh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.95, 0.62),
        new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
      );
      sh.rotation.x = -Math.PI / 2; sh.position.y = 0.02;
      group.add(sh);
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: loadTex(cd.a), transparent: true }));
      sp.scale.set(1.22, 1.22, 1); sp.position.y = 0.64;
      group.add(sp);
      state.scene.add(group);
      return {
        id: cd.id, a: cd.a, b: cd.b, pts: cd.pts, pi: 0,
        group: group, sprite: sp, shadow: sh,
        x: cd.pts[0][0], z: cd.pts[0][1], wait: i * 0.7, frameT: i * 0.18
      };
    });
  }

  function applyPhaseMood(phase) {
    state.currentPhase = phase;
    var L = state.lights;
    if (!L.hemi) return;
    if (phase === 'open') {
      state.scene.background.setHex(0x2B3340);
      state.scene.fog.color.setHex(0x2B3340);
      L.hemi.intensity = 1.05; L.dir.color.setHex(0xE0F2FE); L.dir.intensity = 0.9;
      L.neon.intensity = 0.55; L.kitchen.intensity = 0.95;
    } else if (phase === 'night') {
      state.scene.background.setHex(0x0B1018);
      state.scene.fog.color.setHex(0x0B1018);
      L.hemi.intensity = 0.45; L.dir.color.setHex(0x93C5FD); L.dir.intensity = 0.42;
      L.neon.intensity = 1.55; L.kitchen.intensity = 0.8;
    } else {
      state.scene.background.setHex(0x161922);
      state.scene.fog.color.setHex(0x161922);
      L.hemi.intensity = 0.72; L.dir.color.setHex(0xFFEBD0); L.dir.intensity = 0.78;
      L.neon.intensity = 0.9; L.kitchen.intensity = 0.65;
    }
  }

  function syncTablesAndStatus() {
    var tables = (typeof floorState !== 'undefined' && floorState && floorState.tables) ? floorState.tables : {};
    Object.keys(state.tableMeshes).forEach(function (id) {
      var tm = state.tableMeshes[id];
      var st = tables[id] || 'empty';
      if (st !== tm.lastStatus) {
        if (tm.lastStatus) tm.bounce = 1.0;
        tm.lastStatus = st;
      }
      if (st === 'occupied') {
        tm.top.material.color.setHex(0xFCA5A5);
        tm.props.visible = true;
        tm.seatBear.visible = true;
        tm.cleanBadge.visible = false;
      } else if (st === 'dirty') {
        tm.top.material.color.setHex(0xFDE047);
        tm.props.visible = true;
        tm.seatBear.visible = false;
        tm.cleanBadge.visible = true;
      } else {
        tm.top.material.color.setHex(0xFFFFFF);
        tm.props.visible = false;
        tm.seatBear.visible = false;
        tm.cleanBadge.visible = false;
      }
    });

    // Update kitchen/fridge alert dots & HUD low badge
    var totalLow = 0;
    try {
      if (typeof window.fkV26GetProgress === 'function') {
        Object.keys(state.stationDots).forEach(function (k) {
          var p = window.fkV26GetProgress(k);
          var dot = state.stationDots[k];
          if (p && p.low > 0) {
            totalLow += p.low;
            dot.material.color.setHex(0xEF4444);
          } else if (p && p.total > 0 && p.done === p.total) {
            dot.material.color.setHex(0x22C55E);
          } else {
            dot.material.color.setHex(0x38BDF8);
          }
        });
      }
    } catch (e) {}
    var alertBtn = document.getElementById('kv30AlertChip');
    if (alertBtn) {
      var nextTxt = totalLow > 0 ? ('⚠️ ' + totalLow) : '✓ OK';
      if (alertBtn.textContent !== nextTxt) alertBtn.textContent = nextTxt;
      var hasAlert = totalLow > 0;
      if (alertBtn.classList.contains('alert') !== hasAlert) alertBtn.classList.toggle('alert', hasAlert);
    }

    // Sync staff zones from live teamMembers
    try {
      if (typeof teamMembers !== 'undefined' && Array.isArray(teamMembers)) {
        state.staffActors.forEach(function (actor, idx) {
          var m = teamMembers.find(function (x) { return x.id === actor.memberId; });
          if (m && m.zone !== actor.zone && ZONE_ANCHORS[m.zone]) {
            actor.zone = m.zone;
            var sp = ZONE_ANCHORS[m.zone][idx % ZONE_ANCHORS[m.zone].length];
            actor.tx = sp.x; actor.tz = sp.z; actor.act = sp.act;
            actor.walking = true;
          }
        });
      }
    } catch (e) {}
  }

  /* ── Camera Controls & Raycasting ── */
  function focusZone(zoneKey) {
    var p = PRESETS[zoneKey] || PRESETS.all;
    state.currentZone = zoneKey;
    state.goalOrbit = { az: p.az, po: p.po, dist: p.dist };
    state.camGoalTarget = { x: p.t[0], y: p.t[1], z: p.t[2] };
    document.querySelectorAll('.kv30-pill[data-zone]').forEach(function (el) {
      el.classList.toggle('active', el.getAttribute('data-zone') === zoneKey);
    });
  }

  function pulseFridgeDoor(key) {
    var d = state.fridgeDoors[key];
    if (d) d.opening = true;
  }

  function onPointerDown(e) {
    if (e.target !== state.canvas) { state.downOnCanvas = false; return; }
    if (e.touches && e.touches.length === 2) {
      var dx = e.touches[0].clientX - e.touches[1].clientX;
      var dy = e.touches[0].clientY - e.touches[1].clientY;
      state.pinchDist = Math.hypot(dx, dy);
      state.dragging = false;
      state.downOnCanvas = false;
      return;
    }
    var pt = e.touches ? e.touches[0] : e;
    state.downOnCanvas = true;
    state.dragging = true;
    state.dragMoved = false;
    state.dragStart = { x: pt.clientX, y: pt.clientY };
  }

  function onPointerMove(e) {
    if (e.touches && e.touches.length === 2 && state.pinchDist > 0) {
      var dx = e.touches[0].clientX - e.touches[1].clientX;
      var dy = e.touches[0].clientY - e.touches[1].clientY;
      var nd = Math.hypot(dx, dy);
      state.goalOrbit.dist = Math.max(8.5, Math.min(24.0, state.goalOrbit.dist - (nd - state.pinchDist) * 0.04));
      state.pinchDist = nd;
      return;
    }
    if (!state.dragging) return;
    var pt = e.touches ? e.touches[0] : e;
    var mx = pt.clientX - state.dragStart.x;
    var my = pt.clientY - state.dragStart.y;
    if (Math.hypot(mx, my) > 5) state.dragMoved = true;
    state.dragStart = { x: pt.clientX, y: pt.clientY };
    state.goalOrbit.az = Math.max(-0.72, Math.min(0.72, state.goalOrbit.az - mx * 0.0065));
    state.goalOrbit.po = Math.max(0.52, Math.min(1.12, state.goalOrbit.po - my * 0.0055));
  }

  function onPointerUp(e) {
    if (e.touches && e.touches.length > 0) return;
    var wasDrag = state.dragMoved;
    var wasCanvas = state.downOnCanvas;
    state.dragging = false;
    state.downOnCanvas = false;
    state.pinchDist = 0;
    if (!wasCanvas || wasDrag) return;
    var pt = (e.changedTouches && e.changedTouches[0]) ? e.changedTouches[0] : e;
    if (pt && state.canvas) handleTap(pt.clientX, pt.clientY);
  }

  function onWheel(e) {
    e.preventDefault();
    state.goalOrbit.dist = Math.max(8.5, Math.min(24.0, state.goalOrbit.dist + e.deltaY * 0.012));
  }

  function handleTap(clientX, clientY) {
    var rect = state.canvas.getBoundingClientRect();
    state.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    state.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    state.raycaster.setFromCamera(state.pointer, state.camera);

    // 1. Priority: Staff Kuma Bears → Sci-Fi Hologram!
    var staffObjs = [];
    state.staffActors.forEach(function (a) { staffObjs.push(a.sprite); staffObjs.push(a.badge); });
    var sh = state.raycaster.intersectObjects(staffObjs, true);
    if (sh.length > 0) {
      var id = sh[0].object.userData.hitId;
      openHologram(id);
      return;
    }

    // 2. Stations / Fridges / TVs
    var stHits = state.raycaster.intersectObjects(state.stationHits, true);
    if (stHits.length > 0) {
      var obj = stHits[0].object;
      if (obj.userData.hitKind === 'tv') {
        if (typeof openTvMenuModal === 'function') openTvMenuModal(obj.userData.hitId);
        return;
      }
      var sKey = obj.userData.hitId;
      if (state.fridgeDoors[sKey]) {
        pulseFridgeDoor(sKey);
        setTimeout(function () {
          if (typeof window.fkV26OpenStation === 'function') window.fkV26OpenStation(sKey);
        }, 180);
      } else {
        if (typeof window.fkV26OpenStation === 'function') window.fkV26OpenStation(sKey);
      }
      return;
    }

    // 3. 3D Dining Tables → cycle status with snappy bounce!
    var tbHits = state.raycaster.intersectObjects(state.tableHits, true);
    if (tbHits.length > 0) {
      var tId = tbHits[0].object.userData.hitId;
      if (typeof cycleTableStatus === 'function') {
        cycleTableStatus(tId);
        syncTablesAndStatus();
      }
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
      if (state.holoRing) {
        state.holoRing.visible = true;
        state.holoRing.position.set(actor.x, 0.045, actor.z);
      }
      if (state.holoCone) {
        state.holoCone.visible = true;
        state.holoCone.position.set(actor.x, 1.2, actor.z);
      }
      // Subtle camera focus toward selected staff bear
      state.camGoalTarget = { x: actor.x * 0.65, y: 0.9, z: actor.z * 0.72 + 0.4 };
    }

    renderHologramCard(m);
    var wrap = document.getElementById('kv30HoloOverlay');
    if (wrap) wrap.classList.add('open');
    document.querySelectorAll('.kv30-crew-mini').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-cid') === m.id);
    });
  }

  function closeHologram() {
    state.activeCrewId = null;
    state.holoTargetActor = null;
    if (state.holoRing) state.holoRing.visible = false;
    if (state.holoCone) state.holoCone.visible = false;
    var wrap = document.getElementById('kv30HoloOverlay');
    if (wrap) wrap.classList.remove('open');
    document.querySelectorAll('.kv30-crew-mini').forEach(function (b) { b.classList.remove('active'); });
  }

  function renderHologramCard(m) {
    var wrap = document.getElementById('kv30HoloOverlay');
    if (!wrap) return;

    var prof = { traits: [], custom: [], stats: { speed: 3, cook: 3, service: 3, resp: 3 } };
    try { if (typeof getCrewTraitProfile === 'function') prof = getCrewTraitProfile(m.name); } catch (e) {}
    var grade = { cls: 'sr', ko: 'SR 베테랑', en: 'SR Pro' };
    try { if (typeof getCrewGradeInfo === 'function') grade = getCrewGradeInfo(prof.stats); } catch (e) {}
    var presets = [];
    try { if (typeof CREW_TRAIT_PRESETS !== 'undefined') presets = CREW_TRAIT_PRESETS; } catch (e) {}

    var code = getCrewCodeSafe(m.name) || m.name;
    var zLabel = m.zone === 'kitchen' ? tr('🔥 주방', '🔥 Kitchen') :
                 m.zone === 'hall'    ? tr('🧾 카운터', '🧾 Counter') :
                 m.zone === 'tables'  ? tr('🪑 홀', '🪑 Hall') :
                 m.zone === 'prep'    ? tr('🥣 프렙', '🥣 Prep') : tr('☕ 대기', '☕ Standby');

    var portrait = m.zone === 'kitchen' ? './assets/btn-kuma/btn-01-chef.webp' :
                   m.zone === 'prep'    ? './assets/btn-kuma/btn-12-boba.webp' :
                   m.zone === 'tables'  ? './assets/btn-kuma/btn-06-cleaning.webp' :
                                          './assets/btn-kuma/btn-07-pos.webp';

    var statsMeta = [
      { k: 'speed',   ico: '⚡', ko: '스피드', en: 'SPD' },
      { k: 'cook',    ico: '🍳', ko: '조리력', en: 'COOK' },
      { k: 'service', ico: '😊', ko: '친절도', en: 'SVC' },
      { k: 'resp',    ico: '🛡️', ko: '책임감', en: 'REL' }
    ];
    var statsHtml = statsMeta.map(function (st) {
      var val = Math.max(1, Math.min(5, Number((prof.stats || {})[st.k]) || 3));
      var segs = '';
      for (var i = 1; i <= 5; i++) {
        segs += '<span class="kv30-holo-seg ' + (i <= val ? ('on' + (val >= 4 ? ' hi' : '')) : '') + '"></span>';
      }
      return '<div class="kv30-holo-srow"><span class="lbl">' + st.ico + ' ' + tr(st.ko, st.en) + '</span><div class="kv30-holo-segs">' + segs + '</div><span>' + val + '/5</span></div>';
    }).join('');

    var tags = (prof.traits || []).slice(0, 4).map(function (tid) {
      var found = presets.find(function (p) { return p.id === tid; });
      if (!found) return '';
      return '<span class="kv30-holo-tag ' + (found.cat === 'fun' ? 'fun' : '') + '">' + esc(tr(found.ko, found.en)) + '</span>';
    }).join('');
    if (prof.custom && prof.custom.length) {
      tags += prof.custom.slice(0, 2).map(function (ct) {
        return '<span class="kv30-holo-tag">' + esc(ct) + '</span>';
      }).join('');
    }

    wrap.innerHTML =
      '<div class="kv30-holo-card" onclick="event.stopPropagation()">' +
        '<span class="kv30-holo-corner tl"></span><span class="kv30-holo-corner tr"></span>' +
        '<span class="kv30-holo-corner bl"></span><span class="kv30-holo-corner br"></span>' +
        '<div class="kv30-holo-head">' +
          '<div class="kv30-holo-ava">' +
            '<img src="' + portrait + '" alt="" />' +
            '<span class="kv30-holo-dot ' + esc(m.status || 'working') + '"></span>' +
          '</div>' +
          '<div style="min-width:0;">' +
            '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
              '<span style="font-size:15.5px;font-weight:900;color:#F0F9FF;letter-spacing:.03em;">' + esc(code) + '</span>' +
              '<span class="kv30-holo-grade ' + esc(grade.cls) + '">' + esc(tr(grade.ko, grade.en)) + '</span>' +
            '</div>' +
            '<div style="font-size:11px;font-weight:800;color:#7DD3FC;margin-top:3px;">' + zLabel + ' · ' + esc(tr(m.taskKo || '', m.taskEn || '')) + '</div>' +
          '</div>' +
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
    try {
      if (typeof playCallChime === 'function') playCallChime(false);
      if (typeof showToast === 'function') showToast(tr('📢 현장 호출 전송 완료!', '📢 Crew page sent!'));
    } catch (e) {}
  }

  function cycleCrewZone(id) {
    var order = ['kitchen', 'hall', 'tables', 'prep'];
    var m = null;
    try {
      if (typeof teamMembers !== 'undefined') m = teamMembers.find(function (x) { return x.id === id; });
    } catch (e) {}
    if (!m) return;
    var ni = (order.indexOf(m.zone) + 1) % order.length;
    m.zone = order[ni];
    try { if (typeof saveTeamState === 'function') saveTeamState(); } catch (e) {}
    syncTablesAndStatus();
    renderHologramCard(m);
    if (typeof showToast === 'function') showToast('🔄 ' + m.name + ' → ' + m.zone.toUpperCase());
  }

  function editCrew(id) {
    try {
      if (typeof openCrewTraitModal === 'function') {
        openCrewTraitModal(id);
      } else {
        showToast(tr('✏️ 오너 모드에서 수정 가능합니다', '✏️ Edit available in Owner mode'));
      }
    } catch (e) {}
  }

  /* ── Main Animation Loop (60fps smooth Virtual 4D) ── */
  function animate(ts) {
    state.rafId = requestAnimationFrame(animate);
    if (!state.renderer || document.hidden) return;
    var dt = state.lastTs ? Math.min(0.05, (ts - state.lastTs) / 1000) : 0.016;
    state.lastTs = ts;
    state.elapsed += dt;
    state.animTick += dt;

    // Smooth camera orbit lerp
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

    // Phase mood live sync
    var ph = getSafePhase();
    if (ph !== state.currentPhase) applyPhaseMood(ph);

    // Swing fridge doors when clicked
    Object.keys(state.fridgeDoors).forEach(function (fk) {
      var d = state.fridgeDoors[fk];
      if (!d.opening && d.openAmt <= 0.001) return;
      d.openAmt += (d.opening ? 1 : -1) * dt * 3.8;
      if (d.openAmt >= 1) { d.openAmt = 1; d.opening = false; }
      if (d.openAmt <= 0) { d.openAmt = 0; }
      var ease = 1 - Math.pow(1 - d.openAmt, 2);
      if (d.mode === 'lid') {
        d.pivots[0].rotation.x = -ease * 1.15;
      } else if (d.mode === 'double') {
        d.pivots[0].rotation.y = -ease * 1.25;
        d.pivots[1].rotation.y =  ease * 1.25;
      } else {
        d.pivots[0].rotation.y =  ease * 1.3;
      }
    });

    // Bounce tables on status toggle & animate seated bear chew/drink loop
    var seatAlt = Math.floor(state.elapsed * 1.4) % 2;
    var SEAT_EAT_URLS = ['./assets/npc/seat-eat-a.webp', './assets/npc/seat-eat-b.webp'];
    var SEAT_DRINK_URLS = ['./assets/npc/seat-drink-a.webp', './assets/npc/seat-drink-b.webp'];
    var WALK_URLS = [
      './assets/npc/staff-walk-1.webp',
      './assets/npc/staff-walk-2.webp',
      './assets/npc/staff-walk-3.webp',
      './assets/npc/staff-walk-4.webp'
    ];
    Object.keys(state.tableMeshes).forEach(function (id) {
      var tm = state.tableMeshes[id];
      if (tm.bounce > 0) {
        tm.bounce = Math.max(0, tm.bounce - dt * 3.2);
        var sc = 1 + Math.sin(tm.bounce * Math.PI) * 0.14;
        tm.group.scale.set(sc, 1 + Math.sin(tm.bounce * Math.PI) * 0.22, sc);
      }
      if (tm.seatBear.visible) {
        var sUrl = tm.seats >= 4 ? SEAT_EAT_URLS[seatAlt] : SEAT_DRINK_URLS[seatAlt];
        tm.seatBear.material.map = loadTex(sUrl);
        tm.seatBear.position.y = 1.12 + Math.sin(state.elapsed * 4.5 + tm.group.position.x) * 0.03;
      }
      if (tm.cleanBadge.visible) {
        tm.cleanBadge.position.y = 1.38 + Math.sin(state.elapsed * 3.8) * 0.06;
      }
    });

    // Multi-frame animated staff bears (4-frame walk cycle + action loops + bounce + jump)
    var walkFrame = Math.floor(state.elapsed * 7.5) % 4;
    var actFrame = Math.floor(state.elapsed * 2.4) % 2;
    state.staffActors.forEach(function (a, idx) {
      var dx = a.tx - a.x, dz = a.tz - a.z;
      var dist = Math.hypot(dx, dz);
      if (dist > 0.08) {
        var spd = 2.4 * dt;
        a.x += (dx / dist) * Math.min(dist, spd);
        a.z += (dz / dist) * Math.min(dist, spd);
        a.walking = true;
        a.facing = dx >= 0 ? 1 : -1;
        a.sprite.material.map = loadTex(WALK_URLS[walkFrame]);
      } else {
        a.walking = false;
        var pair = getActionTexPair(a.act);
        a.sprite.material.map = loadTex(pair[actFrame]);
      }

      if (a.jumpY > 0 || a.jumpVel > 0) {
        a.jumpY += a.jumpVel * dt;
        a.jumpVel -= 14 * dt;
        if (a.jumpY <= 0) { a.jumpY = 0; a.jumpVel = 0; }
      }
      var bob = a.walking ? Math.abs(Math.sin(state.elapsed * 10 + idx)) * 0.14 : Math.sin(state.elapsed * 3.4 + idx) * 0.04;
      a.group.position.set(a.x, 0, a.z);
      a.sprite.position.y = 0.72 + bob + a.jumpY;
      var squash = 1 + (a.walking ? Math.sin(state.elapsed * 10 + idx) * 0.05 : Math.sin(state.elapsed * 3.4 + idx) * 0.025);
      a.sprite.scale.set(a.facing * (1.38 / squash), 1.38 * squash, 1);
      var shSc = Math.max(0.55, 1 - (bob + a.jumpY) * 0.35);
      a.shadow.scale.set(shSc, shSc, 1);
    });

    // Roaming customer bears
    state.customerActors.forEach(function (c, i) {
      if (c.wait > 0) { c.wait -= dt; }
      else {
        var tgt = c.pts[c.pi];
        var cdx = tgt[0] - c.x, cdz = tgt[1] - c.z;
        var cd = Math.hypot(cdx, cdz);
        if (cd < 0.1) {
          c.pi = (c.pi + 1) % c.pts.length;
          c.wait = 1.6 + (i % 2) * 1.1;
        } else {
          var cs = 1.35 * dt;
          c.x += (cdx / cd) * Math.min(cd, cs);
          c.z += (cdz / cd) * Math.min(cd, cs);
          c.sprite.scale.x = (cdx >= 0 ? 1 : -1) * 1.22;
        }
      }
      var cbob = Math.abs(Math.sin(state.elapsed * 6.5 + i)) * 0.07;
      c.group.position.set(c.x, 0, c.z);
      c.sprite.position.y = 0.64 + cbob;
      c.sprite.material.map = loadTex((Math.floor(state.elapsed * 2.8 + i) % 2 === 0) ? c.a : c.b);
    });

    // Particles (fryer steam rising + cool fridge sparkle)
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

    // Rotate 3D Hologram projector ring & follow target bear
    if (state.holoRing && state.holoRing.visible) {
      state.holoRing.rotation.z += dt * 1.4;
      if (state.holoTargetActor) {
        state.holoRing.position.set(state.holoTargetActor.x, 0.045, state.holoTargetActor.z);
        state.holoCone.position.set(state.holoTargetActor.x, 1.2, state.holoTargetActor.z);
        state.holoCone.material.opacity = 0.15 + Math.sin(state.elapsed * 5.2) * 0.05;
      }
    }

    // Periodically pulse red alert dots above low-stock fridges
    var pulse = 0.85 + Math.sin(state.elapsed * 6) * 0.25;
    Object.keys(state.stationDots).forEach(function (k) {
      state.stationDots[k].scale.setScalar(pulse);
    });

    // Update live HUD sync every ~0.75s
    if (state.animTick > 0.75) {
      state.animTick = 0;
      syncTablesAndStatus();
    }

    state.renderer.render(state.scene, state.camera);
  }

  function resizeRenderer() {
    var wrap = document.getElementById('kv30CanvasWrap');
    if (!wrap || !state.renderer || !state.camera) return;
    var w = wrap.clientWidth || 370;
    var h = wrap.clientHeight || 520;
    state.camera.aspect = w / h;
    state.camera.updateProjectionMatrix();
    state.renderer.setSize(w, h, false);
  }

  function mount() {
    injectStyles();
    var oldStage = document.getElementById('kuma3DStoreStage');
    if (!oldStage) return;
    var quadCard = document.getElementById('quad-tables');
    if (quadCard) quadCard.classList.add('kv30-slim-card');
    if (document.getElementById('kv30StageShell')) {
      syncTablesAndStatus();
      return;
    }

    THREE = window.THREE;
    // Build ultra-clean Virtual 4D shell replacing flat HTML floorplan visually
    var shell = document.createElement('div');
    shell.id = 'kv30StageShell';
    shell.className = 'kv30-stage-shell';

    var crew = getWorkingCrewList();
    var dockHtml = crew.map(function (m) {
      var code = getCrewCodeSafe(m.name) || m.name.replace('Crew ', 'C');
      var ico = m.zone === 'kitchen' ? './assets/btn-kuma/btn-01-chef.webp' :
                m.zone === 'prep'    ? './assets/btn-kuma/btn-12-boba.webp' :
                m.zone === 'tables'  ? './assets/btn-kuma/btn-06-cleaning.webp' :
                                       './assets/btn-kuma/btn-07-pos.webp';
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
          '<button type="button" class="kv30-pill" data-zone="restroom" onclick="window.fkV30.focusZone(\'restroom\')">🚻 ' + tr('화장실', 'WC') + '</button>' +
        '</div>' +
        '<div class="kv30-hud-right">' +
          '<button type="button" class="kv30-icon-chip" onclick="if(typeof cycleStorePhasePreview===\'function\'){cycleStorePhasePreview();}" title="4D Lighting">🌗</button>' +
          '<button type="button" class="kv30-icon-chip" id="kv30AlertChip" onclick="window.fkV30.focusZone(\'kitchen\')">✓ OK</button>' +
        '</div>' +
      '</div>' +
      '<div class="kv30-tip-pill" id="kv30TipPill">' + tr('드래그 회전 · 줌 · 냉장고/테이블/직원 탭', 'Drag to orbit · Tap fridge, table or crew') + '</div>' +
      '<div id="kv30HoloOverlay" class="kv30-holo-wrap" onclick="window.fkV30.closeHologram()"></div>' +
      '<div class="kv30-hud-bot">' +
        '<div class="kv30-crew-dock">' + dockHtml + '</div>' +
        '<button type="button" class="kv30-reset-btn" onclick="window.fkV30.focusZone(\'all\')" title="Reset camera">↺</button>' +
      '</div>';

    // Hide bulky flat 2D floorplan & keep legacy node in DOM for other helpers
    oldStage.classList.add('kv30-hide-legacy');
    oldStage.parentNode.insertBefore(shell, oldStage);

    // Hide bulky top live bar duplicate when 3D shell is active
    var liveBar = oldStage.parentNode.querySelector('.kuma-live-bar');
    if (liveBar) liveBar.classList.add('kv30-hide-legacy');

    if (!THREE) {
      document.getElementById('kv30CanvasWrap').innerHTML = '<div class="kv30-gl-fallback">3D Engine loading...</div>';
      return;
    }

    var wrap = document.getElementById('kv30CanvasWrap');
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
    } catch (err) {
      wrap.innerHTML = '<div class="kv30-gl-fallback">WebGL unavailable — falling back to 2D view</div>';
      oldStage.classList.remove('kv30-hide-legacy');
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    wrap.appendChild(renderer.domElement);

    state.renderer = renderer;
    state.canvas = renderer.domElement;
    state.raycaster = new THREE.Raycaster();
    state.pointer = new THREE.Vector2();
    state.texLoader = new THREE.TextureLoader();

    buildScene();
    resizeRenderer();

    // Pointer / Touch Events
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

    // Fade helper tip after 4s
    setTimeout(function () {
      var tp = document.getElementById('kv30TipPill');
      if (tp) tp.style.opacity = '0';
    }, 4500);

    state.inited = true;
    state.lastTs = 0;
    if (state.rafId) cancelAnimationFrame(state.rafId);
    state.rafId = requestAnimationFrame(animate);
  }

  window.fkV30 = {
    mount: mount,
    focusZone: focusZone,
    openHologram: openHologram,
    closeHologram: closeHologram,
    pageCrew: pageCrew,
    cycleCrewZone: cycleCrewZone,
    editCrew: editCrew,
    refresh3D: syncTablesAndStatus,
    pulseFridgeDoor: pulseFridgeDoor,
    getDebugInfo: function () {
      return {
        inited: state.inited,
        hasCanvas: !!state.canvas,
        tables: Object.keys(state.tableMeshes).length,
        fridges: Object.keys(state.fridgeDoors).length,
        staff: state.staffActors.length,
        customers: state.customerActors.length,
        zone: state.currentZone,
        holoOpen: !!state.activeCrewId
      };
    }
  };

  function boot() {
    mount();
    var syncTimer = 0;
    // Re-mount cleanly whenever renderVirtualStoreBoard rewrites #quad-tables
    var obs = new MutationObserver(function (muts) {
      var shell = document.getElementById('kv30StageShell');
      // Ignore mutations that occur purely inside our own 3D shell
      var external = false;
      for (var i = 0; i < muts.length; i++) {
        var tgt = muts[i].target;
        if (!shell || !tgt || !shell.contains(tgt)) { external = true; break; }
      }
      if (!external) return;
      if (syncTimer) return;
      syncTimer = setTimeout(function () {
        syncTimer = 0;
        var oldStage = document.getElementById('kuma3DStoreStage');
        if (oldStage && !document.getElementById('kv30StageShell')) {
          if (state.rafId) { cancelAnimationFrame(state.rafId); state.rafId = 0; }
          if (state.renderer) { try { state.renderer.dispose(); } catch (e) {} state.renderer = null; }
          state.tableMeshes = {}; state.tableHits = []; state.stationHits = [];
          state.fridgeDoors = {}; state.stationDots = {}; state.staffActors = [];
          state.customerActors = []; state.tvMeshes = [];
          mount();
        } else if (state.inited) {
          syncTablesAndStatus();
        }
      }, 140);
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 120); });
  } else {
    setTimeout(boot, 120);
  }
})();
