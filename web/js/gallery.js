/* InTend Web 组件库 · 画廊交互（演示用；应用引 css/expressive.css + css/intend.css + js/icons.js + js/components.js） */
(function () {
  var ICON = window.TonightIcon;
  var root = document.documentElement;

  /* ---------------- Theme / accent / motion ---------------- */
  function hexToRgb(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return null;
    var n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function contrastInk(hex) {
    var rgb = hexToRgb(hex);
    if (!rgb) return '#FFFFFF';
    function lin(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    var lum = 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
    return lum > 0.36 ? '#1D1B20' : '#FFFFFF';
  }
  var appearanceAnimTimer = null;
  function animateAppearance() {
    if (window.TonightUI && window.TonightUI.reducedMotion && window.TonightUI.reducedMotion()) return;
    root.classList.add('t-appearance-anim');
    clearTimeout(appearanceAnimTimer);
    appearanceAnimTimer = setTimeout(function () { root.classList.remove('t-appearance-anim'); }, 260);
  }
  function applyAccent(hex, animate) {
    if (!hexToRgb(hex)) return;
    hex = hex.toUpperCase();
    if (animate) animateAppearance();
    root.style.setProperty('--t-accent', hex);
    root.style.setProperty('--t-accent-ink', contrastInk(hex));
    document.querySelectorAll('[data-accent]').forEach(function (el) {
      el.classList.toggle('is-selected', String(el.dataset.accent).toUpperCase() === hex);
    });
    var picker = document.getElementById('accentPicker');
    if (picker && picker.value.toUpperCase() !== hex) picker.value = hex;
    var label = document.getElementById('accentHex');
    if (label) label.textContent = hex;
  }
  function setTheme(mode, animate) {
    if (animate) animateAppearance();
    root.setAttribute('data-theme', mode === 'light' ? 'light' : 'dark');
    document.querySelectorAll('[data-set-theme]').forEach(function (el) {
      var on = el.dataset.setTheme === mode;
      el.classList.toggle('is-selected', on);
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var themeSeg = document.querySelector('[data-set-theme]');
    if (themeSeg && window.TonightUI) {
      var seg = themeSeg.closest('.t-segmented');
      if (seg) window.TonightUI.segmentedSync(seg, true);
    }
  }
  function setMotion(reduced) {
    if (reduced) root.setAttribute('data-motion', 'reduced');
    else root.removeAttribute('data-motion');
    var t = document.getElementById('motionToggle');
    if (t) {
      t.classList.toggle('is-checked', !!reduced);
      t.setAttribute('aria-checked', reduced ? 'true' : 'false');
    }
  }

  /* ---------------- Toast ---------------- */
  var toastTimer = null;
  function showToast(message, actionLabel, actionFn) {
    var host = document.getElementById('toastHost');
    if (!host) return;
    host.innerHTML = '';
    var card = document.createElement('div');
    card.className = 't-toast-card t-toast';
    var msg = document.createElement('span');
    msg.textContent = message;
    card.appendChild(msg);
    if (actionLabel) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 't-btn t-btn--text';
      btn.textContent = actionLabel;
      btn.addEventListener('click', function () {
        if (actionFn) actionFn();
        host.innerHTML = '';
      });
      card.appendChild(btn);
    }
    host.appendChild(card);
    requestAnimationFrame(function () { card.classList.add('is-shown'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      card.classList.remove('is-shown');
      setTimeout(function () { if (card.parentNode === host) host.innerHTML = ''; }, 200);
    }, 2200);
  }

  /* ---------------- Overlays ---------------- */
  function openOverlay(id, cls) {
    var el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('is-closing');
    el.style.removeProperty('--t-sheet-from');
    el.style.removeProperty('--t-sheet-backdrop-from');
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    var first = el.querySelector('button');
    if (first) first.focus();
  }
  function closeOverlayEl(el, result) {
    if (!el) return;
    var isSheet = el.classList.contains('t-sheet');
    var reduce = window.TonightUI && window.TonightUI.reducedMotion && window.TonightUI.reducedMotion();
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    if (window.TonightUI && window.TonightUI.resetSheet) window.TonightUI.resetSheet(el);
    if (isSheet && !reduce) {
      el.classList.add('is-closing');
      var done = false;
      var finish = function () {
        if (done) return;
        done = true;
        el.classList.remove('is-closing');
        el.style.removeProperty('--t-sheet-from');
        el.style.removeProperty('--t-sheet-backdrop-from');
      };
      el.addEventListener('animationend', function (ev) {
        if (ev.target && ev.target.classList && ev.target.classList.contains('t-sheet__panel')) finish();
      });
      setTimeout(finish, 260);
    }
    if (result) showToast(result);
  }

  /* ---------------- Chat demo helpers ---------------- */
  function autoGrow(ta) {
    ta.style.height = 'auto';
    var h = Math.max(24, Math.min(72, ta.scrollHeight));
    ta.style.height = h + 'px';
  }
  function syncComposer(el) {
    var ta = el.querySelector('textarea');
    var btn = el.querySelector('[data-send]');
    if (!ta || !btn) return false;
    var has = ta.value.trim().length > 0;
    btn.disabled = !has;
    return has;
  }
  function nowTime() {
    var d = new Date();
    return (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes();
  }
  function sendDemo(composer) {
    if (!syncComposer(composer)) return;
    var ta = composer.querySelector('textarea');
    var text = ta.value.trim();
    if (!text) return;
    var targetSel = composer.getAttribute('data-chat-target');
    var list = targetSel ? document.querySelector(targetSel) : null;
    if (!list) return;
    var row = document.createElement('div');
    row.className = 't-msg t-msg--self';
    var bubble = document.createElement('div');
    bubble.className = 't-bubble t-bubble--self';
    var meta = document.createElement('div');
    meta.className = 't-bubble__meta';
    meta.innerHTML = '<span class="t-caption t-bubble__sender">我</span>' +
      '<span class="t-caption t-bubble__time">' + nowTime() + '</span>' +
      '<span class="t-caption t-bubble__status">发送中</span>';
    var body = document.createElement('div');
    body.className = 't-bubble__body';
    body.textContent = text;
    bubble.appendChild(meta);
    bubble.appendChild(body);
    row.appendChild(bubble);
    list.appendChild(row);
    list.scrollTop = list.scrollHeight;
    ta.value = '';
    ta.style.height = '24px';
    syncComposer(composer);
    showToast('已发送（演示）');
  }

  /* ---------------- Icon section ---------------- */
  function buildIconGrid() {
    if (!ICON) return;
    var grid = document.getElementById('iconGrid');
    if (!grid) return;
    var names = ['back', 'close', 'plus', 'add', 'check', 'search', 'scan', 'settings', 'file', 'folder', 'image',
      'video', 'music', 'text', 'code', 'archive', 'pdf', 'exe', 'phone', 'pc', 'relay', 'send', 'download',
      'upload', 'share', 'refresh', 'info', 'warning', 'error', 'lock', 'key', 'link', 'wifi', 'bell',
      'copy', 'delete', 'more', 'eye', 'clock', 'calendar', 'play', 'pause', 'bookmark', 'favorite', 'edit', 'grid'];
    grid.innerHTML = names.map(function (n) {
      return '<div class="g-icon-cell g-icon-cell--static">' + ICON.icon(n, 24) +
        '<span class="t-caption t-muted">' + n + '</span></div>';
    }).join('');
  }

  /* ---------------- Delegated events ---------------- */
  document.addEventListener('click', function (ev) {
    var t;
    if ((t = ev.target.closest('[data-set-theme]'))) { setTheme(t.dataset.setTheme, true); return; }
    if ((t = ev.target.closest('[data-accent]'))) { applyAccent(t.dataset.accent, true); return; }
    if ((t = ev.target.closest('[data-dialog-open]'))) { openOverlay(t.dataset.dialogOpen); return; }
    if ((t = ev.target.closest('[data-sheet-open]'))) { openOverlay(t.dataset.sheetOpen); return; }
    if ((t = ev.target.closest('[data-rescan-open]'))) { openOverlay(t.dataset.rescanOpen); return; }
    if ((t = ev.target.closest('[data-dialog-close]'))) {
      closeOverlayEl(t.closest('.t-dialog, .t-sheet, .t-rescan'), t.getAttribute('data-result') || '');
      return;
    }
    if ((t = ev.target.closest('.t-dialog__backdrop'))) {
      closeOverlayEl(t.closest('.t-dialog'));
      return;
    }
    if ((t = ev.target.closest('.t-sheet__backdrop'))) {
      var sheet = t.closest('.t-sheet');
      if (!sheet.hasAttribute('data-static')) closeOverlayEl(sheet);
      return;
    }
    if ((t = ev.target.closest('[data-toast]'))) {
      showToast(t.dataset.toast, t.dataset.toastAction || '', function () { showToast('已撤销'); });
      return;
    }
    if ((t = ev.target.closest('.t-toggle'))) {
      var on = !t.classList.contains('is-checked');
      t.classList.toggle('is-checked', on);
      t.setAttribute('aria-checked', on ? 'true' : 'false');
      if (t.id === 'motionToggle') setMotion(on);
      return;
    }
    if ((t = ev.target.closest('.t-chip[data-chip-toggle]'))) {
      t.classList.toggle('is-selected');
      return;
    }
    if ((t = ev.target.closest('.t-swipe-action'))) {
      if (window.TonightUI) window.TonightUI.closeSwipeRows(null);
      return;
    }
    if ((t = ev.target.closest('[data-reasoning-toggle]'))) {
      var r = t.closest('.t-reasoning');
      var open = r.classList.toggle('is-open');
      var lbl = r.querySelector('[data-reasoning-label]');
      if (lbl) lbl.textContent = open ? '收起' : '展开';
      return;
    }
    if ((t = ev.target.closest('[data-tool-toggle]'))) {
      var card = t.closest('.t-tool-card');
      var ex = card.classList.toggle('is-expanded');
      var tl = card.querySelector('[data-tool-label]');
      if (tl) tl.textContent = ex ? '收起' : '展开';
      return;
    }
    if ((t = ev.target.closest('[data-send]'))) {
      var composer = t.closest('[data-composer]');
      if (composer) sendDemo(composer);
      return;
    }
    if ((t = ev.target.closest('[data-autosize-target]'))) {
      var ta = document.querySelector(t.getAttribute('data-autosize-target'));
      if (ta) { ta.focus(); autoGrow(ta); syncComposer(ta.closest('[data-composer]')); }
      return;
    }
    if ((t = ev.target.closest('[data-ticket-download]'))) {
      var tk = t.closest('.t-ticket-card');
      if (tk && !tk.classList.contains('is-downloading')) {
        tk.classList.add('is-downloading');
        showToast('演示：下载抽屉将打开');
      }
      return;
    }
    if ((t = ev.target.closest('[data-replay-splash]'))) {
      var sp = document.getElementById(t.dataset.replaySplash);
      if (sp) {
        sp.classList.remove('is-play');
        void sp.offsetWidth;
        sp.classList.add('is-play');
      }
      return;
    }
  });

  document.addEventListener('input', function (ev) {
    var ta = ev.target.closest('[data-composer] textarea');
    if (ta) {
      autoGrow(ta);
      syncComposer(ta.closest('[data-composer]'));
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    var dialogs = Array.prototype.slice.call(document.querySelectorAll('.t-dialog.is-open'));
    if (dialogs.length) { closeOverlayEl(dialogs[dialogs.length - 1]); return; }
    var sheets = Array.prototype.slice.call(document.querySelectorAll('.t-sheet.is-open:not(.g-static-sheet)'));
    if (sheets.length) {
      sheets.forEach(function (s) { if (!s.closest('.g-phone')) closeOverlayEl(s); });
      return;
    }
    var rescans = Array.prototype.slice.call(document.querySelectorAll('.t-rescan.is-open:not(.g-static-sheet)'));
    if (rescans.length) {
      rescans.forEach(function (r) { if (!r.closest('.g-phone')) closeOverlayEl(r, '已返回设备列表'); });
    }
  });

  /* ---------------- Boot ---------------- */
  function boot() {
    var params = new URLSearchParams(location.search);
    var theme = params.get('theme');
    if (theme !== 'light' && theme !== 'dark') {
      theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    setTheme(theme);
    var accent = params.get('accent');
    if (accent && !/^#?[0-9a-f]{6}$/i.test(accent)) accent = null;
    if (accent && accent.charAt(0) !== '#') accent = '#' + accent;
    applyAccent(accent || '#AA00FF');
    setMotion(params.get('motion') === 'reduced');

    buildIconGrid();
    if (ICON) ICON.mountIcons(document);
    if (window.TonightUI) {
      window.TonightUI.mountSegmented(document);
      window.TonightUI.bindSwipeRows(document);
      document.querySelectorAll('.t-sheet:not(.g-static-sheet)').forEach(function (s) {
        window.TonightUI.bindSheet(s, { onDismiss: function () { closeOverlayEl(s); } });
      });
    }

    var picker = document.getElementById('accentPicker');
    if (picker) picker.addEventListener('input', function () { applyAccent(picker.value, true); });

    document.querySelectorAll('[data-composer]').forEach(function (c) {
      var ta = c.querySelector('textarea');
      if (!ta) return;
      autoGrow(ta);
      syncComposer(c);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.IntendGallery = { showToast: showToast, applyAccent: applyAccent, setTheme: setTheme, setMotion: setMotion };
})();
