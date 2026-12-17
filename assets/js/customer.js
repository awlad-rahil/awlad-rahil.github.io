/* أولاد رحيل — واجهة العميل */
(function (w) {
  'use strict';
  var U = w.U, DB = w.DB, C = w.CALC;
  var App = {
    go: function (h) { w.App.go(h); },
    render: function () { w.App.render(); },
    shell: function () { return w.App.shell.apply(w.App, arguments); },
    phone: function () { return w.App.phone(); },
    setPhone: function (p) { w.App.setPhone(p); }
  };


  var calcState = { downPct: 20, months: 12 };
  var DOCL = { nid: 'بطاقة الرقم القومي', income: 'إثبات دخل', utility: 'إيصال مرافق', guarantorDoc: 'بطاقة الضامن' };
  var applyState = null;

  function S() { return DB.settings(); }
  function prod(id) { return DB.product(id); }
  function mo(p) { return C.plan(p.price, 20, 12).monthly; }

  function pcard(p) {
    var m = C.plan(p.price, S().defaultDownPct || 20, S().defaultMonths || 12);
    return '<div class="pcard" data-go="#/p/' + p.id + '">' +
      '<div class="art">' + U.artSVG(p.art, p.tone) +
      (p.stock <= 3 ? '<span class="pill warn badge">آخر ' + U.ar(p.stock) + ' قطع</span>' : '') + '</div>' +
      '<div class="body"><b>' + U.esc(p.name) + '</b>' +
      '<span class="br">' + U.esc(p.brand) + '</span>' +
      '<span class="cash">كاش ' + U.egp(p.price) + '</span>' +
      '<span class="mo">' + U.egp(m.monthly) + '<span> / شهر</span></span>' +
      '<span class="assume">' + U.ar(m.months) + ' شهر · مقدم ' + U.ar(m.downPct) + '٪</span></div></div>';
  }

  function prow(p) {
    var m = C.plan(p.price, S().defaultDownPct || 20, S().defaultMonths || 12);
    return '<div class="prow" data-go="#/p/' + p.id + '">' +
      '<div class="art">' + U.artSVG(p.art, p.tone) + '</div>' +
      '<div class="grow"><b>' + U.esc(p.name) + '</b>' +
      '<span class="tiny muted">' + U.esc(p.brand) + ' · كاش ' + U.egp(p.price) + '</span>' +
      '<div class="mo">' + U.egp(m.monthly) + ' <span class="tiny muted">/ شهر</span> <span class="tiny muted">· ' + U.ar(m.months) + ' شهر · مقدم ' + U.ar(m.downPct) + '٪</span></div></div>' +
      '<span class="muted">' + U.ic('chev') + '</span></div>';
  }

  function footer() {
    var s = S();
    return '<div class="footer">' +
      '<b>' + U.esc(s.shop) + '</b> — ' + U.esc(s.tagline) + '<br>' +
      U.esc(s.address) + '<br>' + U.esc(s.hours) + ' · ' + U.ar(s.phone) + '<br>' +
      '<span class="tiny">الأسعار والخطط المعروضة في النسخة التجريبية، وبتتأكد من المحل قبل التعاقد.</span>' +
      '</div>';
  }

  /* ================= الرئيسية ================= */
  function home() {
    var s = S();
    var prods = DB.products();
    var counts = {};
    prods.forEach(function (p) { counts[p.cat] = (counts[p.cat] || 0) + 1; });
    var featured = prods.slice(0, 4);

    var html = '<div class="wrap">' +
      '<div class="hero">' +
      '<h1>جهازك ومفروشاتك بالقسط،<br>من غير وجع دماغ</h1>' +
      '<p>قسط من ٦ لـ ٣٦ شهر ببيع المرابحة: سعر واحد واضح من أول يوم، مفيش فوايد مركبة ومفيش غرامة تأخير.</p>' +
      '<button class="btn gold" data-scroll="cats">' + U.ic('cart') + 'اتفرج على المنتجات</button>' +
      '<div class="hero-chips"><span>موافقة في ٢٤ ساعة</span><span>عقد مكتوب</span><span>توصيل وتركيب</span></div>' +
      '</div>' +

      '<div class="search">' + U.ic('search') + '<input id="q" type="search" placeholder="دوّر على ثلاجة، تلفزيون، سجادة…" autocomplete="off"></div>' +
      '<div id="qres"></div>' +

      '<div class="sechead"><h2 class="h2">الأقسام</h2><span class="tiny muted">' + U.ar(prods.length) + ' منتج متاح</span></div>' +
      '<div class="cats" id="cats">' + w.SIRAJ.CATS.map(function (c) {
        return '<div class="cat" data-go="#/c/' + c.id + '">' +
          '<span class="ic">' + U.ic(c.ic) + '</span>' +
          '<span class="grow"><b>' + c.name + '</b><span>' + U.ar(counts[c.id] || 0) + ' منتج</span></span>' +
          '</div>';
      }).join('') + '</div>' +

      '<div class="sechead"><h2 class="h2">الأكثر طلبًا</h2><button class="more" data-go="#/c/appliances">الكل</button></div>' +
      '<div class="plist">' + featured.map(prow).join('') + '</div>' +

      '<div class="sechead"><h2 class="h2">إزاي تقسط معانا؟</h2></div>' +
      '<div class="steps">' +
      '<div class="step"><span class="n">١</span><span><b>اختار المنتج واحسب قسطك</b><span>حدد المقدم وعدد الشهور، وشوف القسط الشهري قبل أي حاجة.</span></span></div>' +
      '<div class="step"><span class="n">٢</span><span><b>قدّم الطلب والمستندات</b><span>البطاقة وإثبات الدخل والضامن لو محتاج. كل ده من الموبايل.</span></span></div>' +
      '<div class="step"><span class="n">٣</span><span><b>موافقة واستلام</b><span>بنكلمك في نفس اليوم، وبعد الموافقة بنجهّز التوصيل والتركيب.</span></span></div>' +
      '</div>' +

      '<div class="sechead"><h2 class="h2">ليه تقسط من ' + U.esc(s.shop) + '؟</h2></div>' +
      '<div class="trust">' +
      '<div>' + U.ic('shield') + '<b>بيع مرابحة</b><span>سعر كلي ثابت، مفيش زيادة بعد العقد</span></div>' +
      '<div>' + U.ic('doc') + '<b>عقد واضح</b><span>كل قرش مكتوب قبل التوقيع</span></div>' +
      '<div>' + U.ic('truck') + '<b>توصيل وتركيب</b><span>مجاني داخل الزقازيق</span></div>' +
      '<div>' + U.ic('wrench') + '<b>ضمان وصيانة</b><span>ضمان الوكيل + متابعة المحل</span></div>' +
      '</div>' +

      '<div class="card pad" style="margin-top:14px"><div class="between"><div><b class="b">عندك محل ومحتاج النظام ده؟</b>' +
      '<div class="tiny muted">نسخة المحل فيها الطلبات والتحصيل والتقارير.</div></div>' +
      '<button class="btn sm ghost" data-go="#/enter">دخول المحل</button></div></div>' +
      footer() +
      '</div>';

    App.shell('shop', '#/', html);
    bindHome();
  }

  function bindHome() {
    var q = U.qs('#q');
    if (q) {
      q.addEventListener('input', function () {
        var v = q.value.trim();
        var box = U.qs('#qres');
        if (v.length < 2) { box.innerHTML = ''; return; }
        var res = DB.products().filter(function (p) {
          return (p.name + ' ' + p.brand + ' ' + (p.cat || '')).toLowerCase().indexOf(v.toLowerCase()) >= 0;
        });
        box.innerHTML = res.length
          ? '<div class="sechead" style="margin:12px 0 8px"><h2 class="h2">نتايج البحث</h2><span class="tiny muted">' + U.ar(res.length) + '</span></div><div class="plist">' + res.map(prow).join('') + '</div>'
          : '<div class="empty">' + U.ic('search') + 'مفيش منتج بالاسم ده. جرّب كلمة تانية.</div>';
        bindGo();
      });
    }
    U.qsa('[data-scroll]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = document.getElementById(b.getAttribute('data-scroll'));
        if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    bindGo();
  }

  function bindGo() {
    U.qsa('[data-go]').forEach(function (b) {
      if (b._bound) return;
      b._bound = true;
      b.addEventListener('click', function () { App.go(b.getAttribute('data-go')); });
    });
  }

  /* ================= قسم ================= */
  function category(catId) {
    var cat = w.SIRAJ.CATS.filter(function (c) { return c.id === catId; })[0] || w.SIRAJ.CATS[0];
    var list = DB.products().filter(function (p) { return p.cat === cat.id; });
    var sort = 'new';

    function paint() {
      var arr = list.slice();
      if (sort === 'cheap') arr.sort(function (a, b) { return a.price - b.price; });
      if (sort === 'mo') arr.sort(function (a, b) { return C.plan(a.price, 20, 36).monthly - C.plan(b.price, 20, 36).monthly; });
      var box = U.qs('#plist');
      box.className = 'grid2';
      box.innerHTML = arr.map(pcard).join('') || '<div class="empty">' + U.ic('box') + 'مفيش منتجات في القسم ده دلوقتي.</div>';
      bindGo();
    }

    var html = '<div class="wrap" style="padding-top:14px">' +
      '<h1 class="h1">' + cat.name + '</h1>' +
      '<p class="sub">' + U.ar(list.length) + ' منتج · قسط يبدأ من ٦ شهور</p>' +
      '<div class="chips" style="margin:12px 0 14px">' +
      '<button class="chip on" data-sort="new">الأحدث</button>' +
      '<button class="chip" data-sort="cheap">الأرخص</button>' +
      '<button class="chip" data-sort="mo">أقل قسط شهري</button></div>' +
      '<div id="plist" class="grid2"></div>' + footer() + '</div>';

    App.shell('shop', '#/c/' + cat.id, html, { back: '#/' });
    U.qsa('[data-sort]').forEach(function (b) {
      b.addEventListener('click', function () {
        sort = b.getAttribute('data-sort');
        U.qsa('[data-sort]').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        paint();
      });
    });
    paint();
  }

  /* ================= منتج ================= */
  function product(id) {
    var p = prod(id);
    if (!p) { App.go('#/'); return; }
    calcState = { downPct: S().defaultDownPct || 20, months: S().defaultMonths || 12 };

    function calcBox() {
      var pl = C.plan(p.price, calcState.downPct, calcState.months);
      var note = C.lastNote(pl);
      return '<div class="calc-out">' +
        '<div class="wide"><span>القسط الشهري</span><b>' + U.egp(pl.monthly) + '</b></div>' +
        '<div><span>المقدم</span><b>' + U.egp(pl.down) + '</b></div>' +
        '<div><span>المطلوب تقسيطه</span><b>' + U.egp(pl.payable) + '</b></div>' +
        '<div><span>ربح البيع (مرابحة ' + U.ar(pl.rate) + '٪)</span><b>' + U.egp(pl.profit) + '</b></div>' +
        '<div><span>عدد الأقساط</span><b>' + U.ar(pl.months) + ' شهر</b></div>' +
        '<div class="wide"><span>إجمالي سعر البيع</span><b>' + U.egp(pl.total) + '</b></div>' +
        '</div>' +
        C.checkLine(pl) +
        '<div class="tiny muted" style="margin-top:6px;line-height:1.6">' + (note ? note + ' (فرق التقريب في القسط الأخير).' : 'كل الأقساط متساوية.') + '</div>';
    }

    var downPcts = [10, 20, 30, 40];
    var html = '<div class="wrap" style="padding-top:14px">' +
      '<div class="card" style="overflow:hidden;margin-bottom:14px"><div style="background:#F1EEE6;aspect-ratio:4/3;overflow:hidden">' + U.artSVG(p.art, p.tone) + '</div></div>' +
      '<div class="between" style="align-items:flex-start">' +
      '<div class="grow"><h1 class="h1" style="font-size:19px">' + U.esc(p.name) + '</h1>' +
      '<p class="sub">' + U.esc(p.brand) + ' · ' + (p.stock > 0 ? 'متوفر (' + U.ar(p.stock) + ')' : 'خلص') + '</p></div>' +
      '<div class="pill gold">كاش ' + U.egp(p.price) + '</div></div>' +

      '<div class="calc" style="margin-top:14px">' +
      '<h3>احسب قسطك</h3><p class="lead">اختار المقدم وعدد الشهور، والسعر النهائي بيظهر على طول.</p>' +
      '<div class="tiny b" style="margin-bottom:6px">المقدم</div>' +
      '<div class="chips" id="down">' + downPcts.map(function (d) {
        return '<button class="chip' + (d === calcState.downPct ? ' on' : '') + '" data-d="' + d + '">' + U.ar(d) + '٪</button>';
      }).join('') + '</div>' +
      '<div class="tiny b" style="margin:12px 0 6px">عدد الشهور</div>' +
      '<div class="chips grid3" id="months">' + S().plans.map(function (pl) {
        return '<button class="chip' + (pl.months === calcState.months ? ' on' : '') + '" data-m="' + pl.months + '">' + U.ar(pl.months) + ' شهر</button>';
      }).join('') + '</div>' +
      '<div id="calcOut">' + calcBox() + '</div>' +
      '<div class="note">' + U.ic('info') + '<p>ده بيع بالمرابحة: سعر البيع الكلي ثابت ومكتوب في العقد، ومفيش فايدة على التأخير. تعويض التأخير (لو حصل) بيتصرّف صدقة، مش دخل للمحل.</p></div>' +
      '</div>' +

      '<div class="sechead"><h2 class="h2">المواصفات</h2></div>' +
      '<div class="card pad"><div class="specs">' + (p.specs || []).map(function (s) {
        return '<div><dt>' + U.esc(s[0]) + '</dt><b>' + U.esc(s[1]) + '</b></div>';
      }).join('') + '</div></div>' +

      '<div class="sechead"><h2 class="h2">التوصيل والضمان</h2></div>' +
      '<div class="card pad small">' + U.esc(S().delivery) + '<br>' + U.esc(S().warranty) + '</div>' +
      footer() + '</div>' +
      '<div class="sticky-cta" id="ctaBar"><button class="btn" id="applyBtn">' + U.ic('receipt') + 'قدّم طلب تقسيط</button></div>';

    App.shell('shop', '', html, { back: '#/c/' + p.cat });
    U.qsa('#down .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        calcState.downPct = +b.getAttribute('data-d');
        U.qsa('#down .chip').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        U.qs('#calcOut').innerHTML = calcBox();
      });
    });
    U.qsa('#months .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        calcState.months = +b.getAttribute('data-m');
        U.qsa('#months .chip').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        U.qs('#calcOut').innerHTML = calcBox();
      });
    });
    U.qs('#applyBtn').addEventListener('click', function () {
      applyState = null;
      App.go('#/apply/' + p.id);
    });
    if (w._ctaScroll) w.removeEventListener('scroll', w._ctaScroll);
    var bar = U.qs('#ctaBar');
    w._ctaScroll = function () { if (bar && bar.isConnected) bar.classList.toggle('show', w.scrollY > 320); };
    w.addEventListener('scroll', w._ctaScroll, { passive: true });
    w._ctaScroll();
  }

  /* ================= تقديم الطلب ================= */
  function blankApply(p) {
    return {
      step: 1,
      productId: p.id,
      name: '', nid: '', phone: App.phone() || '', city: 'الزقازيق', address: '',
      job: '', employer: '', income: '',
      docs: {},
      g: { name: '', phone: '', relation: '', nid: '' },
      agree: false
    };
  }

  function apply(id) {
    var p = prod(id);
    if (!p) { App.go('#/'); return; }
    if (!applyState || applyState.productId !== id) applyState = blankApply(p);
    var st = applyState;

    function head() {
      var pl = C.plan(p.price, calcState.downPct, calcState.months);
      return '<div class="card pad" style="margin-bottom:12px">' +
        '<div class="between"><div class="grow"><b class="b" style="font-size:13.5px">' + U.esc(p.name) + '</b>' +
        '<div class="tiny muted">' + U.ar(pl.months) + ' شهر · مقدم ' + U.egp(pl.down) + ' (' + U.ar(pl.downPct) + '٪) · ربح ' + U.ar(pl.rate) + '٪</div></div>' +
        '<div style="text-align:end"><b class="b" style="color:var(--deep);font-size:15px">' + U.egp(pl.monthly) + '</b>' +
        '<div class="tiny muted">في الشهر</div></div></div>' +
        '<div class="summary" style="margin-top:8px"><div><dt>إجمالي سعر البيع</dt><b>' + U.egp(pl.total) + '</b></div>' +
        '<div><dt>المطلوب تقسيطه</dt><b>' + U.egp(pl.payable) + '</b></div></div>' +
        C.checkLine(pl) + '</div>';
    }

    function stepBar() {
      return '<div class="progress">' + [1, 2, 3].map(function (n) {
        return '<i class="' + (st.step >= n ? 'on' : '') + '"></i>';
      }).join('') + '</div>';
    }

    var body = '';
    if (st.step === 1) {
      body = '<h1 class="h1" style="font-size:19px">بياناتك</h1><p class="sub" style="margin-bottom:12px">محتاجينها للعقد وللمراجعة، ومش بتظهر لأي حد تاني.</p>' +
        '<div class="field"><label>الاسم رباعي</label><input id="f_name" type="text" value="' + U.esc(st.name) + '" placeholder="مثال: أحمد سمير عبد الحميد"></div>' +
        '<div class="field"><label>الرقم القومي</label><input id="f_nid" type="tel" inputmode="numeric" maxlength="14" value="' + U.esc(st.nid) + '" placeholder="١٤ رقم"></div>' +
        '<div class="inline-fields">' +
        '<div class="field"><label>الموبايل</label><input id="f_phone" type="tel" inputmode="numeric" maxlength="11" value="' + U.esc(st.phone) + '" placeholder="01xxxxxxxxx"></div>' +
        '<div class="field"><label>المحافظة / المدينة</label><input id="f_city" type="text" value="' + U.esc(st.city) + '"></div>' +
        '</div>' +
        '<div class="field"><label>العنوان بالتفصيل</label><input id="f_address" type="text" value="' + U.esc(st.address) + '" placeholder="الشارع والعلامة المميزة"></div>' +
        '<div class="inline-fields">' +
        '<div class="field"><label>الوظيفة</label><input id="f_job" type="text" value="' + U.esc(st.job) + '" placeholder="موظف / تاجر / فني"></div>' +
        '<div class="field"><label>جهة العمل</label><input id="f_employer" type="text" value="' + U.esc(st.employer) + '" placeholder="اسم الشركة"></div>' +
        '</div>' +
        '<div class="field"><label>الدخل الشهري (جنيه)</label><input id="f_income" class="num fit" type="tel" inputmode="numeric" size="8" style="width:120px" value="' + U.esc(st.income) + '" placeholder="10000"></div>' +
        '<div id="incomeNote"></div>' +
        '<button class="btn" id="next1" style="margin-top:6px">التالي: المستندات</button>';
    } else if (st.step === 2) {
      var ups = [
        ['nid', 'بطاقة الرقم القومي', 'وش وضهر، واضحة'],
        ['income', 'إثبات دخل', 'مفردات مرتب أو كشف حساب'],
        ['utility', 'إيصال مرافق', 'كهربا أو مياه أو غاز'],
        ['guarantorDoc', 'بطاقة الضامن', 'لو الطلب محتاج ضامن']
      ];
      body = '<h1 class="h1" style="font-size:19px">المستندات</h1><p class="sub" style="margin-bottom:12px">صوّر الورق بالموبايل، وارفعهم هنا.</p>' +
        '<div class="steps">' + ups.map(function (u) {
          var done = !!st.docs[u[0]];
          return '<label class="upload' + (done ? ' on' : '') + '" data-k="' + u[0] + '">' + U.ic('doc') +
            '<span class="grow"><b>' + u[1] + '</b><span>' + (done ? U.esc(st.docs[u[0]]) : u[2]) + '</span></span>' +
            (done ? '<span class="tick">تم</span>' : '') +
            '<input type="file" accept="image/*,application/pdf" style="display:none"></label>';
        }).join('') + '</div>' +
        '<div class="sechead"><h2 class="h2">الضامن (لو موجود)</h2><span class="tiny muted">اختياري</span></div>' +
        '<div class="field"><label>اسم الضامن</label><input id="g_name" type="text" value="' + U.esc(st.g.name) + '"></div>' +
        '<div class="inline-fields">' +
        '<div class="field"><label>موبايل الضامن</label><input id="g_phone" type="tel" inputmode="numeric" maxlength="11" value="' + U.esc(st.g.phone) + '"></div>' +
        '<div class="field"><label>صلة القرابة</label><input id="g_relation" type="text" value="' + U.esc(st.g.relation) + '" placeholder="أخ / أب / صاحب"></div>' +
        '</div>' +
        '<div class="inline-fields" style="margin-top:2px">' +
        '<button class="btn ghost" id="prev2">رجوع</button>' +
        '<button class="btn" id="next2">التالي: مراجعة</button></div>';
    } else {
      var pl = C.plan(p.price, calcState.downPct, calcState.months);
      var load3 = DB.monthlyLoad(st.phone, null);
      var share = C.incomeShare(pl.monthly + load3, +st.income || 0);
      body = '<h1 class="h1" style="font-size:19px">مراجعة الطلب</h1><p class="sub" style="margin-bottom:12px">اتأكد من الأرقام قبل الإرسال.</p>' +
        '<div class="card pad" style="margin-bottom:10px"><b class="b">المنتج</b>' +
        '<div class="summary" style="margin-top:8px">' +
        '<div><dt>المنتج</dt><b>' + U.esc(p.name) + '</b></div>' +
        '<div><dt>سعر الكاش</dt><b>' + U.egp(pl.cash) + '</b></div>' +
        '<div><dt>المقدم</dt><b>' + U.egp(pl.down) + '</b></div>' +
        '<div><dt>ربح البيع</dt><b>' + U.egp(pl.profit) + '</b></div>' +
        '<div><dt>عدد الأقساط</dt><b>' + U.ar(pl.months) + ' شهر</b></div>' +
        '<div class="total"><dt>إجمالي سعر البيع</dt><b>' + U.egp(pl.total) + '</b></div>' +
        '<div class="total"><dt>القسط الشهري</dt><b>' + U.egp(pl.monthly) + '</b></div></div></div>' +
        '<div class="card pad" style="margin-bottom:10px"><b class="b">بياناتك</b>' +
        '<div class="summary" style="margin-top:8px">' +
        '<div><dt>الاسم</dt><b>' + U.esc(st.name || '—') + '</b></div>' +
        '<div><dt>الموبايل</dt><b>' + U.ar(st.phone || '—') + '</b></div>' +
        '<div><dt>المدينة</dt><b>' + U.esc(st.city || '—') + '</b></div>' +
        '<div><dt>الدخل الشهري</dt><b>' + U.egp(+st.income || 0) + '</b></div>' +
        '<div><dt>إجمالي الأقساط من الدخل</dt><b>' + U.ar(share) + '٪</b></div>' +
        '<div><dt>المستندات</dt><b>' + U.ar(Object.keys(st.docs).length) + ' ملف</b></div>' +
        '</div></div>' +
        (share > S().maxIncomeShare ? '<div class="banner">' + U.ic('alert') + '<p>القسط بياخد ' + U.ar(share) + '٪ من دخلك، والحد اللي بنشتغل بيه ' + U.ar(S().maxIncomeShare) + '٪. الطلب ممكن يترفض، أو نظبطه بمقدم أعلى.</p></div>' : '') +
        '<label class="check" style="margin-bottom:10px"><input type="checkbox" id="agree"' + (st.agree ? ' checked' : '') + '>' +
        '<span>أقرّ بصحة البيانات، وأعلم إن ده بيع بالمرابحة بسعر كلي ' + U.egp(pl.total) + ' على ' + U.ar(pl.months) + ' شهر، وإن المحل له حق الاستعلام الائتماني.</span></label>' +
        '<div class="inline-fields">' +
        '<button class="btn ghost" id="prev3">رجوع</button>' +
        '<button class="btn" id="send">' + U.ic('check') + 'إرسال الطلب</button></div>';
    }

    var html = '<div class="wrap" style="padding-top:14px;padding-bottom:24px">' + head() + stepBar() + body + '</div>';
    App.shell('shop', '', html, { back: '#/p/' + p.id, nav: false });

    if (st.step === 1) {
      var inc = U.qs('#f_income');
      var note = U.qs('#incomeNote');
      function checkIncome() {
        var v = +inc.value || 0;
        if (!v) { note.innerHTML = ''; return; }
        var pl = C.plan(p.price, calcState.downPct, calcState.months);
        var ph = (U.qs('#f_phone') && U.qs('#f_phone').value || '').replace(/\D/g, '');
        var load = ph ? DB.monthlyLoad(ph, null) : 0;
        var share = C.incomeShare(pl.monthly + load, v);
        note.innerHTML = '<div class="hint" style="color:' + (share > S().maxIncomeShare ? 'var(--bad)' : 'var(--ok)') + '">إجمالي أقساطك الشهرية (' + U.egp(pl.monthly + load) + ')' + (load ? ' منها ' + U.egp(load) + ' أقساط قائمة' : '') + ' = ' + U.ar(share) + '٪ من دخلك. الحد الأقصى ' + U.ar(S().maxIncomeShare) + '٪.</div>';
      }
      inc.addEventListener('input', checkIncome);
      checkIncome();
      U.qs('#next1').addEventListener('click', function () {
        st.name = U.qs('#f_name').value.trim();
        st.nid = U.qs('#f_nid').value.replace(/\D/g, '');
        st.phone = U.qs('#f_phone').value.replace(/\D/g, '');
        st.city = U.qs('#f_city').value.trim();
        st.address = U.qs('#f_address').value.trim();
        st.job = U.qs('#f_job').value.trim();
        st.employer = U.qs('#f_employer').value.trim();
        st.income = U.qs('#f_income').value.replace(/\D/g, '');
        if (st.name.split(/\s+/).length < 3) return U.toast('اكتب الاسم رباعي');
        if (st.nid.length !== 14) return U.toast('الرقم القومي ١٤ رقم');
        if (!/^01[0-9]{9}$/.test(st.phone)) return U.toast('رقم الموبايل مش مظبوط');
        if (!st.address) return U.toast('اكتب العنوان');
        if (!(+st.income > 0)) return U.toast('اكتب الدخل الشهري');
        App.setPhone(st.phone);
        st.step = 2;
        App.render();
      });
    } else if (st.step === 2) {
      U.qsa('.upload').forEach(function (lb) {
        var k = lb.getAttribute('data-k');
        var inp = lb.querySelector('input[type=file]');
        lb.addEventListener('click', function (e) { if (e.target !== inp) inp.click(); });
        inp.addEventListener('change', function () {
          if (inp.files && inp.files[0]) {
            st.docs[k] = inp.files[0].name;
            lb.classList.add('on');
            lb.querySelector('.grow span').textContent = inp.files[0].name;
            if (!lb.querySelector('.tick')) {
              var t = document.createElement('span'); t.className = 'tick'; t.textContent = 'تم';
              lb.appendChild(t);
            }
          }
        });
      });
      U.qs('#prev2').addEventListener('click', function () { st.step = 1; App.render(); });
      U.qs('#next2').addEventListener('click', function () {
        st.g.name = U.qs('#g_name').value.trim();
        st.g.phone = U.qs('#g_phone').value.replace(/\D/g, '');
        st.g.relation = U.qs('#g_relation').value.trim();
        if (!st.docs.nid) return U.toast('صوّر البطاقة الأول');
        st.step = 3;
        App.render();
      });
    } else {
      U.qs('#prev3').addEventListener('click', function () { st.step = 2; App.render(); });
      U.qs('#agree').addEventListener('change', function (e) { st.agree = e.target.checked; });
      U.qs('#send').addEventListener('click', function () {
        if (!st.agree) return U.toast('لازم توافق على الإقرار الأول');
        var o = DB.addOrder({
          productId: p.id, name: p.name, brand: p.brand, art: p.art, tone: p.tone, cat: p.cat,
          price: p.price, downPct: calcState.downPct, months: calcState.months,
          status: 'review',
          customer: { name: st.name, nid: st.nid, phone: st.phone, city: st.city, address: st.address, job: st.job, employer: st.employer, income: +st.income },
          guarantor: st.g.name ? st.g : null,
          docs: Object.keys(st.docs).map(function (k) { return { kind: DOCL[k] || k, name: st.docs[k] }; })
        });
        applyState = null;
        done(o);
      });
    }
  }

  function done(o) {
    var html = '<div class="wrap" style="padding-top:30px;text-align:center">' +
      '<div class="card pad" style="border-color:var(--ok);background:var(--ok-soft)">' +
      '<div style="width:56px;height:56px;border-radius:50%;background:#fff;color:var(--ok);display:grid;place-items:center;margin:0 auto 10px">' + U.ic('check') + '</div>' +
      '<h1 class="h1" style="font-size:20px">وصلنا طلبك</h1>' +
      '<p class="sub">رقم الطلب <b class="mono">' + o.code + '</b><br>هنكلمك على ' + U.ar(o.customer.phone) + ' خلال ٢٤ ساعة.</p>' +
      '</div>' +
      '<div class="card pad" style="margin-top:12px;text-align:start"><div class="summary">' +
      '<div><dt>المنتج</dt><b>' + U.esc(o.item.name) + '</b></div>' +
      '<div><dt>المقدم</dt><b>' + U.egp(o.plan.down) + '</b></div>' +
      '<div><dt>القسط الشهري</dt><b>' + U.egp(o.plan.monthly) + '</b></div>' +
      '<div class="total"><dt>إجمالي سعر البيع</dt><b>' + U.egp(o.plan.total) + '</b></div></div></div>' +
      '<div class="inline-fields" style="margin-top:14px">' +
      '<button class="btn ghost" data-go="#/">الرئيسية</button>' +
      '<button class="btn" data-go="#/track">متابعة الطلب</button></div>' +
      footer() + '</div>';
    App.shell('shop', '', html);
    bindGo();
  }

  /* ================= متابعة الطلب ================= */
  function track() {
    var saved = App.phone();
    var html = '<div class="wrap" style="padding-top:14px">' +
      '<h1 class="h1">طلباتي</h1><p class="sub">اكتب رقم الموبايل وكود الطلب اللي وصلك.</p>' +
      '<div class="card pad" style="margin-top:12px">' +
      '<div class="field"><label>الموبايل</label><input id="t_phone" type="tel" inputmode="numeric" maxlength="11" value="' + U.esc(saved) + '" placeholder="01xxxxxxxxx"></div>' +
      '<div class="field"><label>كود الطلب</label><input id="t_code" type="text" placeholder="SJ-123456"></div>' +
      '<button class="btn" id="t_go">' + U.ic('search') + 'دوّر على الطلب</button></div>' +
      '<div id="t_res"></div>' + footer() + '</div>';
    App.shell('shop', '#/track', html);
    U.qs('#t_go').addEventListener('click', function () {
      var ph = U.qs('#t_phone').value.replace(/\D/g, '');
      var cd = U.qs('#t_code').value.trim().toUpperCase();
      var o = DB.orders().filter(function (x) { return x.customer.phone === ph && x.code.toUpperCase() === cd; })[0];
      if (!o) { U.qs('#t_res').innerHTML = '<div class="empty">' + U.ic('alert') + 'مفيش طلب بالبيانات دي.</div>'; return; }
      App.setPhone(ph);
      U.qs('#t_res').innerHTML = orderCard(o);
      bindGo();
    });
    if (saved) {
      var mine = DB.ordersByPhone(saved);
      if (mine.length) {
        U.qs('#t_res').innerHTML = '<div class="sechead"><h2 class="h2">طلباتك على الرقم ده</h2></div>' +
          mine.map(function (o) { return orderCard(o); }).join('');
        bindGo();
      }
    }
  }

  var ST = {
    new: ['جديد', 'grey'], review: ['تحت المراجعة', 'warn'], approved: ['متوافق عليه', 'ok'], rejected: ['مرفوض', 'bad']
  };
  function statusPill(st) { var x = ST[st] || ST.new; return '<span class="pill ' + x[1] + '">' + x[0] + '</span>'; }

  function orderCard(o) {
    var st = C.orderStats(o);
    var steps = [
      ['تم التقديم', o.createdAt, true],
      ['تحت المراجعة', o.createdAt, o.status !== 'new'],
      [o.status === 'rejected' ? 'مرفوض' : 'متوافق عليه', o.decision ? o.decision.at : null, o.status === 'approved' || o.status === 'rejected'],
      ['الاستلام والتوصيل', o.status === 'approved' ? o.approvedAt : null, false]
    ];
    return '<div class="card pad" style="margin-bottom:10px">' +
      '<div class="between"><div><b class="b">' + U.esc(o.item.name) + '</b>' +
      '<div class="tiny muted mono">' + o.code + ' · ' + U.d(o.createdAt) + '</div></div>' + statusPill(o.status) + '</div>' +
      '<div class="hr"></div>' +
      '<div class="summary">' +
      '<div><dt>المقدم</dt><b>' + U.egp(o.plan.down) + '</b></div>' +
      '<div><dt>القسط</dt><b>' + U.egp(o.plan.monthly) + ' × ' + U.ar(o.plan.months) + '</b></div>' +
      '<div><dt>الإجمالي</dt><b>' + U.egp(o.plan.total) + '</b></div></div>' +
      (o.status === 'rejected' && o.decision && o.decision.reason ? '<div class="banner">' + U.ic('alert') + '<p>' + U.esc(o.decision.reason) + '</p></div>' : '') +
      '<div class="tl" style="margin-top:10px">' + steps.map(function (s, i) {
        var cls = s[2] ? (i === 3 ? 'now' : 'on') : '';
        return '<div class="' + cls + '"><b>' + s[0] + '</b><span>' + (s[1] ? U.d(s[1]) : 'لسه') + '</span></div>';
      }).join('') + '</div>' +
      (o.status === 'approved' ? '<button class="btn soft sm" data-go="#/my" style="width:100%;margin-top:8px">شوف جدول الأقساط</button>' : '') +
      '</div>';
  }

  /* ================= أقساطي ================= */
  function my() {
    var ph = App.phone();
    if (!ph) {
      var html = '<div class="wrap" style="padding-top:14px">' +
        '<h1 class="h1">أقساطي</h1><p class="sub">اكتب رقم الموبايل اللي قدّمت بيه الطلب.</p>' +
        '<div class="card pad" style="margin-top:12px">' +
        '<div class="field"><label>الموبايل</label><input id="m_phone" type="tel" inputmode="numeric" maxlength="11" placeholder="01xxxxxxxxx"></div>' +
        '<button class="btn" id="m_go">دخول</button></div>' + footer() + '</div>';
      App.shell('shop', '#/my', html);
      U.qs('#m_go').addEventListener('click', function () {
        var v = U.qs('#m_phone').value.replace(/\D/g, '');
        if (!/^01[0-9]{9}$/.test(v)) return U.toast('رقم الموبايل مش مظبوط');
        App.setPhone(v); App.render();
      });
      return;
    }

    var mine = DB.ordersByPhone(ph).filter(function (o) { return o.status === 'approved'; });
    var body = '';
    if (!mine.length) {
      body = '<div class="empty">' + U.ic('wallet') + 'مفيش أقساط على الرقم ده لحد الآن.</div>';
    } else {
      body = mine.map(function (o) {
        var st = C.orderStats(o);
        return '<div class="card pad" style="margin-bottom:12px">' +
          '<div class="between"><div><b class="b">' + U.esc(o.item.name) + '</b>' +
          '<div class="tiny muted mono">' + o.code + '</div></div>' +
          (st.overdue ? '<span class="pill bad">متأخر ' + U.ar(st.overdue) + '</span>' : '<span class="pill ok">منتظم</span>') + '</div>' +
          '<div class="calc-out" style="margin-top:10px">' +
          '<div class="wide"><span>القسط الجاي</span><b>' +
          (st.next ? U.dm(st.next.due) + ' · ' + U.egp(st.next.amount) : 'خلصت') + '</b></div>' +
          '<div><span>القسط الشهري</span><b>' + U.egp(o.plan.monthly) + '</b></div>' +
          '<div><span>المتبقي</span><b>' + U.egp(st.remaining) + '</b></div>' +
          '<div><span>إجمالي سعر البيع</span><b>' + U.egp(o.plan.total) + '</b></div>' +
          '<div><span>المقدم</span><b>' + U.egp(o.plan.down) + '</b></div></div>' +
          '<div style="height:8px;border-radius:99px;background:#EFEBE0;overflow:hidden;margin:12px 0 4px">' +
          '<i style="display:block;height:100%;width:' + st.progress + '%;background:linear-gradient(90deg,var(--deep),#1C7A6B)"></i></div>' +
          C.checkLine(o.plan, C.verifyOrder(o)) +
          '<div class="tiny muted">اتدفع ' + U.egp(st.paid) + ' من ' + U.egp(st.payable) + ' · ' + U.ar(st.paidCount) + '/' + U.ar(st.count) + ' قسط</div>' +
          '<div class="hr"></div>' +
          '<table class="tbl"><thead><tr><th>#</th><th>الاستحقاق</th><th>المبلغ</th><th>الحالة</th></tr></thead><tbody>' +
          o.installments.map(function (it) {
            var late = !it.paidAt && new Date(it.due).getTime() < Date.now() - 86400000;
            return '<tr><td class="n">' + U.ar(it.n) + '</td><td>' + U.dm(it.due) + '</td><td class="n">' + U.num(it.amount) + '</td>' +
              '<td>' + (it.paidAt ? '<span class="pill ok">مدفوع</span>' : late ? '<span class="pill bad">متأخر</span>' : '<span class="pill grey">مستحق</span>') + '</td></tr>';
          }).join('') + '</tbody></table>' +
          (st.next ? '<button class="btn" style="margin-top:12px" data-pay="' + o.id + '|' + st.next.n + '">ادفع القسط الجاي (' + U.egp(st.next.amount) + ')</button>' : '') +
          '</div>';
      }).join('');
    }

    var html = '<div class="wrap" style="padding-top:14px">' +
      '<div class="between"><div><h1 class="h1">أقساطي</h1><p class="sub">' + U.ar(ph) + '</p></div>' +
      '<button class="btn xs ghost" id="chg">تغيير الرقم</button></div>' +
      '<div style="margin-top:12px">' + body + '</div>' + footer() + '</div>';
    App.shell('shop', '#/my', html);
    U.qs('#chg').addEventListener('click', function () { App.setPhone(''); App.render(); });
    U.qsa('[data-pay]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-pay').split('|');
        paySheet(p[0], +p[1]);
      });
    });
  }

  function paySheet(orderId, n) {
    var o = DB.order(orderId);
    var it = o.installments.filter(function (x) { return x.n === n; })[0];
    U.sheet('<h3>سداد القسط ' + U.ar(n) + '</h3>' +
      '<p class="sub" style="margin-bottom:12px">' + U.esc(o.item.name) + ' · ' + U.egp(it.amount) + '</p>' +
      '<div class="steps">' +
      '<div class="step"><span class="ic" style="background:var(--deep-soft);color:var(--deep);width:34px;height:34px;border-radius:11px;display:grid;place-items:center;flex:none">' + U.ic('cash') + '</span><span><b>فودافون كاش / إنستاباي</b><span>حوّل على رقم المحل ' + U.ar(S().phone) + ' وابعت صورة التحويل على واتساب.</span></span></div>' +
      '<div class="step"><span class="ic" style="background:var(--deep-soft);color:var(--deep);width:34px;height:34px;border-radius:11px;display:grid;place-items:center;flex:none">' + U.ic('grid') + '</span><span><b>في الفرع</b><span>' + U.esc(S().address) + '</span></span></div>' +
      '</div>' +
      '<button class="btn" id="payDone" style="margin-top:14px">حوّلت المبلغ</button>' +
      '<button class="btn ghost" id="payCancel" style="margin-top:8px">إلغاء</button>');
    U.qs('#payCancel').addEventListener('click', U.closeSheet);
    U.qs('#payDone').addEventListener('click', function () {
      DB.requestPay(orderId, n);
      U.closeSheet();
      U.toast('وصلنا إشعارك، هنأكد التحويل ونحدّث الجدول');
      App.render();
    });
  }

  /* ================= إشعارات ================= */
  function notes() {
    var list = DB.notes('customer', App.phone());
    var html = '<div class="wrap" style="padding-top:14px">' +
      '<h1 class="h1">الإشعارات</h1>' +
      (list.length ? '<div class="card pad" style="margin-top:12px">' + list.map(function (n) {
        return '<div class="lrow"><span class="ic">' + U.ic('bell') + '</span><span class="grow"><b>' + U.esc(n.title) + '</b>' +
          '<span>' + U.esc(n.body) + '</span><span class="tiny">' + U.d(n.at) + '</span></span></div>';
      }).join('') + '</div>' : '<div class="empty">' + U.ic('bell') + 'مفيش إشعارات لحد الآن.</div>') +
      footer() + '</div>';
    App.shell('shop', '#/notes', html);
    DB.markRead('customer', App.phone());
  }

  /* ================= المزيد / معلومات ================= */
  function info() {
    var s = S();
    var html = '<div class="wrap" style="padding-top:14px">' +
      '<h1 class="h1">عن ' + U.esc(s.shop) + '</h1>' +
      '<p class="sub">' + U.esc(s.tagline) + ' — بيع كاش وتقسيط بالمرابحة.</p>' +

      '<div class="sechead"><h2 class="h2">شروط التقسيط</h2></div>' +
      '<div class="card pad small">' +
      '<div class="stat-line"><span>الحد الأدنى للمقدم</span><b>' + U.ar(s.minDownPct) + '٪</b></div>' +
      '<div class="stat-line"><span>مدة التقسيط</span><b>من ' + U.ar(6) + ' لـ ' + U.ar(36) + ' شهر</b></div>' +
      '<div class="stat-line"><span>الحد الأقصى للقسط من الدخل</span><b>' + U.ar(s.maxIncomeShare) + '٪</b></div>' +
      '<div class="stat-line"><span>التأخير</span><b>بدون زيادة</b></div>' +
      '<div class="hr"></div>' +
      '<div class="muted">' + U.esc(s.latePolicy) + '</div></div>' +

      '<div class="sechead"><h2 class="h2">المستندات المطلوبة</h2></div>' +
      '<div class="card pad small">بطاقة الرقم القومي (سارية) · إثبات دخل (مفردات مرتب أو كشف حساب) · إيصال مرافق · ضامن لو الطلب محتاج.</div>' +

      '<div class="sechead"><h2 class="h2">تواصل معانا</h2></div>' +
      '<div class="card pad">' +
      '<div class="lrow"><span class="ic">' + U.ic('phone') + '</span><span class="grow"><b>' + U.ar(s.phone) + '</b><span>اتصال</span></span></div>' +
      '<a class="lrow" style="text-decoration:none;color:inherit" target="_blank" rel="noopener" href="https://wa.me/' + U.esc(s.whatsapp) + '">' +
      '<span class="ic">' + U.ic('phone') + '</span><span class="grow"><b>واتساب</b><span>' + U.ar(s.whatsapp) + '</span></span></a>' +
      '<div class="lrow"><span class="ic">' + U.ic('grid') + '</span><span class="grow"><b>' + U.esc(s.address) + '</b><span>' + U.esc(s.hours) + '</span></span></div>' +
      '</div>' +

      '<div class="sechead"><h2 class="h2">للموظفين</h2></div>' +
      '<div class="card pad"><div class="between"><div><b class="b">دخول لوحة المحل</b><div class="tiny muted">الطلبات · التحصيل · التقارير</div></div>' +
      '<button class="btn sm ghost" data-go="#/enter">دخول</button></div></div>' +
      footer() + '</div>';
    App.shell('shop', '#/info', html);
    bindGo();
  }

  /* ================= دخول الأدوار ================= */
  function enter() {
    var html = '<div class="gate">' +
      '<img class="logo" src="./assets/img/icon-192.png" alt="' + U.esc(S().shop) + '">' +
      '<div><h1>' + U.esc(S().shop) + '</h1><p>' + U.esc(S().tagline) + ' — نسخة تجريبية</p></div>' +
      '<div class="doors">' +
      '<button class="door" data-role="customer">' +
      '<span class="ic">' + U.ic('user') + '</span><span class="grow"><b>عميل</b><span>تصفح، احسب قسطك، قدّم طلب وتابع أقساطك</span></span><span class="go">' + U.ic('chev') + '</span></button>' +
      '<button class="door" data-role="staff">' +
      '<span class="ic">' + U.ic('receipt') + '</span><span class="grow"><b>موظف</b><span>طلبات التقسيط، العملاء، وتسجيل التحصيل</span></span><span class="go">' + U.ic('chev') + '</span></button>' +
      '<button class="door" data-role="manager">' +
      '<span class="ic">' + U.ic('chart') + '</span><span class="grow"><b>مدير</b><span>كل حاجة + خطط التقسيط والتقارير</span></span><span class="go">' + U.ic('chev') + '</span></button>' +
      '</div>' +
      '<div class="foot">النسخة دي تجريبية: الدخول بالأدوار من غير كلمة سر، والبيانات محفوظة على الجهاز.<br>لما نركّب الحسابات الحقيقية، كل موظف هيبقى له دخول باسمه.</div>' +
      '</div>';
    App.shell('shop', '', html, { nav: false });
    U.qsa('.door').forEach(function (b) {
      b.addEventListener('click', function () {
        var role = b.getAttribute('data-role');
        if (role === 'customer') {
          DB.setSession(null);
          App.go('#/');
          return;
        }
        DB.setSession({ role: role, name: role === 'manager' ? 'محمد جمال (مدير)' : 'أ. سعيد (موظف)' });
        App.go('#/admin');
      });
    });
  }

  w.CUST = {
    home: home, category: category, product: product, apply: apply, track: track,
    my: my, notes: notes, info: info, enter: enter,
    statusPill: statusPill, footer: footer, pcard: pcard, bindGo: bindGo
  };
})(window);
