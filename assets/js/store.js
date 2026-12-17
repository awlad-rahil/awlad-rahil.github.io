/* أولاد رحيل — طبقة التخزين.
   دلوقتي localStorage على الجهاز، ولما نربط فايربيز بنحط window.RAHIL_STORE = {mode:'firebase'}
   ونضيف RAHIL_PUSH / RAHIL_SUBSCRIBE في ملف firebase.js — من غير أي تغيير في باقي الكود. */
(function (w) {
  'use strict';
  var KEY = 'siraj_db_v5';
  var cfg = w.RAHIL_STORE || {};

  var Store = {
    key: function () { return cfg.key || KEY; },
    mode: function () { return cfg.mode || 'local'; },
    read: function () {
      try { return JSON.parse(localStorage.getItem(Store.key())); } catch (e) { return null; }
    },
    write: function (db) {
      var ok = true;
      try { localStorage.setItem(Store.key(), JSON.stringify(db)); } catch (e) { ok = false; }
      if (cfg.mode === 'firebase' && typeof w.RAHIL_PUSH === 'function') {
        try { w.RAHIL_PUSH(db); } catch (e) { }
      }
      return ok;
    },
    subscribe: function (cb) {
      if (cfg.mode === 'firebase' && typeof w.RAHIL_SUBSCRIBE === 'function') {
        w.RAHIL_SUBSCRIBE(cb);
        return true;
      }
      return false;
    }
  };
  w.Store = Store;
})(window);
