/* Flaming Kuma barcode scanner (Design 3 merged preview only)
   - Adds a scan button to the stock/order screen.
   - Uses BarcodeDetector when available; falls back to manual entry.
   - Barcode -> item links are saved in this browser (localStorage),
     so existing Google login / Supabase sync are untouched. */
(function () {
  'use strict';
  if (window.__fkBarcodeScanner) return;
  window.__fkBarcodeScanner = true;

  var KEY = 'fk_barcode_map_v1';
  var ITEMS = [
    'Chicken Tenderloin','Fryer Oil (35lb JIB)','Frozen French Fries','Frozen Sweet Potato Fries',
    'Brioche Chicken Bun','Corn Dog Wooden Sticks','Tempura Batter Mix (5lb)','Panko Breadcrumbs',
    'All-Purpose Flour','Heavy Duty Mayonnaise','Buffalo Hot Sauce','BBQ Sauce','Buttermilk Ranch',
    'Greaseproof Liner Paper','Fryer Oil Filter Paper','Mozzarella Cheese Block','All-Beef Hot Dog Sausage',
    'Cheddar Cheese Sauce','Whole Milk (Gallon)','Frozen Strawberry & Mango','Lemonade Powder Mix',
    '2oz Sauce Cups & Lids','Dispenser Napkins','Customer Takeout Bags','Potato Starch',
    'Korean Corn Dog Mix','Nashville Hot Seasoning','Korean Soy Sauce','Sriracha Chili Sauce',
    'Sweet Chili Sauce','Sweetened Condensed Milk','Black Tapioca Boba Pearls','Oolong Tea Leaves',
    'Matcha Green Tea Powder','Taro Milk Tea Powder','Fruit Syrups (Mango/Berry)','Bubble Tea Cups & Lids',
    'Jumbo Boba Straws','Drink Cup Carriers'
  ];

  function loadMap() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveMap(m) {
    try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) {}
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function searchInput() {
    var byId = document.getElementById('invSearchInput');
    if (byId) return byId;
    var inputs = document.querySelectorAll('input');
    for (var i = 0; i < inputs.length; i++) {
      var p = inputs[i].placeholder || '';
      if (p.indexOf('품목 검색') >= 0 || /search item/i.test(p)) return inputs[i];
    }
    return null;
  }
  function domItems() {
    var out = [], seen = {};
    document.querySelectorAll('button[aria-label^="Increase "]').forEach(function (b) {
      var n = b.getAttribute('aria-label').slice(9).trim();
      if (n && !seen[n]) { seen[n] = 1; out.push(n); }
    });
    ITEMS.forEach(function (n) { if (!seen[n]) out.push(n); });
    return out;
  }

  var style = document.createElement('style');
  style.textContent =
    '#fk-barcode-btn{display:block;width:100%;margin:10px 0;padding:14px;border:0;border-radius:16px;' +
    'background:#111;color:#fff;font-size:17px;font-weight:800;cursor:pointer}' +
    '#fk-barcode-btn:active{transform:scale(.99)}' +
    '#fk-barcode-overlay{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.62);display:none;' +
    'align-items:center;justify-content:center;padding:16px}' +
    '#fk-barcode-card{background:#fff;color:#111;width:min(560px,100%);max-height:92vh;overflow:auto;' +
    'border-radius:22px;padding:20px;box-shadow:0 20px 60px rgba(0,0,0,.35);font-family:inherit}' +
    '#fk-barcode-card h3{margin:0 0 6px;font-size:22px}' +
    '#fk-barcode-video{width:100%;aspect-ratio:4/3;background:#000;border-radius:16px;object-fit:cover;display:none}' +
    '#fk-barcode-status{margin:12px 0;line-height:1.5;font-weight:700}' +
    '.fk-bc-row{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}' +
    '.fk-bc-row input,.fk-bc-row select{flex:1;min-width:180px;padding:13px;border:2px solid #ddd;border-radius:12px;font-size:16px}' +
    '.fk-bc-btn{padding:13px 16px;border:0;border-radius:12px;background:#e8590c;color:#fff;font-weight:800;cursor:pointer}' +
    '.fk-bc-btn.secondary{background:#eee;color:#111}.fk-bc-btn.dark{background:#111}' +
    '#fk-barcode-result{margin-top:14px;line-height:1.55}' +
    '.fk-bc-linked{background:#eaf7ee;border:1px solid #9ad3a8;border-radius:14px;padding:12px}' +
    '.fk-bc-unlinked{background:#fff7e8;border:1px solid #f0c36d;border-radius:14px;padding:12px}';
  document.head.appendChild(style);

  var enOnly = !!window.FK_ENGLISH_ONLY;
  var overlay = document.createElement('div');
  overlay.id = 'fk-barcode-overlay';
  overlay.innerHTML =
    '<div id="fk-barcode-card" role="dialog" aria-modal="true" aria-label="Barcode scanner">' +
    '<h3>' + (enOnly ? '📷 Scan Barcode' : '📷 바코드 스캔 / Scan Barcode') + '</h3>' +
    '<div>' + (enOnly
      ? 'Point the camera at a barcode/QR, or enter the code manually.'
      : '카메라로 바코드·QR을 비추거나, 코드를 직접 입력하세요.<br>Point the camera at a barcode/QR, or enter the code manually.') + '</div>' +
    '<video id="fk-barcode-video" playsinline muted></video>' +
    '<div id="fk-barcode-status"></div>' +
    '<div class="fk-bc-row"><input id="fk-barcode-manual" inputmode="text" autocomplete="off" ' +
    'placeholder="' + (enOnly ? 'Enter barcode manually' : '바코드 직접 입력 / Enter barcode manually') + '">' +
    '<button type="button" class="fk-bc-btn" id="fk-barcode-search">' + (enOnly ? 'Search' : '검색 / Search') + '</button></div>' +
    '<div id="fk-barcode-result"></div>' +
    '<div class="fk-bc-row"><button type="button" class="fk-bc-btn secondary" id="fk-barcode-close">' + (enOnly ? 'Close' : '닫기 / Close') + '</button></div>' +
    '</div>';
  document.body.appendChild(overlay);

  var video = overlay.querySelector('#fk-barcode-video');
  var statusEl = overlay.querySelector('#fk-barcode-status');
  var manual = overlay.querySelector('#fk-barcode-manual');
  var result = overlay.querySelector('#fk-barcode-result');
  var stream = null, scanning = false;

  function setStatus(ko, en) { statusEl.innerHTML = esc(ko) + '<br>' + esc(en); }

  function stopCamera() {
    scanning = false;
    if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
    video.srcObject = null;
    video.style.display = 'none';
  }
  function closeModal() { stopCamera(); overlay.style.display = 'none'; }

  function goToItem(name) {
    closeModal();
    var input = searchInput();
    if (!input) return;
    var setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(input, name);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    setTimeout(function () {
      var btn = document.querySelector('button[aria-label="Increase ' + name.replace(/"/g, '') + '"]');
      if (!btn) return;
      var card = btn.closest('.inv-item-card') || btn;
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      var old = card.style.boxShadow;
      card.style.boxShadow = '0 0 0 4px #e8590c';
      setTimeout(function () { card.style.boxShadow = old; }, 2600);
    }, 350);
  }

  function renderLinkForm(code, linkedName) {
    var options = domItems().map(function (n) {
      return '<option value="' + esc(n) + '"' + (n === linkedName ? ' selected' : '') + '>' + esc(n) + '</option>';
    }).join('');
    result.innerHTML =
      '<div class="' + (linkedName ? 'fk-bc-linked' : 'fk-bc-unlinked') + '">' +
      '<div>코드 / Code: <b>' + esc(code) + '</b></div>' +
      (linkedName
        ? '<div>연결된 품목 / Linked item: <b>' + esc(linkedName) + '</b></div>'
        : '<div>아직 연결된 품목이 없습니다. 품목을 골라 연결·저장하세요.<br>' +
          'No item is linked yet. Choose an item to link and save.</div>') +
      '<div class="fk-bc-row"><select id="fk-barcode-item" aria-label="Item">' + options + '</select>' +
      '<button type="button" class="fk-bc-btn dark" id="fk-barcode-save">연결 저장 / Save link</button></div>' +
      '<div class="fk-bc-row">' +
      (linkedName ? '<button type="button" class="fk-bc-btn" id="fk-barcode-go">품목으로 이동 / Go to item</button>' +
        '<button type="button" class="fk-bc-btn secondary" id="fk-barcode-unlink">연결 해제 / Unlink</button>' : '') +
      '</div></div>';
    result.querySelector('#fk-barcode-save').addEventListener('click', function () {
      var name = result.querySelector('#fk-barcode-item').value;
      var map = loadMap(); map[code] = name; saveMap(map);
      setStatus('바코드를 품목에 연결해 저장했습니다.', 'Barcode linked to the item and saved.');
      renderLinkForm(code, name);
    });
    var go = result.querySelector('#fk-barcode-go');
    if (go) go.addEventListener('click', function () { goToItem(linkedName); });
    var unlink = result.querySelector('#fk-barcode-unlink');
    if (unlink) unlink.addEventListener('click', function () {
      var map = loadMap(); delete map[code]; saveMap(map);
      setStatus('연결을 해제했습니다.', 'Link removed.');
      renderLinkForm(code, '');
    });
  }

  function handleCode(raw) {
    var code = String(raw || '').trim();
    if (!code) {
      setStatus('바코드를 입력하거나 스캔해 주세요.', 'Please enter or scan a barcode.');
      manual.focus(); return;
    }
    manual.value = code;
    var linked = loadMap()[code] || '';
    if (!linked) {
      var items = domItems();
      for (var i = 0; i < items.length; i++) {
        if (items[i].toLowerCase() === code.toLowerCase()) { linked = items[i]; break; }
      }
    }
    setStatus(linked ? '연결된 품목을 찾았습니다.' : '새 바코드입니다.',
              linked ? 'Linked item found.' : 'This is a new barcode.');
    renderLinkForm(code, linked);
  }

  function startCamera() {
    result.innerHTML = '';
    if (!('BarcodeDetector' in window)) {
      setStatus('이 브라우저는 바코드 자동 인식을 지원하지 않습니다. 아래에 바코드를 직접 입력하세요.',
                'This browser does not support barcode detection. Enter the barcode manually below.');
      manual.focus(); return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus('카메라를 사용할 수 없습니다. 아래에 바코드를 직접 입력하세요.',
                'Camera is unavailable. Enter the barcode manually below.');
      manual.focus(); return;
    }
    setStatus('카메라를 여는 중입니다…', 'Opening camera…');
    var wanted = ['ean_13','ean_8','upc_a','upc_e','code_128','code_39','code_93','codabar','itf','qr_code','data_matrix','pdf417','aztec'];
    var formatsPromise = (window.BarcodeDetector.getSupportedFormats
      ? window.BarcodeDetector.getSupportedFormats() : Promise.resolve(wanted))
      .then(function (supported) {
        var f = wanted.filter(function (x) { return supported.indexOf(x) >= 0; });
        return f.length ? f : undefined;
      }).catch(function () { return undefined; });

    Promise.all([formatsPromise,
      navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })])
    .then(function (parts) {
      var formats = parts[0]; stream = parts[1];
      var detector = formats ? new window.BarcodeDetector({ formats: formats }) : new window.BarcodeDetector();
      video.srcObject = stream;
      video.style.display = 'block';
      return video.play().then(function () {
        scanning = true;
        setStatus('바코드·QR을 카메라에 비춰 주세요.', 'Point the camera at a barcode or QR code.');
        (function loop() {
          if (!scanning) return;
          detector.detect(video).then(function (codes) {
            if (!scanning) return;
            if (codes && codes.length && codes[0].rawValue) {
              stopCamera();
              handleCode(codes[0].rawValue);
              return;
            }
            setTimeout(loop, 220);
          }).catch(function () { if (scanning) setTimeout(loop, 350); });
        })();
      });
    }).catch(function (err) {
      stopCamera();
      if (err && (err.name === 'NotAllowedError' || err.name === 'SecurityError')) {
        setStatus('카메라 권한이 거부되었습니다. 브라우저 설정에서 카메라를 허용하거나, 아래에 바코드를 직접 입력하세요.',
                  'Camera permission was denied. Allow camera access in browser settings, or enter the barcode manually below.');
      } else if (err && (err.name === 'NotFoundError' || err.name === 'OverconstrainedError')) {
        setStatus('사용할 수 있는 카메라가 없습니다. 아래에 바코드를 직접 입력하세요.',
                  'No camera was found. Enter the barcode manually below.');
      } else {
        setStatus('카메라를 열지 못했습니다. 아래에 바코드를 직접 입력하세요.',
                  'Could not open the camera. Enter the barcode manually below.');
      }
      manual.focus();
    });
  }

  function openModal() {
    overlay.style.display = 'flex';
    manual.value = '';
    result.innerHTML = '';
    startCamera();
  }

  overlay.querySelector('#fk-barcode-close').addEventListener('click', closeModal);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) closeModal(); });
  overlay.querySelector('#fk-barcode-search').addEventListener('click', function () { stopCamera(); handleCode(manual.value); });
  manual.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); stopCamera(); handleCode(manual.value); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && overlay.style.display === 'flex') closeModal();
  });

  function injectButton() {
    var input = searchInput();
    if (!input || document.getElementById('fk-barcode-btn')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'fk-barcode-btn';
    btn.textContent = enOnly ? '📷 Scan Barcode' : '📷 바코드 스캔 / Scan Barcode';
    btn.addEventListener('click', openModal);
    var wrap = input.parentElement;
    if (wrap && wrap !== document.body && wrap.children.length <= 3) {
      wrap.insertAdjacentElement('afterend', btn);
    } else {
      input.insertAdjacentElement('afterend', btn);
    }
  }

  var timer = null;
  new MutationObserver(function () {
    clearTimeout(timer);
    timer = setTimeout(injectButton, 120);
  }).observe(document.body, { childList: true, subtree: true });
  injectButton();

  window.FKBarcode = { open: openModal, handleCode: handleCode, links: loadMap };
})();
