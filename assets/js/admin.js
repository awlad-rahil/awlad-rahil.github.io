/* أولاد رحيل — واجهة المحل (موظف / مدير) */
(function (w) {
  'use strict';
  var U = w.U, DB = w.DB, C = w.CALC, CUST = w.CUST;
  var App = {
    go: function (h) { w.App.go(h); },
    render: function () { w.App.render(); },
    shell: function () { return w.App.shell.apply(w.App, arguments); },
    phone: function () { return w.App.phone(); },
    setPhone: function (p) { w.App.setPhone(p); }
  };


  function S() { return DB.settings(); }
  function s() { return DB.session() || { role: 'staff', name: 'موظف' }; }
  function isMgr() { return s().role === 'manager'; }

  function demoT(x) { return x ? '<span class="pill demo">تجريبي</span>' : ''; }

  var ST = { new: ['جديد', 'grey'], review: ['تحت المراجعة', 'warn'], approved: ['موافق عليه', 'ok'], rejected: ['مرفوض', 'bad'] };
  function pill(st) { var x = ST[st] || ST.new; return '<span class="pill ' + x[1] + '">' + x[0] + '</span>'; }

  function allInst() {
    var out = [];
    DB.orders().forEach(function (o) {
      if (o.status !== 'approved') return;
      (o.installments || []).forEach(function (it) { out.push({ o: o, it: it }); });
    });
    return out;
  }
  function isLate(it) { return !it.paidAt && new Date(it.due).getTime() < Date.now() - 86400000; }

  /* ================= لوحة ================= */
  function dash() {
    var orders = DB.orders();
    var pays = DB.payments('pending');
    var paysAmt = pays.reduce(function (a, x) { return a + (+x.amount || 0); }, 0);
    var pend = orders.filter(function (o) { return o.status === 'new' || o.status === 'review'; });
    var inst = allInst();
    var mk = U.monthKey(U.todayISO());
    var collected = 0, collectedCount = 0;
    inst.forEach(function (x) {
      if (x.it.paidAt && U.monthKey(x.it.paidAt) === mk) { collected += x.it.amount; collectedCount++; }
    });
    var late = inst.filter(function (x) { return isLate(x.it); });
    var lateAmt = late.reduce(function (a, x) { return a + x.it.amount; }, 0);
    var dueNow = inst.filter(function (x) { return !x.it.paidAt && U.monthKey(x.it.due) === mk; });
    var salesMonth = orders.filter(function (o) { return o.status === 'approved' && U.monthKey(o.approvedAt) === mk; })
      .reduce(function (a, o) { return a + o.plan.total; }, 0);

    var html = '<div class="wrap" style="padding-top:14px">' +
      (DB.hasDemo && DB.hasDemo() ? '<div class="demobar">' + U.ic('info') +
        '<div class="grow"><b>في بيانات تجريبية للعرض</b><span>طلبات وعملاء وهميين معلّمين «تجريبي». امسحهم قبل أول طلب حقيقي.</span></div>' +
        '<button class="btn xs danger" id="clearDemo">امسح البيانات التجريبية</button></div>' : '') +
      '<div class="between"><div><h1 class="h1">أهلاً ' + U.esc(s().name.split(' ')[0] + ' ' + (s().name.split(' ')[1] || '')) + '</h1>' +
      '<p class="sub">' + U.d(U.todayISO()) + '</p></div>' +
      '<span class="pill ' + (isMgr() ? 'gold' : '') + '">' + (isMgr() ? 'مدير' : 'موظف') + '</span></div>' +

      '<div class="kpis" style="margin-top:12px">' +
      '<div class="kpi deep"><span>طلبات محتاجة قرار</span><b>' + U.ar(pend.length) + '</b><small>مستنية موافقة أو رفض</small></div>' +
      '<div class="kpi"><span>محصل الشهر ده</span><b>' + U.egp(collected) + '</b><small>' + U.ar(collectedCount) + ' قسط</small></div>' +
      '<div class="kpi ' + (late.length ? 'bad' : '') + '"><span>أقساط متأخرة</span><b>' + U.ar(late.length) + '</b><small>' + U.egp(lateAmt) + '</small></div>' +
      '<div class="kpi"><span>مبيعات الشهر</span><b>' + U.egp(salesMonth) + '</b><small>بسعر البيع الكلي</small></div>' +
      '</div>' +

      (pays.length ? '<div class="card pad" style="margin-top:10px" data-go="#/admin/payments">' +
        '<div class="between"><div><b class="b">' + U.ar(pays.length) + ' تحويل مستني مراجعة</b>' +
        '<div class="tiny muted">' + U.egp(paysAmt) + ' · العميل بيقول إنه حوّل</div></div>' +
        '<span class="pill gold">راجع</span></div></div>' : '') +
      '<div class="sechead"><h2 class="h2">محتاج قرار</h2><button class="more" data-go="#/admin/orders">كل الطلبات</button></div>' +
      (pend.length ? '<div class="card pad">' + pend.slice(0, 4).map(function (o) {
        return '<div class="lrow" data-go="#/admin/order/' + o.id + '">' +
          '<span class="avatar">' + U.initials(o.customer.name) + '</span>' +
          '<span class="grow"><b>' + U.esc(o.customer.name) + '</b>' + demoT(o.demo) + '<span>' + U.esc(o.item.name) + '</span></span>' +
          '<span class="end num-m">' + U.egp(o.plan.monthly) + '</span><span class="tiny muted" style="white-space:nowrap"> × ' + U.ar(o.plan.months) + ' شهر</span></div>';
      }).join('') + '</div>' : '<div class="empty">' + U.ic('check') + 'مفيش طلبات مستنية.</div>') +

      '<div class="sechead"><h2 class="h2">مستحق الشهر</h2><button class="more" data-go="#/admin/collect">التحصيل</button></div>' +
      (dueNow.length ? '<div class="card pad">' + dueNow.slice(0, 4).map(function (x) {
        return '<div class="lrow" data-go="#/admin/order/' + x.o.id + '">' +
          '<span class="avatar">' + U.initials(x.o.customer.name) + '</span>' +
          '<span class="grow"><b>' + U.esc(x.o.customer.name) + '</b>' + demoT(x.o.demo) + '<span>قسط ' + U.ar(x.it.n) + ' · ' + U.dm(x.it.due) + '</span></span>' +
          '<span class="end">' + U.egp(x.it.amount) + '</span></div>';
      }).join('') + '</div>' : '<div class="empty">' + U.ic('calendar') + 'مفيش أقساط مستحقة الشهر ده.</div>') +

      (late.length ? '<div class="banner">' + U.ic('alert') + '<p>فيه ' + U.ar(late.length) + ' قسط متأخر بإجمالي ' + U.egp(lateAmt) + '. اتصل بالعميل قبل ما يتأخر أكتر.</p></div>' : '') +
      '</div>';

    App.shell('admin', '#/admin', html);
    var cd = U.qs('#clearDemo');
    if (cd) cd.addEventListener('click', function () {
      if (!w.confirm('هتمسح كل الطلبات والعملاء التجريبيين. متأكد؟')) return;
      DB.clearDemo(); U.toast('اتمسحت البيانات التجريبية'); App.render();
    });
    CUST.bindGo();
  }

  /* ================= الطلبات ================= */
  var ordFilter = 'all';
  function orders() {
    function paint() {
      var list = DB.orders().filter(function (o) {
        if (ordFilter === 'all') return true;
        if (ordFilter === 'pending') return o.status === 'new' || o.status === 'review';
        return o.status === ordFilter;
      });
      var box = U.qs('#olist');
      box.innerHTML = list.length ? list.map(function (o) {
        var st = C.orderStats(o);
        return '<div class="card pad" style="margin-bottom:10px" data-go="#/admin/order/' + o.id + '">' +
          '<div class="between"><div class="row" style="gap:9px"><span class="avatar">' + U.initials(o.customer.name) + '</span>' +
          '<div><b class="b" style="font-size:13.5px">' + U.esc(o.customer.name) + '</b>' + demoT(o.demo) +
          '<div class="tiny muted">' + U.esc(o.item.name) + '</div></div></div>' + pill(o.status) + '</div>' +
          '<div class="hr"></div>' +
          '<div class="between"><span class="tiny muted mono">' + o.code + ' · ' + U.dm(o.createdAt) + '</span>' +
          '<span class="b num-m">' + U.egp(o.plan.monthly) + '</span><span class="tiny muted" style="white-space:nowrap"> × ' + U.ar(o.plan.months) + ' شهر</span></div>' +
          (st.overdue ? '<div class="tiny" style="color:var(--bad);margin-top:4px">متأخر ' + U.ar(st.overdue) + ' قسط</div>' : '') +
          '</div>';
      }).join('') : '<div class="empty">' + U.ic('receipt') + 'مفيش طلبات في القسم ده.</div>';
      CUST.bindGo();
    }

    var html = '<div class="wrap" style="padding-top:14px">' +
      '<h1 class="h1">طلبات التقسيط</h1>' +
      '<div class="chips" style="margin:12px 0 14px">' +
      [['all', 'الكل'], ['pending', 'محتاجة قرار'], ['approved', 'موافق عليه'], ['rejected', 'مرفوض']].map(function (f) {
        return '<button class="chip' + (ordFilter === f[0] ? ' on' : '') + '" data-f="' + f[0] + '">' + f[1] + '</button>';
      }).join('') + '</div>' +
      '<div id="olist"></div></div>';

    App.shell('admin', '#/admin/orders', html);
    U.qsa('[data-f]').forEach(function (b) {
      b.addEventListener('click', function () {
        ordFilter = b.getAttribute('data-f');
        U.qsa('[data-f]').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        paint();
      });
    });
    paint();
  }

  /* ================= تفاصيل طلب ================= */
  function order(id) {
    var o = DB.order(id);
    if (!o) { App.go('#/admin/orders'); return; }
    var st = C.orderStats(o);
    var c = o.customer;

    var html = '<div class="wrap" style="padding-top:14px">' +
      '<div class="between"><div><h1 class="h1" style="font-size:19px">' + U.esc(c.name) + '</h1>' +
      '<p class="sub mono">' + o.code + ' · ' + U.d(o.createdAt) + '</p></div>' + pill(o.status) + '</div>' +

      '<div class="card pad" style="margin-top:12px">' +
      '<div class="row"><span class="avatar">' + U.initials(c.name) + '</span><div class="grow">' +
      '<b class="b">' + U.esc(c.job || '—') + '</b><span class="tiny muted">' + U.esc(c.employer || '') + '</span></div>' +
      '<span class="pill">' + U.esc(c.phone) + '</span></div>' +
      '<div class="hr"></div>' +
      '<div class="summary">' +
      '<div><dt>الرقم القومي</dt><b class="mono">' + U.esc(c.nid) + '</b></div>' +
      '<div><dt>المدينة</dt><b>' + U.esc(c.city) + '</b></div>' +
      '<div><dt>العنوان</dt><b style="max-width:60%">' + U.esc(c.address) + '</b></div>' +
      '<div><dt>الدخل الشهري</dt><b>' + U.egp(c.income) + '</b></div>' +
      '<div><dt>إجمالي الأقساط من الدخل</dt><b>' + U.ar(C.incomeShare(o.plan.monthly + DB.monthlyLoad(c.phone, o.id), c.income)) + '٪</b></div>' +
      '</div></div>' +

      '<div class="sechead"><h2 class="h2">الطلب</h2></div>' +
      '<div class="card pad">' +
      '<div class="row" style="margin-bottom:6px"><span class="avatar">' + U.ic('box') + '</span>' +
      '<div class="grow"><b class="b">' + U.esc(o.item.name) + '</b><span class="tiny muted">' + U.esc(o.item.brand) + '</span></div></div>' +
      '<div class="between" style="margin-bottom:10px"><span class="tiny muted">سعر الكاش</span>' +
      '<b class="b">' + U.egp(o.plan.cash) + '</b></div>' +
      '<div class="summary">' +
      '<div><dt>المقدم</dt><b>' + U.egp(o.plan.down) + ' (' + U.ar(o.plan.downPct) + '٪)</b></div>' +
      '<div><dt>المبلغ الممول</dt><b>' + U.egp(o.plan.financed) + '</b></div>' +
      '<div><dt>ربح البيع (' + U.ar(o.plan.rate) + '٪)</dt><b>' + U.egp(o.plan.profit) + '</b></div>' +
      '<div><dt>المطلوب تقسيطه</dt><b>' + U.egp(o.plan.payable) + '</b></div>' +
      '<div><dt>عدد الأقساط</dt><b>' + U.ar(o.plan.months) + ' شهر</b></div>' +
      '<div class="total"><dt>إجمالي سعر البيع</dt><b>' + U.egp(o.plan.total) + '</b></div>' +
      '<div class="total"><dt>القسط الشهري</dt><b>' + U.egp(o.plan.monthly) + (o.plan.lastAmount !== o.plan.monthly ? ' <span class="tiny muted">(الأخير ' + U.egp(o.plan.lastAmount) + ')</span>' : '') + '</b></div></div>' +
      C.checkLine(o.plan, C.verifyOrder(o)) +
      '</div>' +

      '<div class="sechead"><h2 class="h2">المستندات والضامن</h2></div>' +
      '<div class="card pad">' +
      ((o.docs || []).length ? o.docs.map(function (d) {
        return '<div class="lrow"><span class="ic">' + U.ic('file') + '</span><span class="grow"><b>' + U.esc(d.kind || d.name) + '</b><span>' + U.esc(d.name) + '</span></span><span class="pill ok">مرفوع</span></div>';
      }).join('') : '<div class="tiny muted">مفيش مستندات مرفوعة.</div>') +
      (o.guarantor ? '<div class="hr"></div><div class="tiny muted">الضامن</div><div class="row" style="margin-top:6px"><span class="avatar">' + U.initials(o.guarantor.name) + '</span>' +
        '<div class="grow"><b class="b">' + U.esc(o.guarantor.name) + '</b><span class="tiny muted">' + U.esc(o.guarantor.relation || '') + ' · ' + U.esc(o.guarantor.phone || '') + '</span></div></div>' : '') +
      '</div>';

    if (o.status === 'new' || o.status === 'review') {
      html += '<div class="sechead"><h2 class="h2">القرار</h2></div>' +
        '<div class="card pad">' +
        '<button class="btn" id="approve">' + U.ic('check') + 'موافقة وتوليد جدول الأقساط</button>' +
        '<button class="btn danger" id="reject" style="margin-top:8px">' + U.ic('x') + 'رفض الطلب</button>' +
        '<div class="hint">الموافقة بتعمل جدول أقساط تلقائيًا وتبعت إشعار للعميل.</div></div>';
    } else if (o.status === 'rejected') {
      html += '<div class="banner">' + U.ic('alert') + '<p>مرفوض' + (o.decision && o.decision.reason ? ': ' + U.esc(o.decision.reason) : '') + '</p></div>' +
        '<button class="btn ghost" id="approve">رجّع الطلب للمراجعة</button>';
    } else {
      html += '<div class="sechead"><h2 class="h2">جدول الأقساط</h2></div>' +
        '<div class="tiny muted" style="margin:-4px 0 8px">اتدفع ' + U.egp(st.paid) + ' من ' + U.egp(st.payable) + ' · ' + U.ar(st.paidCount) + ' من ' + U.ar(st.count) + ' قسط</div>' +
        '<div class="card pad"><table class="tbl"><thead><tr><th>#</th><th>الاستحقاق</th><th>المبلغ</th><th>الحالة</th><th></th></tr></thead><tbody>' +
        o.installments.map(function (it) {
          var late = isLate(it);
          return '<tr><td class="n">' + U.ar(it.n) + '</td><td>' + U.dm(it.due) + '</td><td class="n">' + U.num(it.amount) + '</td>' +
            '<td>' + (it.paidAt ? '<span class="pill ok">مدفوع</span>' : late ? '<span class="pill bad">متأخر</span>' : '<span class="pill grey">مستحق</span>') + '</td>' +
            '<td>' + (it.paidAt ? '<span class="tiny muted">' + U.dm(it.paidAt) + '</span>'
              : '<button class="btn xs" data-c="' + it.n + '">تحصيل</button>') + '</td></tr>';
        }).join('') + '</tbody></table></div>' +
        '<div class="card pad" style="margin-top:10px"><div class="summary">' +
        '<div><dt>المتبقي</dt><b>' + U.egp(st.remaining) + '</b></div>' +
        '<div><dt>متأخر</dt><b style="color:' + (st.overdue ? 'var(--bad)' : 'inherit') + '">' + U.ar(st.overdue) + ' قسط · ' + U.egp(st.overdueAmt) + '</b></div>' +
        '<div><dt>القسط الجاي</dt><b>' + (st.next ? U.d(st.next.due) : 'خلص') + '</b></div></div></div>';
    }
    html += '</div>';

    App.shell('admin', '#/admin/orders', html, { back: '#/admin/orders' });

    var ap = U.qs('#approve');
    if (ap) ap.addEventListener('click', function () {
      if (o.status === 'rejected') { DB.setStatus(o.id, 'review'); App.render(); return; }
      DB.decide(o.id, true, '', s().name);
      U.toast('اتوافق على الطلب واتعمل جدول الأقساط');
      App.render();
    });
    var rj = U.qs('#reject');
    if (rj) rj.addEventListener('click', function () { rejectSheet(o.id); });
    U.qsa('[data-c]').forEach(function (b) {
      b.addEventListener('click', function () { collectSheet(o.id, +b.getAttribute('data-c')); });
    });
  }

  function rejectSheet(id) {
    var reasons = ['إثبات الدخل مش كافي', 'مفيش ضامن', 'القسط أعلى من ٥٠٪ من الدخل', 'بيانات البطاقة مش واضحة', 'سجل تعثر سابق'];
    U.sheet('<h3>سبب الرفض</h3><p class="sub" style="margin-bottom:10px">العميل بيشوف السبب في طلبه.</p>' +
      '<div class="chips" id="rs">' + reasons.map(function (r) { return '<button class="chip" data-r="' + U.esc(r) + '">' + U.esc(r) + '</button>'; }).join('') + '</div>' +
      '<div class="field" style="margin-top:12px"><label>ملاحظة زيادة (اختياري)</label><input id="rnote" type="text" placeholder="مثال: يكلمنا بعد ما يجيب مفردات مرتب جديدة"></div>' +
      '<button class="btn danger" id="rdone" style="margin-top:6px">تأكيد الرفض</button>');
    var picked = '';
    U.qsa('#rs .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        picked = b.getAttribute('data-r');
        U.qsa('#rs .chip').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
      });
    });
    U.qs('#rdone').addEventListener('click', function () {
      var note = U.qs('#rnote').value.trim();
      var reason = [picked, note].filter(Boolean).join(' — ') || 'البيانات مش مكتملة';
      DB.decide(id, false, reason, s().name);
      U.closeSheet();
      U.toast('اترفض الطلب واتبلغ العميل');
      App.render();
    });
  }

  function collectSheet(id, n) {
    var o = DB.order(id);
    var it = o.installments.filter(function (x) { return x.n === n; })[0];
    U.sheet('<h3>تسجيل تحصيل</h3><p class="sub" style="margin-bottom:12px">' + U.esc(o.customer.name) + ' · قسط ' + U.ar(n) + ' · ' + U.egp(it.amount) + '</p>' +
      '<div class="tiny b" style="margin-bottom:6px">طريقة السداد</div>' +
      '<div class="chips" id="ms">' + ['كاش', 'فودافون كاش', 'إنستاباي', 'فيزا'].map(function (m, i) {
        return '<button class="chip' + (i === 0 ? ' on' : '') + '" data-m="' + m + '">' + m + '</button>';
      }).join('') + '</div>' +
      '<button class="btn" id="cdone" style="margin-top:14px">' + U.ic('check') + 'تأكيد التحصيل</button>');
    var method = 'كاش';
    U.qsa('#ms .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        method = b.getAttribute('data-m');
        U.qsa('#ms .chip').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
      });
    });
    U.qs('#cdone').addEventListener('click', function () {
      DB.collect(id, n, method);
      U.closeSheet();
      U.toast('اتسجل القسط ' + U.ar(n) + ' (' + method + ')');
      App.render();
    });
  }

  /* ================= المنتجات ================= */
  function products() {
    var list = DB.products();
    var html = '<div class="wrap" style="padding-top:14px">' +
      '<div class="between"><h1 class="h1">المنتجات والمخزون</h1>' +
      '<button class="btn sm" id="addP">' + U.ic('plus') + 'منتج</button></div>' +
      '<div class="card pad" style="margin-top:12px">' + list.map(function (p) {
        var m = C.plan(p.price, S().minDownPct, 12);
        return '<div class="lrow"><span class="ic" style="background:#F1EEE6;padding:0;overflow:hidden">' + U.artSVG(p.art, p.tone) + '</span>' +
          '<span class="grow"><b>' + U.esc(p.name) + '</b><span>' + U.egp(p.price) + ' · قسط ' + U.egp(m.monthly) + '</span></span>' +
          '<span class="end"><span class="pill ' + (p.stock <= 3 ? 'warn' : 'grey') + '">' + U.ar(p.stock) + ' قطعة</span></span>' +
          '<button class="btn xs ghost" data-edit="' + p.id + '">تعديل</button></div>';
      }).join('') + '</div>' +
      '<div class="hint" style="margin-top:10px">المخزون بيقل تلقائيًا مع كل طلب جديد.</div></div>';
    App.shell('admin', '#/admin/products', html, { back: '#/admin/more' });
    U.qs('#addP').addEventListener('click', function () { productSheet(null); });
    U.qsa('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () { productSheet(DB.product(b.getAttribute('data-edit'))); });
    });
  }

  function productSheet(p) {
    var isNew = !p;
    p = p || { name: '', brand: '', price: '', stock: 1, cat: 'appliances', art: 'box', tone: 0, specs: [] };
    U.sheet('<h3>' + (isNew ? 'منتج جديد' : 'تعديل منتج') + '</h3>' +
      '<div class="field"><label>اسم المنتج</label><input id="p_name" type="text" value="' + U.esc(p.name) + '"></div>' +
      '<div class="inline-fields">' +
      '<div class="field"><label>الماركة</label><input id="p_brand" type="text" value="' + U.esc(p.brand) + '"></div>' +
      '<div class="field"><label>القسم</label><select id="p_cat">' + w.SIRAJ.CATS.map(function (c) {
        return '<option value="' + c.id + '"' + (c.id === p.cat ? ' selected' : '') + '>' + c.name + '</option>';
      }).join('') + '</select></div></div>' +
      '<div class="inline-fields">' +
      '<div class="field"><label>السعر كاش</label><input id="p_price" type="tel" inputmode="numeric" value="' + (p.price || '') + '"></div>' +
      '<div class="field"><label>المخزون</label><input id="p_stock" type="tel" inputmode="numeric" size="4" style="width:88px" value="' + (p.stock || 0) + '"></div></div>' +
      '<button class="btn" id="p_done">' + (isNew ? 'إضافة' : 'حفظ') + '</button>' +
      (!isNew ? '<button class="btn danger" id="p_del" style="margin-top:8px">حذف المنتج</button>' : ''));
    U.qs('#p_done').addEventListener('click', function () {
      var data = {
        name: U.qs('#p_name').value.trim(), brand: U.qs('#p_brand').value.trim(),
        cat: U.qs('#p_cat').value, price: +U.qs('#p_price').value.replace(/\D/g, ''),
        stock: +U.qs('#p_stock').value.replace(/\D/g, '')
      };
      if (!data.name || !data.price) return U.toast('الاسم والسعر مطلوبين');
      if (isNew) {
        data.art = { appliances: 'fridge', electronics: 'tv', carpets: 'carpet', bedding: 'bed' }[data.cat] || 'box';
        data.tone = Math.floor(Math.random() * 5);
        data.specs = [];
        DB.addProduct(data);
      } else {
        DB.updateProduct(p.id, data);
      }
      U.closeSheet(); U.toast('اتحفظ'); App.render();
    });
    if (!isNew) U.qs('#p_del').addEventListener('click', function () {
      DB.removeProduct(p.id); U.closeSheet(); U.toast('اتحذف'); App.render();
    });
  }

  /* ================= العملاء ================= */
  function customers() {
    var list = DB.customers();
    var html = '<div class="wrap" style="padding-top:14px">' +
      '<h1 class="h1">العملاء</h1><p class="sub">' + U.ar(list.length) + ' عميل عندهم طلبات</p>' +
      '<div class="card pad" style="margin-top:12px">' + (list.length ? list.map(function (c) {
        return '<div class="lrow" data-go="#/admin/customer/' + encodeURIComponent(c.phone) + '">' +
          '<span class="avatar">' + U.initials(c.name) + '</span>' +
          '<span class="grow"><b>' + U.esc(c.name) + '</b>' + demoT(c.demo) + '<span>' + U.esc(c.phone) + ' · ' + U.esc(c.city || '') + '</span></span>' +
          '<span class="end">' + U.egp(c.financed) + (c.overdue ? '<span class="tiny" style="color:var(--bad)">متأخر ' + U.ar(c.overdue) + '</span>' : '') + '</span></div>';
      }).join('') : '<div class="empty">' + U.ic('users') + 'مفيش عملاء بعد.</div>') + '</div></div>';
    App.shell('admin', '#/admin/customers', html, { back: '#/admin/more' });
    CUST.bindGo();
  }

  function customer(phoneRaw) {
    var phone = decodeURIComponent(phoneRaw || '');
    var list = DB.ordersByPhone(phone);
    if (!list.length) { App.go('#/admin/customers'); return; }
    var c = list[0].customer;
    var financed = list.reduce(function (a, o) { return a + (o.plan ? o.plan.total : 0); }, 0);
    var paid = 0, late = 0;
    list.forEach(function (o) { var st = C.orderStats(o); paid += st.paid; late += st.overdue; });
    var html = '<div class="wrap" style="padding-top:14px">' +
      '<div class="row" style="gap:11px"><span class="avatar" style="width:52px;height:52px;font-size:18px">' + U.initials(c.name) + '</span>' +
      '<div class="grow"><h1 class="h1" style="font-size:18px">' + U.esc(c.name) + '</h1>' +
      '<p class="sub">' + U.esc(c.job || '') + ' · ' + U.esc(c.phone) + '</p></div></div>' +
      '<div class="kpis" style="margin-top:12px">' +
      '<div class="kpi"><span>إجمالي التعاقدات</span><b>' + U.egp(financed) + '</b></div>' +
      '<div class="kpi"><span>اتدفع</span><b>' + U.egp(paid) + '</b></div>' +
      '<div class="kpi ' + (late ? 'bad' : '') + '"><span>أقساط متأخرة</span><b>' + U.ar(late) + '</b></div>' +
      '<div class="kpi"><span>عدد الطلبات</span><b>' + U.ar(list.length) + '</b></div></div>' +
      '<div class="sechead"><h2 class="h2">الطلبات</h2></div>' +
      list.map(function (o) {
        var st = C.orderStats(o);
        return '<div class="card pad" style="margin-bottom:10px" data-go="#/admin/order/' + o.id + '">' +
          '<div class="between"><div><b class="b" style="font-size:13.5px">' + U.esc(o.item.name) + '</b>' +
          '<div class="tiny muted mono">' + o.code + ' · ' + U.dm(o.createdAt) + '</div></div>' + pill(o.status) + '</div>' +
          '<div class="hr"></div><div class="between"><span class="tiny muted">' + U.egp(o.plan.monthly) + ' × ' + U.ar(o.plan.months) + '</span>' +
          '<span class="tiny">اتدفع ' + U.egp(st.paid) + ' / ' + U.egp(st.payable) + '</span></div></div>';
      }).join('') + '</div>';
    App.shell('admin', '#/admin/customers', html, { back: '#/admin/customers' });
    CUST.bindGo();
  }

  /* ================= التحصيل ================= */
  var colMonth = null;
  function collect() {
    var inst = allInst();
    var months = {};
    inst.forEach(function (x) { months[U.monthKey(x.it.due)] = true; });
    var allKeys = Object.keys(months).sort(function (a, b) {
      var pa = a.split('-').map(Number), pb = b.split('-').map(Number);
      return (pa[0] * 100 + pa[1]) - (pb[0] * 100 + pb[1]);
    });
    var cur = U.monthKey(U.todayISO());
    var ci = allKeys.indexOf(cur);
    var from = ci >= 0 ? Math.max(0, ci - 1) : 0;
    var keys = allKeys.slice(from, from + 6);
    if (!colMonth || keys.indexOf(colMonth) < 0) colMonth = keys.indexOf(cur) >= 0 ? cur : (keys[0] || cur);

    var rows = inst.filter(function (x) { return U.monthKey(x.it.due) === colMonth || (isLate(x.it) && !x.it.paidAt); });
    var totalDue = rows.filter(function (x) { return !x.it.paidAt; }).reduce(function (a, x) { return a + x.it.amount; }, 0);
    var totalPaid = rows.filter(function (x) { return x.it.paidAt; }).reduce(function (a, x) { return a + x.it.amount; }, 0);

    var html = '<div class="wrap" style="padding-top:14px">' +
      '<h1 class="h1">التحصيل</h1><p class="sub">أقساط ' + U.monthLabel(colMonth) + ' + أي متأخرات</p>' +
      '<div class="kpis" style="margin-top:12px">' +
      '<div class="kpi deep"><span>مطلوب تحصيله</span><b>' + U.egp(totalDue) + '</b></div>' +
      '<div class="kpi"><span>اتحصل</span><b>' + U.egp(totalPaid) + '</b></div></div>' +
      '<div class="chips" style="margin:12px 0 10px;overflow:auto">' + keys.slice(0, 6).map(function (k) {
        return '<button class="chip' + (k === colMonth ? ' on' : '') + '" data-m="' + k + '">' + U.monthLabel(k) + '</button>';
      }).join('') + '</div>' +
      '<div class="card pad">' + (rows.length ? rows.map(function (x) {
        var late = isLate(x.it);
        return '<div class="lrow">' +
          '<span class="avatar">' + U.initials(x.o.customer.name) + '</span>' +
          '<span class="grow"><b>' + U.esc(x.o.customer.name) + '</b>' +
          '<span>قسط ' + U.ar(x.it.n) + ' · ' + U.dm(x.it.due) + (late ? ' · متأخر ' + U.ar(U.daysBetween(x.it.due, U.todayISO())) + ' يوم' : '') + '</span></span>' +
          '<span class="end">' + U.egp(x.it.amount) + '</span>' +
          (x.it.paidAt ? '<span class="pill ok">مدفوع</span>'
            : '<button class="btn xs" data-c="' + x.o.id + '|' + x.it.n + '">تحصيل</button>') + '</div>';
      }).join('') : '<div class="empty">' + U.ic('cash') + 'مفيش أقساط في الشهر ده.</div>') + '</div>' +
      '<div class="hint" style="margin-top:10px">التحصيل بيسجل الحركة على طول ويبعت إشعار للعميل.</div></div>';

    App.shell('admin', '#/admin/collect', html);
    U.qsa('[data-m]').forEach(function (b) {
      b.addEventListener('click', function () { colMonth = b.getAttribute('data-m'); App.render(); });
    });
    U.qsa('[data-c]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-c').split('|');
        collectSheet(p[0], +p[1]);
      });
    });
  }

  /* ================= التقارير ================= */
  function reports() {
    if (!isMgr()) { return lock('التقارير للمدير بس'); }
    var orders = DB.orders().filter(function (o) { return o.status === 'approved'; });
    var inst = allInst();
    var totalSales = orders.reduce(function (a, o) { return a + o.plan.total; }, 0);
    var profit = orders.reduce(function (a, o) { return a + o.plan.totalProfit; }, 0);
    var paid = inst.filter(function (x) { return x.it.paidAt; }).reduce(function (a, x) { return a + x.it.amount; }, 0);
    var lateAmt = inst.filter(function (x) { return isLate(x.it); }).reduce(function (a, x) { return a + x.it.amount; }, 0);
    var dueAll = inst.reduce(function (a, x) { return a + x.it.amount; }, 0);
    var rate = dueAll ? Math.round(paid / dueAll * 100) : 0;

    var byCat = {};
    orders.forEach(function (o) {
      var k = o.item.cat || 'other';
      byCat[k] = (byCat[k] || 0) + o.plan.total;
    });
    var maxCat = Math.max.apply(null, Object.keys(byCat).map(function (k) { return byCat[k]; }).concat([1]));
    var catName = {};
    w.SIRAJ.CATS.forEach(function (c) { catName[c.id] = c.name; });

    var topMap = {};
    orders.forEach(function (o) {
      var k = o.customer.phone;
      if (!topMap[k]) topMap[k] = { name: o.customer.name, financed: 0 };
      topMap[k].financed += o.plan.total;
    });
    var top = Object.keys(topMap).map(function (k) { return topMap[k]; })
      .sort(function (a, b) { return b.financed - a.financed; }).slice(0, 5);
    var maxTop = top.length ? top[0].financed : 1;

    var html = '<div class="wrap" style="padding-top:14px">' +
      '<h1 class="h1">التقارير</h1><p class="sub">أرقام التعاقدات والتحصيل</p>' +
      '<div class="kpis" style="margin-top:12px">' +
      '<div class="kpi deep"><span>إجمالي التعاقدات</span><b>' + U.egp(totalSales) + '</b><small>' + U.ar(orders.length) + ' عقد</small></div>' +
      '<div class="kpi"><span>ربح المرابحة المتوقع</span><b>' + U.egp(profit) + '</b><small>على مدى العقود</small></div>' +
      '<div class="kpi"><span>محصل فعلي</span><b>' + U.egp(paid) + '</b><small>نسبة التحصيل ' + U.ar(rate) + '٪</small></div>' +
      '<div class="kpi ' + (lateAmt ? 'bad' : '') + '"><span>متأخرات</span><b>' + U.egp(lateAmt) + '</b><small>محتاجة متابعة</small></div></div>' +

      '<div class="sechead"><h2 class="h2">المبيعات حسب القسم</h2></div>' +
      '<div class="card pad"><div class="bars">' + Object.keys(byCat).map(function (k) {
        return '<div class="bar"><span>' + U.esc(catName[k] || 'تاني') + '</span>' +
          '<span class="track"><i class="fill" style="width:' + Math.round(byCat[k] / maxCat * 100) + '%"></i></span>' +
          '<b>' + U.num(byCat[k]) + '</b></div>';
      }).join('') + '</div></div>' +

      '<div class="sechead"><h2 class="h2">أكبر العملاء</h2></div>' +
      '<div class="card pad"><div class="bars">' + top.map(function (c) {
        return '<div class="bar"><span>' + U.esc(c.name.split(' ')[0]) + '</span>' +
          '<span class="track"><i class="fill gold" style="width:' + Math.round(c.financed / maxTop * 100) + '%"></i></span>' +
          '<b>' + U.num(c.financed) + '</b></div>';
      }).join('') + '</div></div>' +
      '<div class="hint" style="margin-top:10px">الأرقام محسوبة من الطلبات المتوافق عليها بس.</div></div>';
    App.shell('admin', '#/admin/more', html, { back: '#/admin/more' });
  }

  function lock(msg) {
    var html = '<div class="wrap" style="padding-top:40px">' +
      '<div class="empty">' + U.ic('lock') + '<b class="b" style="display:block;color:var(--ink);font-size:15px">' + U.esc(msg) + '</b>' +
      '<div style="margin-top:6px">ادخل بصلاحية مدير عشان تشوفها.</div></div></div>';
    App.shell('admin', '#/admin/more', html, { back: '#/admin/more' });
  }

  /* ================= الإعدادات ================= */
  function settings() {
    if (!isMgr()) { return lock('الإعدادات للمدير بس'); }
    var st = S();
    var html = '<div class="wrap" style="padding-top:14px">' +
      '<h1 class="h1">إعدادات التقسيط</h1><p class="sub">خطط المرابحة ونسب المقدم</p>' +
      '<div class="card pad" style="margin-top:12px">' +
      '<table class="tbl"><thead><tr><th>الشهور</th><th>نسبة الربح</th></tr></thead><tbody>' +
      st.plans.map(function (p, i) {
        return '<tr><td class="n">' + U.ar(p.months) + '</td><td><input class="num fit" style="width:76px" data-plan="' + i + '" type="tel" inputmode="numeric" value="' + p.rate + '"> ٪</td></tr>';
      }).join('') + '</tbody></table></div>' +

      '<div class="card pad" style="margin-top:10px">' +
      '<div class="inline-fields">' +
      '<div class="field"><label>أقل مقدم ٪</label><input id="s_min" class="num fit" style="width:80px" type="tel" inputmode="numeric" value="' + st.minDownPct + '"></div>' +
      '<div class="field"><label>أقصى قسط من الدخل ٪</label><input id="s_inc" class="num fit" style="width:80px" type="tel" inputmode="numeric" value="' + st.maxIncomeShare + '"></div></div>' +
      '<div class="field"><label>سياسة التأخير</label><textarea id="s_late">' + U.esc(st.latePolicy) + '</textarea></div>' +
      '<button class="btn" id="s_save">حفظ الإعدادات</button></div>' +

      '<div class="sechead"><h2 class="h2">الصلاحيات</h2></div>' +
      '<div class="card pad small">' +
      '<div class="stat-line"><span>عميل</span><b>يتفرج، يقدّم طلب، يتابع أقساطه</b></div>' +
      '<div class="stat-line"><span>موظف</span><b>الطلبات والعملاء والتحصيل والمخزون</b></div>' +
      '<div class="stat-line"><span>مدير</span><b>كل حاجة + خطط التقسيط والتقارير</b></div></div>' +

      '<div class="sechead"><h2 class="h2">البيانات التجريبية</h2></div>' +
      '<div class="card pad"><div class="tiny muted" style="margin-bottom:10px">ده بيمسح كل الطلبات اللي عملتها ويرجّع بيانات العرض الأصلية.</div>' +
      '<button class="btn danger" id="s_reset">تصفير البيانات</button></div>' +
      '</div>';
    App.shell('admin', '#/admin/more', html, { back: '#/admin/more' });
    U.qs('#s_save').addEventListener('click', function () {
      var st2 = DB.settings();
      U.qsa('[data-plan]').forEach(function (inp) {
        var i = +inp.getAttribute('data-plan');
        st2.plans[i].rate = +inp.value.replace(/\D/g, '');
      });
      st2.minDownPct = +U.qs('#s_min').value.replace(/\D/g, '');
      st2.maxIncomeShare = +U.qs('#s_inc').value.replace(/\D/g, '');
      st2.latePolicy = U.qs('#s_late').value.trim();
      DB.save();
      U.toast('اتحفظت الإعدادات');
    });
    U.qs('#s_reset').addEventListener('click', function () {
      DB.reset(); U.toast('رجعت البيانات التجريبية'); App.go('#/admin');
    });
  }

  /* ================= المزيد ================= */
  function more() {
    var items = [
      ['#/admin/products', 'box', 'المنتجات والمخزون', U.ar(DB.products().length) + ' منتج'],
      ['#/admin/customers', 'users', 'العملاء', U.ar(DB.customers().length) + ' عميل'],
      ['#/admin/reports', 'chart', 'التقارير', 'مبيعات وتحصيل'],
      ['#/admin/settings', 'settings', 'إعدادات التقسيط', 'خطط المرابحة والمقدم']
    ];
    var html = '<div class="wrap" style="padding-top:14px">' +
      '<h1 class="h1">المزيد</h1>' +
      '<div class="card pad" style="margin-top:12px">' + items.map(function (it) {
        return '<div class="lrow" data-go="' + it[0] + '"><span class="ic">' + U.ic(it[1]) + '</span>' +
          '<span class="grow"><b>' + it[2] + '</b><span>' + it[3] + '</span></span><span class="muted">' + U.ic('chev') + '</span></div>';
      }).join('') + '</div>' +
      '<div class="card pad" style="margin-top:10px"><div class="between">' +
      '<div><b class="b">' + U.esc(s().name) + '</b><div class="tiny muted">' + (isMgr() ? 'مدير' : 'موظف') + '</div></div>' +
      '<button class="btn sm ghost" id="out">خروج</button></div></div>' +
      '<div class="hint" style="margin-top:10px">نسخة تجريبية — الدخول بالأدوار بدون كلمة سر لحد ما نركّب الحسابات.</div>' +
      '</div>';
    App.shell('admin', '#/admin/more', html);
    CUST.bindGo();
    U.qs('#out').addEventListener('click', function () {
      DB.setSession(null);
      App.go('#/');
    });
  }

  w.ADM = {
    dash: dash, orders: orders, order: order, products: products, customers: customers,
    customer: customer, collect: collect, reports: reports, settings: settings, more: more
  };
})(window);
