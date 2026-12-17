/* أولاد رحيل — لوحة المدير: كلمة السر، العملاء والأكواد، العقود، مراجعة المدفوعات، الإعدادات */
(function (w) {
  'use strict';
  var U = w.U, DB = w.DB, C = w.CALC, CUST = w.CUST;
  var App = {
    go: function (h) { w.App.go(h); },
    render: function () { w.App.render(); },
    shell: function () { return w.App.shell.apply(w.App, arguments); }
  };
  function S() { return DB.settings(); }
  function s() { return DB.session() || {}; }
  function mgr() { return S().adminName || 'محمد جمال'; }
  function by() { return mgr() + ' (مدير)'; }
  function num(id) { return (U.qs(id) && U.qs(id).value || '').replace(/\D/g, ''); }

  /* ================= دخول الإدارة ================= */
  function login() {
    var st = S();
    var html = '<div class="gate">' +
      '<img class="gatelogo" src="./assets/img/icon-512.png" alt="' + U.esc(st.shop) + '">' +
      '<h1>' + U.esc(st.shop) + '</h1>' +
      '<p>لوحة الإدارة · دخول بكلمة السر</p>' +
      '<div class="card pad" style="margin-top:8px;width:100%">' +
      '<div class="fld"><input id="apass" type="password" placeholder="كلمة السر" autocomplete="current-password"></div>' +
      '<button class="btn" id="ago">' + U.ic('lock') + 'دخول</button>' +
      '<div class="hint">لوحة الإدارة فيها المنتجات والعملاء والعقود والتحصيل والإعدادات.</div></div>' +
      '<div class="inline-fields" style="margin-top:4px"><button class="btn ghost" data-go="#/">رجوع للمتجر</button>' +
      '<button class="btn ghost" data-go="#/enter">دخول العميل</button></div></div>';
    App.shell('shop', '', html, { nav: false });
    function go() {
      var v = (U.qs('#apass').value || '').trim();
      if (v !== String(S().adminPass || '1234')) return U.toast('كلمة السر غلط');
      DB.setSession({ role: 'manager', name: by() });
      App.go(String(S().adminPass) === '1234' ? '#/admin/setpass' : '#/admin');
    }
    U.qs('#ago').addEventListener('click', go);
    U.qs('#apass').addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    CUST.bindGo();
  }

  /* ================= تغيير كلمة السر (أول دخول) ================= */
  function setpass() {
    var first = String(S().adminPass || '') === '1234';
    var html = '<div class="wrap" style="padding-top:22px">' +
      '<h1 class="h1">' + (first ? 'غيّر كلمة السر الأول' : 'كلمة سر جديدة') + '</h1>' +
      '<p class="sub">' + (first ? 'اللوحة دلوقتي على كلمة السر الافتراضية. لازم تحط كلمة سر بتاعتك قبل ما تكمل.' : 'اختار كلمة سر قوية تعرفها انت بس.') + '</p>' +
      '<div class="card pad" style="margin-top:12px">' +
      '<div class="field"><label>كلمة السر الجديدة</label><input id="np1" type="text" placeholder="٤ حروف أو أرقام على الأقل"></div>' +
      '<div class="field"><label>تأكيد كلمة السر</label><input id="np2" type="text" placeholder="اكتبها تاني"></div>' +
      '<button class="btn" id="np_ok">' + U.ic('lock') + 'حفظ كلمة السر</button>' +
      '<div class="hint">بعد كده مفيش حد هيعرف يدخل اللوحة غيرك. لو نسيتها، لازم حد يفتح الموقع من الجهاز اللي فيه البيانات.</div></div></div>';
    App.shell('admin', '#/admin/more', html, { nav: false });
    U.qs('#np_ok').addEventListener('click', function () {
      var a = (U.qs('#np1').value || '').trim(), b = (U.qs('#np2').value || '').trim();
      if (a.length < 4) return U.toast('كلمة السر قصيرة');
      if (a === '1234') return U.toast('مينفعش تستخدم 1234');
      if (a !== b) return U.toast('الكلمتين مش زي بعض');
      DB.saveSettings({ adminPass: a });
      U.toast('اتحفظت كلمة السر');
      App.go('#/admin');
    });
  }

  /* ================= مراجعة المدفوعات ================= */
  function payCard(p) {
    var o = DB.order(p.orderId) || { code: '—', customer: {} };
    var cust = DB.customer(p.customerId) || DB.customerByPhone(o.customer && o.customer.phone) || {};
    var nm = cust.name || (o.customer && o.customer.name) || '';
    var it = (o.installments || []).filter(function (x) { return x.n === p.n; })[0];
    var due = it ? +it.amount : 0;
    var short = due - (+p.amount || 0);
    return '<div class="card pad" style="margin-bottom:10px">' +
      '<div class="between"><div class="row" style="gap:9px"><span class="avatar">' + U.initials(nm) + '</span>' +
      '<div><b class="b" style="font-size:13.5px">' + U.esc(nm) + (p.demo ? ' <span class="pill demo">تجريبي</span>' : '') + '</b>' +
      '<div class="tiny muted">عقد ' + U.esc(o.code) + ' · قسط ' + U.ar(p.n) + ' · ' + U.dm(p.at) + '</div></div></div>' +
      '<b class="b num-b" style="font-size:19px">' + U.egp(p.amount) + '</b></div>' +
      (short > 0
        ? '<div class="warnbox">' + U.ic('alert') + '<span>المبلغ المحوّل <b>' + U.egp(p.amount) + '</b> أقل من القسط <b>' + U.egp(due) + '</b> بـ<b>' + U.egp(short) + '</b></span></div>'
        : (short < 0 ? '<div class="warnbox">' + U.ic('info') + '<span>المبلغ أكبر من القسط بـ' + U.egp(-short) + '</span></div>' : '')) +
      (p.img
        ? '<img class="payimg" src="' + p.img + '" data-img="' + p.id + '" alt="إثبات التحويل">'
        : '<div class="hint" style="margin-top:8px">مفيش صورة مرفقة</div>') +
      '<div class="row" style="gap:8px;margin-top:8px">' +
      '<button class="btn sm" data-ok="' + p.id + '">' + U.ic('check') + 'تأكيد الاستلام</button>' +
      '<button class="btn sm danger" data-no="' + p.id + '">' + U.ic('x') + 'رفض</button></div></div>';
  }

  function payments() {
    var pend = DB.payments('pending');
    var done = DB.payments().filter(function (p) { return p.status !== 'pending'; }).slice(0, 8);
    var html = '<div class="wrap" style="padding-top:14px">' +
      '<h1 class="h1">مراجعة المدفوعات</h1>' +
      '<p class="sub">' + U.ar(pend.length) + ' تحويل مستني تأكيد · التعليم من الإدارة بس</p>' +
      (pend.length ? pend.map(payCard).join('') : '<div class="empty">' + U.ic('check') + 'مفيش تحويلات مستنية مراجعة.</div>') +
      (done.length ? '<div class="sechead"><h2 class="h2">آخر القرارات</h2></div><div class="card pad">' +
        done.map(function (p) {
          var o = DB.order(p.orderId) || { code: '—' };
          var cust = DB.customer(p.customerId) || {};
          return '<div class="lrow"><span class="ic">' + U.ic(p.status === 'approved' ? 'check' : 'x') + '</span>' +
            '<span class="grow"><b>' + U.esc(cust.name || '') + '</b><span>قسط ' + U.ar(p.n) + ' · عقد ' + U.esc(o.code) + ' · ' + U.dm(p.decidedAt || p.at) + '</span></span>' +
            '<span class="end num-m">' + U.egp(p.amount) + ' <span class="pill ' + (p.status === 'approved' ? 'ok' : 'bad') + '">' +
            (p.status === 'approved' ? 'اتأكد' : 'مرفوض') + '</span></span></div>';
        }).join('') + '</div>' : '') +
      '</div>';
    App.shell('admin', '#/admin/collect', html);
    U.qsa('[data-ok]').forEach(function (b) {
      b.addEventListener('click', function () {
        DB.decidePayment(b.getAttribute('data-ok'), true, '', by());
        U.toast('اتأكد التحويل وتعليم القسط');
        App.render();
      });
    });
    U.qsa('[data-no]').forEach(function (b) {
      b.addEventListener('click', function () { rejectPay(b.getAttribute('data-no')); });
    });
    U.qsa('[data-img]').forEach(function (im) {
      im.addEventListener('click', function () {
        var p = DB.payments().filter(function (x) { return x.id === im.getAttribute('data-img'); })[0];
        if (p && p.img) U.sheet('<h3>إثبات التحويل</h3><img class="payfull" src="' + p.img + '" alt="إثبات التحويل">' +
          '<div class="muted" style="margin-top:8px;font-size:13px"><span class="num-b">' + U.egp(p.amount) + '</span> · قسط ' + U.ar(p.n) + '</div>');
      });
    });
  }

  function rejectPay(id) {
    var reasons = ['الصورة مش واضحة', 'المبلغ مش مطابق للقسط', 'التحويل لرقم تاني', 'مفيش تحويل وصل فعلاً'];
    U.sheet('<h3>سبب رفض التحويل</h3><p class="sub" style="margin-bottom:10px">العميل بيشوف السبب في طلبه.</p>' +
      '<div class="chips" id="pr">' + reasons.map(function (r) {
        return '<button class="chip" data-r="' + U.esc(r) + '">' + U.esc(r) + '</button>';
      }).join('') + '</div>' +
      '<div class="field" style="margin-top:12px"><label>ملاحظة (اختياري)</label><input id="pnote" type="text" placeholder="مثال: حوّل على رقم غلط"></div>' +
      '<button class="btn danger" id="pdone" style="margin-top:6px">تأكيد الرفض</button>');
    var picked = '';
    U.qsa('#pr .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        picked = b.getAttribute('data-r');
        U.qsa('#pr .chip').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
      });
    });
    U.qs('#pdone').addEventListener('click', function () {
      var note = [picked, (U.qs('#pnote').value || '').trim()].filter(Boolean).join(' — ') || 'التحويل مش واضح';
      DB.decidePayment(id, false, note, by());
      U.closeSheet();
      U.toast('اترفض التحويل واتبلغ العميل');
      App.render();
    });
  }

  /* ================= العملاء والأكواد ================= */
  function customers() {
    var list = DB.customersList();
    var html = '<div class="wrap" style="padding-top:14px">' +
      '<div class="between"><h1 class="h1">العملاء</h1>' +
      '<button class="btn sm" id="addC">' + U.ic('plus') + 'عميل</button></div>' +
      '<p class="sub">' + U.ar(list.length) + ' عميل · كل عميل له كود دخول ٦ أرقام</p>' +
      '<div class="card pad" style="margin-top:12px">' + (list.length ? list.map(function (c) {
        var os = DB.custOrders(c.id);
        var financed = os.reduce(function (a, o) { return a + ((o.plan && o.plan.total) || 0); }, 0);
        return '<div class="lrow" data-go="#/admin/customer/' + c.id + '">' +
          '<span class="avatar">' + U.initials(c.name) + '</span>' +
          '<span class="grow"><b>' + U.esc(c.name) + '</b><span class="mono">' + U.esc(c.phone) + ' · كود ' + U.esc(c.code) + '</span></span>' +
          '<span class="end">' + U.egp(financed) + '<span class="tiny muted">' + U.ar(os.length) + ' عقد</span></span></div>';
      }).join('') : '<div class="empty">' + U.ic('users') + 'مفيش عملاء بعد.</div>') + '</div>' +
      '<div class="hint" style="margin-top:10px">العميل بيدخل بكوده ويشوف أقساطه، والمدير بس هو اللي بيعلم الشهور.</div></div>';
    App.shell('admin', '#/admin/customers', html, { back: '#/admin/more' });
    U.qs('#addC').addEventListener('click', function () { customerSheet(null); });
    CUST.bindGo();
  }

  function customerSheet(c) {
    var isNew = !c;
    c = c || { name: '', phone: '', city: 'الزقازيق', income: '', code: DB.newCode() };
    U.sheet('<h3>' + (isNew ? 'عميل جديد' : 'تعديل عميل') + '</h3>' +
      '<div class="field"><label>الاسم</label><input id="c_name" type="text" value="' + U.esc(c.name) + '"></div>' +
      '<div class="inline-fields">' +
      '<div class="field"><label>الموبايل</label><input id="c_phone" type="tel" inputmode="numeric" maxlength="11" value="' + U.esc(c.phone) + '"></div>' +
      '<div class="field"><label>المدينة</label><input id="c_city" type="text" value="' + U.esc(c.city || '') + '"></div></div>' +
      '<div class="inline-fields">' +
      '<div class="field"><label>الدخل الشهري</label><input id="c_income" type="tel" inputmode="numeric" value="' + (c.income || '') + '"></div>' +
      '<div class="field"><label>كود الدخول</label><input id="c_code" class="mono" type="tel" inputmode="numeric" maxlength="6" value="' + U.esc(c.code) + '"></div></div>' +
      '<button class="btn" id="c_save">' + (isNew ? 'إضافة العميل' : 'حفظ') + '</button>' +
      (!isNew ? '<button class="btn danger" id="c_del" style="margin-top:8px">حذف العميل</button>' : ''));
    U.qs('#c_save').addEventListener('click', function () {
      var data = {
        name: (U.qs('#c_name').value || '').trim(),
        phone: num('#c_phone'),
        city: (U.qs('#c_city').value || '').trim(),
        income: +num('#c_income') || 0,
        code: num('#c_code')
      };
      if (!data.name || data.phone.length < 11) return U.toast('الاسم والموبايل مطلوبين');
      if (String(data.code).length !== 6) return U.toast('الكود لازم ٦ أرقام');
      var dup = DB.customerByCode(data.code);
      if (dup && dup.id !== c.id) return U.toast('الكود ده مستخدم عند عميل تاني');
      var saved = isNew ? DB.addCustomer(data) : DB.updateCustomer(c.id, data);
      U.closeSheet();
      U.toast(isNew ? 'اتضاف العميل بكود ' + U.esc(data.code) : 'اتحفظ');
      App.go('#/admin/customer/' + saved.id);
    });
    if (!isNew) U.qs('#c_del').addEventListener('click', function () {
      DB.removeCustomer(c.id);
      U.closeSheet(); U.toast('اتحذف العميل'); App.go('#/admin/customers');
    });
  }

  function customer(id) {
    var c = DB.customer(id);
    if (!c) { App.go('#/admin/customers'); return; }
    var os = DB.custOrders(c.id);
    var financed = 0, paid = 0, late = 0;
    os.forEach(function (o) {
      financed += (o.plan && o.plan.total) || 0;
      var st = C.orderStats(o);
      paid += st.paid; late += st.overdue;
    });
    var html = '<div class="wrap" style="padding-top:14px">' +
      '<div class="row" style="gap:11px"><span class="avatar" style="width:52px;height:52px;font-size:18px">' + U.initials(c.name) + '</span>' +
      '<div class="grow"><h1 class="h1" style="font-size:18px">' + U.esc(c.name) + '</h1>' +
      '<p class="sub mono">' + U.esc(c.phone) + ' · ' + U.esc(c.city || '') + '</p></div>' +
      '<button class="btn xs ghost" id="editC">تعديل</button></div>' +

      '<div class="codebox"><div><span class="tiny muted" style="display:block">كود دخول العميل</span>' +
      '<b class="mono">' + U.esc(c.code) + '</b></div>' +
      '<div class="row" style="gap:6px"><button class="btn xs ghost" id="copyCode">نسخ</button>' +
      '<button class="btn xs ghost" id="newCode">كود جديد</button></div></div>' +

      '<div class="kpis" style="margin-top:12px">' +
      '<div class="kpi"><span>إجمالي العقود</span><b>' + U.egp(financed) + '</b><small>' + U.ar(os.length) + ' عقد</small></div>' +
      '<div class="kpi"><span>اتدفع</span><b>' + U.egp(paid) + '</b></div>' +
      '<div class="kpi ' + (late ? 'bad' : '') + '"><span>متأخر</span><b>' + U.ar(late) + ' قسط</b></div>' +
      '<div class="kpi"><span>الدخل</span><b>' + U.egp(c.income) + '</b></div></div>' +

      '<div class="sechead"><h2 class="h2">العقود</h2>' +
      '<button class="more" id="newContract">+ عقد جديد</button></div>' +
      (os.length ? os.map(function (o) {
        var st = C.orderStats(o);
        return '<div class="card pad" style="margin-bottom:10px" data-go="#/admin/order/' + o.id + '">' +
          '<div class="between"><div><b class="b" style="font-size:13.5px">' + U.esc(o.item.name) + '</b>' +
          '<div class="tiny muted mono">' + U.esc(o.code) + ' · ' + U.d(o.createdAt) + '</div></div>' +
          '<span class="pill ' + (o.status === 'approved' ? 'ok' : 'grey') + '">' + (o.status === 'approved' ? 'جاري' : 'طلب') + '</span></div>' +
          '<div class="hr"></div><div class="between"><span class="tiny muted">' + U.egp(o.plan.monthly) + ' × ' + U.ar(o.plan.months) + '</span>' +
          '<span class="tiny">اتدفع ' + U.egp(st.paid) + ' / ' + U.egp(st.payable) + '</span></div></div>';
      }).join('') : '<div class="empty">' + U.ic('doc') + 'مفيش عقود للعميل ده.</div>') +
      '<div class="card pad" style="margin-top:10px"><div class="between"><div><b class="b">رقم التحصيل</b>' +
      '<div class="tiny muted">العميل بيحوّل عليه ويبعت صورة التحويل</div></div>' +
      '<b class="mono">' + U.esc(S().collectionNumber || S().phone) + '</b></div></div></div>';
    App.shell('admin', '#/admin/customers', html, { back: '#/admin/customers' });
    U.qs('#editC').addEventListener('click', function () { customerSheet(c); });
    U.qs('#copyCode').addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(c.code);
      U.toast('اتنسخ الكود');
    });
    U.qs('#newCode').addEventListener('click', function () {
      var n = DB.reCode(c.id);
      U.toast('الكود الجديد ' + U.esc(n.code));
      App.render();
    });
    U.qs('#newContract').addEventListener('click', function () { App.go('#/admin/contract/' + c.id); });
    CUST.bindGo();
  }

  /* ================= العقود ================= */
  function contracts() {
    var list = DB.orders().filter(function (o) { return o.status === 'approved'; });
    var total = list.reduce(function (a, o) { return a + (o.plan.total || 0); }, 0);
    var html = '<div class="wrap" style="padding-top:14px">' +
      '<div class="between"><h1 class="h1">العقود</h1>' +
      '<button class="btn sm" id="newK">' + U.ic('plus') + 'عقد</button></div>' +
      '<p class="sub">' + U.ar(list.length) + ' عقد بإجمالي ' + U.egp(total) + '</p>' +
      '<div class="card pad" style="margin-top:12px">' + (list.length ? list.map(function (o) {
        var st = C.orderStats(o);
        return '<div class="lrow" data-go="#/admin/order/' + o.id + '">' +
          '<span class="avatar">' + U.initials(o.customer.name) + '</span>' +
          '<span class="grow"><b>' + U.esc(o.customer.name) + '</b>' +
          '<span>' + U.esc(o.item.name) + ' · ' + U.egp(o.plan.monthly) + ' × ' + U.ar(o.plan.months) + '</span></span>' +
          '<span class="end">' + U.egp(o.plan.total) + '<span class="tiny ' + (st.overdue ? '' : 'muted') + '" style="' + (st.overdue ? 'color:var(--bad)' : '') + '">' +
          (st.overdue ? 'متأخر ' + U.ar(st.overdue) : 'منتظم') + '</span></span></div>';
      }).join('') : '<div class="empty">' + U.ic('doc') + 'مفيش عقود بعد.</div>') + '</div></div>';
    App.shell('admin', '#/admin/more', html, { back: '#/admin/more' });
    U.qs('#newK').addEventListener('click', function () { App.go('#/admin/contract'); });
    CUST.bindGo();
  }

  function contractNew(custId) {
    var custs = DB.customersList(), prods = DB.products(), st = S();
    var plist = (st.plans || []).map(function (p) { return '<option value="' + p.months + '" data-rate="' + p.rate + '">' + U.ar(p.months) + ' شهر — ربح ' + U.ar(p.rate) + '٪</option>'; }).join('');
    var html = '<div class="wrap" style="padding-top:14px">' +
      '<h1 class="h1">عقد جديد</h1><p class="sub">العميل · المنتج · المقدم · الشهور</p>' +
      '<div class="card pad" style="margin-top:12px">' +
      '<div class="field"><label>العميل</label><select id="k_cust">' +
      '<option value="">اختار عميل</option>' +
      custs.map(function (c) {
        return '<option value="' + c.id + '"' + (c.id === custId ? ' selected' : '') + '>' + U.esc(c.name) + ' — ' + U.esc(c.phone) + '</option>';
      }).join('') + '<option value="__new">+ عميل جديد</option></select></div>' +
      '<div id="newc" style="display:none">' +
      '<div class="field"><label>اسم العميل الجديد</label><input id="k_name" type="text" placeholder="الاسم بالكامل"></div>' +
      '<div class="field"><label>الموبايل</label><input id="k_phone" type="tel" inputmode="numeric" maxlength="11" placeholder="01xxxxxxxxx"></div></div>' +

      '<div class="field"><label>المنتج</label><select id="k_prod"><option value="">اختار منتج</option>' +
      prods.map(function (p) {
        return '<option value="' + p.id + '" data-price="' + p.price + '">' + U.esc(p.name) + ' — ' + U.num(p.price) + ' ج.م</option>';
      }).join('') + '<option value="__man">منتج يدوي</option></select></div>' +
      '<div class="inline-fields">' +
      '<div class="field"><label>سعر البيع كاش</label><input id="k_price" type="tel" inputmode="numeric" placeholder="0"></div>' +
      '<div class="field"><label>المقدم ٪</label><input id="k_down" type="tel" inputmode="numeric" value="' + (st.defaultDownPct || 20) + '"></div></div>' +
      '<div class="inline-fields">' +
      '<div class="field"><label>عدد الشهور</label><select id="k_months">' + plist + '</select></div>' +
      '<div class="field"><label>نسبة الربح ٪</label><input id="k_rate" type="tel" inputmode="numeric" value="' + (st.plans[1] ? st.plans[1].rate : 18) + '"></div></div>' +
      '<div class="field"><label>تاريخ بداية العقد</label><input id="k_start" type="date" value="' + new Date().toISOString().slice(0, 10) + '">' +
      '<div class="tiny muted" id="k_startlbl" style="margin-top:4px"></div></div>' +
      '<div class="summary" id="k_sum"></div>' +
      '<button class="btn" id="k_ok" style="margin-top:12px">' + U.ic('check') + 'إنشاء العقد وجدول الأقساط</button>' +
      '<div class="hint">الربح بيتحدد على مستوى العقد، والإجمالي ثابت من أول يوم (بيع مرابحة، مفيش فايدة على التأخير).</div>' +
      '</div></div>';
    App.shell('admin', '#/admin/more', html, { back: '#/admin/contracts' });

    function paint() {
      var price = +num('#k_price'), down = +num('#k_down'), months = +(U.qs('#k_months').value || 12), rate = +num('#k_rate');
      var p = C.plan(price, down, months, rate);
      if (!price) {
        U.qs('#k_sum').innerHTML =
          '<div><dt>المقدم</dt><b>—</b></div>' +
          '<div><dt>المبلغ الممول</dt><b>—</b></div>' +
          '<div><dt>ربح البيع (' + U.ar(rate) + '٪)</dt><b>—</b></div>' +
          '<div><dt>المطلوب تقسيطه</dt><b>—</b></div>' +
          '<div class="total"><dt>إجمالي سعر البيع</dt><b>—</b></div>' +
          '<div class="total"><dt>القسط الشهري</dt><b>—</b></div>' +
          '<div class="hint">اختار منتج أو اكتب سعر البيع عشان الحساب يظهر.</div>';
        return;
      }
      U.qs('#k_sum').innerHTML =
        '<div><dt>المقدم</dt><b>' + U.egp(p.down) + '</b></div>' +
        '<div><dt>المبلغ الممول</dt><b>' + U.egp(p.financed) + '</b></div>' +
        '<div><dt>ربح البيع (' + U.ar(p.rate) + '٪)</dt><b>' + U.egp(p.profit) + '</b></div>' +
        '<div><dt>المطلوب تقسيطه</dt><b>' + U.egp(p.payable) + '</b></div>' +
        '<div class="total"><dt>إجمالي سعر البيع</dt><b>' + U.egp(p.total) + '</b></div>' +
        '<div class="total"><dt>القسط الشهري</dt><b>' + U.egp(p.monthly) + (p.lastAmount !== p.monthly ? ' <span class="tiny muted">(الأخير ' + U.egp(p.lastAmount) + ')</span>' : '') + '</b></div>' +
        C.checkLine(p, C.verify(p));
    }
    U.qs('#k_prod').addEventListener('change', function () {
      var op = this.options[this.selectedIndex];
      var pr = op.getAttribute('data-price');
      if (pr) U.qs('#k_price').value = pr;
      paint();
    });
    U.qs('#k_months').addEventListener('change', function () {
      var op = this.options[this.selectedIndex];
      var r = op.getAttribute('data-rate');
      if (r) U.qs('#k_rate').value = r;
      paint();
    });
    ['#k_price', '#k_down', '#k_rate'].forEach(function (sel) {
      U.qs(sel).addEventListener('input', paint);
    });
    function paintDate() {
      var v = U.qs('#k_start').value;
      var lbl = U.qs('#k_startlbl');
      if (lbl) lbl.textContent = v ? 'البداية: ' + U.d(new Date(v + 'T12:00:00').toISOString()) : '';
    }
    U.qs('#k_start').addEventListener('change', paintDate);
    paintDate();
    U.qs('#k_cust').addEventListener('change', function () {
      U.qs('#newc').style.display = this.value === '__new' ? 'block' : 'none';
    });
    /* اختيار الشهور الافتراضي + نسبة الربح بتاعته */
    (function () {
      var sel = U.qs('#k_months'), defM = String(st.defaultMonths || 12);
      if (!sel) return;
      var has = Array.prototype.some.call(sel.options, function (o) { return o.value === defM; });
      if (has) sel.value = defM;
      var op = sel.options[sel.selectedIndex];
      if (op && op.getAttribute('data-rate')) U.qs('#k_rate').value = op.getAttribute('data-rate');
    })();
    paint();

    U.qs('#k_ok').addEventListener('click', function () {
      var price = +num('#k_price'), down = +num('#k_down');
      var months = +(U.qs('#k_months').value || 12), rate = +num('#k_rate');
      var prodId = U.qs('#k_prod').value;
      var prod = prodId && prodId !== '__man' ? DB.product(prodId) : null;
      var cid = U.qs('#k_cust').value;
      if (!price) return U.toast('اكتب سعر البيع');
      if (!prod && prodId !== '__man') return U.toast('اختار المنتج');
      var cust = null;
      if (cid === '__new') {
        var nm = (U.qs('#k_name').value || '').trim(), ph = num('#k_phone');
        if (!nm || ph.length < 11) return U.toast('اسم وموبايل العميل مطلوبين');
        cust = DB.addCustomer({ name: nm, phone: ph, city: 'الزقازيق' });
      } else if (cid) {
        cust = DB.customer(cid);
      }
      if (!cust) return U.toast('اختار العميل');

      var start = U.qs('#k_start').value ? new Date(U.qs('#k_start').value + 'T12:00:00').toISOString() : U.todayISO();
      var o = DB.addOrder({
        status: 'approved', approvedAt: start, createdAt: start,
        productId: prod ? prod.id : '', name: prod ? prod.name : 'منتج يدوي',
        brand: prod ? prod.brand : '', art: prod ? prod.art : 'box', tone: prod ? prod.tone : 0,
        cat: prod ? prod.cat : 'appliances', price: price,
        downPct: down, months: months, rate: rate,
        customer: { name: cust.name, phone: cust.phone, city: cust.city, nid: cust.nid || '', address: cust.address || '', job: cust.job || '', employer: cust.employer || '', income: cust.income || 0 }
      });
      o.customerId = cust.id;
      DB.save();
      U.toast('اتعمل العقد بكود ' + U.ar(o.code));
      App.go('#/admin/order/' + o.id);
    });
    CUST.bindGo();
  }

  /* ================= الإعدادات ================= */
  function settings() {
    var st = S();
    var html = '<div class="wrap" style="padding-top:14px">' +
      '<h1 class="h1">الإعدادات</h1><p class="sub">بيانات المحل · أرقام التواصل والتحصيل · خطط التقسيط</p>' +

      '<div class="sechead"><h2 class="h2">بيانات المحل</h2></div>' +
      '<div class="card pad">' +
      '<div class="field"><label>اسم المحل</label><input id="s_shop" type="text" value="' + U.esc(st.shop) + '"></div>' +
      '<div class="field"><label>الوصف</label><input id="s_tag" type="text" value="' + U.esc(st.tagline) + '"></div>' +
      '<div class="inline-fields">' +
      '<div class="field"><label>رقم التواصل</label><input id="s_phone" type="tel" inputmode="numeric" value="' + U.esc(st.phone) + '"></div>' +
      '<div class="field"><label>واتساب (بكود الدولة)</label><input id="s_wa" type="tel" inputmode="numeric" value="' + U.esc(st.whatsapp) + '"></div></div>' +
      '<div class="field"><label>رقم التحصيل (فودافون كاش / إنستاباي)</label><input id="s_collect" type="tel" inputmode="numeric" value="' + U.esc(st.collectionNumber || st.phone) + '"></div>' +
      '<div class="hint">الرقم ده هو اللي العميل بيحوّل عليه، وبيظهر في شاشة الدفع وزرار «تواصل معنا».</div></div>' +

      '<div class="sechead"><h2 class="h2">حماية اللوحة</h2></div>' +
      '<div class="card pad">' +
      '<div class="field"><label>اسم المدير</label><input id="s_mname" type="text" value="' + U.esc(st.adminName || 'محمد جمال') + '"></div>' +
      '<div class="field"><label>كلمة سر اللوحة</label><input id="s_pass" type="password" value="' + U.esc(st.adminPass || '1234') + '" autocomplete="new-password"></div>' +
      '<div class="hint">غيّرها لكلمة تعرفها انت بس. اللوحة بتفتح بيها من «دخول الإدارة». (الكلمة مخفية هنا للأمان)</div></div>' +

      '<div class="sechead"><h2 class="h2">خطط التقسيط (ربح المرابحة)</h2></div>' +
      '<div class="card pad">' +
      '<table class="tbl"><thead><tr><th>الشهور</th><th>نسبة الربح</th></tr></thead><tbody>' +
      st.plans.map(function (p, i) {
        return '<tr><td class="n">' + U.ar(p.months) + '</td><td><input class="num fit" style="width:76px" data-plan="' + i + '" type="tel" inputmode="numeric" value="' + p.rate + '"> ٪</td></tr>';
      }).join('') + '</tbody></table>' +
      '<div class="inline-fields" style="margin-top:10px">' +
      '<div class="field"><label>أقل مقدم ٪</label><input id="s_min" class="num fit" style="width:80px" type="tel" inputmode="numeric" value="' + st.minDownPct + '"></div>' +
      '<div class="field"><label>أقصى قسط من الدخل ٪</label><input id="s_inc" class="num fit" style="width:80px" type="tel" inputmode="numeric" value="' + st.maxIncomeShare + '"></div></div>' +
      '<div class="field"><label>سياسة التأخير</label><textarea id="s_late">' + U.esc(st.latePolicy) + '</textarea></div>' +
      '<div class="inline-fields"><div class="field"><label>كود الخصم</label><input id="s_ccode" type="text" value="' + U.esc(st.coupon && st.coupon.code || '') + '"></div>' +
      '<div class="field"><label>قيمة الخصم</label><input id="s_camt" class="num fit" style="width:90px" type="tel" inputmode="numeric" value="' + ((st.coupon && st.coupon.amount) || 0) + '"></div></div>' +
      '<button class="btn" id="s_save">حفظ الإعدادات</button></div>' +

      '<div class="sechead"><h2 class="h2">النسخ الاحتياطي</h2></div>' +
      '<div class="card pad"><div class="tiny muted" style="margin-bottom:10px">البيانات متخزنة على الجهاز ده. نزّل نسخة كل فترة، أو اربطها بـFirebase عشان تشوفها من أي موبايل.</div>' +
      '<div class="row" style="gap:8px"><button class="btn sm ghost" id="s_exp">تنزيل نسخة</button>' +
      '<button class="btn sm danger" id="s_reset">تصفير البيانات</button></div></div>' +
      '</div>';
    App.shell('admin', '#/admin/more', html, { back: '#/admin/more' });
    U.qs('#s_save').addEventListener('click', function () {
      var patch = {
        shop: (U.qs('#s_shop').value || '').trim() || st.shop,
        tagline: (U.qs('#s_tag').value || '').trim(),
        phone: num('#s_phone'), whatsapp: num('#s_wa'), collectionNumber: num('#s_collect'),
        adminName: (U.qs('#s_mname').value || '').trim() || 'محمد جمال',
        adminPass: (U.qs('#s_pass').value || '').trim() || '1234',
        minDownPct: +num('#s_min'), maxIncomeShare: +num('#s_inc'),
        latePolicy: (U.qs('#s_late').value || '').trim(),
        coupon: { code: (U.qs('#s_ccode').value || '').trim(), amount: +num('#s_camt'), label: st.coupon ? st.coupon.label : '' }
      };
      var st2 = DB.saveSettings(patch);
      U.qsa('[data-plan]').forEach(function (inp) {
        var i = +inp.getAttribute('data-plan');
        st2.plans[i].rate = +inp.value.replace(/\D/g, '');
      });
      DB.save();
      U.toast('اتحفظت الإعدادات');
    });
    U.qs('#s_exp').addEventListener('click', function () {
      var blob = new Blob([DB.exportJSON()], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'awlad-rahil-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      U.toast('نزلت النسخة');
    });
    U.qs('#s_reset').addEventListener('click', function () {
      DB.reset(); U.toast('رجعت البيانات التجريبية'); App.go('#/admin');
    });
  }

  /* ================= المزيد ================= */
  function more() {
    var pend = DB.pendingCount();
    var items = [
      ['#/admin/payments', 'cash', 'مراجعة المدفوعات', pend ? U.ar(pend) + ' تحويل مستني' : 'مفيش تحويلات مستنية'],
      ['#/admin/contracts', 'doc', 'العقود', U.ar(DB.orders().filter(function (o) { return o.status === 'approved'; }).length) + ' عقد'],
      ['#/admin/customers', 'users', 'العملاء والأكواد', U.ar(DB.customersList().length) + ' عميل'],
      ['#/admin/products', 'box', 'المنتجات والمخزون', U.ar(DB.products().length) + ' منتج'],
      ['#/admin/reports', 'chart', 'التقارير', 'مبيعات وتحصيل'],
      ['#/admin/settings', 'settings', 'الإعدادات', 'أرقام التواصل والتحصيل والخطط']
    ];
    var html = '<div class="wrap" style="padding-top:14px">' +
      '<h1 class="h1">المزيد</h1>' +
      '<div class="card pad" style="margin-top:12px">' + items.map(function (it) {
        return '<div class="lrow" data-go="' + it[0] + '"><span class="ic">' + U.ic(it[1]) + '</span>' +
          '<span class="grow"><b>' + it[2] + '</b><span>' + it[3] + '</span></span><span class="muted">' + U.ic('chev') + '</span></div>';
      }).join('') + '</div>' +
      '<div class="card pad" style="margin-top:10px"><div class="between">' +
      '<div><b class="b">' + U.esc(s().name || by()) + '</b><div class="tiny muted">مدير المحل</div></div>' +
      '<button class="btn sm ghost" id="out">خروج</button></div></div>' +
      '</div>';
    App.shell('admin', '#/admin/more', html);
    CUST.bindGo();
    U.qs('#out').addEventListener('click', function () {
      DB.setSession(null);
      App.go('#/');
    });
  }

  var A = w.ADM || (w.ADM = {});
  A.login = login;
  A.setpass = setpass;
  A.payments = payments;
  A.customers = customers;
  A.customer = customer;
  A.contracts = contracts;
  A.contractNew = contractNew;
  A.settings = settings;
  A.more = more;
})(window);
