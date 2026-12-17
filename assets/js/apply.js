/* أولاد رحيل — استمارة طلب التقسيط السريعة (قسم → منتج → مقدم وشهور → إرسال) */
(function (w) {
  'use strict';
  var U = w.U, DB = w.DB, C = w.CALC;
  var App = {
    go: function (h) { w.App.go(h); },
    render: function () { w.App.render(); },
    shell: function () { return w.App.shell.apply(w.App, arguments); }
  };
  var st = { cat: 'all', pid: '', down: 0, months: 12, showTable: false };

  function S() { return DB.settings(); }
  function plans() { return (S().plans || []); }
  function prods() { return DB.products(); }
  function cur() { return st.pid ? DB.product(st.pid) : null; }
  function downPct() {
    var p = cur();
    if (!p || !p.price) return 0;
    return Math.min(90, Math.max(0, Math.round((+st.down || 0) / (+p.price) * 100)));
  }
  function planNow() {
    var p = cur();
    if (!p) return null;
    return C.plan(p.price, downPct(), st.months);
  }

  function thumb(p) {
    if (p.img) return '<span class="pthumb"><img src="' + U.esc(p.img) + '" alt="' + U.esc(p.name) + '" loading="lazy"></span>';
    return '<span class="pthumb art">' + U.artSVG(p.art, p.tone) + '</span>';
  }

  function rows() {
    var list = prods().filter(function (p) { return st.cat === 'all' || p.cat === st.cat; });
    if (!list.length) return '<div class="empty">' + U.ic('box') + 'مفيش منتجات في القسم ده.</div>';
    return list.map(function (p) {
      return '<button class="prow' + (st.pid === p.id ? ' on' : '') + '" data-p="' + p.id + '">' +
        thumb(p) +
        '<span class="grow"><b>' + U.esc(p.name) + '</b>' +
        '<span>' + U.esc(p.brand || '') + (p.model ? ' · ' + U.esc(p.model) : '') + '</span></span>' +
        '<span class="pprice">' + U.num(p.price) + '<span class="tiny muted"> ج.م</span></span>' +
        '</button>';
    }).join('');
  }

  function summary() {
    var p = planNow();
    if (!p) return '<div class="asum empty-sum">اختار منتج عشان الحساب يظهر.</div>';
    var rowsHtml = '';
    if (st.showTable) {
      var sch = C.schedule(U.todayISO(), p);
      rowsHtml = '<div class="atable">' + sch.map(function (it) {
        return '<div class="arow-t"><span class="n">' + U.ar(it.n) + '</span>' +
          '<span class="m">' + U.monthLabel(U.monthKey(it.due)) + '</span>' +
          '<span class="a mono">' + U.num(it.amount) + '</span></div>';
      }).join('') + '</div>';
    }
    return '<div class="asum">' +
      '<div class="between"><span class="tiny">القسط الشهري</span>' +
      '<b class="big">' + U.egp(p.monthly) + '</b></div>' +
      '<div class="asum-rows">' +
      '<div><dt>سعر الكاش</dt><b>' + U.egp(p.cash) + '</b></div>' +
      '<div><dt>المقدم</dt><b>' + U.egp(p.down) + '</b></div>' +
      '<div><dt>ربح البيع</dt><b>' + U.egp(p.profit) + '</b></div>' +
      '<div><dt>إجمالي البيع</dt><b>' + U.egp(p.total) + '</b></div>' +
      '</div>' +
      '<button class="more" id="a_tbl">' + (st.showTable ? 'إخفاء الجدول' : 'شوف جدول الـ' + U.ar(p.months) + ' شهر') + '</button>' +
      rowsHtml + '</div>';
  }

  function apply(preId) {
    if (preId) { var pp = DB.product(preId); if (pp) { st.pid = pp.id; st.cat = pp.cat; } }
    if (st.pid && !DB.product(st.pid)) st.pid = '';
    if (!st.down && cur()) st.down = Math.round((+cur().price) * (S().defaultDownPct || 20) / 100);

    var cats = [{ id: 'all', name: 'الكل' }].concat(w.SIRAJ.CATS);
    var html = '<div class="wrap apply" style="padding-top:12px">' +
      '<div class="astep"><i>١</i>اختار القسم</div>' +
      '<div class="chiprail tight">' + cats.map(function (c) {
        return '<button class="chip' + (st.cat === c.id ? ' on' : '') + '" data-c="' + c.id + '">' + U.esc(c.name) + '</button>';
      }).join('') + '</div>' +

      '<div class="astep"><i>٢</i>اختار المنتج</div>' +
      '<div class="plist" id="plist">' + rows() + '</div>' +

      '<div class="astep"><i>٣</i>المقدم والشهور</div>' +
      '<div class="agrid">' +
      '<div class="field tight"><label>المقدم</label><input id="a_down" type="tel" inputmode="numeric" value="' + (st.down || '') + '">' +
      '<div class="echonum" id="a_echo">' + (st.down ? U.egp(st.down) : '—') + '</div></div>' +
      '<div class="field tight"><label>عدد الشهور</label><select id="a_months">' + plans().map(function (x) {
        return '<option value="' + x.months + '"' + (+x.months === +st.months ? ' selected' : '') + '>' + U.ar(x.months) + ' شهر</option>';
      }).join('') + '</select></div></div>' +
      '<div class="lbl">نسبة المقدم</div>' +
      '<div class="chiprail tight" id="apc">' + [10, 15, 20, 25, 30].map(function (pc) {
        return '<button class="chip sm' + (pc === downPct() ? ' on' : '') + '" data-pc="' + pc + '">' + U.ar(pc) + '٪</button>';
      }).join('') + '</div>' +
      '<div id="asum">' + summary() + '</div>' +

      '<div class="astep"><i>٤</i>بياناتك</div>' +
      '<div class="agrid">' +
      '<div class="field tight"><label>الاسم</label><input id="a_name" type="text" placeholder="اسمك بالكامل"></div>' +
      '<div class="field tight"><label>الموبايل</label><input id="a_phone" type="tel" inputmode="numeric" maxlength="11" placeholder="01xxxxxxxxx"></div></div>' +
      '<div class="field tight"><label>ملاحظة (اختياري)</label><input id="a_note" type="text" placeholder="مثال: عايز تركيب"></div>' +
      '<button class="btn" id="a_send" style="margin:14px 0 6px">' + U.ic('check') + 'إرسال الطلب للمحل</button>' +
      '<div class="hint">الطلب بيروح للمحل يراجعه، وبعد الموافقة بيتحول عقد بجدول أقساط.</div>' +
      '</div>';

    App.shell('shop', '#/orders', html, { back: '#/', title: 'طلب تقسيط', sub: '٤ خطوات · دقيقة واحدة', cart: false });

    function echoDown() {
      var e = U.qs('#a_echo');
      if (e) e.textContent = st.down ? U.egp(st.down) : '—';
      var dp = downPct();
      U.qsa('[data-pc]').forEach(function (b) {
        b.classList.toggle('on', +b.getAttribute('data-pc') === dp);
      });
    }
    function repaintSum() {
      U.qs('#asum').innerHTML = summary();
      bindTable(); echoDown();
    }
    function bindTable() {
      var t = U.qs('#a_tbl');
      if (t) t.addEventListener('click', function () { st.showTable = !st.showTable; repaintSum(); });
    }
    U.qsa('[data-c]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.cat = b.getAttribute('data-c');
        U.qsa('[data-c]').forEach(function (x) { x.classList.toggle('on', x === b); });
        U.qs('#plist').innerHTML = rows();
        bindProducts();
      });
    });
    function bindProducts() {
      U.qsa('[data-p]').forEach(function (b) {
        b.addEventListener('click', function () {
          st.pid = b.getAttribute('data-p');
          var p = cur();
          st.down = Math.round((+p.price) * (S().defaultDownPct || 20) / 100);
          U.qsa('[data-p]').forEach(function (x) { x.classList.toggle('on', x === b); });
          U.qs('#a_down').value = st.down;
          repaintSum();
        });
      });
    }
    bindProducts(); bindTable();

    U.qs('#a_down').addEventListener('input', function () {
      st.down = +String(this.value || '').replace(/\D/g, '');
      repaintSum();
    });
    U.qs('#a_months').addEventListener('change', function () {
      st.months = +this.value;
      repaintSum();
    });
    U.qsa('[data-pc]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = cur();
        if (!p) return U.toast('اختار منتج الأول');
        st.down = Math.round((+p.price) * (+b.getAttribute('data-pc')) / 100);
        U.qs('#a_down').value = st.down;
        repaintSum();
      });
    });
    U.qs('#a_send').addEventListener('click', function () {
      var p = cur();
      if (!p) return U.toast('اختار المنتج الأول');
      var nm = (U.qs('#a_name').value || '').trim();
      var ph = String(U.qs('#a_phone').value || '').replace(/\D/g, '');
      if (!nm) return U.toast('اكتب اسمك');
      if (!/^01[0-9]{9}$/.test(ph)) return U.toast('رقم الموبايل مش مظبوط');
      var o = DB.addOrder({
        status: 'new', createdAt: U.todayISO(),
        productId: p.id, name: p.name, brand: p.brand, art: p.art, tone: p.tone, cat: p.cat, price: p.price,
        downPct: downPct(), months: st.months,
        customer: { name: nm, phone: ph, city: '', nid: '', address: '', job: '', employer: '', income: 0 },
        note: (U.qs('#a_note').value || '').trim()
      });
      w.App.setPhone(ph);
      U.toast('وصلنا طلبك رقم ' + U.ar(o.code) + ' — هنكلمك');
      App.go('#/orders');
    });
    w.CUST.bindGo();
  }

  w.CUST = w.CUST || {};
  w.CUST.apply = apply;
})(window);
