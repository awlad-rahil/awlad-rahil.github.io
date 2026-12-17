/* أولاد رحيل — قاعدة البيانات المحلية (localStorage) + تجهيز بيانات تجريبية */
(function (w) {
  'use strict';
  var U = w.U, S = w.SIRAJ, C = w.CALC;
  var KEY = 'rahil_db_v7';
  var db = null;

  function uid(p) { return (p || 'id') + '-' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3); }
  function nextCode() {
    var max = 1041;
    ((db && db.orders) || []).forEach(function (o) {
      var n = parseInt(String(o.code || '').replace(/\D/g, ''), 10);
      if (n > max) max = n;
    });
    return String(max + 1);
  }

  var DEMO_IMG = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="230"><rect width="360" height="230" fill="#0C526C"/>' +
    '<text x="180" y="96" fill="#FFF0CF" font-family="sans-serif" font-size="20" text-anchor="middle">تم التحويل بنجاح</text>' +
    '<text x="180" y="136" fill="#EC851C" font-family="sans-serif" font-size="18" text-anchor="middle">تم خصم المبلغ من الحساب</text>' +
    '<text x="180" y="176" fill="#BCE0D1" font-family="sans-serif" font-size="13" text-anchor="middle">إنستاباي · ٠١٠١٤٣١٠٤٠٤</text></svg>');

  function newCode() {
    var used = {};
    ((db && db.customers) || []).forEach(function (c) { used[c.code] = 1; });
    var c;
    do { c = String(Math.floor(100000 + Math.random() * 900000)); } while (used[c]);
    return c;
  }
  function custFromOrder(o) {
    var c = o.customer || {};
    return {
      id: uid('cus'), code: newCode(), name: c.name || '', phone: c.phone || '', city: c.city || '',
      address: c.address || '', nid: c.nid || '', job: c.job || '', employer: c.employer || '',
      income: +c.income || 0, createdAt: o.createdAt || U.todayISO()
    };
  }
  function upgrade() {
    if (!db) return db;
    if (!db.customers) db.customers = [];
    if (!db.payments) db.payments = [];
    var st = db.settings || (db.settings = JSON.parse(JSON.stringify(S.SETTINGS)));
    if (!st.collectionNumber) st.collectionNumber = '01014310404';
    if (!st.adminPass) st.adminPass = '1234';
    if (!st.adminName) st.adminName = 'محمد جمال';
    if (!st.coupon) st.coupon = JSON.parse(JSON.stringify(S.SETTINGS.coupon));
    (db.orders || []).forEach(function (o) {
      var c = db.customers.filter(function (x) { return x.phone === (o.customer && o.customer.phone); })[0];
      if (!c) { c = custFromOrder(o); db.customers.push(c); }
      o.customerId = c.id;
    });
    return db;
  }

  function mkOrder(o) {
    var items = (o.items && o.items.length) ? o.items : [{
      productId: o.productId, name: o.name, brand: o.brand, art: o.art, tone: o.tone,
      cat: o.cat, price: +o.price || 0, qty: 1
    }];
    var price = 0;
    items.forEach(function (it) { price += (+it.price || 0) * (+it.qty || 1); });
    var p = C.plan(price, o.downPct, o.months, o.rate);
    var created = o.created || U.todayISO();
    var st = o.status || 'new';
    var inst = (st === 'approved') ? C.schedule(o.approvedAt || created, p) : [];
    if (inst.length && o.paidCount) {
      for (var i = 0; i < o.paidCount && i < inst.length; i++) {
        inst[i].paidAt = U.addMonths(inst[i].due, 0);
        inst[i].method = 'كاش';
      }
    }
    return {
      id: o.id || uid('ord'),
      code: o.code || null,
      createdAt: created,
      approvedAt: o.approvedAt || null,
      status: st,
      customer: o.customer,
      guarantor: o.guarantor || null,
      docs: o.docs || [],
      items: items,
      itemsCount: items.length,
      item: items[0],
      coupon: o.coupon || null,
      plan: p,
      installments: inst,
      decision: o.decision || null,
      demo: !!o.demo,
      note: o.note || ''
    };
  }

  function seed() {
    var now = new Date();
    var m = function (n) { var d = new Date(now.getFullYear(), now.getMonth() - n, 14, 12, 0, 0); return d.toISOString(); };
    var day = function (n) { var d = new Date(now.getTime() - n * 86400000); return d.toISOString(); };

    var orders = [
      mkOrder({
        demo: true, status: 'approved', createdAt: m(4), approvedAt: m(4), code: '0998', productId: 'p1', name: 'تلاجة توشيبا ١٦ قدم نوفروست',
        brand: 'توشيبا', art: 'fridge', tone: 2, cat: 'appliances', price: 42500, downPct: 20, months: 12, paidCount: 4,
        customer: { name: 'أحمد سمير عبد الحميد', nid: '30205120101234', phone: '01012345678', city: 'الزقازيق',
          address: '٧ شارع الجيش، الزقازيق', job: 'محاسب', employer: 'شركة النيل للتجارة', income: 12000 },
        guarantor: { name: 'سمير عبد الحميد', phone: '01123456789', relation: 'الأب', nid: '26504120103456' },
        docs: [{ kind: 'بطاقة (وش وضهر)', name: 'nid-front.jpg' }, { kind: 'إثبات دخل', name: 'salary-slip.pdf' }],
        decision: { by: 'محمد جمال (مدير)', at: m(4), reason: '' }
      }),
      mkOrder({
        demo: true, status: 'approved', createdAt: m(4), approvedAt: m(4), code: '1031', productId: 'p9', name: 'سجادة صالون تركي ٣×٤ متر',
        brand: 'أصفهان', art: 'carpet', tone: 3, cat: 'carpets', price: 12800, downPct: 25, months: 6, paidCount: 3,
        customer: { name: 'منى عبد الله حسن', nid: '29803150102345', phone: '01298765432', city: 'الزقازيق',
          address: '١٢ شارع المديرية، الزقازيق', job: 'مدرسة', employer: 'مدرسة الزقازيق الإعدادية', income: 8500 },
        guarantor: { name: 'عبد الله حسن', phone: '01011223344', relation: 'الأخ', nid: '29505120104567' },
        docs: [{ kind: 'بطاقة (وش وضهر)', name: 'id.jpg' }, { kind: 'إيصال مرافق', name: 'electric.pdf' }],
        decision: { by: 'محمد جمال (مدير)', at: m(4), reason: '' }
      }),
      mkOrder({
        demo: true, status: 'approved', createdAt: day(3), approvedAt: day(3), code: '1033', productId: 'p7', name: 'موبايل سامسونج جالاكسي A56',
        brand: 'سامسونج', art: 'phone', tone: 4, cat: 'electronics', price: 19500, downPct: 20, months: 18, paidCount: 0,
        customer: { name: 'سارة عبد الرحمن فؤاد', nid: '30109250109911', phone: '01099887766', city: 'الزقازيق',
          address: '٩ شارع سعد زغلول، الزقازيق', job: 'صيدلانية', employer: 'صيدلية العزبي', income: 11000 },
        guarantor: { name: 'عبد الرحمن فؤاد', phone: '01233445566', relation: 'الأب', nid: '26807120101122' },
        docs: [{ kind: 'بطاقة (وش وضهر)', name: 'id.jpg' }, { kind: 'إثبات دخل', name: 'slip.pdf' }],
        decision: { by: 'محمد جمال (مدير)', at: day(3), reason: '' }
      }),
      mkOrder({
        demo: true, status: 'review', createdAt: day(2), code: '1040', productId: 'p2', name: 'غسالة فوق أوتوماتيك ١٢ كيلو',
        brand: 'توشيبا', art: 'washer', tone: 0, cat: 'appliances', price: 24900, downPct: 15, months: 18,
        customer: { name: 'كريم إبراهيم محمد', nid: '30007190105678', phone: '01155667788', city: 'الزقازيق',
          address: '٣ شارع النادي، الزقازيق', job: 'فني صيانة', employer: 'ورشة الحرية', income: 7000 },
        guarantor: { name: 'إبراهيم محمد', phone: '01277889900', relation: 'الأب', nid: '27009120106789' },
        docs: [{ kind: 'بطاقة (وش وضهر)', name: 'nid.jpg' }, { kind: 'إثبات دخل', name: 'income.jpg' }]
      }),
      mkOrder({
        demo: true, status: 'new', createdAt: day(0), code: '1042', productId: 'p6', name: 'تلفزيون سامسونج ٤٣ بوصة سمارت',
        brand: 'سامسونج', art: 'tv', tone: 2, cat: 'electronics', price: 18900, downPct: 20, months: 24,
        customer: { name: 'محمود فتحي السيد', nid: '30111210107890', phone: '01033445566', city: 'الزقازيق',
          address: '٥٥ شارع فاروق، الزقازيق', job: 'موظف حكومي', employer: 'مديرية الشرقية', income: 9500 },
        guarantor: null,
        docs: [{ kind: 'بطاقة (وش وضهر)', name: 'front.jpg' }]
      }),
      mkOrder({
        demo: true, status: 'rejected', createdAt: day(10), code: '0990', productId: 'p12', name: 'طقم مفارش سرير قطن ساتان',
        brand: 'أولاد رحيل', art: 'bed', tone: 1, cat: 'bedding', price: 3950, downPct: 10, months: 6,
        customer: { name: 'هدى مصطفى كامل', nid: '29912250108901', phone: '01288990011', city: 'منيا القمح',
          address: 'شارع بورسعيد، منيا القمح', job: 'بائعة', employer: 'محل ملابس', income: 4000 },
        guarantor: null,
        docs: [{ kind: 'بطاقة (وش وضهر)', name: 'id.jpg' }],
        decision: { by: 'محمد جمال (مدير)', at: day(9), reason: 'إثبات الدخل مش واضح + مفيش ضامن' }
      })
    ];

    var notes = [
      { id: uid('nt'), demo: true, at: day(0), to: 'staff', title: 'طلب جديد', body: 'محمود فتحي السيد قدّم طلب تقسيط على تلفزيون سامسونج ٥٥ بوصة.', read: false },
      { id: uid('nt'), demo: true, at: day(1), to: 'staff', title: 'قسط متأخر', body: 'قسط منى عبد الله حسن اتأخر عن ميعاده.', read: false },
      { id: uid('nt'), demo: true, at: day(2), to: 'customer', phone: '01155667788', title: 'طلبك تحت المراجعة', body: 'استلمنا طلبك على غسالة توشيبا ١٢ كيلو، وهنكلمك خلال ٢٤ ساعة.', read: true }
    ];

    db = {
      v: 1,
      settings: JSON.parse(JSON.stringify(S.SETTINGS)),
      products: JSON.parse(JSON.stringify(S.PRODUCTS)),
      orders: orders,
      notes: notes,
      cart: [],
      session: null,
      customers: [],
      payments: []
    };
    upgrade();
    var ap = db.orders.filter(function (o) { return o.status === 'approved'; })[1];
    var pit = ap && (ap.installments || []).filter(function (x) { return !x.paidAt; })[0];
    if (pit) {
      pit.pending = true;
      db.payments.push({
        id: uid('pay'), orderId: ap.id, customerId: ap.customerId || '', n: pit.n, amount: Math.max(0, pit.amount - 204),
        at: U.todayISO(), img: DEMO_IMG, status: 'pending', note: '', by: ''
      });
    }
    return db;
  }

  /* مزامنة الكتالوج: لو نسخة الكتالوج اتغيرت، بنستبدل المنتجات ونسيب الطلبات والعملاء */
  function syncCatalog() {
    var cat = w.SIRAJ && w.SIRAJ.CATALOG;
    if (!cat || !cat.products) return;
    var ver = String(cat.generated_at || cat.products.length);
    if (db.catVer === ver && (db.products || []).length) return;
    db.products = JSON.parse(JSON.stringify(w.SIRAJ.PRODUCTS || cat.products));
    db.catVer = ver;
    save();
  }

  function load() {
    try {
      var raw = w.Store ? w.Store.read() : JSON.parse(localStorage.getItem(KEY));
      if (raw) { db = raw; if (db && db.v === 1) { upgrade(); syncCatalog(); return db; } }
      var old = localStorage.getItem('siraj_db_v4');
      if (old) { db = JSON.parse(old); if (db && db.v === 1) { upgrade(); syncCatalog(); save(); return db; } }
    } catch (e) { }
    db = seed();
    save();
    return db;
  }
  function save() {
    try {
      var ok = w.Store ? w.Store.write(db) : (localStorage.setItem(KEY, JSON.stringify(db)), true);
      if (!ok) { U.toast('مساحة التخزين على الجهاز امتلت'); return false; }
      return true;
    } catch (e) { U.toast('مساحة التخزين على الجهاز امتلت'); return false; }
  }
  function get() { return db || load(); }

  var API = {
    get: get, save: save, load: load,
    ready: function () { return !!db; },
    /* مجموع الأقساط الشهرية القائمة على نفس الموبايل (غير الطلب المستثنى) */
    monthlyLoad: function (phone, excludeId) {
      var sum = 0;
      get().orders.forEach(function (o) {
        if (o.status !== 'approved' || !o.customer || o.customer.phone !== phone || o.id === excludeId) return;
        sum += (o.plan && o.plan.monthly) || 0;
      });
      return sum;
    },
    hasDemo: function () {
      var d = get();
      return (d.orders || []).some(function (x) { return x.demo; }) ||
        (d.customers || []).some(function (x) { return x.demo; }) ||
        (d.payments || []).some(function (x) { return x.demo; }) ||
        (d.notes || []).some(function (x) { return x.demo; });
    },
    clearDemo: function () {
      var d = get();
      ['orders', 'customers', 'payments', 'notes'].forEach(function (k) {
        d[k] = (d[k] || []).filter(function (x) { return !x.demo; });
      });
      save();
    },
    settings: function () { return get().settings; },
    products: function () { return get().products; },
    product: function (id) { return get().products.filter(function (p) { return p.id === id; })[0]; },
    orders: function () { return get().orders.slice().sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); }); },
    order: function (id) { return get().orders.filter(function (o) { return o.id === id || o.code === id; })[0]; },
    ordersByPhone: function (phone) {
      return get().orders.filter(function (o) { return o.customer && o.customer.phone === phone; });
    },
    addOrder: function (data) {
      var o = mkOrder(data);
      if (!o.code) o.code = nextCode();
      get().orders.push(o);
      if (!o.customerId) o.customerId = (API.ensureCustomer(o) || {}).id || '';
      o.items.forEach(function (it) {
        var pr = API.product(it.productId);
        if (pr) pr.stock = Math.max(0, (pr.stock || 0) - (+it.qty || 1));
      });
      var first = o.items[0];
      var label = o.items.length > 1 ? (U.ar(o.items.length) + ' منتجات') : first.name;
      API.notify({ to: 'staff', title: 'طلب جديد', body: data.customer.name + ' قدّم طلب تقسيط على ' + label + '.' });
      save();
      return o;
    },
    /* ---------- السلة ---------- */
    cart: function () { var d = get(); if (!d.cart) d.cart = []; return d.cart; },
    cartCount: function () {
      return API.cart().reduce(function (s, c) { return s + (+c.qty || 0); }, 0);
    },
    cartLines: function () {
      return API.cart().map(function (c) {
        var p = API.product(c.id);
        if (!p) return null;
        return { p: p, qty: +c.qty || 1, line: (+p.price) * (+c.qty || 1) };
      }).filter(Boolean);
    },
    cartAdd: function (id, qty) {
      var c = API.cart().filter(function (x) { return x.id === id; })[0];
      var n = Math.max(1, +qty || 1);
      if (c) c.qty = Math.min(20, (+c.qty || 1) + n); else API.cart().push({ id: id, qty: n });
      save();
      return API.cartCount();
    },
    cartSet: function (id, qty) {
      var n = Math.max(0, +qty || 0);
      var c = API.cart().filter(function (x) { return x.id === id; })[0];
      if (!c) return API.cartCount();
      if (n === 0) { API.cartRemove(id); return API.cartCount(); }
      c.qty = Math.min(20, n);
      save();
      return API.cartCount();
    },
    cartRemove: function (id) {
      var d = get();
      d.cart = API.cart().filter(function (x) { return x.id !== id; });
      save();
    },
    cartClear: function () { get().cart = []; save(); },
    decide: function (id, approve, reason, by) {
      var o = API.order(id); if (!o) return null;
      o.status = approve ? 'approved' : 'rejected';
      o.decision = { by: by || 'محمد جمال (مدير)', at: U.todayISO(), reason: reason || '' };
      if (approve && !o.customerId) o.customerId = (API.ensureCustomer(o) || {}).id || '';
      if (approve) {
        o.approvedAt = o.decision.at;
        o.installments = C.schedule(o.approvedAt, o.plan);
        API.notify({ to: 'customer', phone: o.customer.phone, title: 'تمت الموافقة على طلبك',
          body: 'اتوافق على طلب ' + o.code + '. قسطك الشهري ' + U.egp(o.plan.monthly) + ' وبيبدأ ' + U.d(o.installments[0].due) + '.' });
      } else {
        API.notify({ to: 'customer', phone: o.customer.phone, title: 'طلبك اتوقف',
          body: 'طلب ' + o.code + ' محتاج مراجعة: ' + (reason || 'البيانات ناقصة') + '. كلمنا ونظبطه.' });
      }
      save();
      return o;
    },
    setStatus: function (id, st) { var o = API.order(id); if (o) { o.status = st; save(); } return o; },
    collect: function (id, n, method, note) {
      var o = API.order(id); if (!o) return null;
      var it = (o.installments || []).filter(function (i) { return i.n === n; })[0];
      if (it && !it.paidAt) {
        it.paidAt = U.todayISO(); it.method = method || 'كاش'; it.note = note || '';
        API.notify({ to: 'customer', phone: o.customer.phone, title: 'وصلنا سداد القسط',
          body: 'اتسجل سداد القسط رقم ' + U.ar(n) + ' بمبلغ ' + U.egp(it.amount) + ' من طلب ' + o.code + '.' });
        save();
      }
      return o;
    },
    requestPay: function (id, n) {
      var o = API.order(id); if (!o) return null;
      var it = (o.installments || []).filter(function (i) { return i.n === n; })[0];
      if (it) {
        it.requested = true;
        API.notify({ to: 'staff', title: 'طلب سداد', body: o.customer.name + ' بيقول إنه حوّل قسط رقم ' + U.ar(n) + ' (' + U.egp(it.amount) + ').' });
        save();
      }
      return o;
    },
    addProduct: function (p) {
      p.id = uid('p'); get().products.push(p); save(); return p;
    },
    updateProduct: function (id, patch) {
      var p = API.product(id); if (p) { Object.keys(patch).forEach(function (k) { p[k] = patch[k]; }); save(); }
      return p;
    },
    removeProduct: function (id) {
      var d = get(); d.products = d.products.filter(function (p) { return p.id !== id; }); save();
    },
    notify: function (n) {
      var d = get();
      d.notes.unshift({ id: uid('nt'), demo: true, at: U.todayISO(), read: false, to: n.to || 'staff', phone: n.phone || '', title: n.title, body: n.body });
      d.notes = d.notes.slice(0, 80);
    },
    notes: function (to, phone) {
      return get().notes.filter(function (n) {
        if (to === 'customer') return n.to === 'customer' && (!phone || n.phone === phone);
        return n.to === 'staff';
      });
    },
    unread: function (to, phone) {
      return API.notes(to, phone).filter(function (n) { return !n.read; }).length;
    },
    markRead: function (to, phone) {
      API.notes(to, phone).forEach(function (n) { n.read = true; });
      save();
    },
    customers: function () {
      var map = {};
      API.orders().forEach(function (o) {
        var k = o.customer.phone;
        if (!map[k]) map[k] = { phone: k, name: o.customer.name, city: o.customer.city, orders: [], financed: 0, paid: 0, overdue: 0 };
        map[k].orders.push(o);
        var st = C.orderStats(o);
        map[k].financed += (o.plan && o.plan.total) || 0;
        map[k].paid += st.paid;
        map[k].overdue += st.overdue;
      });
      return Object.keys(map).map(function (k) { return map[k]; })
        .sort(function (a, b) { return b.financed - a.financed; });
    },
    ensureCustomer: function (o) {
      var d = get();
      if (!d.customers) d.customers = [];
      var c = d.customers.filter(function (x) { return x.phone === (o.customer && o.customer.phone); })[0];
      if (!c) { c = custFromOrder(o); d.customers.push(c); }
      o.customerId = c.id;
      return c;
    },
    customersList: function () { return (get().customers || []).slice(); },
    customer: function (id) {
      return (get().customers || []).filter(function (c) { return c.id === id || c.code === String(id); })[0];
    },
    customerByCode: function (code) {
      var c = String(code || '').replace(/\D/g, '');
      if (c.length !== 6) return null;
      return (get().customers || []).filter(function (x) { return x.code === c; })[0] || null;
    },
    customerByPhone: function (ph) { return (get().customers || []).filter(function (x) { return x.phone === ph; })[0]; },
    newCode: newCode,
    addCustomer: function (c) {
      var n = {
        id: uid('cus'), code: c.code || newCode(), name: c.name || '', phone: c.phone || '',
        city: c.city || '', address: c.address || '', nid: c.nid || '', job: c.job || '',
        employer: c.employer || '', income: +c.income || 0, createdAt: U.todayISO()
      };
      get().customers.push(n);
      save();
      return n;
    },
    updateCustomer: function (id, patch) {
      var c = API.customer(id);
      if (c) { Object.keys(patch).forEach(function (k) { c[k] = patch[k]; }); save(); }
      return c;
    },
    removeCustomer: function (id) {
      var d = get();
      d.customers = d.customers.filter(function (c) { return c.id !== id; });
      save();
    },
    reCode: function (id) { var c = API.customer(id); if (c) { c.code = newCode(); save(); } return c; },
    custOrders: function (id) {
      var c = API.customer(id);
      if (!c) return [];
      return API.orders().filter(function (o) { return o.customerId === c.id || (o.customer && o.customer.phone === c.phone); });
    },
    payments: function (st) {
      var l = (get().payments || []).slice().sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
      return st ? l.filter(function (p) { return p.status === st; }) : l;
    },
    pendingCount: function () { return API.payments('pending').length; },
    requestPayment: function (orderId, n, img) {
      var o = API.order(orderId);
      if (!o) return null;
      var it = (o.installments || []).filter(function (x) { return x.n === +n; })[0];
      if (!it || it.paidAt || it.pending) return null;
      it.pending = true;
      var p = {
        id: uid('pay'), orderId: o.id, customerId: o.customerId || '', n: it.n, amount: it.amount,
        at: U.todayISO(), img: img || '', status: 'pending', note: '', by: ''
      };
      get().payments.push(p);
      API.notify({ to: 'staff', title: 'عميل بيقول إنه حوّل',
        body: o.customer.name + ' أرسل إثبات تحويل قسط ' + U.ar(it.n) + ' (' + U.egp(it.amount) + ') — محتاج مراجعة.' });
      save();
      return p;
    },
    decidePayment: function (pid, ok, note, by) {
      var d = get();
      var p = (d.payments || []).filter(function (x) { return x.id === pid; })[0];
      if (!p) return null;
      p.status = ok ? 'approved' : 'rejected';
      p.decidedAt = U.todayISO();
      p.by = by || (API.settings().adminName || 'محمد جمال') + ' (مدير)';
      p.note = note || '';
      var o = API.order(p.orderId);
      var it = o && (o.installments || []).filter(function (x) { return x.n === p.n; })[0];
      if (it) {
        it.pending = false;
        if (ok) { it.paidAt = U.todayISO(); it.method = 'تحويل'; it.paymentId = p.id; }
      }
      if (o) {
        API.notify(ok
          ? { to: 'customer', phone: o.customer.phone, title: 'اتأكد تحويلك',
              body: 'استلمنا قسط ' + U.ar(p.n) + ' من طلب ' + o.code + ' (' + U.egp(p.amount) + '). شكرًا لك.' }
          : { to: 'customer', phone: o.customer.phone, title: 'التحويل محتاج مراجعة',
              body: 'صورة التحويل لقسط ' + U.ar(p.n) + ' من طلب ' + o.code + ' مش واضحة. كلمنا على ' + (API.settings().collectionNumber || '') + '.' });
      }
      save();
      return p;
    },
    saveSettings: function (patch) {
      var st = API.settings();
      Object.keys(patch).forEach(function (k) { st[k] = patch[k]; });
      save();
      return st;
    },
    exportJSON: function () { return JSON.stringify(get(), null, 1); },
    session: function () { return get().session; },
    setSession: function (s) { get().session = s; save(); },
    reset: function () { db = seed(); save(); }
  };

  w.DB = API;
})(window);
