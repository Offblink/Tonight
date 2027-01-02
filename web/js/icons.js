/* Tonight · Web icon/glyph helpers
 * SVG inline on purpose: works from file:// with no network and no icon fonts.
 *   TonightIcon.icon(name, size)            -> 24x24 line icon markup
 *   TonightIcon.fileGlyph(kind, size)       -> 24x24 file-type glyph (FileGlyph port)
 *   TonightIcon.tenderGlyph(kind, size, o)  -> 24x24 stateful glyph (TenderGlyph port)
 *   TonightIcon.mountIcons(root)            -> hydrates [data-icon]
 */
(function () {
  var ICONS = {
    back: '<path d="M15 5l-7 7 7 7"/>',
    chevronDown: '<path d="M6 9l6 6 6-6"/>',
    chevronUp: '<path d="M6 15l6-6 6 6"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    add: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15.2 15.2L20 20"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>',
    file: '<path d="M6.5 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10.5a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z"/><path d="M13.5 3.5v4h4"/>',
    folder: '<path d="M3.5 7.5a1 1 0 0 1 1-1h5l2 2h8a1 1 0 0 1 1 1v8.5a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z"/>',
    image: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M4 17l5-4 3.5 2.5L17 11l3.5 4"/>',
    video: '<rect x="3.5" y="6" width="12" height="12" rx="2"/><path d="M15.5 10.5l5-3v9l-5-3z"/>',
    music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    text: '<path d="M6 4h9l4 4v12H6z"/><path d="M9 12h7M9 16h5"/>',
    code: '<path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/>',
    archive: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 4v5M10 7h4M12 9v4M10 12h4"/>',
    pdf: '<path d="M6.5 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10.5a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z"/><path d="M13.5 3.5v4h4"/><path d="M9 15h6M9 12h3"/>',
    exe: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9l3 3-3 3M13 15h4"/>',
    phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    pc: '<rect x="3.5" y="5" width="17" height="11" rx="1.5"/><path d="M9 20h6M12 16v4"/>',
    relay: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
    send: '<path d="M20 4L3.5 10.5l7 3 3 7z"/><path d="M10.5 13.5L20 4"/>',
    scan: '<path d="M4 9V5.5a1.5 1.5 0 0 1 1.5-1.5H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15"/><path d="M4 12h16"/>',
    download: '<path d="M12 4v11M7.5 11L12 15.5 16.5 11M5 20h14"/>',
    upload: '<path d="M12 20V9M7.5 13L12 8.5 16.5 13M5 4h14"/>',
    share: '<circle cx="17" cy="6" r="2.2"/><circle cx="7" cy="12" r="2.2"/><circle cx="17" cy="18" r="2.2"/><path d="M9 10.9l6-3.8M9 13.1l6 3.8"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v4h-4"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
    warning: '<path d="M12 4l9 15.5H3z"/><path d="M12 10v4M12 17h.01"/>',
    error: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v5M12 16h.01"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2.5 2.5M13.5 9.5L16 12"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>',
    wifi: '<path d="M3.5 9.5a12.5 12.5 0 0 1 17 0M6.5 13a8 8 0 0 1 11 0M9.5 16.3a3.7 3.7 0 0 1 5 0"/><circle cx="12" cy="19" r=".9" fill="currentColor" stroke="none"/>',
    volume: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
    battery: '<rect x="3" y="8" width="16" height="8" rx="2"/><path d="M21 10.5v3"/><rect x="5.2" y="10.2" width="6.5" height="3.6" rx=".8" fill="currentColor" stroke="none"/>',
    brightness: '<circle cx="12" cy="12" r="3.6"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/>',
    charge: '<rect x="3" y="8" width="16" height="8" rx="2"/><path d="M21 10.5v3"/><path d="M12.5 8.6l-2.4 3.9h2.3l-1.2 3.5 3-4.3h-2.2z" fill="currentColor" stroke="none"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2H4.5z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v3M15.5 3.5v3"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    play: '<path d="M8 5.5l11 6.5-11 6.5z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8.5 6v12M15.5 6v12" stroke-width="2.5"/>',
    next: '<path d="M6 5.5l9 6.5-9 6.5z" fill="currentColor" stroke="none"/><path d="M18 5.5v13"/>',
    prev: '<path d="M18 5.5l-9 6.5 9 6.5z" fill="currentColor" stroke="none"/><path d="M6 5.5v13"/>',
    bookmark: '<path d="M7 4.5h10v15l-5-3.6-5 3.6z"/>',
    favorite: '<path d="M12 20s-7-4.4-7-9.2A3.9 3.9 0 0 1 12 8.4a3.9 3.9 0 0 1 7 2.4C19 15.6 12 20 12 20z"/>',
    delete: '<path d="M5 7h14M9 7V4.5h6V7M7 7l1 12.5h8l1-12.5M10 10.5v6M14 10.5v6"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
    more: '<circle cx="6" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.3" fill="currentColor" stroke="none"/>',
    external: '<path d="M13 5h6v6M19 5l-8 8M10 6H6a1.5 1.5 0 0 0-1.5 1.5v10.5A1.5 1.5 0 0 0 6 19.5h10a1.5 1.5 0 0 0 1.5-1.5v-4"/>',
    edit: '<path d="M4.5 19.5l4.2-1 10-10a1.6 1.6 0 0 0 0-2.3l-1-1a1.6 1.6 0 0 0-2.3 0l-10 10z"/><path d="M13.5 7.5l3 3"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/>',
    sort: '<path d="M7 5v14M4 16l3 3 3-3M17 19V5M14 8l3-3 3 3"/>',
    user: '<circle cx="12" cy="8.5" r="3.7"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    home: '<path d="M4 11l8-7 8 7"/><path d="M6.5 9.5V20h11V9.5"/>',
    eye: '<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.6"/>',
    fullscreen: '<path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15"/>',
    zoomIn: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15.2 15.2L20 20M8 10.5h5M10.5 8v5"/>',
    zoomOut: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15.2 15.2L20 20M8 10.5h5"/>',
    help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1 1-1.1 1.8M12 16.5h.01"/>',
    win: '<rect class="tg-pane" x="4.5" y="4.5" width="6.4" height="6.4" rx="1" fill="currentColor" stroke="none"/><rect class="tg-pane" x="13.1" y="4.5" width="6.4" height="6.4" rx="1" fill="currentColor" stroke="none"/><rect class="tg-pane" x="4.5" y="13.1" width="6.4" height="6.4" rx="1" fill="currentColor" stroke="none"/><rect class="tg-pane" x="13.1" y="13.1" width="6.4" height="6.4" rx="1" fill="currentColor" stroke="none"/>',
    fingerprint: '<path class="tg-line" d="M7 11a5 5 0 0 1 10 0"/><path class="tg-line" d="M9 13.5a3 3 0 0 1 6 0c0 2.5-.8 4.5-1.6 6"/><path class="tg-line" d="M7.2 14c0 2.6.6 4.6 1.6 6.4"/><path class="tg-line" d="M12 13.5v2"/>',
    face: '<circle cx="12" cy="12" r="8.5"/><path d="M9 10.2h.01M15 10.2h.01M8.8 14.4a4.5 4.5 0 0 0 6.4 0"/>'
  };

  var FILE_GLYPH_MAP = {
    folder: 'folder', archive: 'archive', audio: 'music', code: 'code', doc: 'text',
    drive: 'pc', exe: 'exe', feel: 'play', file: 'file', image: 'image', lnk: 'link',
    pdf: 'pdf', recycle: 'delete', tender: 'win', text: 'text', transfer: 'relay', video: 'video'
  };

  function icon(name, size, opts) {
    opts = opts || {};
    var body = ICONS[name] || ICONS.file;
    var s = size || 20;
    var cls = 't-icon' + (opts.className ? ' ' + opts.className : '');
    var color = opts.color ? ' style="color:' + opts.color + '"' : '';
    return '<svg class="' + cls + '" viewBox="0 0 24 24" width="' + s + '" height="' + s +
      '" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + color + '>' + body + '</svg>';
  }

  function fileGlyph(kind, size) {
    kind = FILE_GLYPH_MAP[kind] ? kind : 'file';
    var s = size || 24;
    if (kind === 'folder') {
      return '<svg class="t-icon" viewBox="0 0 24 24" width="' + s + '" height="' + s +
        '" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS.folder + '</svg>';
    }
    var inner = ICONS[FILE_GLYPH_MAP[kind]] || ICONS.file;
    return '<svg class="t-icon" viewBox="0 0 24 24" width="' + s + '" height="' + s +
      '" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M6.5 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10.5a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z"/>' +
      '<path d="M13.5 3.5v4h4"/>' +
      '<g transform="translate(8,10) scale(0.3333)" stroke-width="5.25">' + inner + '</g></svg>';
  }

  function tenderGlyph(kind, size, opts) {
    opts = opts || {};
    var s = size || 24;
    var level = opts.level === undefined ? 0.7 : opts.level;
    var cls = 't-glyph tg-' + kind + (opts.className ? ' ' + opts.className : '');
    var color = opts.color ? ' style="color:' + opts.color + '"' : '';
    var body = '';
    if (kind === 'wifi') {
      body = '<path class="tg-arc1" d="M3.5 9.5a12.5 12.5 0 0 1 17 0"/><path class="tg-arc2" d="M6.5 13a8 8 0 0 1 11 0"/><path class="tg-arc3" d="M9.5 16.3a3.7 3.7 0 0 1 5 0"/><circle cx="12" cy="19" r="1.1" fill="currentColor" stroke="none"/>';
    } else if (kind === 'volume') {
      body = '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="tg-wave" d="M15.5 9a4.5 4.5 0 0 1 0 6"/><path class="tg-wave" d="M18 6.5a8 8 0 0 1 0 11"/>';
    } else if (kind === 'battery') {
      var w = (1 + 11.4 * Math.max(0, Math.min(1, level))).toFixed(2);
      body = '<rect x="3" y="8" width="16" height="8" rx="2"/><path d="M21 10.5v3"/>' +
        '<rect class="tg-fill" x="5.2" y="10.2" width="' + w + '" height="3.6" rx=".8" fill="currentColor" stroke="none"/>';
    } else if (kind === 'charging') {
      body = '<rect x="3" y="8" width="16" height="8" rx="2"/><path d="M21 10.5v3"/>' +
        '<path d="M5.2 10.2h5.2" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path class="tg-bolt" d="M12.5 8.5l-2.5 4h2.3l-1.2 3.6 3.1-4.4h-2.2z" fill="currentColor" stroke="none"/>';
    } else if (kind === 'brightness') {
      body = '<circle cx="12" cy="12" r="3.6"/><g class="tg-rays"><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/></g>';
    } else if (kind === 'websearch') {
      body = '<circle cx="10.5" cy="10.5" r="6"/><path d="M15.2 15.2L20 20"/><path class="tg-spark" d="M17.5 4.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z" fill="currentColor" stroke="none"/>';
    } else if (kind === 'check') {
      body = '<path d="M5 12.5l4.5 4.5L19 7"/>';
    } else if (kind === 'help') {
      body = ICONS.help;
    } else if (kind === 'fingerprint') {
      body = ICONS.fingerprint;
    } else if (kind === 'win') {
      body = ICONS.win;
    } else {
      body = ICONS[kind] || ICONS.file;
    }
    return '<span class="' + cls + '" data-glyph="' + kind + '" aria-hidden="true"' + color + '>' +
      '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg></span>';
  }

  function mountIcons(root) {
    (root || document).querySelectorAll('[data-icon]').forEach(function (el) {
      var size = Number(el.getAttribute('data-icon-size') || 20);
      el.innerHTML = icon(el.getAttribute('data-icon'), size);
      el.classList.add('t-icon-slot');
    });
  }

  window.TonightIcon = {
    icons: ICONS,
    icon: icon,
    fileGlyph: fileGlyph,
    tenderGlyph: tenderGlyph,
    mountIcons: mountIcons
  };
})();
