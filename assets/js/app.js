/* أولاد رحيل — الهيكل والتنقل */
(function (w) {
  'use strict';
  var U = w.U, DB = w.DB, C = w.CALC;

  var App = {
    area: 'shop',
    phoneKey: 'siraj_phone'
  };

  function phone() { try { return localStorage.getItem(App.phoneKey) || ''; } catch (e) { return ''; } }
  function setPhone(p) { try { localStorage.setItem(App.phoneKey, p || ''); } catch (e) { } }
  App.phone = phone; App.setPhone = setPhone;

  function session() { return DB.session(); }

  /* ---------- header ---------- */
  function header(opts) {
    opts = opts || {};
    var s = session();
    var unread = DB.unread(opts.area === 'admin' ? 'staff' : 'customer', opts.area === 'admin' ? '' : phone());
    var left = '';
    if (opts.back) {
      left = '<button class="back" data-go="' + U.esc(opts.back) + '">' + U.ic('back') + 'رجوع</button>';
    } else {
      left = '<div class="brand" data-go="' + (opts.area === 'admin' ? '#/admin' : '#/') + '">' +
        '<span class="mark">' + U.ic('spark') + '</span>' +
        '<span><b>' + U.esc(DB.settings().shop) + '</b><span>' +
        (opts.area === 'admin' ? 'لوحة المحل' : U.esc(DB.settings().tagline)) + '</span></span></div>';
    }
    var right = '';
    if (opts.area === 'admin') {
      right += '<span class="demo-tag">نسخة تجريبية</span>';
      right += '<button class="iconbtn" data-go="#/notes">' + U.ic('bell') + (unread ? '<i class="dot"></i>' : '') + '</button>';
    } else {
      right += '<button class="iconbtn" data-go="#/notes">' + U.ic('bell') + (unread ? '<i class="dot"></i>' : '') + '</button>';
      if (s && (s.role === 'staff' || s.role === 'manager')) {
        right += '<button class="iconbtn" data-go="#/admin">' + U.ic('grid') + '</button>';
      } else {
        right += '<button class="iconbtn" data-go="#/enter">' + U.ic('lock') + '</button>';
      }
    }
    return '<div class="top"><div class="wrap">' + left + '<div class="top-actions">' + right + '</div></div></div>';
  }

  /* ---------- bottom nav ---------- */
  function nav(area, active) {
    var items = area === 'admin'
      ? [['#/admin', 'لوحة', 'grid'], ['#/admin/orders', 'الطلبات', 'receipt'], ['#/admin/collect', 'التحصيل', 'cash'], ['#/admin/more', 'المزيد', 'settings']]
      : [['#/', 'الرئيسية', 'home'], ['#/my', 'أقساطي', 'wallet'], ['#/track', 'طلباتي', 'receipt'], ['#/info', 'المزيد', 'user']];
    return '<nav class="nav">' + items.map(function (it) {
      return '<a href="' + it[0] + '" class="' + (active === it[0] ? 'on' : '') + '">' + U.ic(it[2]) + '<span>' + it[1] + '</span></a>';
    }).join('') + '</nav>';
  }

  App.shell = function (area, active, inner, opts) {
    opts = opts || {};
    var el = document.getElementById('app');
    el.className = 'app' + (inner.indexOf('sticky-cta') >= 0 ? ' has-cta' : '');
    el.innerHTML = header(Object.assign({ area: area }, opts)) +
      '<div class="main">' + inner + '</div>' +
      (opts.nav === false ? '' : nav(area, active));
    U.qsa('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () { App.go(b.getAttribute('data-go')); });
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
    var path = parse();
    var parts = path.split('/').filter(Boolean);
    var s = session();

    /* منطقة المحل محتاجة دور موظف أو مدير */
    if (parts[0] === 'admin') {
      if (!s || (s.role !== 'staff' && s.role !== 'manager')) {
        if (path !== '/enter') { location.replace('#/enter'); }
        return;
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
      case 'c': return C1.category(parts[1]);
      case 'p': return C1.product(parts[1]);
      case 'apply': return C1.apply(parts[1]);
      case 'track': return C1.track();
      case 'my': return C1.my();
      case 'notes': return C1.notes();
      case 'info': return C1.info();
      default: return C1.home();
    }
  }

  function adminRoute(parts, path) {
    var A = w.ADM;
    var s = session();
    if (!parts.length) return A.dash();
    switch (parts[0]) {
      case 'orders': return parts[1] ? A.order(parts[1]) : A.orders();
      case 'order': return parts[1] ? A.order(parts[1]) : A.orders();
      case 'products': return A.products();
      case 'customers': return parts[1] ? A.customer(parts[1]) : A.customers();
      case 'collect': return A.collect();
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
