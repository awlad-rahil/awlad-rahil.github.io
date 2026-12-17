/* أولاد رحيل — شجرة التصفح: قسم ← ماركة ← نوع ← موديل
   الأنواع مستخرجة من أسماء المنتجات نفسها (باب واحد، بابين، نوفروست، سايد باي سايد...) */
(function (w) {
  'use strict';

  /* ترتيب القواعد مهم: أول قاعدة تنطبق هي النوع */
  var RULES = {
    fridges: [
      ['minibar', 'ميني بار', ['ميني بار', 'مينى بار']],
      ['side', 'سايد باي سايد', ['سايد']],
      ['d4', '٤ أبواب', ['4 باب']],
      ['d3', '٣ أبواب', ['3 باب']],
      ['nf', 'بابين نوفروست', ['نوفروست', 'نوفرست']],
      ['df', 'بابين ديفروست', ['ديفروست']]
    ],
    freezers: [
      ['vert', 'فريزر رأسي', ['راسي', 'رأسي']],
      ['horiz', 'فريزر أفقي', ['افق', 'أفق']]
    ],
    washers: [
      ['dryer', 'مجفف ملابس', ['مجفف ملابس']],
      ['wd', 'غسالة بمجفف', ['بمجفف']],
      ['kids', 'غسالة أطفال', ['اطفال', 'أطفال']],
      ['half', 'نصف أوتوماتيك', ['نصف']],
      ['top', 'فوق أوتوماتيك', ['فوق']],
      ['full', 'فول أوتوماتيك', ['فول']]
    ],
    cooker: [
      ['b5', '٥ شعلات', ['5 شعل', '٥ شعل']],
      ['b4', '٤ شعلات', ['4 شعل', '٤ شعل']]
    ],
    acs: [
      ['hot', 'بارد وساخن', ['بارد وساخن', 'بارد و ساخن', 'بارد ساخن']],
      ['cold', 'بارد فقط', ['بارد']]
    ],
    'kitchen-small': [
      ['blender', 'هاند بلندر', ['بلندر']],
      ['mix', 'خلاط', ['خلاط']],
      ['proc', 'محضر طعام', ['محضر']],
      ['knead', 'عجان', ['عجان']],
      ['juice', 'عصارة', ['عصارة']],
      ['coffee', 'ماكينة قهوة', ['قهوة', 'كنكة']],
      ['kettle', 'غلاية', ['غلاية']]
    ],
    vacuum: [
      ['car', 'مكنسة سيارة', ['للسيارة']],
      ['bagless', 'بدون كيس', ['بدون كيس']],
      ['bag', 'بكيس', []]
    ],
    phones: [
      ['g5', 'شبكة ٥G', ['5g', 'الجيل الخامس']],
      ['g4', 'شبكة ٤G', []]
    ],
    laptops: [
      ['amd', 'معالج AMD', ['amd', 'ryzen']],
      ['intel', 'معالج إنتل', ['انتل', 'intel']]
    ],
    audio: [
      ['bar', 'ساوند بار', ['ساوند بار']],
      ['theater', 'مسرح منزلي', ['مسرح']],
      ['ear', 'سماعات', ['سماع', 'بودز']]
    ],
    fans: [
      ['stand', 'مروحة عمود', ['عمود']],
      ['desk', 'مروحة مكتب', ['مكتب']],
      ['ceiling', 'مروحة سقف', ['سقف']],
      ['wall', 'مروحة حائط', ['حائط']]
    ],
    'water-heaters': [
      ['inst', 'سخان فوري', ['فوري']],
      ['gas', 'سخان غاز', ['غاز']],
      ['elec', 'سخان كهرباء', ['كهرباء']]
    ],
    'air-heater': [
      ['halogen', 'دفاية هالوجين', ['هالوجين']],
      ['ceramic', 'دفاية سيراميك', ['سيراميك']],
      ['oil', 'دفاية زيت', ['زيت']]
    ]
  };

  /* أقسام النوع بتاعها بيتحسب من الرقم في اسم المنتج */
  var BY_SIZE = { tvs: 1 };      /* بوصة */
  var BY_PERSONS = { dishwasher: 1 }; /* فرد */

  function norm(s) {
    s = String(s || '').toLowerCase();
    var map = [['أ', 'ا'], ['إ', 'ا'], ['آ', 'ا'], ['٤', '4'], ['٥', '5'], ['٣', '3'], ['ى', 'ي']];
    for (var i = 0; i < map.length; i++) s = s.split(map[i][0]).join(map[i][1]);
    return s;
  }
  function ar(n) { return (w.U && w.U.ar) ? w.U.ar(n) : String(n); }

  function hasTypes(cat) {
    if (BY_SIZE[cat] || BY_PERSONS[cat]) return true;
    return !!(RULES[cat] && RULES[cat].length > 1);
  }

  /* بيرجّع {id, name, order} للمنتج، أو null لو القسم مفيهوش أنواع */
  function typeOf(cat, p) {
    var name = (p && p.name) || '';
    if (BY_SIZE[cat]) {
      var m = /(\d+)\s*بوصة/.exec(norm(name));
      if (!m) return null;
      var s = +m[1];
      return { id: 's' + s, name: ar(s) + ' بوصة', order: -s };
    }
    if (BY_PERSONS[cat]) {
      var k = /(\d+)\s*(?:فرد|افراد|أفراد)/.exec(norm(name));
      if (!k) return null;
      var n = +k[1];
      return { id: 'p' + n, name: ar(n) + (n >= 3 && n <= 10 ? ' أفراد' : ' فرد'), order: -n };
    }
    var rules = RULES[cat];
    if (!rules || !rules.length) return null;
    var nn = norm(name);
    for (var i = 0; i < rules.length; i++) {
      var keys = rules[i][2];
      if (!keys.length) return { id: rules[i][0], name: rules[i][1], order: i };
      for (var j = 0; j < keys.length; j++) {
        if (nn.indexOf(norm(keys[j])) >= 0) return { id: rules[i][0], name: rules[i][1], order: i };
      }
    }
    return { id: 'other', name: 'أنواع تانية', order: 99 };
  }

  /* تجميع منتجات القسم على الأنواع، بالترتيب */
  function list(cat, products) {
    if (!hasTypes(cat)) return [];
    var map = {}, out = [];
    (products || []).forEach(function (p) {
      var t = typeOf(cat, p);
      if (!t) return;
      if (!map[t.id]) { map[t.id] = { id: t.id, name: t.name, order: t.order, items: [] }; out.push(map[t.id]); }
      map[t.id].items.push(p);
    });
    out.sort(function (a, b) { return a.order - b.order; });
    return out;
  }

  function filter(cat, products, typeId) {
    if (!typeId || typeId === 'all') return (products || []).slice();
    return (products || []).filter(function (p) {
      var t = typeOf(cat, p);
      return t && t.id === typeId;
    });
  }

  function typeName(cat, typeId) {
    if (!typeId || typeId === 'all') return 'كل الموديلات';
    var g = list(cat, [{ name: '' }]);
    var rules = RULES[cat] || [];
    for (var i = 0; i < rules.length; i++) if (rules[i][0] === typeId) return rules[i][1];
    if (BY_SIZE[cat] && /^s\d+$/.test(typeId)) return ar(+typeId.slice(1)) + ' بوصة';
    if (BY_PERSONS[cat] && /^p\d+$/.test(typeId)) return ar(+typeId.slice(1)) + ' فرد';
    if (typeId === 'other') return 'أنواع تانية';
    return 'موديلات';
  }

  w.BROWSE = {
    hasTypes: hasTypes,
    typeOf: typeOf,
    list: list,
    filter: filter,
    typeName: typeName,
    norm: norm
  };
})(window);
