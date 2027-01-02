/* Tonight · Web component behaviors (no build step; works from file://).
 *
 *   TonightUI.mountSegmented(root)      segmented control: shared "droplet" indicator.
 *                                       Reference Tender CaptureOverlay DropletBar (M3 Expressive):
 *                                       x -> target 260ms OutCubic; width stretches to target*1.22
 *                                       170ms OutCubic, then settles to target 120ms OutBack (1.04).
 *   TonightUI.segmentedSync(seg[, anim]) re-measure the selected item (call after toggling .is-selected)
 *   TonightUI.bindSwipeRow(row[, opts])  left-swipe actions row (three actions behind the card)
 *   TonightUI.bindSwipeRows(root)       bind every .t-swipe-row in root
 *   TonightUI.setSwipeOpen(row, open)   open / close a swipe row programmatically
 *   TonightUI.closeSwipeRows(except)    close every open swipe row
 *   TonightUI.bindSheet(sheet[, opts])  bottom sheet: drag down from the handle; panel top follows the
 *                                       finger, release past half height dismisses, otherwise snaps back.
 *                                       opts.onDismiss: close callback (e.g. dismissModal / closeOverlayEl);
 *                                       if it does not close the sheet the panel snaps back.
 *   TonightUI.resetSheet(sheet)         clear inline drag styles before a CSS-driven close / reopen
 *   TonightUI.reducedMotion()           true when [data-motion="reduced"] or prefers-reduced-motion
 */
