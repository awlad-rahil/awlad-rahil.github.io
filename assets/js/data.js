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

window.SIRAJ.PRODUCTS = [
  { id: 'p1', cat: 'appliances', sub: 'تلاجات', name: 'تلاجة توشيبا ١٦ قدم نوفروست', brand: 'توشيبا',
    price: 42500, old: 45000, disc: 6, rate: 4.6, rc: 38, stock: 4, hot: 1, art: 'fridge', tone: 2,
    specs: [['السعة', '١٦ قدم'], ['النظام', 'نوفروست'], ['الضمان', '٥ سنين كومبروسر'], ['اللون', 'استانلس']] },
  { id: 'p2', cat: 'appliances', sub: 'غسالات', name: 'غسالة فوق أوتوماتيك ١٢ كيلو', brand: 'توشيبا',
    price: 24900, old: 26500, disc: 6, rate: 4.6, rc: 38, stock: 6, hot: 1, art: 'washer', tone: 0,
    specs: [['السعة', '١٢ كيلو'], ['السرعة', '٧٠٠ لفة'], ['البرامج', '١٢ برنامج'], ['الضمان', '٥ سنين موتور']] },
  { id: 'p3', cat: 'appliances', sub: 'تكييفات', name: 'تكييف شارب ١.٥ حصان بارد', brand: 'شارب',
    price: 33700, old: 35200, disc: 4, rate: 4.5, rc: 21, stock: 3, hot: 1, art: 'ac', tone: 2,
    specs: [['القدرة', '١.٥ حصان'], ['النوع', 'بارد فقط'], ['التوفير', 'A++'], ['التركيب', 'مجاني داخل الزقازيق']] },
  { id: 'p4', cat: 'appliances', sub: 'بوتاجازات', name: 'ميكروويف سامسونج ٢٣ لتر', brand: 'سامسونج',
    price: 9830, old: 10400, disc: 6, rate: 4.6, rc: 38, stock: 8, hot: 1, art: 'micro', tone: 2,
    specs: [['السعة', '٢٣ لتر'], ['القدرة', '٨٠٠ وات'], ['الشواية', 'متوفرة'], ['الضمان', 'سنتين']] },
  { id: 'p5', cat: 'appliances', sub: 'سخانات', name: 'مروحة استاند توشيبا ١٦ بوصة', brand: 'توشيبا',
    price: 2450, old: 2600, disc: 6, rate: 4.3, rc: 12, stock: 12, hot: 0, art: 'fan', tone: 0,
    specs: [['المقاس', '١٦ بوصة'], ['السرعات', '٣'], ['الريموت', 'متوفر'], ['الضمان', 'سنتين']] },
  { id: 'p6', cat: 'electronics', sub: 'تلفزيونات', name: 'تلفزيون سامسونج ٤٣ بوصة سمارت', brand: 'سامسونج',
    price: 18900, old: 20500, disc: 8, rate: 4.6, rc: 38, stock: 5, hot: 1, art: 'tv', tone: 2,
    specs: [['المقاس', '٤٣ بوصة'], ['الدقة', '4K UHD'], ['النظام', 'Tizen'], ['الضمان', 'سنتين']] },
  { id: 'p7', cat: 'electronics', sub: 'موبايلات', name: 'موبايل سامسونج جالاكسي A56', brand: 'سامسونج',
    price: 19500, old: 21000, disc: 7, rate: 4.7, rc: 54, stock: 9, hot: 0, art: 'phone', tone: 4,
    specs: [['الذاكرة', '٢٥٦ جيجا'], ['الرام', '٨ جيجا'], ['الشاشة', '٦.٧ بوصة'], ['البطارية', '٥٠٠٠ مللي']] },
  { id: 'p8', cat: 'electronics', sub: 'لابتوب', name: 'لابتوب لينوفو IdeaPad ٣', brand: 'لينوفو',
    price: 31000, old: 33000, disc: 6, rate: 4.4, rc: 17, stock: 3, hot: 0, art: 'laptop', tone: 2,
    specs: [['المعالج', 'Core i5'], ['الرام', '١٦ جيجا'], ['الهارد', '٥١٢ SSD'], ['الشاشة', '١٥.٦ بوصة']] },
  { id: 'p9', cat: 'carpets', sub: 'صالون', name: 'سجادة صالون تركي ٣×٤ متر', brand: 'أصفهان',
    price: 12800, old: 13900, disc: 8, rate: 4.5, rc: 29, stock: 7, hot: 0, art: 'carpet', tone: 3,
    specs: [['المقاس', '٣×٤ متر'], ['الخامة', 'بولي بروبلين'], ['الكثافة', '٢٤٠٠ نقطة'], ['التنظيف', 'غسيل جاف']] },
  { id: 'p10', cat: 'carpets', sub: 'غرف نوم', name: 'سجادة تركي ٣×٢ متر', brand: 'أصفهان',
    price: 6400, old: 7000, disc: 9, rate: 4.6, rc: 38, stock: 10, hot: 1, art: 'carpet', tone: 1,
    specs: [['المقاس', '٣×٢ متر'], ['الخامة', 'حريري'], ['اللون', 'بيج/موف'], ['التنظيف', 'غسيل جاف']] },
  { id: 'p11', cat: 'carpets', sub: 'ممرات', name: 'سجادة ممرات ٨٠×٣٠٠ سم', brand: 'أولاد رحيل',
    price: 4200, old: 4600, disc: 9, rate: 4.2, rc: 9, stock: 14, hot: 0, art: 'carpet', tone: 4,
    specs: [['المقاس', '٨٠×٣٠٠ سم'], ['الخامة', 'بولي بروبلين'], ['مضاد للماء', 'نعم'], ['التنظيف', 'غسيل بمياه']] },
  { id: 'p12', cat: 'bedding', sub: 'مفارش سرير', name: 'طقم مفارش سرير قطن ساتان', brand: 'أولاد رحيل',
    price: 3950, old: 4300, disc: 8, rate: 4.4, rc: 15, stock: 16, hot: 0, art: 'bed', tone: 1,
    specs: [['المقاس', 'كبير ١٨٠×٢٠٠'], ['الخامة', 'قطن ١٠٠٪'], ['القطع', '٦ قطع'], ['الغيار', 'متوفر']] },
  { id: 'p13', cat: 'bedding', sub: 'لحف', name: 'لحاف فايبر شتوي', brand: 'أولاد رحيل',
    price: 2750, old: 3000, disc: 8, rate: 4.3, rc: 11, stock: 20, hot: 0, art: 'bed', tone: 2,
    specs: [['المقاس', '٢٢٠×٢٤٠'], ['الحشو', 'فايبر سيليكون'], ['الوزن', '٣ كيلو'], ['الغلاف', 'قطن']] },
  { id: 'p14', cat: 'bedding', sub: 'مفارش كنب', name: 'طقم مفارش كنب ٤ قطع', brand: 'أولاد رحيل',
    price: 5700, old: 6200, disc: 8, rate: 4.6, rc: 38, stock: 11, hot: 1, art: 'bed', tone: 3,
    specs: [['القطع', '٤ قطع'], ['الخامة', 'جاكار'], ['الغسيل', 'ماكينة'], ['الألوان', '٣ ألوان']] }
];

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

  /* خلفية الديسكتوب: ٤ صور منتجات حقيقية */
  var picks = window.SIRAJ.PRODUCTS.filter(function (p) { return p.img; }).slice(0, 4);
  window.SIRAJ.BG_PHOTOS = picks.map(function (p) { return './' + p.img; });
})();
