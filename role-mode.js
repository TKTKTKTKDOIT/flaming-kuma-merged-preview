/* Flaming Kuma role mode (v8 Clean Topbar Settings + 5-Tab Nav)
   - Actual mode comes from the signed-in store_members.role.
   - owner: full dashboard + owner-only tools (fryer, staff preview, admin actions).
   - staff: Store, Schedule, Prep, Stock, Menu, Team, Photos, Quests, MVP + Account/Lang settings.
     Staff cannot switch into owner mode (roleBtn hidden + guarded) and cannot open owner-only screens.
   - Google login, Supabase sync, inventory and barcode code are untouched. */
(function () {
  'use strict';
  if (window.__fkRoleMode) return;
  window.__fkRoleMode = true;

  var OWNER_ONLY = ['shifts', 'fryer'];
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
    var box = document.getElementById('settingsQuickActions');
    if (!box) return;
    var e = en();
    var isOwnerCapable = effectiveOwner() && actualRole() === 'owner';

    var kIco = '<img src="./kumamainlogo2-transparent.png" alt="" class="kuma-btn-ico sm" /> ';
    var commonBtns =
      '<button type="button" class="big-btn" data-fk-go="team">' + kIco + (e ? 'Hall &amp; Kitchen · Page' : '홀 · 주방 배치 &amp; 호출') + '</button>' +
      '<button type="button" class="big-btn" data-fk-go="photos">' + kIco + (e ? '4-Zone Closing Photos' : '4구역 마감 사진') + '</button>' +
      '<button type="button" class="big-btn" data-fk-go="quests">' + kIco + (e ? 'Daily Quests &amp; Points' : '오늘의 퀘스트 · 포인트') + '</button>' +
      '<button type="button" class="big-btn" data-fk-go="mvp">' + kIco + (e ? 'MVP · Store Level · 21 Crew' : 'MVP · 매장레벨 · 크루 21') + '</button>' +
      '<button type="button" class="big-btn" id="fkLangBtn">' + kIco + (e ? '한국어 / English' : '한국어 / English') + '</button>';

    var ownerBtns = isOwnerCapable ? (
      '<button type="button" class="big-btn" data-fk-go="fryer">' + kIco + (e ? '3 Fryers · Oil Cycle' : '튀김기 3대 · 오일 관리') + '</button>' +
      '<button type="button" class="big-btn" id="fkFillParBtn">' + kIco + (e ? 'Fill Unchecked Stock w/ Par' : '미확인 재고 적정수량 채우기') + '</button>' +
      '<button type="button" class="big-btn" id="fkResetSchedBtn">' + kIco + (e ? 'Restore Default Schedule' : '기본 주간 시간표 복원') + '</button>' +
      '<button type="button" class="big-btn" id="fkStaffPreviewBtn">' + kIco + (e ? 'Preview Staff Mode' : '직원 화면 미리보기') + '</button>'
    ) : '';

    var exitPreviewBtn = (!effectiveOwner() && actualRole() === 'owner') ? (
      '<button type="button" class="big-btn" id="fkBackOwnerBtn" style="background:#1E2026;color:#FFFFFF;">' + kIco + (e ? 'Back to Owner Mode' : '오너 모드로 돌아가기') + '</button>'
    ) : '';

    box.innerHTML =
      '<div class="big-btn-grid">' +
        commonBtns +
        ownerBtns +
        exitPreviewBtn +
      '</div>';

    box.querySelectorAll('[data-fk-go]').forEach(function (b) {
      b.addEventListener('click', function () { window.openTabById(b.getAttribute('data-fk-go')); });
    });
    var preview = box.querySelector('#fkStaffPreviewBtn');
    if (preview) preview.addEventListener('click', function () { window.toggleRole(); });
    var backOwner = box.querySelector('#fkBackOwnerBtn');
    if (backOwner) backOwner.addEventListener('click', function () { window.toggleRole(); });
    var lang = box.querySelector('#fkLangBtn');
    if (lang) lang.addEventListener('click', function () { window.toggleLang(); });
    var fillPar = box.querySelector('#fkFillParBtn');
    if (fillPar) fillPar.addEventListener('click', function () { if (typeof window.fillParInventory === 'function') window.fillParInventory(); });
    var resetSched = box.querySelector('#fkResetSchedBtn');
    if (resetSched) resetSched.addEventListener('click', function () { if (typeof window.resetDefaultSchedule === 'function') window.resetDefaultSchedule(); });
  }

  function applyRoleUI() {
    if (applying) return;
    applying = true;
    try {
      var role = actualRole();
      var roleBtn = document.getElementById('roleBtn');
      var roleLabel = document.getElementById('roleLabel');

      if (authorized() && role && role !== 'owner') {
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

      // Ensure legacy 6th bottom nav settings button is never left around
      var oldNavSettings = document.getElementById('nav-settings');
      if (oldNavSettings) oldNavSettings.remove();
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
      renderSettings();
      applyRoleUI();
    };
  }

  if (typeof origOpenTab === 'function') {
    window.openTabById = function (id) {
      if (OWNER_ONLY.indexOf(id) >= 0 && !effectiveOwner()) { denied(); return; }
      if (OWNER_ONLY.indexOf(id) >= 0 && authorized() && actualRole() !== 'owner') { denied(); return; }
      origOpenTab(id);
      if (id === 'settings') renderSettings();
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
    timer = setTimeout(applyRoleUI, 120);
  }).observe(document.body, { childList: true, subtree: true });
  setInterval(applyRoleUI, 1200);
  renderSettings();
  applyRoleUI();

  window.FKRoleMode = { apply: applyRoleUI, actualRole: actualRole, renderSettings: renderSettings };
})();
