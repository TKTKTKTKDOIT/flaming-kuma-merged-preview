/* Flaming Kuma role mode (Design 3 merged preview only)
   - Actual mode comes from the signed-in store_members.role.
   - owner: full dashboard + settings; may preview the staff screens.
   - staff: today check / stock+barcode / my shift / points+quests only.
     Staff cannot switch into owner mode (button hidden + guarded).
   - Google login, Supabase sync, inventory and barcode code are untouched. */
(function () {
  'use strict';
  if (window.__fkRoleMode) return;
  window.__fkRoleMode = true;

  var OWNER_ONLY = ['shifts', 'fryer', 'settings'];
  var origToggleRole = window.toggleRole;
  var origOpenTab = window.openTabById;
  var origToggleLang = window.toggleLang;
  var applying = false;

  function actualRole() {
    try { return (typeof authMember !== 'undefined' && authMember) ? authMember.role : null; }
    catch (e) { return null; }
  }
  function authorized() {
    try { return typeof authAuthorized !== 'undefined' && !!authAuthorized; } catch (e) { return false; }
  }
  function en() {
    try { return typeof isEn !== 'undefined' && !!isEn; } catch (e) { return false; }
  }
  function effectiveOwner() {
    try { return typeof isOwner !== 'undefined' && !!isOwner; } catch (e) { return false; }
  }
  function toast(ko, enMsg) {
    if (typeof window.showToast === 'function') window.showToast(en() ? enMsg : ko);
  }
  function denied() {
    toast('오너 전용 화면입니다. 직원 모드에서는 열 수 없습니다.',
          'Owner-only screen. It cannot be opened in staff mode.');
  }

  function renderSettings() {
    var panel = document.getElementById('panel-settings');
    if (!panel) return;
    var e = en();
    panel.innerHTML =
      '<div class="skeleton-header"><h2>' + (e ? '⚙️ Owner Settings' : '⚙️ 오너 설정') + '</h2>' +
      '<span class="design-tag">' + (e ? 'Owner only' : '오너 전용') + '</span></div>' +
      '<div class="sub-card"><h3>' + (e ? 'Store & Members' : '매장 · 직원 관리') + '</h3>' +
      '<div class="honest-empty">' + (e
        ? 'Member roles come from store_members (owner / staff). Staff see only today check, stock & barcode, my shift, and points/quests. A member-management editor is not connected yet.'
        : '직원 권한은 store_members의 role(owner / staff) 기준입니다. 직원은 오늘 체크, 재고·바코드, 내 근무, 포인트/퀘스트만 봅니다. 직원 관리 편집 화면은 아직 연결되지 않았습니다.') +
      '</div><div class="big-btn-grid">' +
      '<button type="button" class="big-btn" data-fk-go="shifts">' + (e ? '🕒 Shifts · Crew' : '🕒 시프트 · 직원 관리 자리') + '</button>' +
      '<button type="button" class="big-btn" data-fk-go="fryer">' + (e ? '🔥 Fryer · Sales' : '🔥 튀김기 · 매출/정산') + '</button>' +
      '<button type="button" class="big-btn" data-fk-go="photos">' + (e ? '📸 Photo Log' : '📸 사진 로그') + '</button>' +
      '<button type="button" class="big-btn" data-fk-go="orders">' + (e ? '📦 Stock · Orders' : '📦 재고 · 발주') + '</button>' +
      '</div></div>' +
      '<div class="sub-card"><h3>' + (e ? 'Staff Screens' : '직원 화면') + '</h3>' +
      '<div class="big-btn-grid">' +
      '<button type="button" class="big-btn" data-fk-go="quests">' + (e ? '⚔️ Points · Quests' : '⚔️ 포인트 · 퀘스트') + '</button>' +
      '<button type="button" class="big-btn" data-fk-go="mvp">' + (e ? '🏆 MVP · Points' : '🏆 MVP · 포인트') + '</button>' +
      '<button type="button" class="big-btn" id="fkStaffPreviewBtn">' + (e ? '👀 Preview Staff Mode' : '👀 직원 화면 미리보기') + '</button>' +
      '<button type="button" class="big-btn" id="fkLangBtn">' + (e ? '🌐 한국어 / English' : '🌐 한국어 / English') + '</button>' +
      '</div></div>';
    panel.querySelectorAll('[data-fk-go]').forEach(function (b) {
      b.addEventListener('click', function () { window.openTabById(b.getAttribute('data-fk-go')); });
    });
    var preview = panel.querySelector('#fkStaffPreviewBtn');
    if (preview) preview.addEventListener('click', function () { window.toggleRole(); });
    var lang = panel.querySelector('#fkLangBtn');
    if (lang) lang.addEventListener('click', function () { window.toggleLang(); });
  }

  function ensureSettingsPanel() {
    if (document.getElementById('panel-settings')) return;
    var main = document.querySelector('.main-scroll');
    if (!main) return;
    var section = document.createElement('section');
    section.className = 'tab-panel';
    section.id = 'panel-settings';
    main.appendChild(section);
    renderSettings();
  }

  function openSettings() {
    if (!effectiveOwner() || actualRole() !== 'owner') { denied(); return; }
    ensureSettingsPanel();
    renderSettings();
    try { activeTabId = 'settings'; } catch (e) {}
    document.querySelectorAll('.tab-panel').forEach(function (p) { p.classList.remove('active'); });
    var panel = document.getElementById('panel-settings');
    if (panel) panel.classList.add('active');
    document.querySelectorAll('#bottomNav .nav-item').forEach(function (b) { b.classList.remove('active'); });
    var navBtn = document.getElementById('nav-settings');
    if (navBtn) navBtn.classList.add('active');
    var scroller = document.querySelector('.main-scroll');
    if (scroller) scroller.scrollTop = 0;
  }

  function ensureSettingsNav() {
    var nav = document.getElementById('bottomNav');
    if (!nav) return;
    var existing = document.getElementById('nav-settings');
    if (!effectiveOwner() || actualRole() !== 'owner') {
      if (existing) existing.remove();
      return;
    }
    ensureSettingsPanel();
    if (existing) {
      var lbl = existing.querySelectorAll('span')[1];
      var want = en() ? 'Settings' : '설정';
      if (lbl && lbl.textContent !== want) lbl.textContent = want;
      return;
    }
    var btn = document.createElement('button');
    btn.className = 'nav-item';
    btn.id = 'nav-settings';
    btn.innerHTML = '<span class="nav-ico">⚙️</span><span>' + (en() ? 'Settings' : '설정') + '</span>';
    btn.addEventListener('click', openSettings);
    nav.appendChild(btn);
  }

  function applyRoleUI() {
    if (applying) return;
    applying = true;
    try {
      var role = actualRole();
      var roleBtn = document.getElementById('roleBtn');
      var roleLabel = document.getElementById('roleLabel');

      if (authorized() && role && role !== 'owner') {
        // Staff: force staff mode, hide the switch, leave owner-only panels.
        if (roleBtn) roleBtn.style.display = 'none';
        if (effectiveOwner()) {
          try { isOwner = false; } catch (e) {}
          if (typeof window.renderNavAndDock === 'function') window.renderNavAndDock();
          if (typeof window.renderProgressUI === 'function') window.renderProgressUI();
          if (typeof window.syncHomeInventoryBadges === 'function') window.syncHomeInventoryBadges();
        }
        var active = document.querySelector('.tab-panel.active');
        if (active && OWNER_ONLY.indexOf(active.id.replace('panel-', '')) >= 0) {
          if (typeof origOpenTab === 'function') origOpenTab('store');
        }
      } else if (authorized() && role === 'owner') {
        if (roleBtn) roleBtn.style.display = '';
        if (roleLabel) {
          var want = effectiveOwner()
            ? (en() ? 'Owner' : '오너')
            : (en() ? 'Staff preview' : '직원 미리보기');
          if (roleLabel.textContent !== want) roleLabel.textContent = want;
        }
      }

      // Staff home tab reads as Today Check; points/quests tabs stay visible.
      if (!effectiveOwner()) {
        var storeNav = document.querySelector('#nav-store span:last-child');
        if (storeNav) {
          var storeWant = en() ? 'Today' : '오늘 체크';
          if (storeNav.textContent !== storeWant) storeNav.textContent = storeWant;
        }
        var questNav = document.querySelector('#nav-quests span:last-child');
        if (questNav) {
          var questWant = en() ? 'Points·Quests' : '포인트·퀘스트';
          if (questNav.textContent !== questWant) questNav.textContent = questWant;
        }
      }

      ensureSettingsNav();
      var settingsPanel = document.getElementById('panel-settings');
      if (settingsPanel && settingsPanel.classList.contains('active') &&
          (!effectiveOwner() || actualRole() !== 'owner')) {
        settingsPanel.classList.remove('active');
        if (typeof origOpenTab === 'function') origOpenTab('store');
      }
    } finally {
      applying = false;
    }
  }

  if (typeof origToggleRole === 'function') {
    window.toggleRole = function () {
      if (authorized() && actualRole() !== 'owner') {
        denied();
        applyRoleUI();
        return;
      }
      origToggleRole();
      applyRoleUI();
    };
  }

  if (typeof origOpenTab === 'function') {
    window.openTabById = function (id) {
      if (id === 'settings') { openSettings(); return; }
      if (OWNER_ONLY.indexOf(id) >= 0 && !effectiveOwner()) { denied(); return; }
      if (OWNER_ONLY.indexOf(id) >= 0 && authorized() && actualRole() !== 'owner') { denied(); return; }
      origOpenTab(id);
      setTimeout(applyRoleUI, 0);
    };
  }

  if (typeof origToggleLang === 'function') {
    window.toggleLang = function () {
      origToggleLang();
      renderSettings();
      applyRoleUI();
    };
  }

  var timer = null;
  new MutationObserver(function () {
    clearTimeout(timer);
    timer = setTimeout(applyRoleUI, 100);
  }).observe(document.body, { childList: true, subtree: true });
  setInterval(applyRoleUI, 900);
  applyRoleUI();

  window.FKRoleMode = { apply: applyRoleUI, actualRole: actualRole, openSettings: openSettings };
})();