(function () {
  var EASE_OUT_CUBIC = 'cubic-bezier(0.215, 0.61, 0.355, 1)';
  var EASE_OUT_BACK = 'cubic-bezier(0.34, 1.12, 0.64, 1)'; // OutBack, overshoot ~1.04
  var SEG_X_MS = 260;
  var SEG_GROW_MS = 170;
  var SEG_GROW = 1.22;
  var SEG_SETTLE_MS = 120;

  function reducedMotion() {
    if (document.documentElement.getAttribute('data-motion') === 'reduced') return true;
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {
      return false;
    }
  }

  /* ---------------- Segmented control (droplet indicator) ---------------- */

  function ensureIndicator(seg) {
    var ind = null;
    for (var i = 0; i < seg.children.length; i++) {
      if (seg.children[i].classList && seg.children[i].classList.contains('t-segmented__indicator')) {
        ind = seg.children[i];
        break;
      }
    }
    if (!ind) {
      ind = document.createElement('span');
      ind.className = 't-segmented__indicator';
      ind.setAttribute('aria-hidden', 'true');
      seg.insertBefore(ind, seg.firstChild);
    }
    seg.classList.add('is-droplet');
    return ind;
  }

  function cancelSegAnims(st) {
    if (!st) return;
    if (st.timer) {
      clearTimeout(st.timer);
      st.timer = null;
    }
    st.anims.forEach(function (a) {
      try { a.cancel(); } catch (e) { /* ignore */ }
    });
    st.anims = [];
  }

  function placeIndicator(seg, animate) {
    var ind = ensureIndicator(seg);
    var item = seg.querySelector('.t-segmented__item.is-selected') || seg.querySelector('.t-segmented__item');
    if (!item) return;
    var st = seg.__segState || (seg.__segState = { anims: [], timer: null, gen: 0, item: null });
    var x = item.offsetLeft;
    var y = item.offsetTop;
    var w = item.offsetWidth;
    var h = item.offsetHeight;
    if (!w || !h) return;
    if (st.item === item && st.gen && !animate) return;
    st.item = item;
    var gen = ++st.gen;
    if (!animate || reducedMotion()) {
      cancelSegAnims(st);
      ind.style.left = x + 'px';
      ind.style.top = y + 'px';
      ind.style.width = w + 'px';
      ind.style.height = h + 'px';
      return;
    }
    var cs = window.getComputedStyle(ind);
    var fromX = parseFloat(cs.left);
    var fromW = parseFloat(cs.width);
    if (!isFinite(fromX) || !isFinite(fromW) || fromW <= 0) {
      fromX = x;
      fromW = w;
    }
    cancelSegAnims(st);
    ind.style.top = y + 'px';
    ind.style.height = h + 'px';
    var stretch = Math.round(w * SEG_GROW);
    var ax = ind.animate(
      [{ left: fromX + 'px' }, { left: x + 'px' }],
      { duration: SEG_X_MS, easing: EASE_OUT_CUBIC, fill: 'both' }
    );
    var aw = ind.animate(
      [{ width: fromW + 'px' }, { width: stretch + 'px' }],
      { duration: SEG_GROW_MS, easing: EASE_OUT_CUBIC, fill: 'both' }
    );
    st.anims = [ax, aw];
    st.timer = setTimeout(function () {
      if (seg.__segState !== st || gen !== st.gen) return;
      st.timer = null;
      var settle = ind.animate(
        [{ width: stretch + 'px' }, { width: w + 'px' }],
        { duration: SEG_SETTLE_MS, easing: EASE_OUT_BACK, fill: 'both' }
      );
      st.anims.push(settle);
      settle.finished.then(function () {
        if (seg.__segState !== st || gen !== st.gen) return;
        ind.style.left = x + 'px';
        ind.style.width = w + 'px';
        cancelSegAnims(st);
      }).catch(function () { /* cancelled by a newer selection */ });
    }, SEG_X_MS);
  }

  function segmentedSync(seg, animate) {
    if (seg) placeIndicator(seg, animate !== false);
  }

  function collect(root, selector) {
    var scope = root && root.querySelectorAll ? root : document;
    var out = [];
    if (scope !== document && scope.matches && scope.matches(selector)) out.push(scope);
    scope.querySelectorAll(selector).forEach(function (el) { out.push(el); });
    return out;
  }

  function mountSegmented(root) {
    collect(root, '.t-segmented').forEach(function (seg) {
      if (seg.__segBound) {
        placeIndicator(seg, false);
        return;
      }
      seg.__segBound = true;
      ensureIndicator(seg);
      placeIndicator(seg, false);
      seg.addEventListener('click', function (ev) {
        var item = ev.target && ev.target.closest ? ev.target.closest('.t-segmented__item') : null;
        if (!item || !seg.contains(item)) return;
        // Convention (gallery): `data-segmented` = this control toggles .is-selected itself.
        // Apps without it update .is-selected in their own click handler (bubbled earlier).
        if (seg.hasAttribute('data-segmented')) {
          seg.querySelectorAll('.t-segmented__item').forEach(function (i) {
            var sel = i === item;
            i.classList.toggle('is-selected', sel);
            i.setAttribute('aria-selected', sel ? 'true' : 'false');
          });
        }
        placeIndicator(seg, true);
      });
      if (window.ResizeObserver) {
        try {
          var ro = new ResizeObserver(function () {
            if (seg.isConnected) placeIndicator(seg, false);
          });
          ro.observe(seg);
          seg.__segRo = ro;
        } catch (e) { /* ignore */ }
      }
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
          if (seg.isConnected) placeIndicator(seg, false);
        }).catch(function () {});
      }
    });
  }

  /* ---------------- Swipe rows ---------------- */

  function swipeWidth(row) {
    var actions = row.querySelector(':scope > .t-swipe-row__actions');
    return actions ? actions.offsetWidth : 0;
  }

  function setSwipeOpen(row, open, animate) {
    var content = row.querySelector(':scope > .t-swipe-row__content');
    if (!content) return;
    var w = swipeWidth(row);
    row.classList.toggle('is-open', !!open);
    row.dataset.open = open ? '1' : '0';
    content.style.transition = animate === false || reducedMotion() ? 'none' : '';
    content.style.transform = 'translateX(' + (open ? -w : 0) + 'px)';
    var st = row.__swipe;
    if (st && st.onToggle) st.onToggle(!!open);
  }

  function closeSwipeRows(except) {
    document.querySelectorAll('.t-swipe-row.is-open').forEach(function (row) {
      if (row !== except) setSwipeOpen(row, false, true);
    });
  }

  function bindSwipeRow(row, opts) {
    if (!row || row.__swipe) return;
    opts = opts || {};
    var content = row.querySelector(':scope > .t-swipe-row__content');
    if (!content) return;
    var st = {
      startX: 0, startY: 0, base: 0, lastX: 0,
      dragging: false, moved: false, active: false, pointerId: null,
      onToggle: opts.onToggle || null,
    };
    row.__swipe = st;
    setSwipeOpen(row, false, false);
    content.addEventListener('pointerdown', function (ev) {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      if (ev.target && ev.target.closest && ev.target.closest('input, textarea')) return;
      st.pointerId = ev.pointerId;
      st.startX = ev.clientX;
      st.startY = ev.clientY;
      st.base = row.dataset.open === '1' ? -swipeWidth(row) : 0;
      st.lastX = st.base;
      st.dragging = false;
      st.moved = false;
      st.active = true;
    });
    content.addEventListener('pointermove', function (ev) {
      if (!st.active || ev.pointerId !== st.pointerId) return;
      var dx = ev.clientX - st.startX;
      var dy = ev.clientY - st.startY;
      if (!st.dragging) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          st.active = false;
          return;
        }
        st.dragging = true;
        st.moved = true;
        try { content.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
        closeSwipeRows(row);
        content.style.transition = 'none';
      }
      if (ev.cancelable) ev.preventDefault();
      var w = swipeWidth(row);
      var x = Math.max(-w, Math.min(0, st.base + dx));
      st.lastX = x;
      content.style.transform = 'translateX(' + x + 'px)';
    });
    function endDrag(ev) {
      if (!st.active || (ev && ev.pointerId !== st.pointerId)) return;
      st.active = false;
      if (!st.dragging) return;
      st.dragging = false;
      var w = swipeWidth(row);
      var open = w > 0 && st.lastX <= -w * 0.42;
      content.style.transition = '';
      setSwipeOpen(row, open, true);
    }
    content.addEventListener('pointerup', endDrag);
    content.addEventListener('pointercancel', endDrag);
    // Swallow the click that follows a horizontal drag on the card.
    content.addEventListener('click', function (ev) {
      if (st.moved) {
        ev.preventDefault();
        ev.stopPropagation();
        st.moved = false;
      }
    }, true);
    var actions = row.querySelector(':scope > .t-swipe-row__actions');
    if (actions) {
      actions.addEventListener('focusin', function () {
        if (row.dataset.open !== '1') {
          closeSwipeRows(row);
          setSwipeOpen(row, true, true);
        }
      });
    }
  }

  function bindSwipeRows(root) {
    collect(root, '.t-swipe-row').forEach(function (row) {
      bindSwipeRow(row);
    });
  }

  document.addEventListener('pointerdown', function (ev) {
    if (!ev.target || !ev.target.closest || !ev.target.closest('.t-swipe-row.is-open')) {
      closeSwipeRows(null);
    }
  }, true);

  /* ---------------- Bottom sheets (drag down from the handle to dismiss) ---------------- */

  var SHEET_SNAP_MS = 180;
  var SHEET_DISMISS_RATIO = 0.5;

  // Clear inline drag leftovers so `.is-closing` / entry animations can run (drag sets inline animation:none),
  // and drop any drag state classes. Called before closing and on reopen.
  function resetSheet(sheet) {
    if (!sheet) return;
    sheet.classList.remove('is-dragging');
    var panel = sheet.querySelector('.t-sheet__panel');
    var backdrop = sheet.querySelector('.t-sheet__backdrop');
    [panel, backdrop].forEach(function (el) {
      if (!el) return;
      el.style.removeProperty('animation');
      el.style.removeProperty('transition');
      el.style.removeProperty('transform');
      el.style.removeProperty('opacity');
    });
  }

  function bindSheet(sheet, opts) {
    if (!sheet || sheet.__sheet) return;
    opts = opts || {};
    var panel = sheet.querySelector('.t-sheet__panel');
    var backdrop = sheet.querySelector('.t-sheet__backdrop');
    var handle = sheet.querySelector('.t-sheet__handle');
    if (!panel || !handle) return;
    var st = {
      active: false, dragging: false, pointerId: null,
      startY: 0, base: 0, lastY: 0, height: 0,
      onDismiss: opts.onDismiss || null,
    };
    sheet.__sheet = st;

    // 拖动开始时若进场动画还在跑，从当前位移继续（translateY 矩阵第 6 项）。
    function currentTranslateY() {
      try {
        var t = window.getComputedStyle(panel).transform;
        if (!t || t === 'none') return 0;
        var m = /matrix\(([^)]+)\)/.exec(t);
        if (!m) return 0;
        var v = parseFloat(m[1].split(',')[5]);
        return isFinite(v) ? v : 0;
      } catch (e) {
        return 0;
      }
    }

    function paintBackdrop(y) {
      if (!backdrop) return;
      backdrop.style.opacity = String(st.height > 0 ? Math.max(0, 1 - y / st.height) : 1);
    }

    function onDown(ev) {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      if (!sheet.classList.contains('is-open') || sheet.classList.contains('is-closing')) return;
      st.pointerId = ev.pointerId;
      st.startY = ev.clientY;
      st.base = 0;
      st.lastY = 0;
      st.dragging = false;
      st.active = true;
    }

    function onMove(ev) {
      if (!st.active || ev.pointerId !== st.pointerId) return;
      var dy = ev.clientY - st.startY;
      if (!st.dragging) {
        if (Math.abs(dy) < 6) return;
        if (dy < 0) { st.active = false; return; } // 向上滑不接管
        st.dragging = true;
        st.height = panel.offsetHeight || 0;
        st.base = Math.max(0, currentTranslateY());
        try { handle.setPointerCapture(ev.pointerId); } catch (e) { /* synthetic pointer events */ }
        sheet.classList.add('is-dragging');
        // Inline `animation: none` freezes the entry animation so the inline transform wins.
        panel.style.animation = 'none';
        panel.style.transition = 'none';
        if (backdrop) {
          backdrop.style.animation = 'none';
          backdrop.style.transition = 'none';
        }
      }
      if (ev.cancelable) ev.preventDefault();
      var y = Math.max(0, st.base + dy);
      st.lastY = y;
      panel.style.transform = 'translateY(' + y + 'px)';
      paintBackdrop(y);
    }

    function snapBack() {
      if (reducedMotion()) {
        resetSheet(sheet);
        return;
      }
      panel.style.transition = 'transform ' + SHEET_SNAP_MS + 'ms ' + EASE_OUT_CUBIC;
      panel.style.transform = 'translateY(0px)';
      if (backdrop) {
        backdrop.style.transition = 'opacity ' + SHEET_SNAP_MS + 'ms linear';
        backdrop.style.opacity = '1';
      }
      var done = false;
      var timer = null;
      function finish() {
        if (done) return;
        done = true;
        clearTimeout(timer);
        panel.removeEventListener('transitionend', onEnd);
        // 保留 inline animation:none 与 transform:0，避免清掉后重新触发进场动画；关闭时 resetSheet 清掉。
        panel.style.transition = '';
        if (backdrop) {
          backdrop.style.transition = '';
          backdrop.style.opacity = '1';
        }
      }
      function onEnd(e) {
        if (e.target === panel && e.propertyName === 'transform') finish();
      }
      panel.addEventListener('transitionend', onEnd);
      timer = setTimeout(finish, SHEET_SNAP_MS + 80);
    }

    function clearFromVars() {
      sheet.style.removeProperty('--t-sheet-from');
      sheet.style.removeProperty('--t-sheet-backdrop-from');
    }

    function endDrag(ev) {
      if (!st.active || (ev && ev.pointerId !== st.pointerId)) return;
      st.active = false;
      if (!st.dragging) return;
      st.dragging = false;
      var y = st.lastY;
      if (y >= st.height * SHEET_DISMISS_RATIO) {
        // 过半：清掉内联拖动样式并交出 --t-sheet-from/--t-sheet-backdrop-from，
        // 关闭方（.is-closing 动效）从当前位置接着下滑。
        var p = st.height > 0 ? Math.max(0, 1 - y / st.height) : 0;
        sheet.style.setProperty('--t-sheet-from', y + 'px');
        sheet.style.setProperty('--t-sheet-backdrop-from', String(p));
        resetSheet(sheet);
        var closed = true;
        if (st.onDismiss) {
          try { st.onDismiss(); } catch (e) { closed = false; }
          // 回调拒绝关闭（例如「下载进行中」toast）→ 弹回原位
          closed = !sheet.isConnected || sheet.classList.contains('is-closing') || !sheet.classList.contains('is-open');
        } else {
          sheet.classList.remove('is-open');
          sheet.classList.add('is-closing');
          setTimeout(function () {
            if (!sheet.isConnected) return;
            sheet.classList.remove('is-closing');
            clearFromVars();
          }, 280);
        }
        if (closed) {
          setTimeout(function () {
            if (sheet.isConnected) clearFromVars();
          }, 320);
        } else {
          clearFromVars();
          sheet.classList.add('is-dragging');
          panel.style.animation = 'none';
          panel.style.transition = 'none';
          panel.style.transform = 'translateY(' + y + 'px)';
          if (backdrop) {
            backdrop.style.animation = 'none';
            backdrop.style.transition = 'none';
            backdrop.style.opacity = String(p);
          }
          snapBack();
        }
        return;
      }
      snapBack();
    }

    handle.addEventListener('pointerdown', onDown);
    handle.addEventListener('pointermove', onMove);
    handle.addEventListener('pointerup', endDrag);
    handle.addEventListener('pointercancel', endDrag);
  }

  window.TonightUI = {
    reducedMotion: reducedMotion,
    mountSegmented: mountSegmented,
    segmentedSync: segmentedSync,
    bindSwipeRow: bindSwipeRow,
    bindSwipeRows: bindSwipeRows,
    setSwipeOpen: setSwipeOpen,
    closeSwipeRows: closeSwipeRows,
    bindSheet: bindSheet,
    resetSheet: resetSheet,
  };
})();
