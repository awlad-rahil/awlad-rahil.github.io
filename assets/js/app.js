/* أولاد رحيل — الهيكل والتنقل */
(function (w) {
  'use strict';
  var U = w.U, DB = w.DB, C = w.CALC;

  var App = {
    area: 'shop',
    phoneKey: 'rahil_phone'
  };

  function phone() { try { return localStorage.getItem(App.phoneKey) || ''; } catch (e) { return ''; } }
  function setPhone(p) { try { localStorage.setItem(App.phoneKey, p || ''); } catch (e) { } }
  App.phone = phone; App.setPhone = setPhone;

  function session() { return DB.session(); }

  /* ---------- header ---------- */
  function header(opts) {
    opts = opts || {};
    var s = session();
    var isAdmin = opts.area === 'admin';
    var unread = DB.unread(isAdmin ? 'staff' : 'customer', isAdmin ? '' : phone());
    var strip = '';
    if (opts.strip) {
      strip = '<div class="strip">' + (w.SIRAJ.HOME.strip || []).map(function (t) {
        return '<span>' + U.esc(t) + '</span>';
      }).join('<i>·</i>') + '</div>';
    }
    var left = '';
    if (opts.back) {
      left = '<button class="back" data-go="' + U.esc(opts.back) + '">' + U.ic('back') + '</button>' +
        '<div class="ptitle"><b>' + U.esc(opts.title || '') + '</b>' +
        (opts.sub ? '<span>' + U.esc(opts.sub) + '</span>' : '') + '</div>';
    } else if (isAdmin) {
      left = '<div class="brand" data-go="#/admin"><span class="mark">' + U.ic('grid') + '</span>' +
        '<span><b>' + U.esc(DB.settings().shop) + '</b><span>لوحة المحل</span></span></div>';
    } else {
      left = '<div class="brand" data-go="#/"><img class="brandlogo" src="./assets/img/logo-lockup-dark.svg?v=1" alt="' + U.esc(DB.settings().shop) + ' — ' + U.esc(DB.settings().tagline) + '"></div>';
    }
    var right = '';
    if (isAdmin) {
      right += '<span class="demo-tag">' + U.esc((DB.settings().adminName || 'محمد جمال')) + '</span>';
      right += '<button class="iconbtn" data-go="#/notes">' + U.ic('bell') + (unread ? '<i class="dot"></i>' : '') + '</button>';
    } else {
      if (opts.search !== false && !opts.back) {
        right += '<button class="iconbtn" data-go="#/notes">' + U.ic('bell') + (unread ? '<i class="dot"></i>' : '') + '</button>';
      }
      if (opts.cart !== false) {
        var n = DB.cartCount();
        right += '<button class="iconbtn cartbtn" data-go="#/cart">' + U.ic('cart') +
          (n ? '<i class="cbadge">' + U.ar(n) + '</i>' : '') + '</button>';
      }
      if (opts.back) {
        right += '<button class="iconbtn" data-go="#/search">' + U.ic('search') + '</button>';
      }
    }
    var dnav = '';
    if (!isAdmin) {
      var links = [['#/', 'الرئيسية'], ['#/cats', 'الأقسام'], ['#/apply', 'طلب تقسيط'], ['#/orders', 'طلباتي'], ['#/cart', 'السلة'], ['#/me', 'حسابي']];
      dnav = '<nav class="dnav">' + links.map(function (l) {
        return '<a href="' + l[0] + '">' + U.esc(l[1]) + '</a>';
      }).join('') + '</nav>';
    }
    return '<div class="top' + (isAdmin ? ' admin' : '') + '">' + strip +
      '<div class="wrap">' + left + dnav + '<div class="top-actions">' + right + '</div></div></div>';
  }

  /* ---------- bottom nav ---------- */
  function nav(area, active) {
    var items = area === 'admin'
      ? [['#/admin', 'لوحة', 'grid'], ['#/admin/orders', 'الطلبات', 'receipt'], ['#/admin/collect', 'التحصيل', 'cash'], ['#/admin/more', 'المزيد', 'settings']]
      : [['#/', 'الرئيسية', 'home'], ['#/cats', 'الأقسام', 'grid'], ['#/cart', 'السلة', 'cart'], ['#/orders', 'طلباتي', 'receipt'], ['#/me', 'حسابي', 'user']];
    var count = DB.cartCount();
    return '<nav class="nav">' + items.map(function (it) {
      var badge = (it[0] === '#/cart' && count) ? '<i class="cbadge">' + U.ar(count) + '</i>' : '';
      return '<a href="' + it[0] + '" class="' + (active === it[0] ? 'on' : '') + '">' + U.ic(it[2]) + badge + '<span>' + it[1] + '</span></a>';
    }).join('') + '</nav>';
  }

  function paintBg() {
    var box = document.getElementById('bgcol');
    if (!box) return;
    var list = (w.SIRAJ && w.SIRAJ.BG_PHOTOS) || [];
    box.innerHTML = list.slice(0, 6).map(function (src) {
      return '<img src="' + src + '" alt="" loading="lazy" aria-hidden="true">';
    }).join('');
  }
  App.paintBg = paintBg;

  App.shell = function (area, active, inner, opts) {
    opts = opts || {};
    var el = document.getElementById('app');
    el.className = 'app' + (inner.indexOf('sticky-cta') >= 0 ? ' has-cta' : '');
    el.innerHTML = header(Object.assign({ area: area }, opts)) +
      '<div class="main">' + inner + '</div>' +
      (opts.nav === false ? '' : nav(area, active));
    /* الفوتر آخر حاجة في المحتوى، وبيتلزق في آخر الشاشة لو الصفحة قصيرة */
    var mainEl = U.qs('.main', el), footEl = mainEl && U.qs('.footer', mainEl);
    if (footEl && mainEl.lastElementChild !== footEl) mainEl.appendChild(footEl);
    U.qsa('[data-go]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); App.go(b.getAttribute('data-go')); });
    });
    window.scrollTo(0, 0);
  };

  App.go = function (hash) {
    if (location.hash === hash) { App.render(); return; }
    location.hash = hash;
  };

  /* ---------- router ---------- */
  function parse() {
    var h = (location.hash || '#/').replace(/^#/, '');
    if (!h) h = '/';
    return h;
  }

  App.render = function () {
    if (App.paintBg) App.paintBg();
    var path = parse();
    var parts = path.split('/').filter(Boolean);
    var s = session();

    /* منطقة المحل محتاجة دور موظف أو مدير */
    if (parts[0] === 'admin') {
      if (!s || (s.role !== 'staff' && s.role !== 'manager')) {
        return (w.ADM && w.ADM.login) ? w.ADM.login() : null;
      }
      return adminRoute(parts.slice(1), path);
    }
    return shopRoute(parts, path);
  };

  function shopRoute(parts, path) {
    var C1 = w.CUST;
    if (!parts.length) return C1.home();
    switch (parts[0]) {
      case 'enter': return C1.enter();
      case 'search': return C1.search(parts[1] ? decodeURIComponent(parts[1]) : '');
      case 'c': return C1.category(parts[1],
        parts[2] ? decodeURIComponent(parts[2]) : '',
        parts[3] ? decodeURIComponent(parts[3]) : '');
      case 'cats': return C1.cats();
      case 'p': return C1.product(parts[1]);
      case 'cart': return C1.cart();
      case 'checkout': return C1.checkout();
      case 'apply': return C1.apply(parts[1] ? decodeURIComponent(parts[1]) : '');
      case 'orders': return C1.orders();
      case 'my': return C1.orders();
      case 'track': return C1.orders();
      case 'me': return C1.me();
      case 'notes': return C1.notes();
      case 'info': return C1.info();
      default: return C1.home();
    }
  }

  function adminRoute(parts, path) {
    var A = w.ADM;
    var s = session();
    if (!parts.length) return A.dash();
    /* أول دخول: لازم تغيير كلمة السر الافتراضية قبل أي شاشة */
    if (String((DB.settings() || {}).adminPass || '') === '1234' && parts[0] !== 'setpass') {
      return A.setpass ? A.setpass() : A.dash();
    }
    switch (parts[0]) {
      case 'orders': return parts[1] ? A.order(parts[1]) : A.orders();
      case 'order': return parts[1] ? A.order(parts[1]) : A.orders();
      case 'products': return A.products();
      case 'customers': return parts[1] ? A.customer(parts[1]) : A.customers();
      case 'customer': return parts[1] ? A.customer(parts[1]) : A.customers();
      case 'setpass': return A.setpass ? A.setpass() : A.dash();
      case 'collect': return A.collect();
      case 'payments': return A.payments();
      case 'contracts': return A.contracts();
      case 'contract': return A.contractNew(parts[1] || '');
      case 'reports': return A.reports();
      case 'settings': return A.settings();
      case 'more': return A.more();
      default: return A.dash();
    }
  }

  App.needManager = function () {
    var s = session();
    return s && s.role === 'manager';
  };

  /* ---------- boot ---------- */
  window.addEventListener('hashchange', App.render);
  document.addEventListener('DOMContentLoaded', function () {
    DB.load();
    App.render();
  });
  if (document.readyState !== 'loading') { DB.load(); App.render(); }

  w.App = App;
})(window);
