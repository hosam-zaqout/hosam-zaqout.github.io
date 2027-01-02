"use strict";
// صلاحية الدخول عبر قائمة "إيميلات مسموح لها" (private_files.allowEmails).
// الإيميل لازم يكون بالقائمة، ومعه واحد من اثنين:
//   - الإيميل مؤكَّد بالحساب
//   - الأدمن فعّل هذا الحساب بالذات لهذه الدورة: activated = { uid: email }
// حذف الإيميل من القائمة يلغي الصلاحية بالحالتين.
const low = (e) => String(e || "").trim().toLowerCase();

function emailAllowed(priv, user) {
  const email = low(user && user.email);
  if (!email || !user.uid) return false;
  if (!((priv && priv.allowEmails) || []).some((e) => low(e) === email)) return false;
  if (user.email_verified === true) return true;
  const act = (priv && priv.activated) || {};
  return Object.prototype.hasOwnProperty.call(act, user.uid) && low(act[user.uid]) === email;
}

module.exports = { emailAllowed, low };
