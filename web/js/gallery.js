/* Tonight · Web gallery interactivity (nightly static, no dependencies) */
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
  function applyAccent(hex, silent) {
    if (!hexToRgb(hex)) return;
    hex = hex.toUpperCase();
    root.style.setProperty('--t-accent', hex);
    root.style.setProperty('--t-accent-ink', contrastInk(hex));
    document.querySelectorAll('[data-accent]').forEach(function (el) {
      el.classList.toggle('is-selected', String(el.dataset.accent).toUpperCase() === hex);
    });
    var picker = document.getElementById('accentPicker');
    if (picker && picker.value.toUpperCase() !== hex) picker.value = hex;
    var hexLabel = document.getElementById('accentHex');
    if (hexLabel) hexLabel.textContent = hex;
    if (!silent) {
      document.querySelectorAll('[data-accent-name]').forEach(function (el) {
        el.classList.toggle('is-selected', String(el.dataset.accentName).toLowerCase() === String(el.dataset.currentAccent || '').toLowerCase());
      });
    }
  }
  function setTheme(mode) {
    root.setAttribute('data-theme', mode === 'light' ? 'light' : 'dark');
    document.querySelectorAll('[data-set-theme]').forEach(function (el) {
      var on = el.dataset.setTheme === mode;
      el.classList.toggle('is-selected', on);
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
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
    card.className = 't-toast-card g-toast';
    var msg = document.createElement('span');
    msg.textContent = message;
    card.appendChild(msg);
    if (actionLabel) {
      var btn = document.createElement('button');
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

  /* ---------------- Dialog ---------------- */
  function openDialog(id) {
    var d = document.getElementById(id);
    if (!d) return;
    d.classList.add('is-open');
    d.setAttribute('aria-hidden', 'false');
    var first = d.querySelector('button');
    if (first) first.focus();
  }
  function closeDialog(d, result) {
    if (!d) return;
    d.classList.remove('is-open');
    d.setAttribute('aria-hidden', 'true');
    if (result) showToast(result);
  }

  /* ---------------- Slider / Scrub ---------------- */
  function bindRange(el) {
    function paint(v) {
      v = Math.max(0, Math.min(1, v));
      el.style.setProperty('--v', v.toFixed(4));
      el.dataset.value = String(v);
      el.setAttribute('aria-valuenow', String(Math.round(v * 100)));
      var sel = el.getAttribute('data-output');
      if (sel) {
        var out = document.querySelector(sel);
        if (out) out.textContent = Math.round(v * 100) + '%';
      }
    }
    function fromEvent(ev) {
      var r = el.getBoundingClientRect();
      if (r.width <= 0) return;
      paint((ev.clientX - r.left) / r.width);
    }
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'slider');
    el.setAttribute('aria-valuemin', '0');
    el.setAttribute('aria-valuemax', '100');
    var init = el.dataset.value !== undefined ? Number(el.dataset.value) : 0.5;
    paint(init);
    el.addEventListener('pointerdown', function (ev) {
      el.setPointerCapture(ev.pointerId);
      el.classList.add('is-dragging');
      fromEvent(ev);
      ev.preventDefault();
    });
    el.addEventListener('pointermove', function (ev) {
      if (el.classList.contains('is-dragging')) fromEvent(ev);
    });
    function end(ev) {
      el.classList.remove('is-dragging');
      try { el.releasePointerCapture(ev.pointerId); } catch (e) {}
    }
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('keydown', function (ev) {
      var cur = Number(el.dataset.value || 0.5);
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') { paint(cur - 0.05); ev.preventDefault(); }
      else if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') { paint(cur + 0.05); ev.preventDefault(); }
      else if (ev.key === 'Home') { paint(0); ev.preventDefault(); }
      else if (ev.key === 'End') { paint(1); ev.preventDefault(); }
    });
  }

  /* ---------------- TimeWheel ---------------- */
  function initTimewheel(el) {
    var values = (el.dataset.values || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    var selected = Math.max(0, Math.min(values.length - 1, Number(el.dataset.selected || 0)));
    var list = el.querySelector('.t-timewheel__list');
    if (!list || values.length === 0) return;
    list.innerHTML = values.map(function (v, i) {
      return '<button type="button" class="t-timewheel__item" data-index="' + i + '">' + v + '</button>';
    }).join('');
    var items = list.querySelectorAll('.t-timewheel__item');
    function paint() {
      var top = list.scrollTop;
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        // list has 64px vertical padding, so item i is centered when scrollTop == i * 32
        var dist = Math.abs(i * 32 - top) / 32;
        var center = dist < 0.5;
        it.style.opacity = String(Math.max(0.25, 1 - dist * 0.3).toFixed(2));
        it.classList.toggle('is-selected', center);
        it.style.fontSize = center ? '22px' : '18px';
        it.style.fontWeight = center ? '600' : '400';
        it.style.color = center ? 'var(--t-accent)' : 'var(--t-content)';
      }
    }
    var timer = null;
    function snap() {
      var idx = Math.max(0, Math.min(values.length - 1, Math.round(list.scrollTop / 32)));
      if (Math.abs(list.scrollTop - idx * 32) > 0.5) {
        list.scrollTo({ top: idx * 32, behavior: root.getAttribute('data-motion') === 'reduced' ? 'auto' : 'smooth' });
      }
      if (idx !== selected) {
        selected = idx;
        el.dataset.selected = String(idx);
        var out = el.getAttribute('data-output');
        if (out) {
          var o = document.querySelector(out);
          if (o) o.textContent = values[idx];
        }
      }
      paint();
    }
    list.addEventListener('scroll', function () {
      paint();
      clearTimeout(timer);
      timer = setTimeout(snap, 140);
    }, { passive: true });
    list.addEventListener('click', function (ev) {
      var it = ev.target.closest('[data-index]');
      if (!it) return;
      list.scrollTo({ top: Number(it.dataset.index) * 32, behavior: root.getAttribute('data-motion') === 'reduced' ? 'auto' : 'smooth' });
    });
    list.scrollTop = selected * 32;
    paint();
  }

  /* ---------------- CalendarMonth ---------------- */
  function initCalendar(el) {
    var today = new Date();
    var state = {
      viewYear: today.getFullYear(),
      viewMonth: today.getMonth(),
      today: today,
      selected: today
    };
    var grid = el.querySelector('.t-calendar__grid');
    if (!grid) return;
    function pad2(n) { return n < 10 ? '0' + n : '' + n; }
    function keyOf(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
    function sameDay(a, b) {
      return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
    }
    // demo marks: today+1 (accent), today+2 (accent + error), today+5 (4 marks -> "+")
    var marks = {};
    function addMark(offsetDays, colors) {
      var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offsetDays);
      marks[keyOf(d)] = colors;
    }
    addMark(1, ['var(--t-accent)']);
    addMark(2, ['var(--t-accent)', 'var(--t-error)']);
    addMark(5, ['var(--t-accent)', 'var(--t-error)', 'var(--t-primary)', 'var(--t-outline)']);
    function render() {
      var first = new Date(state.viewYear, state.viewMonth, 1).getDay();
      var offset = (first + 6) % 7;
      var html = '';
      for (var i = 0; i < 42; i++) {
        var d = new Date(state.viewYear, state.viewMonth, 1 - offset + i);
        var k = keyOf(d);
        var colors = marks[k] || [];
        var isOther = d.getFullYear() !== state.viewYear || d.getMonth() !== state.viewMonth;
        var cls = 't-calendar__cell';
        if (isOther) cls += ' is-other';
        if (sameDay(d, state.today)) cls += ' is-today';
        if (sameDay(d, state.selected)) cls += ' is-selected';
        html += '<button type="button" class="' + cls + '" data-key="' + k + '" aria-label="' + k + '">';
        html += '<span class="t-calendar__day">' + d.getDate() + '</span>';
        if (colors.length > 0) {
          html += '<span class="t-calendar__marks">';
          colors.slice(0, 3).forEach(function (c) {
            html += '<span class="t-calendar__mark" style="background:' + c + '"></span>';
          });
          if (colors.length > 3) html += '<span class="t-calendar__plus">+</span>';
          html += '</span>';
        }
        html += '</button>';
      }
      grid.innerHTML = html;
      var label = el.getAttribute('data-output');
      if (label) {
        var o = document.querySelector(label);
        if (o) o.textContent = state.viewYear + ' 年 ' + (state.viewMonth + 1) + ' 月 · 已选 ' + keyOf(state.selected);
      }
    }
    function changeMonth(delta) {
      var m = state.viewMonth + delta;
      var y = state.viewYear;
      if (m < 0) { m = 11; y--; }
      if (m > 11) { m = 0; y++; }
      state.viewYear = y;
      state.viewMonth = m;
      render();
    }
    el.addEventListener('click', function (ev) {
      var cell = ev.target.closest('.t-calendar__cell');
      if (!cell) return;
      var parts = cell.dataset.key.split('-').map(Number);
      state.selected = new Date(parts[0], parts[1] - 1, parts[2]);
      state.viewYear = parts[0];
      state.viewMonth = parts[1] - 1;
      render();
    });
    el.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      changeMonth(ev.deltaY > 0 ? 1 : -1);
    }, { passive: false });
    var scope = el.closest('[data-calendar-scope]') || document;
    scope.querySelectorAll('[data-calendar-nav]').forEach(function (btn) {
      btn.addEventListener('click', function () { changeMonth(Number(btn.dataset.calendarNav)); });
    });
    render();
  }

  /* ---------------- Breadcrumb ---------------- */
  function renderBreadcrumb(el) {
    var path = el.getAttribute('data-path') || '';
    var segs = [];
    var s = path.replace(/\//g, '\\');
    var acc = '';
    var start = 0;
    var drive = /^[A-Za-z]:/.exec(s);
    if (drive) {
      acc = s.substring(0, 2) + '\\';
      segs.push({ label: s.substring(0, 2), path: acc });
      start = 3;
    }
    s.substring(start).split('\\').forEach(function (part) {
      if (!part) return;
      if (acc.length > 0 && acc.charAt(acc.length - 1) !== '\\') acc += '\\';
      acc += part;
      segs.push({ label: part, path: acc });
    });
    var shown = segs;
    var truncated = false;
    var limit = Number(el.getAttribute('data-max-segments') || 5);
    if (segs.length > limit) {
      shown = [segs[0]].concat(segs.slice(segs.length - (limit - 2)));
      truncated = true;
    }
    var html = '';
    if (truncated) html += '<span class="t-breadcrumb__ellipsis" aria-hidden="true">…</span>';
    shown.forEach(function (seg, i) {
      var last = i === shown.length - 1;
      html += '<button type="button" class="t-breadcrumb__seg' + (last ? ' is-last' : '') +
        '" data-path="' + seg.path.replace(/"/g, '&quot;') + '">' + seg.label + '</button>';
      if (!last) html += '<span class="t-breadcrumb__sep" aria-hidden="true">›</span>';
    });
    el.innerHTML = html;
    el.addEventListener('click', function (ev) {
      var seg = ev.target.closest('.t-breadcrumb__seg');
      if (!seg) return;
      var out = el.getAttribute('data-output');
      if (out) {
        var o = document.querySelector(out);
        if (o) o.textContent = seg.dataset.path;
      }
    });
  }

  /* ---------------- Dynamic icon / glyph sections ---------------- */
  function buildIconSections() {
    if (!ICON) return;
    var iconGrid = document.getElementById('iconGrid');
    if (iconGrid) {
      var names = ['home', 'search', 'settings', 'file', 'folder', 'image', 'video', 'music', 'text', 'code',
        'archive', 'pdf', 'exe', 'phone', 'pc', 'relay', 'send', 'scan', 'download', 'upload', 'share', 'refresh',
        'info', 'warning', 'error', 'lock', 'key', 'link', 'wifi', 'volume', 'battery', 'brightness', 'bell',
        'calendar', 'clock', 'play', 'pause', 'next', 'prev', 'bookmark', 'favorite', 'delete', 'copy', 'more',
        'external', 'edit', 'grid', 'sort', 'user', 'eye', 'fullscreen', 'zoomIn', 'zoomOut', 'help'];
      iconGrid.innerHTML = names.map(function (n) {
        return '<button type="button" class="g-icon-cell" data-copy-icon="' + n + '" title="点击复制名称">' +
          ICON.icon(n, 24) + '<span class="t-caption t-muted">' + n + '</span></button>';
      }).join('');
    }
    var fileRow = document.getElementById('fileGlyphRow');
    if (fileRow) {
      var fileKinds = ['folder', 'image', 'video', 'audio', 'doc', 'pdf', 'text', 'code', 'archive', 'exe', 'lnk', 'transfer', 'file'];
      fileRow.innerHTML = fileKinds.map(function (k) {
        return '<div class="g-icon-cell g-icon-cell--static" title="' + k + '">' +
          '<span class="g-glyph-color">' + ICON.fileGlyph(k, 26) + '</span>' +
          '<span class="t-caption t-muted">' + k + '</span></div>';
      }).join('');
    }
    var tenderRow = document.getElementById('tenderGlyphRow');
    if (tenderRow) {
      var kinds = ['wifi', 'volume', 'battery', 'charging', 'brightness', 'websearch', 'win', 'fingerprint'];
      tenderRow.innerHTML = kinds.map(function (k) {
        return '<div class="g-icon-cell g-icon-cell--static" title="' + k + '">' +
          ICON.tenderGlyph(k, 28, { level: 0.72 }) +
          '<span class="t-caption t-muted">' + k + '</span></div>';
      }).join('');
    }
  }

  /* ---------------- Global delegated events ---------------- */
  document.addEventListener('click', function (ev) {
    var t;
    if ((t = ev.target.closest('[data-set-theme]'))) {
      setTheme(t.dataset.setTheme);
      return;
    }
    if ((t = ev.target.closest('[data-accent]'))) {
      applyAccent(t.dataset.accent);
      return;
    }
    if ((t = ev.target.closest('[data-glyph-toggle]'))) {
      var mode = t.dataset.glyphToggle;
      var row = document.getElementById('tenderGlyphRow');
      if (!row) return;
      var sel = mode === 'wifi' ? '.tg-wifi' : mode === 'mute' ? '.tg-volume' : mode === 'charge' ? '.tg-brightness' : '.tg-win';
      var cls = mode === 'wifi' ? 'is-connected' : mode === 'mute' ? 'is-muted' : mode === 'charge' ? 'is-charging' : 'is-active';
      row.querySelectorAll(sel).forEach(function (g) { g.classList.toggle(cls); });
      t.classList.toggle('is-selected');
      return;
    }
    if ((t = ev.target.closest('[data-copy-icon]'))) {
      var nm = t.dataset.copyIcon;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(nm).then(function () { showToast('已复制图标名：' + nm); },
          function () { showToast(nm); });
      } else {
        showToast(nm);
      }
      return;
    }
    if ((t = ev.target.closest('[data-dialog-open]'))) {
      openDialog(t.dataset.dialogOpen);
      return;
    }
    if ((t = ev.target.closest('[data-dialog-close]'))) {
      closeDialog(t.closest('.t-dialog'), t.getAttribute('data-result') || '');
      return;
    }
    if ((t = ev.target.closest('.t-dialog__backdrop'))) {
      var dlg = t.closest('.t-dialog');
      if (dlg && dlg.getAttribute('data-static') !== 'true') closeDialog(dlg);
      return;
    }
    if ((t = ev.target.closest('[data-toast]'))) {
      showToast(t.dataset.toast, t.dataset.toastAction || '', function () { showToast('已撤销'); });
      return;
    }
    if ((t = ev.target.closest('.t-select__box'))) {
      var sel = t.closest('.t-select');
      var wasOpen = sel.classList.contains('is-open');
      document.querySelectorAll('.t-select.is-open').forEach(function (s) { if (s !== sel) s.classList.remove('is-open'); });
      sel.classList.toggle('is-open', !wasOpen);
      t.classList.toggle('is-open', !wasOpen);
      return;
    }
    if ((t = ev.target.closest('.t-select__item'))) {
      var s2 = t.closest('.t-select');
      var label = s2.querySelector('.t-select__label');
      label.textContent = t.textContent.trim();
      label.classList.remove('is-placeholder');
      s2.querySelectorAll('.t-select__item').forEach(function (i) { i.classList.toggle('is-current', i === t); });
      s2.classList.remove('is-open');
      s2.querySelector('.t-select__box').classList.remove('is-open');
      return;
    }
    if ((t = ev.target.closest('.t-toggle'))) {
      var on = !t.classList.contains('is-checked');
      t.classList.toggle('is-checked', on);
      t.setAttribute('aria-checked', on ? 'true' : 'false');
      if (t.id === 'motionToggle') setMotion(on);
      return;
    }
    if ((t = ev.target.closest('.t-checkbox'))) {
      var c = !t.classList.contains('is-checked');
      t.classList.toggle('is-checked', c);
      t.setAttribute('aria-checked', c ? 'true' : 'false');
      return;
    }
    if ((t = ev.target.closest('.t-radio'))) {
      var grp = t.closest('[data-radio-group]');
      var scope = grp || t.parentElement;
      scope.querySelectorAll('.t-radio').forEach(function (r) {
        var on = r === t;
        r.classList.toggle('is-checked', on);
        r.setAttribute('aria-checked', on ? 'true' : 'false');
      });
      return;
    }
    if ((t = ev.target.closest('.t-chip'))) {
      if (t.hasAttribute('data-chip-toggle')) {
        t.classList.toggle('is-selected');
      }
      return;
    }
    if ((t = ev.target.closest('.t-segmented__item'))) {
      var seg = t.closest('.t-segmented');
      seg.querySelectorAll('.t-segmented__item').forEach(function (i) {
        var on = i === t;
        i.classList.toggle('is-selected', on);
        i.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      return;
    }
    if ((t = ev.target.closest('[data-preview-toggle]'))) {
      var demo = t.closest('[data-preview-demo]');
      if (!demo) return;
      var side = demo.querySelector('.t-preview-sidebar');
      var on2 = !t.classList.contains('is-checked');
      t.classList.toggle('is-checked', on2);
      t.setAttribute('aria-pressed', on2 ? 'true' : 'false');
      side.classList.toggle('is-shown', on2);
      return;
    }
    if ((t = ev.target.closest('.t-tile[data-flipable]'))) {
      t.classList.toggle('is-flipped');
      return;
    }
    // click outside select closes
    if (!ev.target.closest('.t-select')) {
      document.querySelectorAll('.t-select.is-open').forEach(function (sel) {
        sel.classList.remove('is-open');
        var box = sel.querySelector('.t-select__box');
        if (box) box.classList.remove('is-open');
      });
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    var openDialogs = Array.prototype.slice.call(document.querySelectorAll('.t-dialog.is-open'));
    if (openDialogs.length > 0) {
      closeDialog(openDialogs[openDialogs.length - 1]);
      return;
    }
    document.querySelectorAll('.t-select.is-open').forEach(function (sel) {
      sel.classList.remove('is-open');
      var box = sel.querySelector('.t-select__box');
      if (box) box.classList.remove('is-open');
    });
  });

  /* ---------------- Boot ---------------- */
  function boot() {
    var params = new URLSearchParams(location.search);
    var theme = params.get('theme');
    if (theme !== 'light' && theme !== 'dark') theme = 'dark';
    setTheme(theme);
    var accent = params.get('accent');
    if (accent && !/^#?[0-9a-f]{6}$/i.test(accent)) accent = null;
    if (accent && accent.charAt(0) !== '#') accent = '#' + accent;
    applyAccent(accent || '#0050EF', true);
    setMotion(params.get('motion') === 'reduced');

    buildIconSections();
    if (ICON) ICON.mountIcons(document);

    document.querySelectorAll('.t-slider, .t-scrub').forEach(bindRange);
    document.querySelectorAll('[data-timewheel]').forEach(initTimewheel);
    document.querySelectorAll('[data-calendar]').forEach(initCalendar);
    document.querySelectorAll('[data-breadcrumb]').forEach(renderBreadcrumb);

    var picker = document.getElementById('accentPicker');
    if (picker) picker.addEventListener('input', function () { applyAccent(picker.value); });
    var accentReset = document.getElementById('accentReset');
    if (accentReset) accentReset.addEventListener('click', function () { applyAccent('#0050EF'); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.TonightGallery = { showToast: showToast, applyAccent: applyAccent, setTheme: setTheme, setMotion: setMotion, contrastInk: contrastInk };
})();
