// 🔌 simGate — رصيد المحاكي وإحصاءاته لخادم خارج Google (Hetzner مثلاً) بدون أي مفتاح عليه.
// كل طلب يحمل رمز دخول الطالب نفسه، فالخادم لا يستطيع إلا التصرف باسم صاحب الطلب.
// نفس منطق velxio-src/backend/app/threeengs_gate.py و threeengs_stats.py — عدّل الاثنين معاً.
// التركيب في index.js:
//   exports.simGate = onRequest({ region: "us-central1" }, require("./sim-gate")({ db, auth: getAuth(), FieldValue, admins: ADMINS }));
const KINDS = ["new", "ok", "fail", "cache", "dedup", "quota", "localnet", "hotspot"];

function weekKey(d = new Date()) { // أسبوع ISO بتوقيت UTC، مثل ‎2026-W52
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const y = t.getUTCFullYear();
  return `${y}-W${String(Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7)).padStart(2, "0")}`;
}
const alive = (v) => !!v && typeof v.toMillis === "function" && v.toMillis() > Date.now();
function tierOf(e) {
  if (!e) return "free";
  if (e.toolsPro === true || alive(e.proUntil)) return "pro";
  return alive(e.studentUntil) ? "student" : "free";
}
const key = (s) => String(s || "none").replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 60) || "none";

module.exports = function makeSimGate({ db, auth, FieldValue, admins }) {
  const data = async (col, id) => { const s = await db.collection(col).doc(id).get(); return s.exists ? s.data() : null; };
  async function plan(u) {
    const [ent, cfg, use, prof] = await Promise.all([data("entitlements", u.uid), data("site_config", "plans"), data("sim_usage", u.uid),
      u.email_verified ? data("users", u.uid) : null]);
    const tier = tierOf(ent), lim = { free: 20, student: 40, pro: 200 };
    for (const [k, f] of [["free", "freeWeekly"], ["student", "studentWeekly"], ["pro", "proWeekly"]])
      if (typeof cfg?.[f] === "number" && cfg[f] >= 0) lim[k] = Math.trunc(cfg[f]);
    const admin = !!u.email_verified && (admins.includes(String(u.email || "").toLowerCase()) || prof?.role === "admin");
    return { used: use?.week === weekKey() ? Number(use.count) || 0 : 0, limit: lim[tier], pro: tier === "pro", admin };
  }
  function add(u, p, enforce) { // عدّ ترجمة واحدة داخل transaction
    const ref = db.collection("sim_usage").doc(u.uid), week = weekKey();
    return db.runTransaction(async (tx) => {
      const s = await tx.get(ref), d = s.exists ? s.data() : {};
      const used = d.week === week ? Number(d.count) || 0 : 0;
      if (enforce && used >= p.limit) return { ok: false, used };
      tx.set(ref, { week, count: used + 1, pro: p.pro, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
      return { ok: true, used: used + 1 };
    });
  }
  async function log(u, admin, kind, x) {
    const day = new Date(Date.now() + 2 * 36e5).toISOString().slice(0, 10), inc = FieldValue.increment(1);
    const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : null);
    const extra = { board: str(x.board, 120), example: str(x.example, 120), error: str(x.error, 60), ms: Number.isFinite(x.ms) ? Math.round(x.ms) : null };
    const who = { email: u.email || "", name: u.name || "", admin };
    const ev = { kind, at: FieldValue.serverTimestamp(), day, uid: u.uid, ...who };
    for (const k in extra) if (extra[k] !== null) ev[k] = extra[k];
    const daily = { day, sim: { [kind]: inc } };
    if (["new", "cache", "dedup"].includes(kind)) {
      if (extra.board) daily.sim_board = { [key(extra.board)]: inc };
      if (extra.example) daily.sim_ex = { [key(extra.example)]: inc };
    }
    await Promise.all([db.collection("sim_events").add(ev), db.collection("stats_daily").doc(day).set(daily, { merge: true }),
      db.collection("sim_users").doc(u.uid).set({ ...who, lastAt: FieldValue.serverTimestamp(), lastKind: kind, total: { [kind]: inc } }, { merge: true })]);
  }
  return async function simGate(req, res) {
    if (req.method !== "POST") { res.status(405).json({ error: "method" }); return; }
    const h = String(req.headers.authorization || "");
    let u;
    try { u = await auth.verifyIdToken(h.startsWith("Bearer ") ? h.slice(7) : ""); } catch { res.status(401).json({ error: "login" }); return; }
    const { op, kind, extra } = req.body || {};
    try {
      if (op === "log") {
        if (!KINDS.includes(kind)) { res.status(400).json({ error: "kind" }); return; }
        const p = await plan(u);
        await log(u, p.admin, kind, extra && typeof extra === "object" ? extra : {});
        res.json({ ok: true }); return;
      }
      if (!["plan", "count", "consume"].includes(op)) { res.status(400).json({ error: "op" }); return; }
      const p = await plan(u);
      if (op === "plan") { res.json(p); return; }
      res.json({ ...p, ...(await add(u, p, op === "consume")) });
    } catch (e) { console.error("simGate", op, e); res.status(500).json({ error: "server" }); }
  };
};
module.exports.weekKey = weekKey;
