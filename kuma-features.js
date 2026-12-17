/* Flaming Kuma #342 — Visual Menu & Recipe Guide, Lightbox, 4-Zone Photo Log, Crew/VIP Gallery
 * - Minimal taps, simple buttons, rich & high-readability content inside.
 * - Uses verified Google Drive curated assets (window.KUMA_DATA) and Nano Kuma characters.
 */
(function () {
  'use strict';

  function D() { return window.KUMA_DATA || {}; }
  function en() { try { return typeof isEn !== 'undefined' && !!isEn; } catch (e) { return false; } }
  function owner() { try { return typeof isOwner !== 'undefined' && !!isOwner; } catch (e) { return true; } }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ── State ── */
  var recTab = 'corndogs'; // 'corndogs' | 'chicken' | 'drinks' | 'boards'
  var recShowInactive = false;
  var recQuery = '';

  var PHOTO_ZONES_KEY = 'flaming_kuma_photo_zones_v1';
  var PHOTO_ZONES = [
    { id: 'walkin',  ico: '🧊', count: 31, ko: '1. 워크인 냉장고', en: '1. Walk-in Cooler',
      subKo: '육류·소시지·치즈·유제품·냉동과일·병 소스', subEn: 'Meats, sausage, cheese, dairy, frozen fruit, sauces' },
    { id: 'prep',    ico: '🥣', count: 34, ko: '2. 프렙 테이블', en: '2. Prep Table',
      subKo: '홀·주방 프렙 재료, 자체 제조 소스·토핑', subEn: 'Kitchen/hall prep, house sauces & toppings' },
    { id: 'dry',     ico: '📦', count: 42, ko: '3. 건조 창고', en: '3. Dry Storage',
      subKo: '반죽·건식 가루, 파우더·시럽, 컵·포장 소모품', subEn: 'Flours, powders, syrups, cups & to-go pack' },
    { id: 'fryers',  ico: '🔥', count: 4,  ko: '4. 튀김기 · 주방', en: '4. Fryers & Kitchen',
      subKo: '튀김기 3대(핫도그·프라이즈·치킨) 오일·필터지·위생', subEn: '3 fryers (Corndog/Fries/Chicken), oil, filter paper' },
  ];

  function loadPhotoZonesState() {
    try {
      var raw = localStorage.getItem(PHOTO_ZONES_KEY);
      if (raw) return JSON.parse(raw) || {};
    } catch (e) {}
    return {};
  }
  function savePhotoZonesState(st) {
    try { localStorage.setItem(PHOTO_ZONES_KEY, JSON.stringify(st)); } catch (e) {}
  }

  /* ── 1. Lightbox & Prep Quick Recipe Modals ── */
  window.openKumaLightbox = function (src, title, subtitle) {
    var modal = document.getElementById('kumaLightboxModal');
    if (!modal) return;
    var img = document.getElementById('kumaLightboxImg');
    var tEl = document.getElementById('kumaLightboxTitle');
    var sEl = document.getElementById('kumaLightboxSub');
    if (img) img.src = src;
    if (tEl) tEl.textContent = title || '';
    if (sEl) {
      sEl.textContent = subtitle || '';
      sEl.style.display = subtitle ? 'block' : 'none';
    }
    modal.classList.add('open');
  };

  window.openKumaLightboxEl = function (el) {
    if (!el) return;
    window.openKumaLightbox(
      el.getAttribute('data-lb-src') || '',
      el.getAttribute('data-lb-title') || '',
      el.getAttribute('data-lb-sub') || ''
    );
  };

  window.closeKumaLightbox = function () {
    var modal = document.getElementById('kumaLightboxModal');
    if (modal) modal.classList.remove('open');
  };

  window.openPrepRecipeModal = function (prepId) {
    var map = (D().PREP_RECIPES_MAP) || {};
    var rec = map[prepId];
    if (!rec) return;
    var modal = document.getElementById('prepRecipeModal');
    var body = document.getElementById('prepRecipeBody');
    if (!modal || !body) return;
    var e = en();
    var lines = (rec.ingredients || '').split('\n').filter(Boolean);
    body.innerHTML =
      '<div class="kuma-rec-modal-head">' +
        (rec.photo ? '<img src="' + esc(rec.photo) + '" alt="" class="kuma-rec-modal-thumb" />' : '') +
        '<div><h3>' + esc(e ? rec.titleEn : rec.titleKo) + '</h3>' +
        '<span class="kuma-rec-verified">' + (e ? 'Verified Store #342 Batch Formula' : '스토어 #342 검증 배합 레시피') + '</span></div>' +
      '</div>' +
      '<div class="kuma-rec-box">' +
        '<div class="kuma-rec-lbl">' + (e ? '📏 Exact Measurements' : '📏 정확한 계량 · 배합') + '</div>' +
        lines.map(function (ln) { return '<div class="kuma-rec-line">' + esc(ln) + '</div>'; }).join('') +
      '</div>' +
      (rec.steps ? (
        '<div class="kuma-rec-box method">' +
          '<div class="kuma-rec-lbl">' + (e ? '📝 Method & Notes' : '📝 제조 순서 · 주의사항') + '</div>' +
          '<div class="kuma-rec-line">' + esc(rec.steps) + '</div>' +
        '</div>'
      ) : '') +
      '<div class="inv-modal-actions" style="margin-top:14px;">' +
        '<button type="button" class="inv-modal-btn" onclick="openTabById(\'recipes\');closePrepRecipeModal();">' + (e ? '📖 Full Recipe Book' : '📖 전체 레시피 도감') + '</button>' +
        '<button type="button" class="inv-modal-btn danger" onclick="closePrepRecipeModal()">' + (e ? 'Close' : '닫기') + '</button>' +
      '</div>';
    modal.classList.add('open');
  };

  window.closePrepRecipeModal = function () {
    var modal = document.getElementById('prepRecipeModal');
    if (modal) modal.classList.remove('open');
  };

  /* ── 2. Recipes & Menu Visual Guide (#panel-recipes) ── */
  window.setRecipesTab = function (tab) {
    recTab = tab || 'corndogs';
    window.renderRecipesPanel();
  };

  window.toggleRecipesInactive = function () {
    recShowInactive = !recShowInactive;
    window.renderRecipesPanel();
  };

  window.onRecipesSearch = function (val) {
    recQuery = val || '';
    window.renderRecipesPanel();
  };

  function renderMenuCard(m) {
    var e = en();
    var priceHtml = '';
    if (m.price && m.price !== 'Variable') {
      priceHtml += '<span class="rec-price">$' + esc(Number(m.price).toFixed(2)) + '</span>';
    }
    if (m.tues) {
      priceHtml += '<span class="rec-tues">' + (e ? 'Tue $' : '화요 $') + esc(Number(m.tues).toFixed(2)) + '</span>';
    }
    var inactiveBadge = !m.active
      ? '<span class="rec-inactive-tag">' + (e ? 'Inactive / Seasonal' : esc(m.status || '비활성/시즌')) + '</span>'
      : '';
    var imgTag = m.photo
      ? '<div class="rec-photo-wrap" data-lb-src="' + esc(m.photo) + '" data-lb-title="' + esc(m.name) + '" data-lb-sub="' + esc(m.recipe || '') + '" onclick="openKumaLightboxEl(this)">' +
          '<img src="' + esc(m.photo) + '" alt="' + esc(m.name) + '" class="rec-photo" loading="lazy" decoding="async" />' +
          (m.tues ? '<span class="rec-photo-tues">30% TUE</span>' : '') +
        '</div>'
      : '';
    return (
      '<article class="rec-card' + (m.active ? '' : ' is-inactive') + '">' +
        imgTag +
        '<div class="rec-body">' +
          '<div class="rec-top-row">' +
            '<h4 class="rec-name">' + esc(m.name) + '</h4>' +
            inactiveBadge +
          '</div>' +
          (priceHtml ? '<div class="rec-price-row">' + priceHtml + '</div>' : '') +
          (m.recipe ? '<div class="rec-steps"><strong>' + (e ? 'Prep: ' : '조립/배합: ') + '</strong>' + esc(m.recipe) + '</div>' : '') +
          (m.note ? '<div class="rec-note">💡 ' + esc(m.note) + '</div>' : '') +
        '</div>' +
      '</article>'
    );
  }

  window.renderRecipesPanel = function () {
    var host = document.getElementById('recipesPanelBody');
    if (!host) return;
    var data = D();
    var e = en();
    var menus = data.MENUS || [];
    var q = recQuery.trim().toLowerCase();

    var isTuesday = new Date().getDay() === 2;
    var activeCount = menus.filter(function (m) { return m.active; }).length;
    var inactiveCount = menus.length - activeCount;

    var charSrc = (data.CHARACTERS && data.CHARACTERS.chef) ? data.CHARACTERS.chef.src : './assets/characters/kuma-chef.webp';

    var headerHtml =
      '<div class="rec-hero-strip">' +
        '<img src="' + esc(charSrc) + '" alt="Chef Kuma" class="kuma-char-md" />' +
        '<div class="rec-hero-txt">' +
          '<div class="rec-hero-title">' + (e ? 'Verified Menu Photos & Batch Formulas' : '실매장 메뉴 사진 · 정밀 배합 도감') + '</div>' +
          '<div class="rec-hero-sub">' + (isTuesday
            ? (e ? '🔥 TODAY IS HOT DOG TUESDAY — 30% OFF Corn Dogs!' : '🔥 오늘은 화요일! 콘도그 30% 화요 특가 적용일입니다')
            : (e ? 'Tap any photo to zoom · Simple 1-tap category tabs' : '사진을 탭하면 크게 볼 수 있습니다 · 1탭으로 간편 조회')) +
          '</div>' +
        '</div>' +
      '</div>';

    var tabsHtml =
      '<div class="rec-tabs">' +
        '<button type="button" class="rec-tab-btn' + (recTab === 'corndogs' ? ' active' : '') + '" onclick="setRecipesTab(\'corndogs\')">🌭 ' + (e ? 'Corn Dogs' : '콘도그') + '</button>' +
        '<button type="button" class="rec-tab-btn' + (recTab === 'chicken' ? ' active' : '') + '" onclick="setRecipesTab(\'chicken\')">🍗 ' + (e ? 'Chicken·Side' : '치킨·사이드') + '</button>' +
        '<button type="button" class="rec-tab-btn' + (recTab === 'drinks' ? ' active' : '') + '" onclick="setRecipesTab(\'drinks\')">🧋 ' + (e ? 'Drinks·Prep' : '음료·배합') + '</button>' +
        '<button type="button" class="rec-tab-btn' + (recTab === 'boards' ? ' active' : '') + '" onclick="setRecipesTab(\'boards\')">📺 ' + (e ? 'TV Boards' : 'TV 메뉴판') + '</button>' +
      '</div>';

    var filterRowHtml = recTab === 'boards' ? '' : (
      '<div class="rec-filter-row">' +
        '<input type="search" class="rec-search" value="' + esc(recQuery) + '" placeholder="' + (e ? 'Search menu, sauce, ingredient...' : '메뉴명 · 소스 · 재료 빠른 검색...') + '" oninput="onRecipesSearch(this.value)" />' +
        '<button type="button" class="rec-toggle-pill' + (recShowInactive ? ' on' : '') + '" onclick="toggleRecipesInactive()">' +
          (recShowInactive
            ? (e ? '✓ Showing All (' + menus.length + ')' : '✓ 비활성·시즌 포함 (' + menus.length + ')')
            : (e ? 'POS Active (' + activeCount + ') · + ' + inactiveCount + ' Hidden' : '판매중만 (' + activeCount + ') · +' + inactiveCount + '개 보기')) +
        '</button>' +
      '</div>'
    );

    var contentHtml = '';

    function filterMenus(cats) {
      return menus.filter(function (m) {
        if (cats && cats.indexOf(m.cat) < 0) return false;
        if (!recShowInactive && !m.active && !q) return false;
        if (q) {
          var hay = (m.name + ' ' + m.cat + ' ' + m.recipe + ' ' + m.note).toLowerCase();
          if (hay.indexOf(q) < 0) return false;
        }
        return true;
      });
    }

    if (recTab === 'corndogs') {
      var cds = filterMenus(['Corn Dogs', 'Hot Dogs']);
      contentHtml =
        '<div class="rec-quick-callout" onclick="openKumaLightbox(\'./assets/photos/cd-fillings-guide.webp\', \'' + (e ? 'Corndog Fillings 1-5 Guide' : '콘도그 속재료(필링 1~5) 안내') + '\', \'' + (e ? 'Tap outside to close' : '바깥을 탭하면 닫힙니다') + '\')">' +
          '<span>📏 <strong>' + (e ? 'Corndog Fillings Guide (1~5)' : '콘도그 속재료(필링 1~5) 도표 보기') + '</strong></span>' +
          '<span class="rec-callout-cta">' + (e ? 'View ›' : '확대 ›') + '</span>' +
        '</div>' +
        '<div class="rec-grid">' +
          (cds.length ? cds.map(renderMenuCard).join('') : '<div class="honest-empty">' + (e ? 'No matching items.' : '검색 결과가 없습니다.') + '</div>') +
        '</div>';
    } else if (recTab === 'chicken') {
      var groups = [
        { cats: ['Chicken Sandwich'], ko: '🍗 치킨 샌드위치 (시카고 · 내슈빌 · 맥앤치즈 · 과카몰리)', en: '🍗 Chicken Sandwiches' },
        { cats: ['Chicken Tenders', 'Chicken Fries', 'Chicken over Rice'], ko: '🔥 텐더 · 치킨 프라이즈 · 치킨 오버 라이스', en: '🔥 Tenders · Chicken Fries · Rice' },
        { cats: ['Side', 'Extra', 'Chicken Salad'], ko: '🍟 사이드 · 추가 소스 · 샐러드', en: '🍟 Sides · Extras · Salad' },
        { cats: ['Egg Sandwich'], ko: '🍳 에그 샌드위치 (비활성/시즌 메뉴)', en: '🍳 Egg Sandwiches (Inactive / Seasonal)' },
      ];
      var sections = groups.map(function (g) {
        var list = filterMenus(g.cats);
        if (!list.length) return '';
        return '<div class="rec-sec-title">' + (e ? g.en : g.ko) + ' <span class="rec-sec-cnt">' + list.length + '</span></div>' +
               '<div class="rec-grid">' + list.map(renderMenuCard).join('') + '</div>';
      }).filter(Boolean).join('');

      var mods = (data.PAID_MODS || []).slice(0, 14);
      var modHtml = !q && mods.length ? (
        '<div class="sub-card" style="margin-top:14px;">' +
          '<h3><span>➕ ' + (e ? 'Combo & Paid Modifiers (Clover)' : '콤보 · 유료 추가 옵션 (Clover 기준)') + '</span></h3>' +
          '<div class="rec-mod-list">' +
            mods.map(function (md) {
              return '<div class="list-row"><span><strong>[' + esc(md.group) + ']</strong> ' + esc(md.name) + '</span><span class="pill ok">+$' + esc(Number(md.price).toFixed(2)) + '</span></div>';
            }).join('') +
          '</div>' +
        '</div>'
      ) : '';
      contentHtml = (sections || '<div class="honest-empty">' + (e ? 'No matching items.' : '검색 결과가 없습니다.') + '</div>') + modHtml;
    } else if (recTab === 'drinks') {
      var drinks = filterMenus(['Drinks', 'Coffee']);
      var slushes = data.SLUSH_GALLERY || [];
      var kRecs = (data.KITCHEN_RECIPES || []).filter(function (r) {
        if (!q) return true;
        return (r.type + ' ' + r.name + ' ' + r.ingredients + ' ' + r.method).toLowerCase().indexOf(q) >= 0;
      });
      var dRecs = (data.DRINK_RECIPES || []).filter(function (r) {
        if (!q) return true;
        return (r.type + ' ' + r.name + ' ' + r.ingredients + ' ' + r.method).toLowerCase().indexOf(q) >= 0;
      });

      var slushStrip = !q && slushes.length ? (
        '<div class="rec-sec-title">🍧 ' + (e ? 'Flaming Kuma Slush Bottles (4 Flavors)' : '플레밍 쿠마 슬러시 보틀 4종') + '</div>' +
        '<div class="rec-slush-row">' +
          slushes.map(function (s) {
            return '<button type="button" class="rec-slush-card" onclick="openKumaLightbox(\'' + esc(s.photo) + '\', \'' + esc(e ? s.en : s.ko) + '\', \'얼음 16oz + 시럽 1펌프 + 과일 1스쿱 + 레모네이드 250ml\')">' +
              '<img src="' + esc(s.photo) + '" alt="' + esc(s.en) + '" loading="lazy" decoding="async" />' +
              '<span>' + esc(e ? s.en : s.ko) + '</span>' +
            '</button>';
          }).join('') +
        '</div>'
      ) : '';

      var batchCard = function (r, kind) {
        return '<div class="rec-batch-card ' + kind + '">' +
          '<div class="rec-batch-head"><span class="rec-batch-badge">' + esc(r.type) + '</span><h4>' + esc(r.name) + '</h4></div>' +
          '<div class="rec-batch-ing"><strong>' + (e ? 'Formula: ' : '배합: ') + '</strong>' + esc(r.ingredients) + '</div>' +
          (r.method ? '<div class="rec-batch-step">📝 ' + esc(r.method) + '</div>' : '') +
        '</div>';
      };

      contentHtml =
        (drinks.length ? '<div class="rec-sec-title">🧋 ' + (e ? 'Branded Bubble Tea & Drinks' : '버블 밀크티 · 음료 메뉴') + '</div><div class="rec-grid">' + drinks.map(renderMenuCard).join('') + '</div>' : '') +
        slushStrip +
        (dRecs.length ? '<div class="rec-sec-title">📏 ' + (e ? 'Drink & Base Batch Formulas (11)' : '음료 · 대용량 베이스 정밀 배합표 (11종)') + '</div><div class="rec-batch-list">' + dRecs.map(function (r) { return batchCard(r, 'hall'); }).join('') + '</div>' : '') +
        (kRecs.length ? '<div class="rec-sec-title">🔥 ' + (e ? 'Kitchen Bulk Formulas (6)' : '주방 대용량 반죽 · 소스 배합표 (6종)') + '</div><div class="rec-batch-list">' + kRecs.map(function (r) { return batchCard(r, 'kitchen'); }).join('') + '</div>' : '');
    } else if (recTab === 'boards') {
      var boards = data.MENU_BOARDS || [];
      contentHtml =
        '<div class="rec-board-grid">' +
          boards.map(function (b) {
            var lbl = e ? b.en : b.ko;
            return '<button type="button" class="rec-board-card" onclick="openKumaLightbox(\'' + esc(b.photo) + '\', \'' + esc(lbl).replace(/'/g, "\\'") + '\', \'' + (e ? 'Tap outside or X to close' : '화면을 확대해 확인하세요') + '\')">' +
              '<img src="' + esc(b.photo) + '" alt="' + esc(lbl) + '" loading="lazy" decoding="async" />' +
              '<div class="rec-board-cap"><span>' + esc(lbl) + '</span><span>🔍</span></div>' +
            '</button>';
          }).join('') +
        '</div>';
    }

    host.innerHTML = headerHtml + tabsHtml + filterRowHtml + contentHtml;
  };

  /* ── 3. Real 4-Zone Closing Photo Log (#panel-photos) ── */
  window.togglePhotoZoneCheck = function (zoneId) {
    var st = loadPhotoZonesState();
    var cur = st[zoneId] || {};
    cur.checked = !cur.checked;
    cur.at = cur.checked ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
    st[zoneId] = cur;
    savePhotoZonesState(st);
    window.renderPhotosPanel();
    if (typeof window.showToast === 'function') {
      window.showToast(cur.checked
        ? (en() ? '✅ Zone marked checked' : '✅ 구역 마감 점검 완료')
        : (en() ? 'Marked unchecked' : '미확인으로 전환했습니다'));
    }
  };

  window.onPhotoZoneFile = function (zoneId, input) {
    if (!input || !input.files || !input.files[0]) return;
    var file = input.files[0];
    var reader = new FileReader();
    reader.onload = function (ev) {
      // Compress preview thumbnail to small dataURL so localStorage never overflows
      var img = new Image();
      img.onload = function () {
        var c = document.createElement('canvas');
        var max = 360;
        var ratio = Math.min(1, max / Math.max(img.width, img.height));
        c.width = Math.round(img.width * ratio);
        c.height = Math.round(img.height * ratio);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        var dataUrl = c.toDataURL('image/jpeg', 0.72);
        var st = loadPhotoZonesState();
        st[zoneId] = {
          checked: true,
          photo: dataUrl,
          at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        savePhotoZonesState(st);
        window.renderPhotosPanel();
        if (typeof window.showToast === 'function') {
          window.showToast(en() ? '📸 Closing photo saved!' : '📸 마감 사진이 등록되었습니다!');
        }
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  window.renderPhotosPanel = function () {
    var host = document.getElementById('photosPanelBody');
    if (!host) return;
    var e = en();
    var st = loadPhotoZonesState();
    var doneCnt = PHOTO_ZONES.filter(function (z) { return st[z.id] && st[z.id].checked; }).length;
    var stockSrc = (D().CHARACTERS && D().CHARACTERS.stock) ? D().CHARACTERS.stock.src : './assets/characters/kuma-stock.webp';
    var questDone = typeof window.isQuestClaimedToday === 'function' ? window.isQuestClaimedToday('photo_check') : false;

    host.innerHTML =
      '<div class="rec-hero-strip">' +
        '<img src="' + esc(stockSrc) + '" alt="Stock Kuma" class="kuma-char-md" />' +
        '<div class="rec-hero-txt">' +
          '<div class="rec-hero-title">' + (e ? '4-Zone Closing Photo Check (' + doneCnt + '/4)' : '실매장 4구역 마감 사진 점검 (' + doneCnt + '/4)') + '</div>' +
          '<div class="rec-hero-sub">' + (e ? 'Snap a photo or tap Check on each confirmed store zone.' : '각 구역을 탭해 완료 체크하거나 마감 사진을 바로 첨부하세요.') + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="photo-zone-grid">' +
        PHOTO_ZONES.map(function (z) {
          var zst = st[z.id] || {};
          var ok = !!zst.checked;
          return '<div class="photo-zone-card' + (ok ? ' is-done' : '') + '">' +
            '<div class="photo-zone-top">' +
              '<div>' +
                '<div class="photo-zone-title">' + z.ico + ' ' + esc(e ? z.en : z.ko) + ' <span class="rec-sec-cnt">' + z.count + (e ? ' items' : '품목') + '</span></div>' +
                '<div class="photo-zone-sub">' + esc(e ? z.subEn : z.subKo) + '</div>' +
              '</div>' +
              '<span class="pill ' + (ok ? 'ok' : 'warn') + '">' + (ok ? (e ? '✓ Done ' + (zst.at || '') : '✓ 완료 ' + (zst.at || '')) : (e ? 'Check' : '미확인')) + '</span>' +
            '</div>' +
            (zst.photo ? '<img src="' + zst.photo + '" alt="zone photo" class="photo-zone-thumb" onclick="openKumaLightbox(this.src, \'' + esc(e ? z.en : z.ko) + '\', \'' + esc(zst.at || '') + '\')" />' : '') +
            '<div class="photo-zone-actions">' +
              '<button type="button" class="prep-act-btn ready' + (ok ? ' active' : '') + '" onclick="togglePhotoZoneCheck(\'' + z.id + '\')">' +
                (ok ? (e ? '✓ Checked' : '✓ 점검완료') : (e ? '✓ Mark Done' : '✓ 확인완료')) +
              '</button>' +
              '<label class="prep-act-btn photo-upload-lbl">📷 ' + (e ? 'Photo' : '사진 첨부') +
                '<input type="file" accept="image/*" capture="environment" style="display:none;" onchange="onPhotoZoneFile(\'' + z.id + '\', this)" />' +
              '</label>' +
            '</div>' +
          '</div>';
        }).join('') +
      '</div>' +
      '<div class="sub-card" style="margin-top:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">' +
        '<div><strong>📸 ' + (e ? 'Daily Photo Check Quest (+25P)' : '4-Zone 마감 사진 점검 미션 (+25P)') + '</strong>' +
        '<div style="font-size:12.5px;color:var(--kuma-muted);margin-top:2px;">' + (doneCnt === 4 ? (e ? 'All 4 zones verified!' : '4개 구역 점검 완료! 포인트를 받으세요.') : (e ? 'Check zones above then claim points.' : '위 구역 점검 후 바로 포인트를 적립하세요.')) + '</div></div>' +
        '<button type="button" class="quest-btn' + (questDone ? ' done' : '') + '" onclick="claimDailyQuest(\'photo_check\');renderPhotosPanel();">' +
          (questDone ? (e ? '✅ Claimed' : '✅ 오늘 완료') : (e ? '+25P Claim' : '+25P 받기')) +
        '</button>' +
      '</div>';
  };

  /* ── 4. Reusable Real Crew (15) + VIP Friend Characters (6) Gallery ── */
  window.buildCrewAndVipHtml = function (allowAssignBtn) {
    var data = D();
    var e = en();
    var chars = data.CHARACTERS || {};
    var active = data.CREW_ACTIVE || [];
    var vips = data.CREW_VIP || [];
    var canAssign = allowAssignBtn && owner();

    var activeCards = active.map(function (c) {
      var av = (chars[c.avatar] && chars[c.avatar].src) || './assets/characters/kuma-chef.webp';
      var zoneKey = c.zone === 'hall' ? 'hall' : 'kitchen';
      return '<div class="crew-card zone-' + esc(c.zone) + '">' +
        '<img src="' + esc(av) + '" alt="' + esc(c.name) + '" class="crew-avatar" loading="lazy" />' +
        '<div class="crew-info">' +
          '<div class="crew-name">' + esc(c.name) + '</div>' +
          '<div class="crew-role">' + esc(e ? c.roleEn : c.roleKo) + (c.tag ? ' · ' + esc(c.tag) : '') + '</div>' +
        '</div>' +
        (canAssign ? '<button type="button" class="crew-add-btn" onclick="quickAddShiftForCrew(\'' + esc(c.name).replace(/'/g, "\\'") + '\', \'' + zoneKey + '\')">+</button>' : '') +
      '</div>';
    }).join('');

    var vipCards = vips.map(function (v) {
      var av = (chars[v.avatar] && chars[v.avatar].src) || './assets/characters/kuma-vip.webp';
      return '<div class="crew-card vip">' +
        '<img src="' + esc(av) + '" alt="' + esc(v.name) + '" class="crew-avatar" loading="lazy" />' +
        '<div class="crew-info">' +
          '<div class="crew-name">' + esc(v.name) + '</div>' +
          '<div class="crew-vip-badge">' + esc(v.badge) + '</div>' +
          (v.note ? '<div class="crew-role">' + esc(v.note) + '</div>' : '') +
        '</div>' +
        (canAssign ? '<button type="button" class="crew-add-btn" onclick="quickAddShiftForCrew(\'' + esc(v.name).replace(/'/g, "\\'") + '\', \'hall\')">+</button>' : '') +
      '</div>';
    }).join('');

    return (
      '<div class="crew-section-block">' +
        '<div class="rec-sec-title">👥 ' + (e ? 'Active Store #342 Crew (' + active.length + ')' : '실제 재직 근무자 (' + active.length + '명)') + '</div>' +
        '<div class="crew-grid">' + activeCards + '</div>' +
        '<div class="rec-sec-title" style="margin-top:16px;">⭐ ' + (e ? 'Friends & VIP Characters (' + vips.length + ')' : '지인 · VIP 캐릭터 (' + vips.length + '명)') + '</div>' +
        '<div class="crew-grid">' + vipCards + '</div>' +
      '</div>'
    );
  };

  window.renderMvpRoster = function () {
    var host = document.getElementById('mvpCrewRosterBox');
    if (!host) return;
    host.innerHTML = window.buildCrewAndVipHtml(false);
  };

  /* Initial render when DOM ready */
  window.renderRecipesPanel();
  window.renderPhotosPanel();
  window.renderMvpRoster();
})();
