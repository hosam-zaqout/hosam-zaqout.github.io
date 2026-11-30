// 3ENG.s — خطة المستخدم (مجاني / طالب / Pro) للواجهة فقط؛ الصلاحيات الفعلية يفرضها السيرفر وقواعد Firestore
export const PLAN_DEFAULTS = { freeWeekly: 20, studentWeekly: 40, proWeekly: 200, freeSaves: 1, studentSaves: 5, coursePro: 10, courseStudent: 20, studentMonths: 12, grantMonths: 6 };
const ms = (t) => (t && typeof t.toMillis === "function" ? t.toMillis() : t && t.seconds ? t.seconds * 1000 : 0);

export function tierOf(e) {
  e = e || {};
  const now = Date.now();
  if (e.toolsPro === true || ms(e.proUntil) > now) return "pro";
  if (ms(e.studentUntil) > now) return "student";
  return "free";
}

// F = وحدة firebase-firestore، db = قاعدة البيانات
export async function loadPlan(F, db, uid) {
  let cfg = { ...PLAN_DEFAULTS }, e = {};
  try { const s = await F.getDoc(F.doc(db, "site_config", "plans")); if (s.exists()) cfg = { ...cfg, ...s.data() }; } catch (x) {}
  if (uid) { try { const s = await F.getDoc(F.doc(db, "entitlements", uid)); if (s.exists()) e = s.data(); } catch (x) {} }
  const tier = uid ? tierOf(e) : "free";
  const lifetime = e.toolsPro === true;
  return {
    tier, cfg, ent: e, lifetime,
    pro: tier === "pro",
    student: tier === "student" || (tier === "pro" && ms(e.studentUntil) > Date.now()),
    weekly: tier === "pro" ? cfg.proWeekly : tier === "student" ? cfg.studentWeekly : cfg.freeWeekly,
    saveLimit: tier === "pro" ? Infinity : tier === "student" ? cfg.studentSaves : cfg.freeSaves,
    saves: Math.max(0, Number(e.saves) || 0),
    reports: tier !== "free",          // تقارير PDF
    exports: tier !== "free",          // تصدير الدوائر (ملف، PNG، SVG)
    proUntil: lifetime ? null : ms(e.proUntil) || null,
    studentUntil: ms(e.studentUntil) || null,
    proSource: e.proSource || "",
  };
}

export const TIER_LABEL = { free: ["مجاني", "Free"], student: ["طالب", "Student"], pro: ["3ENG Pro", "3ENG Pro"] };
