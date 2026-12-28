// 3ENG.s — مشاريع محاكي ESP32 و Arduino: حفظ باسم، «مشاريعي»، ورابط مشاركة.
// المحاكي (الإطار) يصدّر المشروع ويفتحه عبر postMessage، والتخزين في sim_projects/{id}.
const T = {
  ar: {
    save: "💾 حفظ", mine: "📁 مشاريعي", share: "🔗 مشاركة", close: "إغلاق", cancel: "إلغاء",
    nameT: "💾 حفظ المشروع", nameL: "اسم المشروع", namePh: "مثال: محطة طقس", nameReq: "اكتب اسماً للمشروع أولاً.", doSave: "حفظ",
    saving: "جارٍ الحفظ…", saved: "✅ حُفظ المشروع في «مشاريعي»", updated: "✅ حُفظت التعديلات", opened: "✅ فُتح المشروع",
    big: "⚠️ المشروع كبير جداً للحفظ.", fail: "⚠️ تعذّر الحفظ. تحقق من الاتصال وأعد المحاولة.", notReady: "المحاكي لم يكتمل تحميله بعد. انتظر قليلاً ثم أعد المحاولة.",
    openFail: "⚠️ تعذّر فتح المشروع.", gone: "هذا المشروع غير متاح", goneP: "ربما حذفه صاحبه أو أوقف مشاركته.",
    limT: "وصلت إلى حد المشاريع المحفوظة", limP: (n) => `تتيح خطتك حفظ ${n === 1 ? "مشروع واحد" : n === 2 ? "مشروعين" : n + (n <= 10 ? " مشاريع" : " مشروعاً")}، ويشمل ذلك الدوائر والحسابات المحفوظة. احذف مشروعاً لا تحتاج إليه، أو رقِّ خطتك.`, plans: "اطّلع على الخطط",
    mineT: "📁 مشاريعي", count: (u, l) => l === Infinity ? `المحفوظ: ${u}` : `المحفوظ في حسابك: ${u} من ${l} (مع الدوائر والحسابات)`, empty: "لا توجد مشاريع محفوظة بعد. اكتب الكود وركّب الدائرة ثم اضغط «حفظ».",
    open: "فتح", rename: "تغيير الاسم", del: "حذف", copyNew: "➕ حفظ المفتوح كمشروع جديد", shared: "🔗 مشارَك", cur: "مفتوح الآن",
    renP: "الاسم الجديد:", delQ: (n) => `هل تريد حذف «${n}» نهائياً؟ سيتوقف رابط مشاركته أيضاً.`, lose: "في المشروع المفتوح تعديلات لم تُحفظ وستضيع. هل تريد المتابعة؟",
    shareT: "🔗 مشاركة المشروع", shareP: "أرسل هذا الرابط إلى مدرّسك أو زملائك. يفتح من لديه الرابط المشروع ويشغّله بعد تسجيل الدخول، وتعديلاته لا تغيّر مشروعك.", shareN: "يعرض الرابط آخر نسخة حفظتها، ويظهر معها اسمك.",
    copy: "📋 نسخ الرابط", copied: "✅ نُسخ الرابط", wa: "إرسال عبر واتساب", stop: "إيقاف المشاركة", stopped: "أُوقفت المشاركة، ولن يعمل الرابط بعد الآن.",
    project: "المشروع:", by: (n) => `من ${n}`, guest: "مستخدم في 3ENG.s", waText: (n) => `مشروعي «${n}» على محاكي 3ENG CAD:`, unsaved: "بلا اسم",
  },
  en: {
    save: "💾 Save", mine: "📁 My projects", share: "🔗 Share", close: "Close", cancel: "Cancel",
    nameT: "💾 Save project", nameL: "Project name", namePh: "e.g. Weather station", nameReq: "Enter a project name first.", doSave: "Save",
    saving: "Saving…", saved: "✅ Saved to “My projects”", updated: "✅ Changes saved", opened: "✅ Project opened",
    big: "⚠️ The project is too large to save.", fail: "⚠️ Could not save. Check your connection and try again.", notReady: "The simulator is still loading. Wait a moment and try again.",
    openFail: "⚠️ Could not open the project.", gone: "This project is not available", goneP: "Its owner may have deleted it or stopped sharing it.",
    limT: "You reached your saved projects limit", limP: (n) => `Your plan keeps ${n} saved item${n === 1 ? "" : "s"}, including circuits and calculations. Delete one you no longer need, or upgrade.`, plans: "See plans",
    mineT: "📁 My projects", count: (u, l) => l === Infinity ? `Saved: ${u}` : `Saved in your account: ${u} of ${l} (with circuits and calculations)`, empty: "No saved projects yet. Write your code, build the circuit, then press “Save”.",
    open: "Open", rename: "Rename", del: "Delete", copyNew: "➕ Save the open one as a new project", shared: "🔗 Shared", cur: "Open now",
    renP: "New name:", delQ: (n) => `Delete “${n}” permanently? Its share link will stop working too.`, lose: "The open project has unsaved changes that will be lost. Continue?",
    shareT: "🔗 Share project", shareP: "Send this link to your teacher or classmates. Anyone with the link can open and run the project after signing in; their edits do not change yours.", shareN: "The link shows the last version you saved, with your name.",
    copy: "📋 Copy link", copied: "✅ Link copied", wa: "Send on WhatsApp", stop: "Stop sharing", stopped: "Sharing stopped. The link no longer works.",
    project: "Project:", by: (n) => `by ${n}`, guest: "3ENG.s user", waText: (n) => `My project “${n}” on the 3ENG CAD simulator:`, unsaved: "Untitled",
  },
};
const MAX_BYTES = 900000;
const CSS = `
.pj-cur b{color:var(--txt)}
.pj-box{text-align:start}
.pj-box h1{text-align:center}
.pj-box label{display:block;font-weight:700;margin-bottom:6px}
.pj-box input{width:100%;background:#0e1528;border:1px solid var(--line);border-radius:10px;color:var(--txt);padding:9px 12px;font:inherit}
.pj-box .err{color:var(--er);font-size:.85rem;min-height:1.6em;margin:4px 0}
.pj-act{text-align:center;margin-top:8px}
.pj-list{display:grid;gap:8px;max-height:46vh;overflow:auto;margin:10px 0}
.pj-item{display:flex;align-items:center;gap:6px;flex-wrap:wrap;background:#0e1528;border:1px solid var(--line);border-radius:12px;padding:8px 12px}
.pj-item.on{border-color:var(--ok)}
.pj-item div{flex:1;min-width:110px}
.pj-item b{display:block;overflow-wrap:anywhere}
.pj-item small{color:var(--mut)}
.pj-item .btn{margin:0;padding:4px 10px}
.pj-toast{position:fixed;bottom:44px;left:50%;transform:translateX(-50%);z-index:12;background:#1c2542;border:1px solid var(--acc);color:var(--txt);border-radius:12px;padding:10px 18px;font-size:.9rem;font-weight:700;max-width:92vw}`;

