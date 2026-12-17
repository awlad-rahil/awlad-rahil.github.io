/* أولاد رحيل — بيانات النسخة التجريبية (منتجات وسياسات المحل) */
window.SIRAJ = window.SIRAJ || {};

/* صور خلفية المنتجات — تتملا من الكتالوج الحقيقي (مسارات images/...) */
window.SIRAJ.BG_PHOTOS = [];

window.SIRAJ.CATS = [
  { id: 'appliances', name: 'أجهزة كهربائية', short: 'أجهزة', ic: 'plug',
    subs: ['الكل', 'تلاجات', 'غسالات', 'تكييفات', 'بوتاجازات', 'سخانات'] },
  { id: 'electronics', name: 'أجهزة إلكترونية', short: 'إلكترونيات', ic: 'tv',
    subs: ['الكل', 'تلفزيونات', 'موبايلات', 'لابتوب', 'صوتيات'] },
  { id: 'carpets', name: 'سجاد', short: 'سجاد', ic: 'carpet',
    subs: ['الكل', 'صالون', 'غرف نوم', 'ممرات'] },
  { id: 'bedding', name: 'مفارش', short: 'مفارش', ic: 'bed',
    subs: ['الكل', 'مفارش سرير', 'لحف', 'مفارش كنب'] }
];

window.SIRAJ.SETTINGS = {
  shop: 'أولاد رحيل',
  tagline: 'للتجارة والتوزيع',
  phone: '01014310404',
  whatsapp: '201014310404',
  /* رقم التحصيل (فودافون كاش/إنستاباي) — نفس رقم التواصل، وقابل للتعديل من اللوحة */
  collectionNumber: '01014310404',
  /* حماية لوحة المدير */
  adminPass: '1234',
  adminName: 'محمد جمال',
  address: 'شارع المكاتب — الزقازيق، الشرقية',
  hours: 'يوميًا من ١٠ ص لـ ١٠ م',
  /* خطط المرابحة: نسبة ربح البيع على المبلغ المتبقي بعد المقدم */
  plans: [
    { months: 6, rate: 9 },
    { months: 12, rate: 30 },
    { months: 18, rate: 27 },
    { months: 24, rate: 36 },
    { months: 36, rate: 54 }
  ],
  defaultDownPct: 20,
  defaultMonths: 12,
  minDownPct: 10,
  maxDownPct: 60,
  maxIncomeShare: 50,
  coupon: { code: 'RAHIL500', amount: 500, label: 'خصم ٥٠٠ ج.م على أول طلب' },
  latePolicy: 'مفيش زيادة على التأخير. تعويض التأخير ١٪ من القسط بيتحسب مرة واحدة وبيتصرّف صدقة، مش دخل للمحل.',
  delivery: 'توصيل وتركيب مجاني داخل الزقازيق، وخارجها حسب المسافة.',
  warranty: 'ضمان الوكيل سنة على الأجهزة، وضمان المحل سنة على السجاد والمفارش.'
};

/* بانر العرض + الهيرو (مكان صورة الواجهة) */
window.SIRAJ.HOME = {
  strip: ['توصيل وتركيب داخل الزقازيق', 'قسط لحد ٣٦ شهر', 'عقد مكتوب'],
  offer: {
    kicker: 'عرض الأسبوع',
    title: 'خصم ١٠٪ على أول قسط',
    date: 'لحد ٢٠ ديسمبر',
    sub: 'لحد ١٢ شهر أو أكثر · آخر ٢٠ ديسمبر',
    cta: 'اتفرج على العروض'
  },
  hero: {
    /* صورة الهيرو بتتحط هنا أول ما توصل: assets/img/hero.jpg */
    img: 'assets/img/hero.jpg',
    ready: false
  }
};

/* المنتجات بقت من الكتالوج الحقيقي بس (assets/js/catalog.js) — مفيش منتجات تجريبية */
window.SIRAJ.PRODUCTS = [];

/* ===== الكتالوج الحقيقي (assets/js/catalog.js) — بياخد الأولوية على الداتا التجريبية ===== */
(function () {
  var C = window.SIRAJ.CATALOG;
  if (!C || !C.products || !C.products.length) return;
  var byBrand = {};
  (C.brands || []).forEach(function (b) { byBrand[b.id] = b; });

  var cats = (C.categories || []).map(function (c) {
    return { id: c.id, name: c.name, short: c.name, ic: 'plug', subs: ['الكل'] };
  });
  /* السجاد والمفارش: محمد بيبيعهم بنفسه — الأقسام ظاهرة و«قريباً» لحد ما صورهم وأسعارهم توصل */
  ['carpets', 'bedding'].forEach(function (id) {
    if (!cats.filter(function (c) { return c.id === id; }).length) {
      cats.push({ id: id, name: id === 'carpets' ? 'سجاد' : 'مفارش',
        short: id === 'carpets' ? 'سجاد' : 'مفارش', ic: id === 'carpets' ? 'carpet' : 'bed',
        subs: ['الكل'], soon: true });
    }
  });
  window.SIRAJ.CATS = cats;
  window.SIRAJ.BRANDS = C.brands || [];

  window.SIRAJ.PRODUCTS = C.products.map(function (p, i) {
    var b = byBrand[p.brand] || {};
    return {
      id: p.id, cat: p.category, sub: '', name: p.name,
      brand: b.name_ar || b.name_en || p.brand, brandId: p.brand, model: p.model || '',
      price: +p.cash || 0, old: 0, disc: 0, rate: 0, rc: 0, stock: 3,
      hot: i < 8 ? 1 : 0, img: p.image, art: 'box', tone: i % 4,
      source: p.source || '', sourceUrl: p.source_url || '',
      specs: [['الموديل', p.model || '—'], ['الماركة', b.name_ar || p.brand],
        ['سعر الكاش', String(p.cash || 0) + ' ج.م']]
    };
  });

  /* خلفية الصور الباهتة اتشالت — مكانها شريط الماركات تحت الهيرو */
  window.SIRAJ.BG_PHOTOS = [];
})();
