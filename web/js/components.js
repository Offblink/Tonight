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

  window.TonightUI = {
    reducedMotion: reducedMotion,
    mountSegmented: mountSegmented,
    segmentedSync: segmentedSync,
    bindSwipeRow: bindSwipeRow,
    bindSwipeRows: bindSwipeRows,
    setSwipeOpen: setSwipeOpen,
    closeSwipeRows: closeSwipeRows,
  };
})();
