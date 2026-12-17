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

  var DOCL = { nid: 'بطاقة الرقم القومي', income: 'إثبات دخل', utility: 'إيصال مرافق', guarantorDoc: 'بطاقة الضامن' };
  var pdp = { months: 12 };            /* حالة حاسبة صفحة المنتج */
  var co = null;                        /* حالة إتمام الطلب */
  var catState = { sort: 'new', only: '', months: 12, sub: 'الكل' };

  function S() { return DB.settings(); }
  function prod(id) { return DB.product(id); }
  function plans() { return S().plans || []; }
  function rateOf(months) {
    var r = 0;
    plans().forEach(function (p) { if (+p.months === +months) r = +p.rate; });
    return r;
  }

  function footer() {
    var s = S();
    return '<div class="footer">' +
      '<b>' + U.esc(s.shop) + '</b> — ' + U.esc(s.tagline) + '<br>' +
      U.esc(s.address) + '<br>' + U.esc(s.hours) + ' · ' + U.ar(s.phone) + '<br>' +
      '<span class="tiny">أسعار الكاش والخطط بتتأكد من المحل قبل التعاقد، والسعر النهائي هو المكتوب في العقد.</span>' +
      '<div class="buildtag">نسخة الموقع: ' + U.esc(w.RAHIL_BUILD || '—') + '</div>' +
      '</div>';
  }

  function bindGo() {
    U.qsa('[data-go]').forEach(function (b) {
      if (b._bound) return;
      b._bound = true;
      b.addEventListener('click', function (e) { e.stopPropagation(); App.go(b.getAttribute('data-go')); });
    });
  }

  /* ---------- كروت المنتجات ---------- */
  function instLine(p, months) {
    var dp = +S().defaultDownPct || 20;
    var m = C.plan(p.price, dp, months || S().defaultMonths || 12);
    return '<div class="inst"><span>' + U.ar(m.months) + ' شهر · مقدم ' + U.ar(dp) + '٪</span><b>' + U.egp(m.monthly) + '</b></div>';
  }

  function artOf(p) {
    if (p.img) return '<img class="pimg" src="./' + U.esc(String(p.img).replace(/^\.\//, '')) + '" alt="' + U.esc(p.name) + '" loading="lazy">';
    return U.artSVG(p.art, p.tone);
  }

  function gcard(p, monthsOverride) {
    var m = C.plan(p.price, S().defaultDownPct || 20, monthsOverride || S().defaultMonths || 12);
    return '<div class="gcard" data-go="#/p/' + p.id + '">' +
      '<div class="art">' + artOf(p) +
      (p.disc ? '<span class="disc">خصم ' + U.ar(p.disc) + '٪</span>' : '') +
      '<button class="fav" data-fav="' + p.id + '" aria-label="المفضلة">' + U.ic('heart') + '</button>' +
      '</div>' +
      '<div class="body">' +
      '<span class="br">' + U.esc(p.brand) + '</span>' +
      '<b class="ttl">' + U.esc(p.name) + '</b>' +
      (p.rate ? '<span class="rate">' + U.ar(p.rate.toFixed(1)) + ' ' + U.ic('star') + '<i>(' + U.ar(p.rc || 0) + ')</i></span>' : '') +
      '<span class="price">' + (p.old ? '<s>' + U.num(p.old) + '</s> ' : '') + '<b>' + U.num(p.price) + ' ج.م</b></span>' +
      instLine(p, m.months) +
      '<button class="btn ghost sm addbtn" data-add="' + p.id + '">أضف للسلة</button>' +
      '</div></div>';
  }

  function rcard(p) {
    var m = C.plan(p.price, S().defaultDownPct || 20, S().defaultMonths || 12);
    return '<div class="rcard" data-go="#/p/' + p.id + '">' +
      '<div class="art">' + artOf(p) +
      (p.disc ? '<span class="disc">خصم ' + U.ar(p.disc) + '٪</span>' : '') + '</div>' +
      '<div class="body">' +
      '<span class="br">' + U.esc(p.brand) + '</span>' +
      '<b class="ttl">' + U.esc(p.name) + '</b>' +
      '<span class="price"><b>' + U.num(p.price) + ' ج.م</b></span>' +
      '<div class="inst"><span>مقدم ' + U.ar(+S().defaultDownPct || 20) + '٪ · ' + U.ar(m.months) + ' شهر</span><b>' + U.egp(m.monthly) + '</b></div>' +
      '</div></div>';
  }

  function bindAdds() {
    U.qsa('[data-add]').forEach(function (b) {
      if (b._bound) return;
      b._bound = true;
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var n = DB.cartAdd(b.getAttribute('data-add'), 1);
        U.toast('اتضاف للسلة · السلة فيها ' + U.ar(n));
        App.render();
      });
    });
    U.qsa('[data-fav]').forEach(function (b) {
      if (b._bound) return;
      b._bound = true;
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        b.classList.toggle('on');
        U.toast(b.classList.contains('on') ? 'اتضاف للمفضلة' : 'اتشال من المفضلة');
      });
    });
  }

  /* ---------- الأكثر طلبًا في القسم + كارت «مش لاقي النوع» ---------- */
  function hotSection(catName, items, n) {
    var arr = (items || []).slice().sort(function (a, b) {
      var d = (b.hot || 0) - (a.hot || 0);
      if (d) return d;
      return (b.price || 0) - (a.price || 0);
    }).slice(0, n || 4);
    if (!arr.length) return '';
    return '<div class="sechead"><h2 class="h2">الأكثر طلبًا في ' + U.esc(catName) + '</h2>' +
      '<span class="tiny muted">' + U.cnt(arr.length, 'model') + '</span></div>' +
      '<div class="grid2">' + arr.map(function (p) { return gcard(p); }).join('') + '</div>';
  }

  function cantFind() {
    var s = S();
    var tel = String(s.phone || '').replace(/\D/g, '');
    return '<div class="cantfind">' +
      '<b>مش لاقي النوع اللي بتدور عليه؟</b>' +
      '<p>قولنا محتاج إيه ونجيبه لك، كاش أو بالتقسيط.</p>' +
      '<div class="cfrow">' +
      '<a class="btn sm" href="https://wa.me/' + U.esc(s.whatsapp || tel) + '" target="_blank" rel="noopener">' + U.ic('phone') + 'واتساب</a>' +
      '<a class="btn ghost sm" href="tel:' + tel + '">' + U.ar(s.phone) + '</a>' +
      '</div></div>';
  }

  function serviceTrio() {
    return '<div class="trio">' +
      '<div>' + U.ic('truck') + '<b>توصيل وتركيب</b></div>' +
      '<div>' + U.ic('shield') + '<b>ضمان المحل</b></div>' +
      '<div>' + U.ic('doc') + '<b>عقد مكتوب</b></div>' +
      '</div>';
  }

  /* ================= الرئيسية ================= */
  function home() {
    var s = S();
    var prods = DB.products();
    var hot = prods.filter(function (p) { return p.hot; });
    if (hot.length < 3) hot = prods.slice(0, 5);
    var fresh = prods.slice(-6).reverse();
    var offer = w.SIRAJ.HOME.offer;

    var banner = '<div class="offerbanner">' +
      '<div class="obinner">' +
      '<img src="./assets/img/hero-banner.jpg?v=5" alt="' + U.esc(s.shop) + ' — أجهزة كهربائية وسجاد ومفارش بالقسط">' +
      '<span class="obtag">' + U.esc(offer.kicker) + '</span>' +
      '<div class="obchips"><span class="obchip">' + U.esc(offer.date) + '</span>' +
      '<span class="obchip gold">' + U.esc(offer.title) + '</span></div>' +
      '</div></div>';

    var html = '<div class="wrap home">' +
      '<div class="searchbar"><span class="sic">' + U.ic('search') + '</span>' +
      '<input id="q" type="search" placeholder="دوّر على: تلاجة، سجادة، مفارش..." autocomplete="off">' +
      '<button class="btn xs" id="qbtn">بحث</button></div>' +

      '<div class="chiprail">' +
      '<button class="chip on" data-go="#/cats">الكل</button>' +
      w.SIRAJ.CATS.map(function (c) { return '<button class="chip" data-go="#/c/' + c.id + '">' + c.name + '</button>'; }).join('') +
      '<button class="chip off" data-go="#/cats">عروض</button>' +
      '</div>' +

      banner +
      '<div class="promo">' +
      '<button class="applycta" data-go="#/apply"><span class="ic">' + U.ic('doc') + '</span>' +
      '<span class="grow"><b>قدّم طلب تقسيط</b><span>اختار المنتج والمقدم وشوف القسط في ثانية</span></span>' +
      '<span class="go">›</span></button>' +
      '<div class="promocards">' + prods.slice(0, 2).map(rcard).join('') + '</div>' +
      '</div>' +

      brandRail() +
      adCard() +
      '<div class="sechead"><h2 class="h2">الأكثر طلبًا</h2>' +
      '<span class="tiny muted">' + U.cnt(prods.length, 'product') + ' · <button class="more" data-go="#/cats">عرض الكل ›</button></span></div>' +
      '<div class="rail">' + hot.map(rcard).join('') + '</div>' +

      '<div class="sechead"><h2 class="h2">وصل حديثًا</h2>' +
      '<button class="more" data-go="#/cats">عرض الكل ›</button></div>' +
      '<div class="grid2">' + fresh.map(gcard).join('') + '</div>' +

      serviceTrio() +

      '<div class="sechead"><h2 class="h2">إزاي تقسط معانا؟</h2></div>' +
      '<div class="steps">' +
      '<div class="step"><span class="n">١</span><span><b>اختار المنتج واحسب قسطك</b><span>حدد المقدم وعدد الشهور، وشوف القسط الشهري قبل أي حاجة.</span></span></div>' +
      '<div class="step"><span class="n">٢</span><span><b>قدّم الطلب والمستندات</b><span>البطاقة وإثبات الدخل والضامن لو محتاج. كل ده من الموبايل.</span></span></div>' +
      '<div class="step"><span class="n">٣</span><span><b>موافقة واستلام</b><span>بنكلمك في نفس اليوم، وبعد الموافقة بنجهّز التوصيل والتركيب.</span></span></div>' +
      '</div>' +

      '<div class="card pad" style="margin-top:14px"><div class="between"><div>' +
      '<b class="b">عندك محل ومحتاج النظام ده؟</b>' +
      '<div class="tiny muted">نسخة المحل فيها الطلبات والتحصيل والتقارير.</div></div>' +
      '<button class="btn sm ghost" data-go="#/enter">دخول المحل</button></div></div>' +
      footer() + '</div>';

    App.shell('shop', '#/', html, { strip: true });
    bindHome();
  }

  function bindHome() {
    var q = U.qs('#q');
    function goSearch() {
      var v = (q && q.value || '').trim();
      if (v) App.go('#/search/' + encodeURIComponent(v));
    }
    if (q) {
      q.addEventListener('keydown', function (e) { if (e.key === 'Enter') goSearch(); });
    }
    var qb = U.qs('#qbtn');
    if (qb) qb.addEventListener('click', goSearch);
    bindAdds();
    bindGo();
  }

  /* ================= البحث ================= */
  function search(q) {
    var res = [];
    if (q && q.length >= 2) {
      var v = q.toLowerCase();
      res = DB.products().filter(function (p) {
        return (p.name + ' ' + p.brand + ' ' + (p.sub || '')).toLowerCase().indexOf(v) >= 0;
      });
    }
    var html = '<div class="wrap" style="padding-top:14px">' +
      '<div class="searchbar"><span class="sic">' + U.ic('search') + '</span>' +
      '<input id="sq" type="search" value="' + U.esc(q) + '" placeholder="اكتب اسم المنتج أو الماركة..." autocomplete="off">' +
      '<button class="btn xs" id="sbtn">بحث</button></div>' +
      (q ? '<div class="sechead"><h2 class="h2">نتايج البحث</h2><span class="tiny muted">' + U.cnt(res.length, 'product') + '</span></div>' : '') +
      (q && !res.length ? '<div class="empty">' + U.ic('search') + 'مفيش منتج بالاسم ده. جرّب كلمة تانية.</div>' : '') +
      '<div class="grid2">' + res.map(gcard).join('') + '</div>' +
      (q ? '' : '<div class="empty">' + U.ic('search') + 'اكتب حاجتين تلاتة من اسم المنتج.</div>') +
      footer() + '</div>';
    App.shell('shop', '', html, { back: '#/', title: 'البحث', sub: 'دوّر في كل الأقسام', cart: false });
    var sq = U.qs('#sq');
    function go() { var v = sq.value.trim(); App.go('#/search/' + encodeURIComponent(v)); }
    U.qs('#sbtn').addEventListener('click', go);
    sq.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    bindAdds();
    bindGo();
  }

  /* ================= قسم ================= */
  function adCard() {
    return '<a class="adcard" href="https://omargroup-eg.github.io/" target="_blank" rel="noopener noreferrer">' +
      '<span class="adtop"></span>' +
      '<span class="adbody">' +
      '<span class="adtag">إعلان شريك</span>' +
      '<span class="adhead"><span class="adlogo"><img src="./images/omar-emblem.svg" alt="عمر جروب" loading="lazy"></span>' +
      '<span class="adname"><b>عمر جروب</b><span>شحن رصيد · فواتير · تحويل فلوس · أجهزة</span></span></span>' +
      '<span class="adchips">' +
      '<span class="adchip on">شحن رصيد</span><span class="adchip">فواتير</span>' +
      '<span class="adchip">تحويل فلوس</span><span class="adchip">أجهزة</span></span>' +
      '<span class="adcta">افتح موقع عمر جروب</span>' +
      '<span class="adcredit">تم التنفيذ بواسطة <span dir="ltr">Mr: Muhammad Ashraf — 01287479146</span></span>' +
      '</span></a>';
  }

  function brandRail() {
    var bs = (w.SIRAJ.BRANDS || []).filter(function (b) { return b.logo; });
    if (!bs.length) return '';
    return '<div class="brandrail"><div class="brhead"><b>بنشتغل بماركات موثوقة</b>' +
      '<span class="tiny muted">' + U.cnt(bs.length, 'brand') + '</span></div>' +
      '<div class="brrow">' + bs.map(function (b) {
        return '<span class="brchip" title="' + U.esc(b.name_ar || b.name_en || '') + '">' +
          '<img src="./' + U.esc(b.logo) + '" alt="' + U.esc(b.name_ar || b.name_en || '') + '" loading="lazy"></span>';
      }).join('') + '</div></div>';
  }

  function soonCard(cat) {
    return '<div class="sooncard"><b>قريباً</b>' +
      '<span>' + U.esc(cat.name) + ' هتنزل على الموقع قريب — بنجهز الصور والأسعار.</span>' +
      '<span class="tiny muted">لو محتاج حاجة منهم دلوقتي كلمنا على ' + U.esc(DB.settings().phone || '') + '</span></div>';
  }

  /* ============ الأقسام: قسم ← ماركة ← نوع ← موديل ============ */
  var bState = { months: 0, sort: 'new' };

  function catOf(id) {
    return w.SIRAJ.CATS.filter(function (c) { return c.id === id; })[0] || null;
  }
  function brandOf(id) {
    return (w.SIRAJ.BRANDS || []).filter(function (b) { return b.id === id; })[0] || null;
  }
  function brandName(b) {
    return (b && (b.name_ar || b.name_en)) || '';
  }
  var CAT_IC = {
    fridges: 'box', freezers: 'box', washers: 'plug', dishwasher: 'plug', acs: 'plug',
    cooker: 'plug', tvs: 'tv', microwave: 'box', 'electric-ovens': 'box',
    'water-heaters': 'plug', vacuum: 'plug', fans: 'spark', 'air-heater': 'spark',
    iron: 'plug', 'water-dispenser': 'plug', 'kitchen-small': 'box', audio: 'tv',
    laptops: 'box', phones: 'box', carpets: 'carpet', bedding: 'bed'
  };

  /* كل الأقسام */
  function cats() {
    var prods = DB.products();
    var rows = w.SIRAJ.CATS.map(function (c) {
      var n = prods.filter(function (p) { return p.cat === c.id; }).length;
      return '<button class="cattile' + (c.soon ? ' soon' : '') + '" data-go="#/c/' + c.id + '">' +
        '<span class="cic">' + U.ic(CAT_IC[c.id] || 'box') + '</span>' +
        '<b>' + U.esc(c.name) + '</b>' +
        '<span class="tiny muted">' + (c.soon || !n ? 'قريباً' : U.cnt(n, 'product')) + '</span></button>';
    }).join('');
    var html = '<div class="wrap" style="padding-top:12px">' +
      '<div class="crumbs"><button data-go="#/">الرئيسية</button> / <span>الأقسام</span></div>' +
      '<div class="sechead"><h2 class="h2">كل الأقسام</h2>' +
      '<span class="tiny muted">' + U.ar(w.SIRAJ.CATS.length) + ' قسم</span></div>' +
      '<div class="catgrid">' + rows + '</div>' + footer() + '</div>';
    App.shell('shop', '#/cats', html, { back: '#/', title: 'الأقسام', sub: 'اختار القسم اللي محتاجه', cart: true });
    bindGo();
  }

  function soonPage(cat) {
    var html = '<div class="wrap" style="padding-top:12px">' +
      '<div class="crumbs"><button data-go="#/">الرئيسية</button> / <button data-go="#/cats">الأقسام</button> / <span>' + U.esc(cat.name) + '</span></div>' +
      soonCard(cat) + footer() + '</div>';
    App.shell('shop', '#/c/' + cat.id, html, { back: '#/cats', title: cat.name, sub: 'قريباً', cart: true });
    bindGo();
  }

  function category(catId, brandId, typeId) {
    var cat = catOf(catId);
    if (!cat) { cats(); return; }
    var all = DB.products().filter(function (p) { return p.cat === cat.id; });
    if (cat.soon || !all.length) { soonPage(cat); return; }
    if (!bState.months) bState.months = +S().defaultMonths || 12;

    /* ---------- ١) ماركات القسم بس ---------- */
    if (!brandId) {
      var map = {}, order = [];
      all.forEach(function (p) {
        var k = p.brandId || 'other';
        if (!map[k]) { map[k] = []; order.push(k); }
        map[k].push(p);
      });
      order.sort(function (a, b) { return map[b].length - map[a].length; });
      var tiles = order.map(function (id) {
        var b = brandOf(id) || {};
        var nm = brandName(b) || (map[id][0] || {}).brand || id;
        return '<button class="brtile" data-go="#/c/' + cat.id + '/' + id + '">' +
          (b.logo ? '<img src="./' + U.esc(b.logo) + '" alt="' + U.esc(nm) + '" loading="lazy">'
            : '<span class="brno">' + U.esc(nm) + '</span>') +
          '<b>' + U.esc(nm) + '</b>' +
          '<span class="tiny muted">' + U.cnt(map[id].length, 'product') + '</span></button>';
      }).join('');
      var html1 = '<div class="wrap" style="padding-top:12px">' +
        '<div class="crumbs"><button data-go="#/">الرئيسية</button> / <button data-go="#/cats">الأقسام</button> / <span>' + U.esc(cat.name) + '</span></div>' +
        '<div class="sechead"><h2 class="h2">ماركات ' + U.esc(cat.name) + '</h2>' +
        '<span class="tiny muted">' + U.cnt(order.length, 'brand') + ' · ' + U.cnt(all.length, 'product') + '</span></div>' +
        '<div class="brgrid">' + tiles +
        '<button class="brtile" data-go="#/c/' + cat.id + '/all"><span class="brno">' + U.ic('grid') + '</span>' +
        '<b>كل الماركات</b><span class="tiny muted">' + U.cnt(all.length, 'product') + '</span></button>' +
        '</div>' + serviceTrio() + hotSection(cat.name, all, 4) + cantFind() + footer() + '</div>';
      App.shell('shop', '#/c/' + cat.id, html1, {
        back: '#/cats', title: cat.name,
        sub: U.cnt(order.length, 'brand') + ' · ' + U.cnt(all.length, 'product'), cart: true
      });
      bindGo();
      return;
    }

    /* ---------- ٢) أنواع الماركة ---------- */
    var brand = brandId === 'all' ? null : brandOf(brandId);
    var items = brandId === 'all' ? all.slice() : all.filter(function (p) { return (p.brandId || 'other') === brandId; });
    if (!items.length) { App.go('#/c/' + cat.id); return; }
    var bName = brand ? brandName(brand) : 'كل الماركات';
    var bHash = '#/c/' + cat.id + '/' + brandId;

    var groups = BROWSE.hasTypes(cat.id) ? BROWSE.list(cat.id, items) : [];
    if (!typeId && groups.length > 1) {
      var ttiles = groups.map(function (g) {
        return '<button class="typetile" data-go="' + bHash + '/' + g.id + '">' +
          '<span class="tname">' + U.esc(g.name) + '</span>' +
          '<span class="tcount">' + U.cnt(g.items.length, 'model') + '</span>' +
          '<span class="tgo">›</span></button>';
      }).join('');
      var html2 = '<div class="wrap" style="padding-top:12px">' +
        '<div class="crumbs"><button data-go="#/">الرئيسية</button> / <button data-go="#/cats">الأقسام</button> / ' +
        '<button data-go="#/c/' + cat.id + '">' + U.esc(cat.name) + '</button> / <span>' + U.esc(bName) + '</span></div>' +
        '<div class="sechead"><h2 class="h2">أنواع ' + U.esc(cat.name) + '</h2>' +
        '<span class="tiny muted">' + U.esc(bName) + ' · ' + U.cnt(items.length, 'model') + '</span></div>' +
        '<div class="typegrid">' + ttiles + '</div>' + hotSection(cat.name, all, 4) + cantFind() + serviceTrio() + footer() + '</div>';
      App.shell('shop', bHash, html2, {
        back: '#/c/' + cat.id, title: bName, sub: cat.name + ' · ' + U.cnt(groups.length, 'type'), cart: true
      });
      bindGo();
      return;
    }

    /* ---------- ٣) الموديلات ---------- */
    var base = (!typeId || typeId === 'all' || !groups.length) ? items : BROWSE.filter(cat.id, items, typeId);
    var tName = BROWSE.typeName(cat.id, typeId || 'all');

    function sorted() {
      var arr = base.slice();
      if (bState.sort === 'cheap') arr.sort(function (a, b) { return a.price - b.price; });
      else if (bState.sort === 'mo') arr.sort(function (a, b) {
        return C.plan(a.price, 20, bState.months).monthly - C.plan(b.price, 20, bState.months).monthly;
      });
      else arr.sort(function (a, b) { return (b.hot || 0) - (a.hot || 0); });
      return arr;
    }

    function paint() {
      var box = U.qs('#plist');
      if (!box) return;
      var arr = sorted();
      box.innerHTML = arr.length ? arr.map(function (p) { return gcard(p, bState.months); }).join('')
        : '<div class="empty">' + U.ic('box') + 'مفيش موديلات في النوع ده.</div>';
      var cnt = U.qs('#pcount');
      if (cnt) cnt.textContent = U.cnt(arr.length, 'model');
      bindAdds(); bindGo();
    }

    var html3 = '<div class="wrap" style="padding-top:12px">' +
      '<div class="crumbs"><button data-go="#/">الرئيسية</button> / <button data-go="#/cats">الأقسام</button> / ' +
      '<button data-go="#/c/' + cat.id + '">' + U.esc(cat.name) + '</button> / ' +
      '<button data-go="' + bHash + '">' + U.esc(bName) + '</button>' +
      (typeId && typeId !== 'all' ? ' / <span>' + U.esc(tName) + '</span>' : '') + '</div>' +
      '<div class="sortrow">' +
      '<button class="sbtn' + (bState.sort === 'new' ? ' on' : '') + '" id="sortBtn">' + U.ic('sort') + 'ترتيب</button>' +
      '<button class="sbtn on" id="instBtn">' + U.ic('wallet') + 'قسط شهري</button>' +
      '</div>' +
      '<div class="between" style="margin:10px 0 8px">' +
      '<span class="tiny muted"><b id="pcount">' + U.cnt(base.length, 'model') + '</b> · سعر الكاش شامل الضريبة</span>' +
      '<span class="tiny muted">مقدم ' + U.ar(+S().defaultDownPct || 20) + '٪ · ' + U.ar(bState.months) + ' شهر</span></div>' +
      '<div id="plist" class="grid2"></div>' + footer() + '</div>';

    App.shell('shop', bHash + (typeId ? '/' + typeId : ''), html3, {
      back: groups.length > 1 ? bHash : '#/c/' + cat.id,
      title: cat.name + ' · ' + bName,
      sub: tName + ' · ' + U.cnt(base.length, 'model'), cart: true
    });

    U.qs('#sortBtn').addEventListener('click', function () {
      U.sheet('<h3>ترتيب الموديلات</h3><p class="sub" style="margin-bottom:12px">اختار الترتيب اللي يريحك.</p>' +
        '<div class="chips">' +
        ['new:الأكثر طلبًا', 'cheap:الأرخص سعرًا', 'mo:أقل قسط شهري'].map(function (o) {
          var k = o.split(':')[0];
          return '<button class="chip' + (bState.sort === k ? ' on' : '') + '" data-pick="' + k + '">' + o.split(':')[1] + '</button>';
        }).join('') + '</div>');
      U.qsa('[data-pick]').forEach(function (b) {
        b.addEventListener('click', function () {
          bState.sort = b.getAttribute('data-pick');
          U.closeSheet(); paint();
        });
      });
    });
    U.qs('#instBtn').addEventListener('click', function () {
      U.sheet('<h3>مدة التقسيط</h3><p class="sub" style="margin-bottom:12px">القسط المعروض بيتحسب على المدة دي (مقدم ' + U.ar(+S().defaultDownPct || 20) + '٪).</p>' +
        '<div class="chips">' + plans().map(function (p) {
          return '<button class="chip' + (+bState.months === +p.months ? ' on' : '') + '" data-m="' + p.months + '">' + U.ar(p.months) + ' شهر</button>';
        }).join('') + '</div>');
      U.qsa('[data-m]').forEach(function (b) {
        b.addEventListener('click', function () {
          bState.months = +b.getAttribute('data-m');
          U.closeSheet();
          var sub = U.qs('.ptitle span');
          if (sub) sub.textContent = tName + ' · ' + U.cnt(base.length, 'model');
          paint();
        });
      });
    });
    paint();
  }

  /* ================= صفحة المنتج ================= */
  function product(id) {
    var p = prod(id);
    if (!p) { App.go('#/'); return; }
    pdp.months = +S().defaultMonths || 12;
    var down = +S().defaultDownPct || 20;

    function calcBox() {
      var pl = C.plan(p.price, down, pdp.months);
      return '<div class="calcbox">' +
        '<div class="between"><b>احسبها على التقسيط</b>' +
        '<span class="tiny muted">مقدم ' + U.ar(down) + '٪ · ربح ' + U.ar(pl.rate) + '٪</span></div>' +
        '<div class="bignum">' + U.egp(pl.monthly) + '<small>/ شهر</small></div>' +
        '<div class="chips grid5">' + plans().map(function (x) {
          return '<button class="chip' + (+x.months === +pdp.months ? ' on' : '') + '" data-m="' + x.months + '">' + U.ar(x.months) + '</button>';
        }).join('') + '</div>' +
        '<div class="rows">' +
        '<div><span>المقدم</span><b>' + U.egp(pl.down) + '</b></div>' +
        '<div><span>المتبقي بعد المقدم</span><b>' + U.egp(pl.payable) + '</b></div>' +
        '<div><span>إجمالي التقسيط</span><b>' + U.egp(pl.total) + '</b></div>' +
        '<div><span>القسط الأخير</span><b>' + U.egp(pl.lastAmount) + '</b></div>' +
        '</div>' + C.checkLine(pl) + '</div>';
    }

    var thumbs = [0, 1, 2, 3].map(function (i) {
      return '<button class="thumb' + (i === 0 ? ' on' : '') + '">' + U.artSVG(p.art, (p.tone + i) % 5) + '</button>';
    }).join('');

    var html = '<div class="wrap" style="padding-top:12px">' +
      '<div class="gallery"><div class="gmain">' + U.artSVG(p.art, p.tone) +
      '<div class="gbadges">' +
      (p.hot ? '<span class="pill gold">الأكثر مبيعًا</span>' : '') +
      (p.disc ? '<span class="pill bad">خصم ' + U.ar(p.disc) + '٪</span>' : '') +
      '<span class="pill">قسط ' + U.ar(pdp.months) + ' شهر</span></div></div>' +
      '<div class="thumbs">' + thumbs + '</div></div>' +

      '<div class="phead"><span class="br">' + U.esc(p.brand) + '</span>' +
      '<h1 class="h1">' + U.esc(p.name) + '</h1>' +
      '<div class="prate">' + (p.rate ? U.ar(p.rate.toFixed(1)) + ' ' + U.ic('star') + ' (' + U.ar(p.rc || 0) + ' تقييم)' : '') +
      ' · <span class="' + (p.stock > 0 ? 'in' : 'out') + '">' + (p.stock > 0 ? 'متاح في الفرع' : 'خلص') + '</span></div>' +
      '<div class="pprice">' + (p.old ? '<s>' + U.num(p.old) + ' ج.م</s>' : '') + '<b>' + U.num(p.price) + ' ج.م</b></div></div>' +

      '<div id="calcOut">' + calcBox() + '</div>' +
      '<button class="more" style="margin:2px 0 6px" data-go="#/apply/' + p.id + '">أو قدّم استمارة طلب سريعة ›</button>' +
      serviceTrio() +
      '<div class="sechead"><h2 class="h2">المواصفات</h2></div>' +
      '<div class="card pad"><div class="specs">' + (p.specs || []).map(function (s) {
        return '<div><dt>' + U.esc(s[0]) + '</dt><b>' + U.esc(s[1]) + '</b></div>';
      }).join('') + '</div></div>' +
      '<div class="note">' + U.ic('info') + '<p>ده بيع بالمرابحة: سعر البيع الكلي ثابت ومكتوب في العقد، ومفيش فايدة على التأخير. تعويض التأخير (لو حصل) بيتصرّف صدقة، مش دخل للمحل.</p></div>' +
      footer() + '</div>' +
      '<div class="sticky-cta show" id="buyBar"><div class="barrow">' +
      '<div class="barinfo"><span>القسط الشهري</span><b id="barMo">' + U.egp(C.plan(p.price, down, pdp.months).monthly) + '</b></div>' +
      '<button class="btn ghost sm" id="addBtn">أضف للسلة</button>' +
      '<button class="btn sm" id="buyBtn">اشتري بالقسط</button>' +
      '</div></div>';

    App.shell('shop', '', html, { back: '#/c/' + p.cat, title: 'تفاصيل المنتج', sub: 'أولاد رحيل · ' + (p.sub || ''), cart: true });

    U.qsa('#calcOut [data-m]').forEach(function (b) {
      b.addEventListener('click', function () {
        pdp.months = +b.getAttribute('data-m');
        U.qs('#calcOut').innerHTML = calcBox();
        U.qs('#barMo').textContent = U.egp(C.plan(p.price, down, pdp.months).monthly);
        U.qsa('#calcOut [data-m]').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
      });
    });
    U.qsa('.thumb').forEach(function (b) {
      b.addEventListener('click', function () {
        U.qsa('.thumb').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        var svg = b.querySelector('svg');
        U.qs('.gmain').innerHTML = svg.outerHTML + U.qs('.gbadges').outerHTML;
      });
    });
    U.qs('#addBtn').addEventListener('click', function () {
      var n = DB.cartAdd(p.id, 1);
      U.toast('اتضاف للسلة · السلة فيها ' + U.ar(n));
      App.render();
    });
    U.qs('#buyBtn').addEventListener('click', function () {
      DB.cartAdd(p.id, 1);
      App.go('#/cart');
    });
    bindGo();
  }

  /* ================= السلة ================= */
  var cartCoupon = null;

  function cartTotals() {
    var lines = DB.cartLines();
    var cash = lines.reduce(function (s, l) { return s + l.line; }, 0);
    var disc = cartCoupon ? Math.min(cartCoupon.amount, cash) : 0;
    var net = cash - disc;
    var pl = C.plan(net, +S().defaultDownPct || 20, +S().defaultMonths || 12);
    return { lines: lines, cash: cash, disc: disc, net: net, plan: pl };
  }

  function cart() {
    var t = cartTotals();
    var pl = t.plan;
    if (!t.lines.length) {
      App.shell('shop', '#/cart', '<div class="wrap" style="padding-top:14px">' +
        '<div class="empty">' + U.ic('cart') + 'السلة فاضية. اختار حاجة تعجبك من الأقسام.' +
        '<div style="margin-top:14px"><button class="btn sm" data-go="#/cats">اتفرج على المنتجات</button></div></div>' +
        footer() + '</div>', { back: '#/', title: 'السلة', sub: 'مفيش حاجة فيها', cart: false });
      bindGo();
      return;
    }

    var rows = t.lines.map(function (l) {
      var m = C.plan(l.p.price, +S().defaultDownPct || 20, +S().defaultMonths || 12);
      return '<div class="cline">' +
        '<div class="art">' + U.artSVG(l.p.art, l.p.tone) + '</div>' +
        '<div class="body">' +
        '<span class="br">' + U.esc(l.p.brand) + '</span>' +
        '<b class="ttl">' + U.esc(l.p.name) + '</b>' +
        '<div class="crow"><span class="price">' + (l.p.old ? '<s>' + U.num(l.p.old) + '</s> ' : '') + '<b>' + U.num(l.p.price) + ' ج.م</b></span>' +
        '<div class="qty"><button data-q="-1" data-id="' + l.p.id + '">−</button><b>' + U.ar(l.qty) + '</b>' +
        '<button data-q="1" data-id="' + l.p.id + '">+</button></div>' +
        '<button class="del" data-del="' + l.p.id + '">' + U.ic('trash') + '</button></div>' +
        '<div class="inst"><span>قسط ' + U.ar(m.months) + ' شهر</span><b>' + U.egp(m.monthly) + '/شهر</b></div>' +
        '</div>' +
        '</div>';
    }).join('');

    var html = '<div class="wrap" style="padding-top:12px">' +
      rows +
      '<div class="coupon"><div class="cin"><span>' + U.ic('tag') + '</span>' +
      '<input id="cCode" placeholder="كود الخصم" value="' + (cartCoupon ? U.esc(cartCoupon.code) : '') + '"></div>' +
      '<button class="btn sm" id="cApply">تطبيق</button></div>' +
      (cartCoupon ? '<div class="hint" style="color:var(--ok)">الكود اتطبق: ' + U.esc(cartCoupon.label) + '</div>' : '') +

      '<div class="card pad" style="margin-top:12px">' +
      '<div class="between"><b class="b">ملخص الطلب</b><span class="tiny muted">الأسعار شاملة الضريبة</span></div>' +
      '<div class="summary" style="margin-top:10px">' +
      '<div><dt>الإجمالي كاش</dt><b>' + U.egp(t.cash) + '</b></div>' +
      (t.disc ? '<div><dt>خصم الكود</dt><b style="color:var(--ok)">− ' + U.egp(t.disc) + '</b></div>' : '') +
      '<div><dt>التوصيل والتركيب (الزقازيق)</dt><b>مجاني</b></div>' +
      '<div><dt>المقدم المطلوب ' + U.ar(pl.downPct) + '٪</dt><b>' + U.egp(pl.down) + '</b></div>' +
      '<div class="total"><dt>إجمالي التقسيط ' + U.ar(pl.months) + ' شهر</dt><b>' + U.egp(pl.total) + '</b></div>' +
      '</div>' +
      '<div class="tiny muted" style="margin-top:8px">قسط السلة ' + U.egp(pl.monthly) + ' × ' + U.ar(pl.months) + ' شهر · القسط الأخير ' + U.egp(pl.lastAmount) + ' (سعر كاش + ربح ' + U.ar(pl.rate) + '٪ على المتبقي بعد المقدم).</div>' +
      C.checkLine(pl) + '</div>' +
      serviceTrio() + footer() + '</div>' +
      '<div class="sticky-cta show"><div class="barrow">' +
      '<div class="barinfo"><span>هتدفع مقدم</span><b>' + U.egp(pl.down) + '</b></div>' +
      '<button class="btn" id="toCheckout">إتمام الطلب ›</button></div></div>';

    App.shell('shop', '#/cart', html, { back: '#/', title: 'السلة', sub: U.cnt(t.lines.length, 'product'), cart: false });

    U.qsa('[data-q]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-id');
        var cur = (DB.cartLines().filter(function (l) { return l.p.id === id; })[0] || {}).qty || 1;
        DB.cartSet(id, cur + (+b.getAttribute('data-q')));
        App.render();
      });
    });
    U.qsa('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        DB.cartRemove(b.getAttribute('data-del'));
        U.toast('اتشال من السلة');
        App.render();
      });
    });
    U.qs('#cApply').addEventListener('click', function () {
      var v = (U.qs('#cCode').value || '').trim().toUpperCase();
      var cp = S().coupon || {};
      if (v && v === String(cp.code || '').toUpperCase()) {
        cartCoupon = { code: cp.code, amount: +cp.amount || 0, label: cp.label || '' };
        U.toast('الكود اتطبق');
      } else {
        cartCoupon = null;
        U.toast('الكود مش صح');
      }
      App.render();
    });
    U.qs('#toCheckout').addEventListener('click', function () { App.go('#/checkout'); });
    bindGo();
  }

  /* ================= إتمام الطلب ================= */
  function blankCheckout() {
    var last = DB.ordersByPhone(App.phone())[0];
    return {
      step: 1, name: last ? last.customer.name : '', phone: App.phone() || '',
      address: last ? last.customer.address : '', city: 'الزقازيق',
      months: +S().defaultMonths || 12, downPct: +S().defaultDownPct || 20,
      docs: {}, agree: false
    };
  }

  function checkout() {
    var t = cartTotals();
    if (!t.lines.length) { App.go('#/cart'); return; }
    if (!co) co = blankCheckout();
    var pl = C.plan(t.net, co.downPct, co.months);
    var st = co;

    function stepper() {
      var labels = ['البيانات', 'التقسيط', 'التأكيد'];
      return '<div class="stepper">' + labels.map(function (l, i) {
        var n = i + 1;
        var cls = st.step === n ? 'on' : (st.step > n ? 'done' : '');
        return '<div class="sstep ' + cls + '"><i>' + (st.step > n ? U.ic('check') : U.ar(n)) + '</i><span>' + l + '</span></div>';
      }).join('<div class="sline"></div>') + '</div>';
    }

    function body() {
      if (st.step === 1) {
        return '<div class="card pad">' +
          '<div class="fld"><label>الاسم</label><input id="f_name" value="' + U.esc(st.name) + '" placeholder="الاسم رباعي"></div>' +
          '<div class="fld"><label>الموبايل (والواتساب)</label><input id="f_phone" type="tel" inputmode="numeric" maxlength="11" value="' + U.esc(st.phone) + '" placeholder="01xxxxxxxxx"></div>' +
          '<div class="fld"><label>العنوان</label><input id="f_address" value="' + U.esc(st.address) + '" placeholder="الشارع ورقم العمارة والعلامة"></div>' +
          '</div>' +
          '<button class="btn" id="next1" style="margin-top:12px">التالي: التقسيط ›</button>';
      }
      if (st.step === 2) {
        var opts = plans().map(function (p) {
          var q = C.plan(t.net, st.downPct, p.months);
          return '<label class="planrow' + (+st.months === +p.months ? ' on' : '') + '" data-plan="' + p.months + '">' +
            '<span class="pr"><b>' + U.ar(p.months) + ' شهر</b><i>' + U.egp(q.monthly) + '/شهر</i></span>' +
            '<span class="pd"><i>مقدم ' + U.egp(q.down) + '</i><i>إجمالي ' + U.egp(q.total) + '</i></span>' +
            '<span class="dot"></span></label>';
        }).join('');
        var ups = [['nid', 'بطاقة الرقم القومي'], ['income', 'إثبات دخل'], ['utility', 'إيصال مرافق']].map(function (u) {
          var d = !!st.docs[u[0]];
          return '<label class="uprow' + (d ? ' on' : '') + '" data-doc="' + u[0] + '">' + U.ic(d ? 'check' : 'doc') +
            '<span>' + u[1] + '</span><input type="file" accept="image/*,application/pdf" style="display:none"></label>';
        }).join('');
        return '<div class="card pad">' +
          '<div class="between"><b class="b">خطة التقسيط</b><span class="tiny muted">ربح ' + U.ar(rateOf(st.months)) + '٪ · مقدم ' + U.ar(st.downPct) + '٪</span></div>' +
          '<div class="plans">' + opts + '</div>' +
          '<div class="tiny muted" style="margin-top:8px">المقدم ' + U.egp(pl.down) + ' · المتبقي ' + U.egp(pl.payable) + ' · القسط الأخير ' + U.egp(pl.lastAmount) + '</div>' +
          C.checkLine(pl) + '</div>' +
          '<div class="card pad" style="margin-top:10px"><b class="b">المستندات المطلوبة</b>' +
          '<div class="tiny muted" style="margin:4px 0 8px">صوّر الورق بالموبايل وارفعه هنا (اختياري في النسخة التجريبية).</div>' +
          '<div class="ups">' + ups + '</div></div>' +
          '<div class="inline-fields" style="margin-top:12px">' +
          '<button class="btn ghost" id="prev2">رجوع</button>' +
          '<button class="btn" id="next2">التالي: التأكيد ›</button></div>';
      }
      var items = t.lines.map(function (l) {
        return '<div class="lrow" style="border:0;padding:6px 0">' +
          '<span class="art sm">' + U.artSVG(l.p.art, l.p.tone) + '</span>' +
          '<div class="grow"><b>' + U.esc(l.p.name) + '</b><span>' + U.esc(l.p.brand) + ' · ' + U.ar(l.qty) + ' قطعة</span></div>' +
          '<div class="end"><b>' + U.num(l.line) + '</b><span class="tiny muted">ج.م</span></div></div>';
      }).join('');
      return '<div class="card pad">' +
        '<div class="between"><b class="b">الطلب</b><span class="pill gold">' + U.cnt(t.lines.length, 'product') + ' · سعر كاش</span></div>' +
        items +
        '<div class="summary" style="margin-top:8px;border-top:1px dashed var(--line);padding-top:8px">' +
        '<div><dt>سعر الكاش</dt><b>' + U.egp(t.net) + '</b></div>' +
        '<div><dt>المقدم</dt><b>' + U.egp(pl.down) + '</b></div>' +
        '<div><dt>القسط الشهري</dt><b>' + U.egp(pl.monthly) + ' × ' + U.ar(pl.months) + '</b></div>' +
        '<div class="total"><dt>إجمالي سعر البيع</dt><b>' + U.egp(pl.total) + '</b></div></div></div>' +
        '<div class="card pad" style="margin-top:10px"><b class="b">بياناتك</b>' +
        '<div class="summary" style="margin-top:8px">' +
        '<div><dt>الاسم</dt><b>' + U.esc(st.name || '—') + '</b></div>' +
        '<div><dt>الموبايل</dt><b>' + U.ar(st.phone || '—') + '</b></div>' +
        '<div><dt>العنوان</dt><b>' + U.esc(st.address || '—') + '</b></div>' +
        '<div><dt>المستندات</dt><b>' + U.ar(Object.keys(st.docs).length) + ' ملف</b></div></div></div>' +
        '<label class="check" style="margin-top:10px"><input type="checkbox" id="agree"' + (st.agree ? ' checked' : '') + '>' +
        '<span>أقرّ بصحة البيانات، وأعلم إن ده بيع بالمرابحة بسعر كلي ' + U.egp(pl.total) + ' على ' + U.ar(pl.months) + ' شهر، وإن المحل له حق الاستعلام الائتماني.</span></label>' +
        '<div class="inline-fields" style="margin-top:12px">' +
        '<button class="btn ghost" id="prev3">رجوع</button>' +
        '<button class="btn" id="send">' + U.ic('check') + 'تأكيد الطلب</button></div>';
    }

    var html = '<div class="wrap" style="padding-top:12px">' + stepper() + body() + '</div>' +
      '<div class="sticky-cta show"><div class="barrow">' +
      '<div class="barinfo"><span>هتدفع مقدم</span><b>' + U.egp(pl.down) + '</b></div>' +
      '<button class="btn" id="barNext">' + (st.step < 3 ? 'التالي ›' : 'تأكيد الطلب') + '</button></div></div>';

    App.shell('shop', '', html, { back: '#/cart', title: 'إتمام الطلب', sub: '٣ خطوات · البيانات والتقسيط والتأكيد', cart: false });

    function next() {
      if (st.step === 1) {
        st.name = U.qs('#f_name').value.trim();
        st.phone = U.qs('#f_phone').value.replace(/\D/g, '');
        st.address = U.qs('#f_address').value.trim();
        if (st.name.split(/\s+/).length < 2) return U.toast('اكتب اسمك');
        if (!/^01[0-9]{9}$/.test(st.phone)) return U.toast('رقم الموبايل مش مظبوط');
        if (!st.address) return U.toast('اكتب العنوان');
        App.setPhone(st.phone);
        st.step = 2; App.render(); return;
      }
      if (st.step === 2) { st.step = 3; App.render(); return; }
      send();
    }
    function send() {
      if (!st.agree) return U.toast('لازم توافق على الإقرار الأول');
      var items = t.lines.map(function (l) {
        return { productId: l.p.id, name: l.p.name, brand: l.p.brand, art: l.p.art, tone: l.p.tone, cat: l.p.cat, price: l.p.price, qty: l.qty };
      });
      var o = DB.addOrder({
        items: items, downPct: st.downPct, months: st.months, status: 'review',
        coupon: cartCoupon ? { code: cartCoupon.code, amount: t.disc } : null,
        customer: { name: st.name, nid: '', phone: st.phone, city: st.city, address: st.address, job: '', employer: '', income: 0 },
        docs: Object.keys(st.docs).map(function (k) { return { kind: DOCL[k] || k, name: st.docs[k] }; })
      });
      DB.cartClear();
      cartCoupon = null;
      co = null;
      done(o);
    }
    var n1 = U.qs('#next1'), n2 = U.qs('#next2'), s1 = U.qs('#send');
    if (n1) n1.addEventListener('click', next);
    if (n2) n2.addEventListener('click', next);
    if (s1) s1.addEventListener('click', send);
    var p2 = U.qs('#prev2'); if (p2) p2.addEventListener('click', function () { st.step = 1; App.render(); });
    var p3 = U.qs('#prev3'); if (p3) p3.addEventListener('click', function () { st.step = 2; App.render(); });
    var ag = U.qs('#agree'); if (ag) ag.addEventListener('change', function (e) { st.agree = e.target.checked; });
    U.qs('#barNext').addEventListener('click', next);
    U.qsa('[data-plan]').forEach(function (b) {
      b.addEventListener('click', function () { st.months = +b.getAttribute('data-plan'); App.render(); });
    });
    U.qsa('[data-doc]').forEach(function (lb) {
      var k = lb.getAttribute('data-doc');
      var inp = lb.querySelector('input[type=file]');
      lb.addEventListener('click', function (e) { if (e.target !== inp) inp.click(); });
      inp.addEventListener('change', function () {
        if (inp.files && inp.files[0]) { st.docs[k] = inp.files[0].name; App.render(); }
      });
    });
  }

  function done(o) {
    var html = '<div class="wrap" style="padding-top:24px">' +
      '<div class="card pad" style="text-align:center;border-color:var(--ok)">' +
      '<div class="okmark">' + U.ic('check') + '</div>' +
      '<h1 class="h1" style="font-size:20px">وصلنا طلبك</h1>' +
      '<p class="sub">رقم الطلب <b class="mono">' + U.esc(o.code) + '</b><br>هنكلمك على ' + U.ar(o.customer.phone) + ' خلال ٢٤ ساعة.</p>' +
      '</div>' +
      '<div class="card pad" style="margin-top:12px"><div class="summary">' +
      '<div><dt>الطلب</dt><b>' + U.cnt(o.itemsCount, 'product') + '</b></div>' +
      '<div><dt>المقدم</dt><b>' + U.egp(o.plan.down) + '</b></div>' +
      '<div><dt>القسط الشهري</dt><b>' + U.egp(o.plan.monthly) + ' × ' + U.ar(o.plan.months) + '</b></div>' +
      '<div class="total"><dt>إجمالي سعر البيع</dt><b>' + U.egp(o.plan.total) + '</b></div></div></div>' +
      '<div class="inline-fields" style="margin-top:14px">' +
      '<button class="btn ghost" data-go="#/">الرئيسية</button>' +
      '<button class="btn" data-go="#/orders">طلباتي</button></div>' +
      footer() + '</div>';
    App.shell('shop', '#/orders', html);
    bindGo();
  }

  /* ================= طلباتي ================= */
  var ordTab = 'all';
  var STATUS = {
    new: { t: 'قيد التجهيز', c: 'gold' },
    review: { t: 'قيد المراجعة', c: 'gold' },
    approved: { t: 'جاري', c: 'ok' },
    rejected: { t: 'ملغي', c: 'bad' },
    delivered: { t: 'تم التسليم', c: 'ok' },
    completed: { t: 'مكتمل', c: 'ok' },
    canceled: { t: 'ملغي', c: 'bad' }
  };
  function stOf(o) { return STATUS[o.status] || { t: o.status, c: 'grey' }; }
  function tabMatch(o, tab) {
    if (tab === 'all') return true;
    if (tab === 'active') return ['new', 'review', 'approved'].indexOf(o.status) >= 0;
    if (tab === 'done') return ['delivered', 'completed'].indexOf(o.status) >= 0;
    if (tab === 'cancel') return ['rejected', 'canceled'].indexOf(o.status) >= 0;
    return true;
  }

  /* تصغير صورة التحويل قبل التخزين */
  function shrink(file, cb) {
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var w = img.width, h = img.height, max = 900;
        if (w > max || h > max) { var r = Math.min(max / w, max / h); w = Math.round(w * r); h = Math.round(h * r); }
        var cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(img, 0, 0, w, h);
        cb(cv.toDataURL('image/jpeg', 0.62));
      };
      img.onerror = function () { cb(''); };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  /* جدول شهور العقد: الشهور بالعربي + ✓ للمدفوع + زرار «دفعت» */
  function contractCard(o) {
    var st = C.orderStats(o);
    var rows = (o.installments || []).map(function (it) {
      var late = !it.paidAt && !it.pending && new Date(it.due).getTime() < Date.now() - 86400000;
      var badge = it.paidAt ? '<span class="pill ok">مدفوع ✓</span>'
        : it.pending ? '<span class="pill gold">قيد المراجعة</span>'
          : late ? '<span class="pill bad">متأخر</span>' : '<span class="pill grey">مستحق</span>';
      var btn = (!it.paidAt && !it.pending)
        ? '<button class="btn xs" data-pay="' + o.id + '|' + it.n + '">دفعت</button>' : '';
      return '<div class="mrow">' +
        '<span class="mn">' + U.ar(it.n) + '</span>' +
        '<span class="grow"><b>' + U.monthLabel(U.monthKey(it.due)) + '</b>' +
        '<span class="tiny muted">استحقاق ' + U.d(it.due) + '</span></span>' +
        '<span class="end mono">' + U.num(it.amount) + '</span>' + badge + btn + '</div>';
    }).join('');
    var title = o.itemsCount > 1 ? (o.items[0].name + ' + ' + U.ar(o.itemsCount - 1)) : o.items[0].name;
    return '<div class="card pad" style="margin-bottom:10px">' +
      '<div class="between"><div><b class="b" style="font-size:13.5px">' + U.esc(title) + '</b>' +
      '<div class="muted" style="font-size:12.5px">عقد ' + U.esc(o.code) + ' · <span class="num-m">' + U.egp(o.plan.monthly) + '</span> × ' + U.ar(o.plan.months) + '</div></div>' +
      '<span class="tiny muted">اتدفع ' + U.num(st.paid) + ' من ' + U.num(st.payable) + '</span></div>' +
      '<div class="hr"></div>' + rows + '</div>';
  }

  /* شاشة «دفعت»: رقم التحصيل + صورة التحويل */
  function paySheet(orderId, n) {
    var o = DB.order(orderId);
    if (!o) return;
    var it = (o.installments || []).filter(function (x) { return x.n === +n; })[0];
    if (!it) return;
    var num = S().collectionNumber || S().phone;
    U.sheet('<h3>سداد قسط ' + U.ar(it.n) + '</h3>' +
      '<p class="sub" style="margin:4px 0 10px">حوّل ' + U.egp(it.amount) + ' على رقم التحصيل، وبعدها ارفع صورة التحويل عشان المدير يراجعها.</p>' +
      '<div class="paynum"><span><span class="tiny muted" style="display:block">رقم التحصيل (فودافون كاش / إنستاباي)</span>' +
      '<b class="mono">' + U.esc(num) + '</b></span>' +
      '<button class="btn xs ghost" id="cpnum">نسخ</button></div>' +
      '<div class="hint">اكتب في ملاحظات التحويل: عقد ' + U.esc(o.code) + ' — قسط ' + U.ar(it.n) + '</div>' +
      '<label class="upbox" for="pimg"><input id="pimg" type="file" accept="image/*" hidden>' +
      '<span id="pimglbl">ارفع صورة التحويل</span></label>' +
      '<button class="btn" id="psend" style="margin-top:6px">' + U.ic('check') + 'أرسلت التحويل</button>' +
      '<div class="tiny muted" style="margin-top:8px;text-align:center">التعليم بيتم من الإدارة بعد ما تتأكد من التحويل.</div>');
    var data = '';
    U.qs('#cpnum').addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(num);
      U.toast('اتنسخ الرقم');
    });
    U.qs('#pimg').addEventListener('change', function () {
      var f = this.files && this.files[0];
      if (!f) return;
      shrink(f, function (d) {
        data = d;
        U.qs('#pimglbl').textContent = d ? 'تم اختيار الصورة ✓' : 'الصورة مش مقروءة، جرّب تانية';
      });
    });
    U.qs('#psend').addEventListener('click', function () {
      if (!data) return U.toast('ارفع صورة التحويل الأول');
      DB.requestPayment(o.id, it.n, data);
      U.closeSheet();
      U.toast('استلمنا طلبك، وهنراجعه ونأكدلك');
      App.render();
    });
  }

  function orders() {
    var ph = App.phone();
    var mine = ph ? DB.ordersByPhone(ph) : [];
    var list = mine.filter(function (o) { return tabMatch(o, ordTab); });

    var nextCard = '';
    var approved = mine.filter(function (o) { return o.status === 'approved'; });
    if (approved.length) {
      var best = null;
      approved.forEach(function (o) {
        var s = C.orderStats(o);
        if (s.next && (!best || new Date(s.next.due) < new Date(best.it.due))) best = { o: o, it: s.next, s: s };
      });
      if (best) {
        nextCard = '<div class="nextcard">' +
          '<div class="between"><span class="tiny">القسط الجاي</span><b class="mono">' + U.egp(best.it.amount) + '</b></div>' +
          '<div class="between" style="margin-top:2px"><span class="tiny">' + U.d(best.it.due) + '</span>' +
          '<span class="pill gold">' + U.esc(best.o.code) + '</span></div>' +
          '<div class="ncgrid">' +
          '<div><span>أقساط متبقية</span><b>' + U.ar(best.s.count - best.s.paidCount) + '</b></div>' +
          '<div><span>إجمالي متبقي</span><b>' + U.egp(best.s.remaining) + '</b></div>' +
          '</div></div>';
      }
    }

    var payBlock = '';
    if (approved.length) {
      payBlock = '<div class="sechead" style="margin-top:16px"><h2 class="h2">جدول الأقساط</h2>' +
        '<span class="tiny muted">التعليم من الإدارة بس</span></div>' +
        approved.map(contractCard).join('');
    }

    var cards = list.map(function (o) {
      var st = stOf(o);
      var thumbs = (o.items || [o.item]).slice(0, 3).map(function (it) {
        return '<span class="art xs">' + U.artSVG(it.art, it.tone) + '</span>';
      }).join('');
      var title = o.itemsCount > 1
        ? (o.items[0].name + ' + ' + U.ar(o.itemsCount - 1))
        : o.items[0].name;
      return '<div class="ocard">' +
        '<div class="between"><span class="pill ' + st.c + '">' + st.t + '</span>' +
        '<span class="tiny muted">طلب <b class="mono">' + U.esc(o.code) + '</b> · ' + U.dm(o.createdAt) + '</span></div>' +
        '<div class="othumbs">' + thumbs + '</div>' +
        '<b class="otitle">' + U.esc(title) + '</b>' +
        '<span class="tiny muted">توصيل وتركيب · ' + U.esc(o.customer.city || 'الزقازيق') + '</span>' +
        '<div class="ofoot"><div class="osum"><b>' + U.egp(o.plan.total) + '</b>' +
        '<span class="muted" style="font-size:12.5px">قسط <span class="num-m">' + U.egp(o.plan.monthly) + '</span> × ' + U.ar(o.plan.months) + '</span></div>' +
        '<div class="obtns"><button class="btn xs ghost" data-od="' + o.id + '">تفاصيل</button>' +
        (o.status === 'approved' ? '<button class="btn xs" data-ot="' + o.id + '">تتبع</button>' : '') + '</div></div>' +
        '</div>';
    }).join('');

    var body;
    if (!ph) {
      body = '<div class="card pad" style="margin-top:12px"><b class="b">طلباتي</b>' +
        '<p class="sub" style="margin:4px 0 10px">ادخل بكود العميل (٦ أرقام) عشان تشوف أقساطك وتدفع.</p>' +
        '<button class="btn" data-go="#/enter">دخول بكود العميل</button></div>';
    } else {
      body = '<div class="tabs">' + [['all', 'الكل'], ['active', 'جاري'], ['done', 'مكتمل'], ['cancel', 'ملغي']].map(function (t) {
        return '<button class="tab' + (ordTab === t[0] ? ' on' : '') + '" data-tab="' + t[0] + '">' + t[1] + '</button>';
      }).join('') + '</div>' +
        nextCard + payBlock +
        (list.length ? cards : '<div class="empty">' + U.ic('receipt') + 'مفيش طلبات في التبويب ده.</div>') +
        '<div class="card pad small" style="margin-top:12px">' + U.ic('shield') + ' ضمان سنة على كل جهاز · استبدال خلال ١٤ يوم · توصيل وتركيب مجاني داخل الزقازيق.</div>' +
        '<div class="card pad" style="margin-top:10px"><div class="between"><div><b class="b">عندك مشكلة في طلب؟</b>' +
        '<div class="tiny muted">المدير محمد جمال · ' + U.ar(S().phone) + '</div></div>' +
        '<a class="btn xs" href="https://wa.me/' + S().whatsapp + '" target="_blank" rel="noopener">مراسلة</a></div></div>';
    }

    var html = '<div class="wrap" style="padding-top:12px">' + body + footer() + '</div>';
    var who = '';
    try { var ss = DB.session(); if (ss && ss.role === 'customer' && ss.name) who = 'أهلاً ' + String(ss.name).split(' ')[0] + ' · '; } catch (e) { }
    App.shell('shop', '#/orders', html, { back: '#/', title: 'طلباتي', sub: ph ? who + U.ar(mine.length) + ' طلب' : 'ادخل بكود العميل', cart: true });

    var phGo = U.qs('#phGo');
    if (phGo) phGo.addEventListener('click', function () {
      var v = (U.qs('#ph').value || '').replace(/\D/g, '');
      if (!/^01[0-9]{9}$/.test(v)) return U.toast('رقم الموبايل مش مظبوط');
      App.setPhone(v); App.render();
    });
    U.qsa('[data-tab]').forEach(function (b) {
      b.addEventListener('click', function () { ordTab = b.getAttribute('data-tab'); App.render(); });
    });
    U.qsa('[data-od]').forEach(function (b) {
      b.addEventListener('click', function () { orderSheet(DB.order(b.getAttribute('data-od')), 'd'); });
    });
    U.qsa('[data-ot]').forEach(function (b) {
      b.addEventListener('click', function () { orderSheet(DB.order(b.getAttribute('data-ot')), 't'); });
    });
    U.qsa('[data-pay]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-pay').split('|');
        paySheet(p[0], +p[1]);
      });
    });
    bindGo();
  }

  function orderSheet(o, mode) {
    if (!o) return;
    var st = stOf(o);
    var s = C.orderStats(o);
    var rows = (o.items || [o.item]).map(function (it) {
      return '<div class="lrow" style="border:0;padding:6px 0"><span class="art sm">' + U.artSVG(it.art, it.tone) + '</span>' +
        '<div class="grow"><b>' + U.esc(it.name) + '</b><span>' + U.esc(it.brand) + ' · ' + U.ar(it.qty || 1) + ' قطعة</span></div>' +
        '<div class="end"><b>' + U.num((it.price || 0) * (it.qty || 1)) + '</b><span class="tiny muted">ج.م</span></div></div>';
    }).join('');
    var inst = (o.installments || []).map(function (it) {
      return '<div class="stat-line"><span>' + U.ar(it.n) + ' · ' + U.d(it.due) + '</span><b>' + U.egp(it.amount) +
        (it.paidAt ? ' ✓' : '') + '</b></div>';
    }).join('');
    var html = '<h3>طلب ' + U.esc(o.code) + '</h3>' +
      '<div class="between" style="margin:6px 0 10px"><span class="pill ' + st.c + '">' + st.t + '</span>' +
      '<span class="tiny muted">' + U.d(o.createdAt) + '</span></div>' +
      rows +
      '<div class="hr"></div>' +
      '<div class="summary">' +
      '<div><dt>سعر الكاش</dt><b>' + U.egp(o.plan.cash) + '</b></div>' +
      '<div><dt>المقدم</dt><b>' + U.egp(o.plan.down) + '</b></div>' +
      '<div><dt>القسط الشهري</dt><b>' + U.egp(o.plan.monthly) + ' × ' + U.ar(o.plan.months) + '</b></div>' +
      '<div><dt>المدفوع</dt><b>' + U.egp(s.paid) + '</b></div>' +
      '<div class="total"><dt>إجمالي سعر البيع</dt><b>' + U.egp(o.plan.total) + '</b></div></div>' +
      C.checkLine(o.plan, C.verifyOrder(o)) +
      (inst ? '<div class="hr"></div><b class="b">جدول الأقساط</b>' + inst : '') +
      '<div class="tiny muted" style="margin-top:10px">' + (mode === 't' ? 'الطلب بيتحرك في الفرع، وهنكلمك على كل خطوة.' : 'التفاصيل اللي فوق هي نسخة الطلب المسجلة عندنا.') + '</div>';
    U.sheet(html);
  }

  /* ================= حسابي ================= */
  function me() {
    var ph = App.phone();
    var mine = ph ? DB.ordersByPhone(ph) : [];
    var latest = mine[0];
    var name = latest ? latest.customer.name : '';
    var approved = mine.filter(function (o) { return o.status === 'approved'; });
    var monthly = approved.reduce(function (s, o) { return s + (o.plan.monthly || 0); }, 0);
    var active = mine.filter(function (o) { return ['new', 'review', 'approved'].indexOf(o.status) >= 0; }).length;

    var planCard = '';
    if (approved.length) {
      var o = approved[0], s = C.orderStats(o);
      var boxes = (o.installments || []).map(function (it) {
        return '<i class="' + (it.paidAt ? 'on' : '') + '"></i>';
      }).join('');
      planCard = '<div class="card pad" style="margin-top:12px">' +
        '<div class="between"><b class="b">خطة الأقساط</b><span class="pill gold">' + U.ar(o.plan.months) + ' شهر</span></div>' +
        '<div class="pboxes">' + boxes + '</div>' +
        '<div class="summary" style="margin-top:10px">' +
        '<div><dt>المقدم المدفوع</dt><b>' + U.egp(o.plan.down) + '</b></div>' +
        '<div><dt>متبقي ' + U.ar(o.plan.months) + ' قسط</dt><b>' + U.egp(s.remaining) + '</b></div>' +
        '<div class="total"><dt>القسط الجاي</dt><b>' + (s.next ? U.d(s.next.due) : '—') + ' · ' + U.egp(s.next ? s.next.amount : 0) + '</b></div></div></div>';
    }

    var rows = [
      ['بياناتي', 'الاسم، الموبايل، الرقم القومي', 'user', 'data'],
      ['عناويني', U.esc(latest ? latest.customer.address : 'لسه مفيش عنوان محفوظ'), 'shield', 'addr'],
      ['خطط الأقساط', '٥ خطط من ٦ لـ ٣٦ شهر', 'calendar', 'plans'],
      ['المفضلة', 'المنتجات اللي حفظتها', 'heart', 'fav'],
      ['الإشعارات', 'تذكير قبل القسط بـ ٣ أيام', 'bell', 'notes'],
      ['المساعدة والضمان', 'الاسترجاع، الصيانة، الشكاوى', 'info', 'help']
    ].map(function (r) {
      return '<div class="lrow" data-me="' + r[3] + '"><span class="ic">' + U.ic(r[2]) + '</span>' +
        '<div class="grow"><b>' + r[0] + '</b><span>' + r[1] + '</span></div>' +
        '<span class="muted">' + U.ic('chev') + '</span></div>';
    }).join('');

    var html = '<div class="wrap" style="padding-top:12px">' +
      '<div class="acct">' +
      '<div class="between"><div class="who"><span class="ava">' + U.initials(name || '؟') + '</span>' +
      '<div><b>' + U.esc(name || 'أهلاً بيك') + '</b>' +
      '<span class="tiny">' + (ph ? U.ar(ph) : 'ادخل برقم الموبايل') + '</span></div></div>' +
      '<span class="pill gold">' + (ph ? 'حساب موثق' : 'زائر') + '</span></div>' +
      '<div class="acctgrid">' +
      '<div><b>' + U.ar(mine.length) + '</b><span>طلبات</span></div>' +
      '<div><b>' + U.ar(active) + '</b><span>جاري</span></div>' +
      '<div><b>' + U.egp(monthly) + '</b><span>قسط شهري</span></div>' +
      '</div></div>' +
      (ph ? '' : '<div class="card pad" style="margin-top:12px"><b class="b">ادخل برقم الموبايل</b>' +
        '<div class="fld" style="margin-top:8px"><input id="mph" type="tel" inputmode="numeric" maxlength="11" placeholder="01xxxxxxxxx"></div>' +
        '<button class="btn" id="mphGo">دخول</button></div>') +
      '<div class="card pad" style="margin-top:12px;padding-top:4px;padding-bottom:4px">' + rows + '</div>' +
      planCard +
      '<div class="card pad" style="margin-top:10px"><div class="between"><div><b class="b">كلّمنا على واتساب</b>' +
      '<div class="tiny muted">المدير محمد جمال · ' + U.ar(S().phone) + '</div></div>' +
      '<a class="btn xs" href="https://wa.me/' + S().whatsapp + '" target="_blank" rel="noopener">' + U.ic('whatsapp') + 'مراسلة</a></div></div>' +
      footer() + '</div>';

    App.shell('shop', '#/me', html, { back: '#/', title: 'حسابي', sub: ph ? U.ar(ph) : 'لسه مسجلتش', cart: true });

    var go = U.qs('#mphGo');
    if (go) go.addEventListener('click', function () {
      var v = (U.qs('#mph').value || '').replace(/\D/g, '');
      if (!/^01[0-9]{9}$/.test(v)) return U.toast('رقم الموبايل مش مظبوط');
      App.setPhone(v); App.render();
    });
    U.qsa('[data-me]').forEach(function (r) {
      r.addEventListener('click', function () { meSheet(r.getAttribute('data-me'), mine); });
    });
    bindGo();
  }

  function meSheet(kind, mine) {
    var o = mine && mine[0];
    if (kind === 'plans') {
      U.sheet('<h3>خطط التقسيط</h3><p class="sub" style="margin-bottom:10px">الربح ثابت وقت العقد على المتبقي بعد المقدم.</p>' +
        plans().map(function (p) {
          return '<div class="stat-line"><span>' + U.ar(p.months) + ' شهر</span><b>ربح ' + U.ar(p.rate) + '٪</b></div>';
        }).join(''));
      return;
    }
    if (kind === 'data') {
      U.sheet('<h3>بياناتي</h3>' + (o ? '<div class="summary" style="margin-top:8px">' +
        '<div><dt>الاسم</dt><b>' + U.esc(o.customer.name) + '</b></div>' +
        '<div><dt>الموبايل</dt><b>' + U.ar(o.customer.phone) + '</b></div>' +
        '<div><dt>العنوان</dt><b>' + U.esc(o.customer.address) + '</b></div>' +
        '<div><dt>المدينة</dt><b>' + U.esc(o.customer.city) + '</b></div></div>'
        : '<p class="sub" style="margin-top:8px">لسه مفيش بيانات محفوظة. أول طلب هيتسجل هنا.</p>'));
      return;
    }
    if (kind === 'addr') {
      U.sheet('<h3>عناويني</h3><p class="sub" style="margin-top:8px">' +
        (o ? U.esc(o.customer.address) + ' — ' + U.esc(o.customer.city) : 'لسه مفيش عنوان محفوظ') + '</p>');
      return;
    }
    if (kind === 'help') {
      U.sheet('<h3>المساعدة والضمان</h3><div class="summary" style="margin-top:8px">' +
        '<div><dt>الضمان</dt><b>' + U.esc(S().warranty) + '</b></div>' +
        '<div><dt>التوصيل</dt><b>' + U.esc(S().delivery) + '</b></div>' +
        '<div><dt>التأخير</dt><b>' + U.esc(S().latePolicy) + '</b></div>' +
        '<div><dt>الاسترجاع</dt><b>١٤ يوم على الأجهزة غير المستخدمة</b></div></div>');
      return;
    }
    if (kind === 'fav') {
      U.sheet('<h3>المفضلة</h3><p class="sub" style="margin-top:8px">اضغط على القلب في أي منتج وهيتحفظ هنا.</p>');
      return;
    }
    U.sheet('<h3>الإشعارات</h3><p class="sub" style="margin-top:8px">بنبعت تذكير قبل القسط بـ ٣ أيام على واتساب.</p>');
  }

  /* ================= دخول المحل ================= */
  function enter() {
    var s = S();
    var html = '<div class="gate">' +
      '<img class="gatelogo" src="./assets/img/icon-512.png" alt="' + U.esc(s.shop) + '">' +
      '<h1>' + U.esc(s.shop) + '</h1>' +
      '<p>' + U.esc(s.tagline) + '</p>' +
      '<div class="card pad" style="margin-top:8px;width:100%">' +
      '<b class="b">دخول العميل</b>' +
      '<p class="sub" style="margin:4px 0 10px">اكتب كود العميل (٦ أرقام) اللي استلمته من المحل.</p>' +
      '<div class="fld"><input id="ccode" type="tel" inputmode="numeric" maxlength="6" placeholder="٠٠٠٠٠٠" ' +
      'style="letter-spacing:8px;text-align:center;font-size:22px;font-weight:900"></div>' +
      '<button class="btn" id="cgo">دخول</button>' +
      '<div class="hint">الكود بيوصلك مع أول عقد. لو مش معاك، كلمنا على ' + U.ar(s.collectionNumber || s.phone) + '.</div></div>' +
      '<div class="inline-fields" style="margin-top:4px"><button class="btn ghost" data-go="#/">رجوع للمتجر</button>' +
      '<button class="btn ghost" data-go="#/admin">دخول الإدارة</button></div>' +
      '<div class="foot">لوحة الإدارة محمية بكلمة سر — للمدير بس.</div></div>';
    App.shell('shop', '', html, { nav: false });
    var go = function () {
      var v = (U.qs('#ccode').value || '').replace(/\D/g, '');
      if (v.length !== 6) return U.toast('الكود ٦ أرقام');
      var c = DB.customerByCode(v);
      if (!c) return U.toast('الكود مش موجود — كلمنا على ' + U.ar(S().collectionNumber || S().phone));
      DB.setSession({ role: 'customer', customerId: c.id, name: c.name });
      App.setPhone(c.phone || '');
      App.go('#/orders');
    };
    U.qs('#cgo').addEventListener('click', go);
    U.qs('#ccode').addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    bindGo();
  }

  /* ================= الإشعارات ================= */
  function notes() {
    var ph = App.phone();
    var list = DB.notes('customer', ph);
    var html = '<div class="wrap" style="padding-top:12px">' +
      (list.length ? list.map(function (n) {
        return '<div class="card pad" style="margin-bottom:8px"><div class="between"><b class="b">' + U.esc(n.title) + '</b>' +
          '<span class="tiny muted">' + U.dm(n.at) + '</span></div>' +
          '<div class="small" style="margin-top:4px">' + U.esc(n.body) + '</div></div>';
      }).join('') : '<div class="empty">' + U.ic('bell') + 'مفيش إشعارات لحد دلوقتي.</div>') +
      footer() + '</div>';
    App.shell('shop', '', html, { back: '#/', title: 'الإشعارات', sub: U.ar(list.length) + ' إشعار', cart: false });
    DB.markRead('customer', ph);
    bindGo();
  }

  /* ================= عن المحل ================= */
  function info() {
    var s = S();
    var html = '<div class="wrap" style="padding-top:12px">' +
      '<div class="card pad"><b class="b" style="font-size:16px">' + U.esc(s.shop) + '</b>' +
      '<div class="tiny muted">' + U.esc(s.tagline) + '</div>' +
      '<div class="hr"></div>' +
      '<div class="lrow"><span class="ic">' + U.ic('shield') + '</span><div class="grow"><b>العنوان</b><span>' + U.esc(s.address) + '</span></div></div>' +
      '<div class="lrow"><span class="ic">' + U.ic('clock') + '</span><div class="grow"><b>المواعيد</b><span>' + U.esc(s.hours) + '</span></div></div>' +
      '<a class="lrow" href="tel:' + s.phone + '"><span class="ic">' + U.ic('phone') + '</span><div class="grow"><b>التليفون</b><span>' + U.ar(s.phone) + '</span></div></a>' +
      '<a class="lrow" href="https://wa.me/' + s.whatsapp + '" target="_blank" rel="noopener"><span class="ic">' + U.ic('whatsapp') + '</span><div class="grow"><b>واتساب</b><span>' + U.ar(s.phone) + '</span></div></a>' +
      '</div>' +
      '<div class="card pad" style="margin-top:10px"><b class="b">سياسة البيع</b>' +
      '<div class="small" style="margin-top:6px;line-height:1.8">' + U.esc(s.delivery) + '<br>' + U.esc(s.warranty) + '<br>' + U.esc(s.latePolicy) + '</div></div>' +
      '<div class="card pad" style="margin-top:10px"><b class="b">خطط التقسيط</b>' +
      plans().map(function (p) {
        return '<div class="stat-line"><span>' + U.ar(p.months) + ' شهر</span><b>ربح ' + U.ar(p.rate) + '٪</b></div>';
      }).join('') + '</div>' +
      footer() + '</div>';
    App.shell('shop', '', html, { back: '#/', title: 'عن ' + s.shop, sub: 'بيانات المحل والسياسات', cart: false });
    bindGo();
  }

  w.CUST = {
    home: home, search: search, category: category, cats: cats, product: product, cart: cart,
    checkout: checkout, orders: orders, me: me, enter: enter, notes: notes, info: info, done: done, bindGo: bindGo
  };
})(window);
