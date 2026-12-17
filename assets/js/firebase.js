/* أولاد رحيل — ربط فايربيز (Firestore) لما يبقى عندنا مشروع.
   خطوات التشغيل:
   1) اعمل مشروع Firebase (خطة Spark المجانية) وفعّل Firestore في وضع الإنتاج.
   2) حط بيانات المشروع في FIREBASE_CFG تحت.
   3) في index.html شيل التعليق عن سكربت firebase-app.js و firebase-firestore.js وسكربت firebase.js ده (قبل app.js).
   4) في نفس الملف، بدل RAHIL_STORE = { mode: 'local' } خليها { mode: 'firebase' }.
   بعد كده أي تعديل من لوحة المدير بيتحفظ في السحابة وبيظهر على كل الأجهزة، وشاشات الموقع مش بتتغير. */
(function (w) {
  'use strict';
  var FIREBASE_CFG = {
    apiKey: '',
    authDomain: '',
    projectId: '',
    storageBucket: '',
    messagingSenderId: '',
    appId: ''
  };
  var DOC = 'rahil/main';   /* مستند واحد فيه كل البيانات — أبسط وأرخص على الخطة المجانية */

  if (!FIREBASE_CFG.projectId || !w.firebase) return;
  try {
    w.firebase.initializeApp(FIREBASE_CFG);
    var fsdb = w.firebase.firestore();
    var ref = fsdb.doc(DOC);

    w.RAHIL_STORE = { mode: 'firebase' };

    w.RAHIL_PUSH = function (db) { ref.set(db); };

    w.RAHIL_SUBSCRIBE = function (cb) {
      ref.onSnapshot(function (snap) {
        if (snap.exists) cb(snap.data());
      });
    };
  } catch (e) { /* لو حصل خطأ، الموقع بيفضل شغال على التخزين المحلي */ }
})(window);