// ctx: { F, db, user, plan, sim, frame(), lang(), started(), onProject(curr) }
export function createProjects(ctx) {
  const { F, db, user, plan } = ctx;
  const t = () => T[ctx.lang()];
  const col = F.collection(db, "sim_projects");
  let cur = null;          // { id, title, mine, owner, shared, createdAt }
  let ready = false;       // محرر المحاكي جاهز لاستقبال الرسائل
  let pending = null;      // مشروع ينتظر جاهزية المحاكي
  let busy = false;
  const waiting = new Map();

  document.head.appendChild(Object.assign(document.createElement("style"), { textContent: CSS }));
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const btn = (text, onclick, cls = "btn") => el("button", { type: "button", className: cls, textContent: text, onclick });

  const toastEl = el("div", { className: "pj-toast", hidden: true }); toastEl.setAttribute("role", "status"); document.body.append(toastEl);
  let toastTimer;
  function toast(msg) { toastEl.textContent = msg; toastEl.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { toastEl.hidden = true; }, 3500); }

  const box = el("div", { className: "modal", hidden: true });
  const card = el("div", { className: "card pj-box" }); box.append(card); document.body.append(box);
  const close = () => { box.hidden = true; };
  function dialog(title, ...kids) { card.replaceChildren(el("h1", { textContent: title }), ...kids); box.hidden = false; }
  box.addEventListener("click", (e) => { if (e.target === box) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

  // ── الرسائل مع المحاكي ──
  function ask(type, extra = {}, ms = 8000) {
    return new Promise((res, rej) => {
      const rid = Math.random().toString(36).slice(2);
      const timer = setTimeout(() => { waiting.delete(rid); rej(new Error("timeout")); }, ms);
      waiting.set(rid, (d) => { clearTimeout(timer); d.error ? rej(new Error(d.error)) : res(d); });
      ctx.frame().contentWindow.postMessage({ type, rid, ...extra }, ctx.sim);
    });
  }
  function onMessage(d) {
    if (d.type === "3engs:ready") ready = false; // صفحة المحاكي تحمّلت، والمحرر لم يجهز بعد
    else if (d.type === "3engs:app-ready") { ready = true; if (pending) { const p = pending; pending = null; load(p.data, p.quiet, p.dirty); } }
    else if (d.type === "3engs:save") save();
    else if (d.type === "3engs:project-detached") { if (ready && cur) setCur(null); } // فُتح مثال أو ملف آخر داخل المحاكي
    else if ((d.type === "3engs:project" || d.type === "3engs:project-loaded") && waiting.has(d.rid)) { const f = waiting.get(d.rid); waiting.delete(d.rid); f(d); }
  }
  async function load(data, quiet, dirty) {
    if (!ready) { pending = { data, quiet, dirty }; return; }
    try { await ask("3engs:project-load", { data, dirty: !!dirty }); if (!quiet) toast(t().opened); }
    catch (e) { console.error(e); toast(t().openFail); }
  }
  async function grab() {
    if (!ready) { toast(t().notReady); return null; }
    try { return await ask("3engs:project-export"); } catch (e) { console.error(e); toast(t().notReady); return null; }
  }
  async function okToLeave() {
    if (!ready) return true;
    try { const s = await ask("3engs:project-export", {}, 3000); return !s.dirty || confirm(t().lose); } catch (e) { return true; }
  }

  function setCur(c) {
    cur = c;
    const u = new URL(location.href);
    if (c) { u.searchParams.set("p", c.id); u.searchParams.delete("ex"); } else u.searchParams.delete("p");
    history.replaceState(null, "", u);
    ctx.onProject(cur);
  }

  // ── الحفظ ──
  const limitHit = () => plan.saves >= plan.saveLimit;
  async function refresh() { try { const { loadPlan } = await import("/assets/plan.js?v=2"); Object.assign(plan, await loadPlan(F, db, user.uid)); } catch (e) {} }
  function limitDialog() {
    dialog(t().limT, el("p", { textContent: t().limP(plan.saveLimit) }),
      el("div", { className: "pj-act" }, btn(t().mine, list, "btn main"), el("a", { className: "btn", href: "/plans/", textContent: t().plans }), btn(t().close, close)));
  }
  const ownerName = () => (user.displayName || "").trim().slice(0, 80);
  function askName(initial) {
    return new Promise((res) => {
      const input = el("input", { id: "pjName", maxLength: 80, value: initial || "", placeholder: t().namePh, autocomplete: "off" });
      const err = el("div", { className: "err" }); err.setAttribute("role", "alert");
      const finish = (v) => { close(); obs.disconnect(); res(v); };
      const go = () => { const v = input.value.trim(); if (!v) { err.textContent = t().nameReq; input.focus(); return; } finish(v); };
      input.onkeydown = (e) => { if (e.key === "Enter") go(); };
      dialog(t().nameT, el("label", { htmlFor: "pjName", textContent: t().nameL }), input, err,
        el("div", { className: "pj-act" }, btn(t().doSave, go, "btn main"), btn(t().cancel, () => finish(null))));
      // الإغلاق بالضغط خارج النافذة أو Escape = إلغاء
      const obs = new MutationObserver(() => { if (box.hidden) finish(null); });
      obs.observe(box, { attributes: true, attributeFilter: ["hidden"] });
      input.focus();
    });
  }
  // يعيد true إذا حُفظ. asNew: مشروع جديد حتى لو كان المفتوح محفوظاً
  async function save(asNew) {
    if (busy) return false;
    busy = true;
    try {
      const update = cur && cur.mine && asNew !== true;
      if (!update && limitHit()) { await refresh(); if (limitHit()) { limitDialog(); return false; } }
      const title = update ? cur.title : await askName(cur ? cur.title : "");
      if (!title) return false;
      const s = await grab();
      if (!s) return false;
      if (new TextEncoder().encode(s.data).length > MAX_BYTES) { toast(t().big); return false; }
      toast(t().saving);
      if (update) {
        await F.updateDoc(F.doc(col, cur.id), { data: s.data, owner: ownerName(), updatedAt: F.serverTimestamp() });
        toast(t().updated);
      } else {
        const ref = await F.addDoc(col, { uid: user.uid, title, owner: ownerName(), data: s.data, shared: false, createdAt: F.serverTimestamp(), updatedAt: F.serverTimestamp() });
        plan.saves++;
        setCur({ id: ref.id, title, mine: true, shared: false });
        toast(t().saved);
      }
      ctx.frame().contentWindow.postMessage({ type: "3engs:project-saved" }, ctx.sim);
      return true;
    } catch (e) {
      console.error(e);
      if (String(e.code || "").includes("permission")) { await refresh(); if (limitHit() && !(cur && cur.mine && asNew !== true)) { limitDialog(); return false; } }
      toast(t().fail); return false;
    } finally { busy = false; }
  }

  // ── الفتح ──
  async function openId(id, quiet) {
    let d;
    try { const s = await F.getDoc(F.doc(col, id)); if (!s.exists()) throw new Error("missing"); d = s.data(); }
    catch (e) {
      if (e.message !== "missing" && !String(e.code || "").includes("permission")) { console.error(e); toast(t().openFail); return; }
      setCur(null);
      dialog(t().gone, el("p", { textContent: t().goneP }), el("div", { className: "pj-act" }, btn(t().close, close, "btn main")));
      return;
    }
    setCur({ id, title: d.title, mine: d.uid === user.uid, owner: d.owner, shared: d.shared });
    await load(d.data, quiet);
  }

  // ── مشاريعي ──
  async function list() {
    const items = el("div", { className: "pj-list" }, el("p", { textContent: "⏳" }));
    const count = el("p", { textContent: t().count(plan.saves, plan.saveLimit) });
    const act = el("div", { className: "pj-act" }, btn(t().copyNew, () => { close(); save(true); }), btn(t().close, close));
    dialog(t().mineT, count, items, act);
    let docs;
    try { docs = (await F.getDocs(F.query(col, F.where("uid", "==", user.uid)))).docs; }
    catch (e) { console.error(e); items.replaceChildren(el("p", { textContent: "⚠️" })); return; }
    const rows = docs.map((x) => ({ id: x.id, ...x.data() })).sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0));
    if (!rows.length) { items.replaceChildren(el("p", { textContent: t().empty })); return; }
    items.replaceChildren(...rows.map((p) => {
      const isCur = cur && cur.id === p.id;
      const info = [p.updatedAt?.toDate?.().toLocaleDateString(ctx.lang() === "ar" ? "ar" : "en"), p.shared && t().shared, isCur && t().cur].filter(Boolean).join(" • ");
      const row = el("div", { className: "pj-item" + (isCur ? " on" : "") },
        el("div", {}, el("b", { textContent: p.title }), el("small", { textContent: info })),
        btn(t().open, async () => { if (!(await okToLeave())) return; close(); openId(p.id); }, "btn main"));
      const ren = btn("✏️", async () => {
        const v = (prompt(t().renP, p.title) || "").trim().slice(0, 80);
        if (!v || v === p.title) return;
        try { await F.updateDoc(F.doc(col, p.id), { title: v, updatedAt: F.serverTimestamp() }); if (cur && cur.id === p.id) setCur({ ...cur, title: v }); list(); } catch (e) { console.error(e); toast(t().fail); }
      });
      const del = btn("🗑️", async () => {
        if (!confirm(t().delQ(p.title))) return;
        try { await F.deleteDoc(F.doc(col, p.id)); plan.saves = Math.max(0, plan.saves - 1); if (cur && cur.id === p.id) setCur(null); list(); } catch (e) { console.error(e); toast(t().fail); }
      });
      ren.title = t().rename; ren.setAttribute("aria-label", t().rename); del.title = t().del; del.setAttribute("aria-label", t().del);
      row.append(ren, del);
      return row;
    }));
  }

  // ── المشاركة ── (تحفظ آخر التعديلات أولاً، حتى يعرض الرابط ما يراه الطالب الآن)
  async function share() {
    if (cur && !cur.mine) return shareDialog(false); // مشروع شخص آخر: الرابط نفسه
    if (!(await save())) return;
    if (!cur.shared) {
      try { await F.updateDoc(F.doc(col, cur.id), { shared: true, updatedAt: F.serverTimestamp() }); } catch (e) { console.error(e); toast(t().fail); return; }
      setCur({ ...cur, shared: true });
    }
    shareDialog(true);
  }
  function shareDialog(mine) {
    const url = `${location.origin}/cad/esp32/?p=${cur.id}`;
    const input = el("input", { value: url, readOnly: true, dir: "ltr", onfocus: () => input.select() });
    input.setAttribute("aria-label", t().shareT);
    const act = el("div", { className: "pj-act" },
      btn(t().copy, async () => { try { await navigator.clipboard.writeText(url); } catch (e) { input.select(); document.execCommand("copy"); } toast(t().copied); }, "btn main"),
      el("a", { className: "btn", target: "_blank", rel: "noopener", textContent: t().wa, href: "https://wa.me/?text=" + encodeURIComponent(t().waText(cur.title) + "\n" + url) }));
    if (mine) act.append(btn(t().stop, async () => {
      try { await F.updateDoc(F.doc(col, cur.id), { shared: false, updatedAt: F.serverTimestamp() }); setCur({ ...cur, shared: false }); close(); toast(t().stopped); } catch (e) { console.error(e); toast(t().fail); }
    }));
    act.append(btn(t().close, close));
    dialog(t().shareT, el("p", { textContent: t().shareP }), input, el("p", { textContent: mine ? t().shareN : "" }), act);
  }

  return {
    // عمل بدأه الزائر قبل تسجيل الدخول: يُفتح كعمل غير محفوظ
    adopt: (data) => load(data, true, true),
    onMessage, save, list, share, openId, okToLeave,
    text: t,
    current: () => cur,
    clear: () => { pending = null; if (cur) setCur(null); },
    // إعادة تحميل الإطار (تغيير اللغة) دون ضياع العمل المفتوح
    async carry() {
      if (!ready) return !!cur || !!pending;
      try { const s = await ask("3engs:project-export", {}, 3000); if (!s.dirty && !cur) return false; pending = { data: s.data, quiet: true, dirty: s.dirty }; ready = false; return true; } catch (e) { return false; }
    },
  };
}
