/* أولاد رحيل — أدوات مساعدة عامة */
(function (w) {
  'use strict';

  /* ---------- الأرقام والتواريخ ---------- */
  var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function ar(s) {
    return String(s == null ? '' : s).replace(/[0-9]/g, function (d) { return AR[+d]; });
  }
  function num(n, dec) {
    var v = Number(n || 0);
    var out = dec
      ? v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })
      : Math.round(v).toLocaleString('en-US');
    /* فاصل الآلاف العربي «٬» أوضح من الفاصلة العادية جنب الصفر العربي */
    return ar(out).replace(/,/g, '\u066C');
  }
  function egp(n) {
    var v = Number(n || 0);
    if (v < 0) return '\u2066−' + num(Math.abs(v)) + '\u2069 ج.م';
    return num(v) + ' ج.م';
  }
  /* صيغة العدد العربي: ١ منتج · ٢ منتجين · ٣–١٠ منتجات · ١١+ منتج */
  var PLURAL = {
    product: ['منتج', 'منتجين', 'منتجات', 'منتج'],
    brand: ['ماركة', 'ماركتين', 'ماركات', 'ماركة'],
    type: ['نوع', 'نوعين', 'أنواع', 'نوع'],
    model: ['موديل', 'موديلين', 'موديلات', 'موديل']
  };
  function cnt(n, kind) {
    var v = Math.round(Number(n) || 0);
    var f = PLURAL[kind] || PLURAL.product;
    var word = v === 1 ? f[0] : (v === 2 ? f[1] : (v >= 3 && v <= 10 ? f[2] : f[3]));
    return ar(v) + ' ' + word;
  }
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function d(iso) {
    if (!iso) return '—';
    var dt = new Date(iso);
    if (isNaN(dt)) return '—';
    return ar(dt.getDate()) + ' ' + MONTHS[dt.getMonth()] + ' ' + ar(dt.getFullYear());
  }
  function dm(iso) {
    if (!iso) return '—';
    var dt = new Date(iso);
    if (isNaN(dt)) return '—';
    return ar(dt.getDate()) + ' ' + MONTHS[dt.getMonth()];
  }
  function todayISO() { return new Date().toISOString(); }
  function isoOf(y, m, day) { return new Date(y, m, day, 12, 0, 0).toISOString(); }
  function addMonths(iso, n) {
    var dt = new Date(iso); var day = dt.getDate();
    dt.setMonth(dt.getMonth() + n);
    if (dt.getDate() < day) dt.setDate(0);
    return dt.toISOString();
  }
  function daysBetween(a, b) {
    var x = new Date(a), y = new Date(b);
    return Math.round((y - x) / 86400000);
  }
  function monthKey(iso) {
    var dt = new Date(iso);
    return dt.getFullYear() + '-' + (dt.getMonth() + 1);
  }
  function monthLabel(key) {
    var p = String(key).split('-');
    return MONTHS[+p[1] - 1] + ' ' + ar(p[0]);
  }

  /* ---------- نص ---------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function initials(name) {
    var p = String(name || '').trim().split(/\s+/);
    return esc((p[0] || '؟').slice(0, 1));
  }

  /* ---------- أيقونات ---------- */
  var P = {
    home: '<path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9.5 20.5v-6h5v6"/>',
    receipt: '<path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    wallet: '<path d="M3.5 8.5A2.5 2.5 0 0 1 6 6h12a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 18 18H6a2.5 2.5 0 0 1-2.5-2.5z"/><path d="M20.5 11h-4a2 2 0 0 0 0 4h4"/>',
    user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5c1.4-3.6 4.1-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/>',
    users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M2.8 20c1.2-3.2 3.5-4.8 6.2-4.8s5 1.6 6.2 4.8"/><path d="M16 5.6a3.2 3.2 0 0 1 0 6.2"/><path d="M17.6 15.4c1.9.6 3.2 2.1 3.9 4.1"/>',
    bell: '<path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 4 1.5 5.5 1.5 5.5H5s1.5-1.5 1.5-5.5z"/><path d="M10 19a2 2 0 0 0 4 0"/>',
    search: '<circle cx="11" cy="11" r="6.2"/><path d="M15.6 15.6 20 20"/>',
    back: '<path d="M9 5l7 7-7 7"/>',
    chev: '<path d="M14 6l-6 6 6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    doc: '<path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20z"/><path d="M14 3.5v4h4"/><path d="M9.5 13h5M9.5 16.5h5"/>',
    phone: '<path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z"/>',
    shield: '<path d="M12 3.5 19 6v6c0 4.2-3 7.3-7 8.5-4-1.2-7-4.3-7-8.5V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
    truck: '<path d="M3 7.5h10v9H3z"/><path d="M13 10.5h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
    wrench: '<path d="M14.5 4.5a4.5 4.5 0 0 0 5.9 5.9L11 19.8a2.6 2.6 0 0 1-3.7-3.7z"/><path d="M6 6l2 2"/>',
    chart: '<path d="M4 20V9M9.5 20V4M15 20v-7M20.5 20v-4"/>',
    box: '<path d="M3.5 8 12 3.5 20.5 8v8L12 20.5 3.5 16z"/><path d="M3.5 8 12 12.5 20.5 8M12 12.5v8"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.4-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.4l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4z"/>',
    calendar: '<rect x="3.5" y="5.5" width="17" height="15" rx="2"/><path d="M8 3.5v4M16 3.5v4M3.5 10.5h17"/>',
    cash: '<rect x="2.5" y="6.5" width="19" height="11" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 10v4M18 10v4"/>',
    alert: '<path d="M12 4 21 19.5H3z"/><path d="M12 9.5v4.2M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 8h.01"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    spark: '<path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.9L12 18.5l-1.8-5.8L4.5 10.8 10.2 9z"/>',
    cart: '<circle cx="9.5" cy="19" r="1.5"/><circle cx="17.5" cy="19" r="1.5"/><path d="M3 4.5h2.2l2.4 10.5h10.2l2.2-7.5H6"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/>',
    plug: '<path d="M8.5 3.5v5M15.5 3.5v5"/><path d="M6 8.5h12v2a6 6 0 0 1-12 0z"/><path d="M12 16.5v4"/>',
    tv: '<rect x="3" y="5" width="18" height="11.5" rx="2"/><path d="M8.5 20.5h7M12 16.5v4"/>',
    carpet: '<rect x="4" y="6" width="16" height="12" rx="1.5"/><path d="M8 6v12M16 6v12M4 10h16M4 14h16"/>',
    bed: '<path d="M3 18V8.5h18V18"/><path d="M3 14h18"/><path d="M7 8.5v5.5M17 8.5v5.5"/><path d="M2 18v2M22 18v2"/>',
    logout: '<path d="M9 4.5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h3"/><path d="M15 8l4 4-4 4M19 12H9"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    file: '<path d="M6 3.5h8l4 4V20.5H6z"/><path d="M14 3.5v4h4"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 8.1a4.1 4.1 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
    trash: '<path d="M5 7h14M9.5 7V5h5v2M7 7l1 13h8l1-13"/><path d="M10.5 11v5.5M13.5 11v5.5"/>',
    dots: '<circle cx="6" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    sort: '<path d="M7 4v16M4 7l3-3 3 3"/><path d="M13 8h7M13 12h5M13 16h3"/>',
    tag: '<path d="M4 10.5V5h5.5L20 15.5 15.5 20z"/><circle cx="8" cy="9" r="1.4"/>',
    chat: '<path d="M4 6.5h16v9H10l-4 3.5v-3.5H4z"/>',
    star: '<path d="M12 4.5l2.3 4.9 5.2.7-3.8 3.6.9 5.2-4.6-2.6-4.6 2.6.9-5.2L4.5 10l5.2-.7z"/>',
    minus: '<path d="M5 12h14"/>',
    whatsapp: '<path d="M4.5 19.5l1.2-4A7.8 7.8 0 1 1 9 18.3z"/><path d="M9.2 9.6c.4 2 2.2 3.8 4.2 4.2l.9-1.2 1.6.8v1.4c-2.4.6-5.7-2.2-6.8-4.6z"/>'
  };
  function ic(name, cls) {
    var p = P[name] || P.info;
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"' +
      (cls ? ' class="' + cls + '"' : '') + '>' + p + '</svg>';
  }

  /* ---------- رسم المنتجات ---------- */
  var TONES = [
    { a: '#EDF4F8', b: '#D5E4ED', fg: '#0C526C' },
    { a: '#EAF1F6', b: '#D0E0EA', fg: '#1F6E8C' },
    { a: '#EFF4F7', b: '#D9E6EC', fg: '#0C526C' },
    { a: '#E8F0F5', b: '#CFE0E8', fg: '#012535' },
    { a: '#ECF2F6', b: '#D4E2EA', fg: '#1F6E8C' }
  ];
  var GLYPH = {
    fridge: '<rect x="31" y="13" width="38" height="74" rx="7" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M31 37h38" stroke="currentColor" stroke-width="2.2"/><path d="M38 20v11M38 44v9" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
    washer: '<rect x="25" y="15" width="50" height="70" rx="7" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="50" cy="58" r="16" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="50" cy="58" r="8" fill="none" stroke="currentColor" stroke-width="1.8" opacity=".6"/><path d="M31 26h38" stroke="currentColor" stroke-width="2.2"/><circle cx="64" cy="21" r="2.4" fill="currentColor"/>',
    tv: '<rect x="12" y="24" width="76" height="46" rx="5" fill="none" stroke="currentColor" stroke-width="2.8"/><path d="M44 78h12M50 70v8" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><path d="M20 32h30" stroke="currentColor" stroke-width="2.2" opacity=".5"/>',
    ac: '<rect x="14" y="33" width="72" height="24" rx="9" fill="none" stroke="currentColor" stroke-width="2.8"/><path d="M24 57c0 5 3 7 3 11M50 57c0 5 3 7 3 11M76 57c0 5 3 7 3 11" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".7"/><path d="M24 45h52" stroke="currentColor" stroke-width="2" opacity=".45"/>',
    phone: '<rect x="36" y="10" width="28" height="80" rx="7" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M45 17h10" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="50" cy="82" r="2.6" fill="currentColor"/><path d="M42 30h16M42 38h16M42 46h10" stroke="currentColor" stroke-width="1.8" opacity=".45"/>',
    laptop: '<rect x="24" y="26" width="52" height="34" rx="3" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M16 64h68l-4 8H20z" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M30 34h26" stroke="currentColor" stroke-width="2" opacity=".45"/>',
    carpet: '<rect x="18" y="20" width="64" height="60" rx="2" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M50 26 74 50 50 74 26 50z" fill="none" stroke="currentColor" stroke-width="2.2" opacity=".75"/><path d="M50 38 62 50 50 62 38 50z" fill="none" stroke="currentColor" stroke-width="2" opacity=".55"/><path d="M22 84h56" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>',
    bed: '<rect x="14" y="44" width="72" height="26" rx="4" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="22" y="32" width="26" height="12" rx="5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M14 70v10M86 70v10" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M56 50h26M56 58h26" stroke="currentColor" stroke-width="1.8" opacity=".5"/>',
    micro: '<rect x="16" y="28" width="68" height="46" rx="5" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="24" y="36" width="40" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="2.2" opacity=".7"/><circle cx="74" cy="42" r="3" fill="currentColor" opacity=".8"/><path d="M70 52h8M70 60h8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>',
    fan: '<circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M50 50c0-12 6-16 12-13s2 13-12 13zm0 0c-12 0-16 6-13 12s13 2 13-12zm0 0c0 12-6 16-12 13s-2-13 12-13z" fill="currentColor" opacity=".5"/><circle cx="50" cy="50" r="3.4" fill="currentColor"/>',
    box: '<path d="M20 34 50 20l30 14v34L50 82 20 68z" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M20 34 50 48l30-14M50 48v34" fill="none" stroke="currentColor" stroke-width="2.4" opacity=".8"/>'
  };
  function artSVG(kind, tone) {
    var t = TONES[(tone || 0) % TONES.length];
    var g = GLYPH[kind] || GLYPH.box;
    return '<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" style="color:' + t.fg + '">' +
      '<defs><linearGradient id="g' + kind + (tone || 0) + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + t.a + '"/><stop offset="1" stop-color="' + t.b + '"/></linearGradient></defs>' +
      '<rect width="100" height="100" fill="url(#g' + kind + (tone || 0) + ')"/>' +
      '<circle cx="76" cy="22" r="26" fill="#fff" opacity=".18"/>' +
      '<g>' + g + '</g></svg>';
  }

  /* ---------- واجهة ---------- */
  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }
  function sheet(html) {
    var s = document.getElementById('sheet');
    var c = document.getElementById('sheet-card');
    if (!s || !c) return;
    c.innerHTML = '<div class="grab"></div>' + html;
    var t = document.getElementById('toast');
    if (t) { t.classList.remove('on'); clearTimeout(t._h); }
    s.classList.add('on');
    s.setAttribute('aria-hidden', 'false');
    s.onclick = function (e) { if (e.target === s) closeSheet(); };
  }
  function closeSheet() {
    var s = document.getElementById('sheet');
    if (!s) return;
    s.classList.remove('on');
    s.setAttribute('aria-hidden', 'true');
  }
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function on(sel, ev, fn, root) {
    qsa(sel, root).forEach(function (el) { el.addEventListener(ev, fn); });
  }

  w.U = {
    ar: ar, cnt: cnt, num: num, egp: egp, d: d, dm: dm, todayISO: todayISO, isoOf: isoOf, addMonths: addMonths,
    daysBetween: daysBetween, monthKey: monthKey, monthLabel: monthLabel, MONTHS: MONTHS,
    esc: esc, initials: initials, ic: ic, artSVG: artSVG, toast: toast, sheet: sheet, closeSheet: closeSheet,
    qs: qs, qsa: qsa, on: on
  };
})(window);
