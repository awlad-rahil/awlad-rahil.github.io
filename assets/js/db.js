/* أولاد رحيل — قاعدة البيانات المحلية (localStorage) + تجهيز بيانات تجريبية */
(function (w) {
  'use strict';
  var U = w.U, S = w.SIRAJ, C = w.CALC;
  var KEY = 'siraj_db_v3';
  var db = null;

  function uid(p) { return (p || 'id') + '-' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3); }
  function code() {
    var n = Math.floor(100000 + Math.random() * 899999);
    return 'SJ-' + n;
  }

  function mkOrder(o) {
    var p = C.plan(o.price, o.downPct, o.months);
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
      code: o.code || code(),
      createdAt: created,
      approvedAt: o.approvedAt || null,
      status: st,
      customer: o.customer,
      guarantor: o.guarantor || null,
      docs: o.docs || [],
      item: { productId: o.productId, name: o.name, brand: o.brand, art: o.art, tone: o.tone, cat: o.cat },
      plan: p,
      installments: inst,
      decision: o.decision || null,
      note: o.note || ''
    };
  }

  function seed() {
    var now = new Date();
    var m = function (n) { var d = new Date(now.getFullYear(), now.getMonth() - n, 14, 12, 0, 0); return d.toISOString(); };
    var day = function (n) { var d = new Date(now.getTime() - n * 86400000); return d.toISOString(); };

    var orders = [
      mkOrder({
        status: 'approved', createdAt: m(4), approvedAt: m(4), productId: 'p1', name: 'ثلاجة توشيبا ١٦ قدم نوفروست',
        brand: 'توشيبا', art: 'fridge', tone: 2, cat: 'appliances', price: 42500, downPct: 20, months: 12, paidCount: 4,
        customer: { name: 'أحمد سمير عبد الحميد', nid: '30205120101234', phone: '01012345678', city: 'الزقازيق',
          address: '٧ شارع الجيش، الزقازيق', job: 'محاسب', employer: 'شركة النيل للتجارة', income: 12000 },
        guarantor: { name: 'سمير عبد الحميد', phone: '01123456789', relation: 'الأب', nid: '26504120103456' },
        docs: [{ kind: 'بطاقة (وش وضهر)', name: 'nid-front.jpg' }, { kind: 'إثبات دخل', name: 'salary-slip.pdf' }],
        decision: { by: 'محمد جمال (مدير)', at: m(4), reason: '' }
      }),
      mkOrder({
        status: 'approved', createdAt: m(4), approvedAt: m(4), productId: 'p9', name: 'سجادة صالون تركي ٣×٤ متر',
        brand: 'أصفهان', art: 'carpet', tone: 3, cat: 'carpets', price: 12800, downPct: 25, months: 6, paidCount: 3,
        customer: { name: 'منى عبد الله حسن', nid: '29803150102345', phone: '01298765432', city: 'الزقازيق',
          address: '١٢ شارع المديرية، الزقازيق', job: 'مدرسة', employer: 'مدرسة الزقازيق الإعدادية', income: 8500 },
        guarantor: { name: 'عبد الله حسن', phone: '01011223344', relation: 'الأخ', nid: '29505120104567' },
        docs: [{ kind: 'بطاقة (وش وضهر)', name: 'id.jpg' }, { kind: 'إيصال مرافق', name: 'electric.pdf' }],
        decision: { by: 'محمد جمال (مدير)', at: m(4), reason: '' }
      }),
      mkOrder({
        status: 'approved', createdAt: day(3), approvedAt: day(3), productId: 'p7', name: 'موبايل سامسونج جالاكسي A56',
        brand: 'سامسونج', art: 'phone', tone: 4, cat: 'electronics', price: 19500, downPct: 20, months: 18, paidCount: 0,
        customer: { name: 'سارة عبد الرحمن فؤاد', nid: '30109250109911', phone: '01099887766', city: 'الزقازيق',
          address: '٩ شارع سعد زغلول، الزقازيق', job: 'صيدلانية', employer: 'صيدلية العزبي', income: 11000 },
        guarantor: { name: 'عبد الرحمن فؤاد', phone: '01233445566', relation: 'الأب', nid: '26807120101122' },
        docs: [{ kind: 'بطاقة (وش وضهر)', name: 'id.jpg' }, { kind: 'إثبات دخل', name: 'slip.pdf' }],
        decision: { by: 'محمد جمال (مدير)', at: day(3), reason: '' }
      }),
      mkOrder({
        status: 'review', createdAt: day(2), productId: 'p2', name: 'غسالة فوق أوتوماتيك ١٢ كيلو',
        brand: 'توشيبا', art: 'washer', tone: 0, cat: 'appliances', price: 24900, downPct: 15, months: 18,
        customer: { name: 'كريم إبراهيم محمد', nid: '30007190105678', phone: '01155667788', city: 'الزقازيق',
          address: '٣ شارع النادي، الزقازيق', job: 'فني صيانة', employer: 'ورشة الحرية', income: 7000 },
        guarantor: { name: 'إبراهيم محمد', phone: '01277889900', relation: 'الأب', nid: '27009120106789' },
        docs: [{ kind: 'بطاقة (وش وضهر)', name: 'nid.jpg' }, { kind: 'إثبات دخل', name: 'income.jpg' }]
      }),
      mkOrder({
        status: 'new', createdAt: day(0), productId: 'p6', name: 'تلفزيون سامسونج ٥٥ بوصة سمارت',
        brand: 'سامسونج', art: 'tv', tone: 2, cat: 'electronics', price: 27900, downPct: 20, months: 24,
        customer: { name: 'محمود فتحي السيد', nid: '30111210107890', phone: '01033445566', city: 'الزقازيق',
          address: '٥٥ شارع فاروق، الزقازيق', job: 'موظف حكومي', employer: 'مديرية الشرقية', income: 9500 },
        guarantor: null,
        docs: [{ kind: 'بطاقة (وش وضهر)', name: 'front.jpg' }]
      }),
      mkOrder({
        status: 'rejected', createdAt: day(10), productId: 'p12', name: 'طقم مفارش سرير قطن ساتان',
        brand: 'أولاد رحيل', art: 'bed', tone: 1, cat: 'bedding', price: 3950, downPct: 10, months: 6,
        customer: { name: 'هدى مصطفى كامل', nid: '29912250108901', phone: '01288990011', city: 'منيا القمح',
          address: 'شارع بورسعيد، منيا القمح', job: 'بائعة', employer: 'محل ملابس', income: 4000 },
        guarantor: null,
        docs: [{ kind: 'بطاقة (وش وضهر)', name: 'id.jpg' }],
        decision: { by: 'محمد جمال (مدير)', at: day(9), reason: 'إثبات الدخل مش واضح + مفيش ضامن' }
      })
    ];

    var notes = [
      { id: uid('nt'), at: day(0), to: 'staff', title: 'طلب جديد', body: 'محمود فتحي السيد قدّم طلب تقسيط على تلفزيون سامسونج ٥٥ بوصة.', read: false },
      { id: uid('nt'), at: day(1), to: 'staff', title: 'قسط متأخر', body: 'قسط منى عبد الله حسن اتأخر عن ميعاده.', read: false },
      { id: uid('nt'), at: day(2), to: 'customer', phone: '01155667788', title: 'طلبك تحت المراجعة', body: 'استلمنا طلبك على غسالة توشيبا ١٢ كيلو، وهنكلمك خلال ٢٤ ساعة.', read: true }
    ];

    return {
      v: 1,
      settings: JSON.parse(JSON.stringify(S.SETTINGS)),
      products: JSON.parse(JSON.stringify(S.PRODUCTS)),
      orders: orders,
      notes: notes,
      session: null
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { db = JSON.parse(raw); if (db && db.v === 1) return db; }
    } catch (e) { }
    db = seed();
    save();
    return db;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); return true; }
    catch (e) { U.toast('مساحة التخزين على الجهاز امتلت'); return false; }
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
      get().orders.push(o);
      var pr = API.product(data.productId);
      if (pr) pr.stock = Math.max(0, (pr.stock || 0) - 1);
      API.notify({ to: 'staff', title: 'طلب جديد', body: data.customer.name + ' قدّم طلب تقسيط على ' + data.name + '.' });
      save();
      return o;
    },
    decide: function (id, approve, reason, by) {
      var o = API.order(id); if (!o) return null;
      o.status = approve ? 'approved' : 'rejected';
      o.decision = { by: by || 'محمد جمال (مدير)', at: U.todayISO(), reason: reason || '' };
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
      d.notes.unshift({ id: uid('nt'), at: U.todayISO(), read: false, to: n.to || 'staff', phone: n.phone || '', title: n.title, body: n.body });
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
    session: function () { return get().session; },
    setSession: function (s) { get().session = s; save(); },
    reset: function () { db = seed(); save(); }
  };

  w.DB = API;
})(window);
