/* أولاد رحيل — حساب خطة المرابحة والجدول */
(function (w) {
  'use strict';
  var U = w.U, S = w.SIRAJ;

  /* معادلة واحدة مستخدمة في كل الشاشات:
     المبلغ الممول      = سعر الكاش − المقدم
     ربح المرابحة       = المبلغ الممول × نسبة الربح (ثابت وقت العقد)
     إجمالي سعر البيع   = سعر الكاش + ربح المرابحة
     المطلوب تقسيطه     = إجمالي سعر البيع − المقدم
     القسط الشهري       = المطلوب تقسيطه ÷ عدد الشهور (تقريب لتحت)
     القسط الأخير       = المطلوب تقسيطه − (القسط × (عدد الشهور − ١))  ← بيشيل فرق التقريب
     مجموع الأقساط + المقدم = إجمالي سعر البيع بالقرش */
  /* مصدر واحد لنسب الربح: إعدادات المحل المحفوظة (شاشة الإعدادات بتكتب فيها).
     وقت تجهيز البيانات التجريبية لسه مفيش قاعدة بيانات، فبنقرا من الملف الأساسي. */
  function settings() {
    if (w.DB && w.DB.ready && w.DB.ready()) {
      try { return w.DB.settings(); } catch (e) { }
    }
    return S.SETTINGS;
  }

  function plan(price, downPct, months, rateOverride) {
    var st = settings();
    var cash = Math.max(0, Math.round(+price || 0));
    var pct = Math.min(Math.max(+downPct || 0, 0), 90);
    var n = Math.max(1, Math.round(+months || 12));
    var down = Math.round(cash * pct / 100);
    var financed = cash - down;
    var rate = 0;
    (st.plans || []).forEach(function (p) { if (+p.months === n) rate = +p.rate; });
    if (rateOverride != null && rateOverride !== '' && !isNaN(+rateOverride)) rate = +rateOverride;
    var profit = Math.round(financed * rate / 100);
    var total = cash + profit;
    var payable = Math.max(0, total - down);
    var monthly = Math.floor(payable / n);
    if (monthly < 1 && payable > 0) monthly = 1;
    var lastAmount = payable - monthly * (n - 1);
    return {
      cash: cash, downPct: pct, down: down, financed: financed, rate: rate,
      profit: profit, months: n, total: total, payable: payable,
      monthly: monthly, lastAmount: lastAmount, totalProfit: profit
    };
  }

  /* جدول الأقساط: نفس مبالغ الخطة، والقسط الأخير بيشيل فرق التقريب */
  function schedule(startISO, p) {
    var out = [];
    var months = (p && +p.months) || 0;
    var monthly = (p && +p.monthly) || 0;
    var last = (p && typeof p.lastAmount === 'number') ? +p.lastAmount : monthly;
    for (var i = 1; i <= months; i++) {
      out.push({
        n: i, due: U.addMonths(startISO, i),
        amount: (i === months ? last : monthly),
        paidAt: null, method: null, requested: false
      });
    }
    return out;
  }

  function orderStats(o) {
    var p = o.plan || {};
    var payable = (typeof p.payable === 'number') ? p.payable : Math.max(0, (p.total || 0) - (p.down || 0));
    var paid = 0, remaining = 0, overdue = 0, next = null, overdueAmt = 0;
    var now = Date.now();
    (o.installments || []).forEach(function (it) {
      if (it.paidAt) { paid += it.amount; }
      else {
        remaining += it.amount;
        if (new Date(it.due).getTime() < now - 86400000) { overdue++; overdueAmt += it.amount; }
        else if (!next) next = it;
      }
    });
    if (!next) {
      (o.installments || []).forEach(function (it) { if (!it.paidAt && !next) next = it; });
    }
    if (!(o.installments || []).length) remaining = payable;
    return {
      paid: paid, remaining: remaining, payable: payable,
      overdue: overdue, overdueAmt: overdueAmt, next: next,
      progress: payable ? Math.min(100, Math.round(paid / payable * 100)) : 0,
      count: (o.installments || []).length,
      paidCount: (o.installments || []).filter(function (i) { return !!i.paidAt; }).length
    };
  }

  function incomeShare(monthly, income) {
    if (!income) return 0;
    return Math.round(monthly / income * 100);
  }

  /* فحص ظاهر: مجموع الأقساط + المقدم لازم يساوي إجمالي سعر البيع بالقرش */
  function verify(p) {
    if (!p) return { ok: false, sum: 0, total: 0, withDown: 0 };
    var sum = (+p.monthly) * (+p.months - 1) + (+p.lastAmount);
    var withDown = sum + (+p.down);
    return { ok: withDown === (+p.total), sum: sum, total: +p.total, withDown: withDown };
  }

  /* نفس الفحص على الأقساط المسجلة فعلاً في الطلب */
  function verifyOrder(o) {
    var p = (o && o.plan) || {};
    var inst = (o && o.installments) || [];
    if (!inst.length) return verify(p);
    var sum = 0;
    inst.forEach(function (i) { sum += (+i.amount); });
    var withDown = sum + (+p.down);
    return { ok: withDown === (+p.total), sum: sum, total: +p.total, withDown: withDown };
  }

  /* سطر الفحص اللي بيظهر تحت الحاسبة وفي الطلب وفي أقساطي */
  function checkLine(p, v) {
    v = v || verify(p);
    var gap = Math.abs(v.withDown - v.total);
    return '<div class="chk ' + (v.ok ? 'ok' : 'bad') + '">' + U.ic(v.ok ? 'check' : 'alert') +
      '<span>مجموع الأقساط (' + U.egp(v.sum) + ') + المقدم (' + U.egp((p || {}).down) + ') = ' + U.egp(v.withDown) +
      ' · إجمالي سعر البيع ' + U.egp(v.total) +
      (v.ok ? ' · مطابق' : ' · فيه فرق ' + U.egp(gap)) + '</span></div>';
  }

  /* ملاحظة القسط الأخير لو مختلف عن باقي الأقساط */
  function lastNote(p) {
    if (!p || !p.months || p.months < 2) return '';
    if (+p.lastAmount === +p.monthly) return '';
    return 'القسط الأخير ' + U.egp(p.lastAmount);
  }

  w.CALC = { settings: settings, plan: plan, schedule: schedule, orderStats: orderStats, incomeShare: incomeShare,
    lastNote: lastNote, verify: verify, verifyOrder: verifyOrder, checkLine: checkLine };
})(window);
