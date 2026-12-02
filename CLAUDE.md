# 3ENG.s — المهندسون الثلاثة (www.3engs.com)

منصة تعليمية هندسية (دورات، مشاريع، كتب، مقالات، حاسبات). المالك: م. حسام زقوت (hosam2564491@gmail.com). المحادثة بلهجة فلسطينية، لكن **كل نص يراه زائر الموقع بالفصحى**، والمعادلات في أسطر مستقلة من اليسار لليمين.

## البنية
- **هذا المجلد هو المصدر الوحيد**: `E:\3engs\website\codes\3engs-live` = مستودع `hosam-zaqout/hosam-zaqout.github.io` (فرع `main`، GitHub Pages، CNAME www.3engs.com، وفيه `.nojekyll`). مجلد `v9_02` قديم — لا تعدّل عليه. مستودع `hosam-zaqout/3engs` قديم وخاص.
- Frontend: HTML/JS vanilla — `index.html`، `admin.html`، `auth.html`، `payment-success.html`، `privacy.html`، `404.html` (ذكية: تعرض المقالات الجديدة من Firestore قبل توليد صفحتها)، `register/index.html` (تسجيل الورشات).
- Backend: Firebase project `engs-website` — Firestore + Auth + Storage + Functions v2 (Node 22, us-central1) في `functions/index.js`.
- النشر: `firebase deploy --only functions:<name> --project engs-website` (على ويندوز: `FUNCTIONS_DISCOVERY_TIMEOUT=60`؛ استخدم `firebase` المثبت وليس `npx` لأنه يعلق). القواعد: `firebase deploy --only firestore:rules`. الموقع: `git push origin main`.
- **الدفع إلى main يتعارض غالباً مع commits البناء التلقائي** ("Update SEO pages and sitemap"): `git pull --rebase`، ولو تعارضت ملفات مولّدة خذ نسختك (`git checkout --theirs`) ثم أعد `node build-static-pages.mjs` وادفع.
- معاينة محلية: `.claude/launch.json` (اسم `site`) يشغّل `.claude/serve.mjs` على المنفذ 8080 (مجلد `.claude/` مستثنى من git).

## توليد الصفحات (SEO/GEO)
- `build-static-pages.mjs` يشتغل **كل ساعة** (الدقيقة 17) عبر `.github/workflows/build-pages.yml`، أو يدوياً: `node build-static-pages.mjs` (يحتاج `npm install --no-save --no-package-lock sharp@0.34`). `INCLUDE_DRAFTS=1` للمعاينة المحلية. العناصر الجديدة تظهر بعد أول بناء (حتى ساعة)، أو شغّل الـ workflow يدوياً من GitHub Actions.
- يولّد: صفحات `/courses|projects|products|books/{slug}/`، `/sections/{slug}/`، `/topics/{tag}/` (تصنيف ≥2 عناصر)، `/team/{slug}/`، `/about/`، `/tools/` و `/tools/{slug}/`، `sitemap.xml`، `llms.txt`، صور WebP في `/img/`، وكتل `<!--SSR:x-->` داخل index.html (منها أعداد المنتجات والدورات الحقيقية).
- كل صفحة: "✅ باختصار"، Schema، meta description 130-155 حرف. الروابط القديمة تتحول تلقائياً (redirect stubs). رابط العنصر = `slug` من لوحة التحكم أو slug تلقائي من العنوان + أول 6 أحرف من id (زر 🔗 في لوحة التحكم ينسخه).
- **🔒 مخفي (بالرابط فقط)** = حقل `unlisted: true` (checkbox في كل نماذج العناصر بلوحة التحكم، `addVisibilityBox`): له صفحة (`noindex, nofollow`) ورابط شراء، لكن خارج كل القوائم (الرئيسية عبر `isListed()`، صفحات الأقسام، التصنيفات، sitemap، llms.txt، IndexNow، العدادات). يختلف عن "مسودة" (`hidden`) التي لا تولّد صفحة أصلاً.
- **بناء تلقائي بعد الحفظ**: دوال `autoBuild_*` (functions/index.js، `dispatchBuild`) تراقب courses/projects/products/books/section_items/custom_sections/testimonials و`site_config/main|team`، وتشغّل `build-pages.yml` عبر GitHub API (تجميع 20 ثانية، الحالة والخطأ في `build_dispatch/state`). التوكن Fine-grained (Actions R/W على مستودع الموقع فقط) في Secret Manager: `GH_DISPATCH_TOKEN`، ينتهي بعد سنة (~2027-11) — عند انتهائه يرجع البناء ساعياً فقط.
- **فوري بدون انتظار البناء**: السعر على بطاقات القوائم أيضاً يُقرأ حياً (`LIVE_PRICES_JS` في سكربت البناء)، و السعر في صفحات العناصر يُقرأ حياً من Firestore (`src/assets/checkout.js`، عناصر `data-p="price|oldPrice|livePrice"`)؛ والعنصر الجديد (دورة/مشروع/منتج/كتاب) يُعرض فوراً من `404.html` قبل توليد صفحته. تعديل النصوص فقط ينتظر البناء الساعي.
- صور المقالات: صور حقيقية من Wikimedia في `img/articles/photos/{slug}.webp` مع حقلي `imageCredit` و`imageCreditUrl` (تظهر تحت الصورة كـ figcaption)؛ تغيير الصورة من لوحة التحكم يحذف الإسناد تلقائياً. نُشرت كل المقالات (2026-11-30) والمؤلف «م. حسام زقوت».
- `assets/md.js`: محوّل Markdown مشترك. الفريق (TEAM في السكربت): حسام زقوت، إسراء الطويل، فرات الطويل؛ صورهم في `img/team/{slug}.jpg` (ناقصة).

## الحاسبات `/tools/` (18 حاسبة)
- المحتوى في `tools-data.mjs` (نصوص، نماذج، رسومات SVG للمؤقت 555 تُبنى وقت التوليد، و`eq()` للمعادلات)، والحساب في `assets/tools.js` (يعمل بالمتصفح فقط). الصفحات يولّدها `toolPage()` في سكربت البناء، والدالة `ltr()` تعزل الرموز اللاتينية داخل النص العربي.
- حاسبات "على الرسمة" (قانون أوم، LED، مقسّم الجهد): المستخدم يعبّئ الخانات والمحسوب يتلوّن بالأخضر (class `auto`). التوالي/التوازي يرسم الدائرة ديناميكياً، والـ 555 فيه رسمة لكل وضع.
- **تبسيط الدوال المنطقية** `/tools/boolean-simplifier/` (تصنيف "الإلكترونيات الرقمية"): محرك مستقل `assets/logic.js` (يُحمَّل عبر حقل `script` في tools-data): قراءة العبارة أو `m()/ΠM()/d()`، Quine–McCluskey + Petrick حتى 8 متغيرات، خريطة كارنو SVG حتى 6 (الضغط على خانة يغيّر قيمتها)، جدول الحقيقة، الخطوات، رسمة البوابات (SOP/POS)، Verilog، وزر يفتح الدائرة في 3ENG CAD (`/cad/?ctz=` بصيغة CircuitJS). وزر «ركّبها على لوحة التجارب» (`/cad/breadboard/?lg=` JSON {m, t}) حتى 4 متغيرات و5 شرائح.
- **الخطط والاشتراكات** (`/plans/`، 2026-12): مجاني (20 ترجمة/أسبوع، حفظ 1)، طالب مجاني بعد التحقق (40، حفظ 5، PDF وتصدير، خصم دورات 20%)، 3ENG Pro ($7 شهري / $70 سنوي: 200، حفظ بلا حد، خصم 10%). الحدود في `site_config/plans` والأسعار في `plans/pro-monthly|pro-yearly` (لوحة التحكم ← 🎓 الاشتراكات والطلاب). `entitlements/{uid}`: `toolsPro` (مدى الحياة — مشترو «الأدوات المتقدمة» القديمة، منتجها `products/tools-pro` مخفي وصفحته تحوّل لـ /plans/)، `proUntil`+`proSource` (order:/grant/class:/teacher:/admin)، `studentUntil`، `saves` (عدّاد تكتبه `countCadSaves/countToolSaves`). Togo لا يدعم خصماً متكرراً: الاشتراك مدفوع مسبقاً، `grantPlan` يمدّد من تاريخ الانتهاء، و`planReminders` يرسل تذكيراً قبل 3 أيام. خصم الدورات يُطبَّق في `createPayment`. التحقق من الطالب: `studentEmail` (رمز لبريد جامعي .edu/.ac أو نطاقات studentDomains، البريد مربوط بحساب واحد `student_emails`) أو صورة البطاقة عبر `membershipRequest` (تُحفظ في Storage `private/student_cards/`)؛ والمنح ورخص المدرّسين عبر الدالة نفسها، والقرار عبر `adminMembership`. الصفوف `classes/{3E-XXXXXX}` و`joinClass` (Pro حتى نهاية الصف). الواجهة: `assets/plan.js` (loadPlan)، والقواعد `canSave()` تفرض حد الحفظ. حدود الترجمة في بوابة المحاكي (`threeengs_gate.py` تقرأ site_config/plans).
- `assets/tools-pro.js` يتيح الحفظ في `tool_saves/{uid}/items` وتقرير PDF (نافذة طباعة) حسب الخطة.
- جداول الأسلاك (IEC 60364-5-52 B.52.4 طريقة C، و NEC 310.16 عمود 75°C) وافتراضات المنظومة الشمسية **بانتظار مراجعة حسام الهندسية**.

## 3ENG CAD `/cad/`
- **`/cad/` صفحة بداية على نمط Wokwi** (`cad/index.html`، مكتوبة يدوياً، غير معقّدة، عربي/إنجليزي): «ابدأ مشروعاً جديداً» بصور لوحات حقيقية من Wikimedia (`img/cad/*.webp`، الإسناد في التذييل) تفتح `/cad/esp32/?ex=<مثال وميض>` (esp32-blink-led، blink-led، nano-blink، mega-blink، pico-blink، c3-blink)، ثم الإلكترونيات (لقطات حقيقية من أدواتنا `img/cad/shot-*.webp`)، وأمثلة جاهزة. الروابط القديمة `/cad/?c=` و`?ctz=` تتحوّل إلى `/cad/circuit/`. لا تستخدم صوراً من تصميمك — صور حقيقية مفتوحة الترخيص مع الإسناد (طلب حسام).

### محاكي الدوائر `/cad/circuit/`
- صفحة ثابتة مكتوبة يدوياً `cad/circuit/index.html` (المصدر `src/cad/circuit/index.html`) (عربي/إنجليزي، `?lang=ar|en&c=<file>`، اللغة محفوظة في localStorage `cad-lang`) فيها مكتبة دوائر جاهزة مشروحة (مصفوفة `LIB`، 67 دائرة في 6 أقسام منها «مضخمات العمليات»؛ الملفات من `cad/sim/circuitjs110/circuits/` وأسماؤها الأصلية في `setuplist.txt`) وإطار للمحاكي.
- المحرك: نسخة مبنية غير معدّلة من CircuitJS1 (GPL-2، Paul Falstad و Iain Sharp) منسوخة من falstad.com إلى `cad/sim/` (`circuitjs110/` + `circuits/` + الخطوط)، مع إضافات: `circuitjs110/locale_ar.txt` (≈1110 نصاً تغطي معظم نصوص المحرك: القوائم ونوافذ الخصائص والرسائل؛ المرجع `lang/locale_template.txt` و`ts/public/locale/locale_de.txt` في مستودع pfalstad/circuitjs1، مع الاحتفاظ بالرموز والاختصارات بالإنجليزية)، و`iframe.html` (شعار الشريط الجانبي)، وتعديلات CSS في `circuitjs.html`. يُحمَّل بـ `circuitjs.html?lang=ar&startCircuit=<file>.txt`.
- الإشارة للترخيص ورابط المصدر في تذييل الصفحة إلزامية (GPL).
- لوحة العناصر (87 عنصراً، مصفوفة `PARTS`): الإضافة تتم بتصدير الدائرة (XML) وإدراج العنصر ثم `importCircuit`. وسم XML لأي عنصر = حرف نوعه أو اسم صنفه بدون `Elm` (البوابات بدون `GateElm`)، والخصائص الناقصة تأخذ قيمها الافتراضية.
- **الحفظ والتصدير** (ضمن "الأدوات المتقدمة" نفسها): `assets/cad-pro.js` + `assets/cad-pro.css`، والصفحة تعرّف `window.CadProConfig` (kind، getData/setData، formats). الحفظ في `cad_saves/{uid}/items` (kind = schematic أو breadboard، data نص ≤ 900KB). التصدير: ملف، PNG، SVG (عبر `onsvgrendered` و`cad/sim/canvas2svg.js`)، ورابط مشاركة `/cad/?ctz=` (LZString). فتح ملف من الجهاز مجاني. قائمة "ملف" داخل المحاكي واختصارا Ctrl+S/P مخفيان لغير المشتركين (class `pro` على body الإطار).
- **لوحة التجارب** `cad/breadboard/index.html`: لوحة SVG (30 عموداً، a–j، وخطّا تغذية علوي وسفلي موصولان بالبطارية). القطع تُحفظ في localStorage `bb-state`. المحاكاة: اتحاد الثقوب في شبكات (union-find)، ثم بناء XML لـ CircuitJS في إطار مخفي (نقاط الشبكات على قطع مكافئ حتى لا تتقاطع، والترانزستور في منطقة منفصلة بأسلاك: القاعدة عند x1، وفي NPN المجمّع فوق والباعث تحت بـ 16، وفي PNP العكس)، وعقدة مسمّاة `N<k>` لكل شبكة لقراءة الجهد. الزر والمفتاح يُمثَّلان بدمج الشبكتين عند الإغلاق، والمقاومة المتغيرة بمقاومتين.
- **شرائح 74xx** (kind `ic`، 14 ثقباً: الأرجل 1-7 في الصف f من اليسار و8-14 في الصف e من اليمين؛ الأنواع في `CHIPS`: 7400/02/04/08/32/86): تُحاكى كبوابات CircuitJS (`And/Or/Nand/Nor/Xor/I`) بعيداً عن اللوحة بأسلاك إلى الشبكات، فقط إذا كانت الرجل 14 على الموجب والرجل 7 على السالب والبطارية ≤ 6V (وإلا تنبيه). المدخل غير الموصول = HIGH. عرض اللوحة متغيّر `state.cols` (30-64). `buildLogic()` يبني الدالة: مفتاح + مقاومة سحب 10k لكل متغير، الشرائح بالتسلسل مع التغذية، وأسلاك تختار أقرب ثقب حر في الشبكة، ومقاومة 330 + LED للمخرج، والبطارية 5V.

## محاكي ESP32 و Arduino `/cad/esp32/`
- صفحة `cad/esp32/index.html` (غير معقّدة) تعرض Velxio (AGPL) من Cloud Run في إطار: خدمة `velxio` (us-central1، 4 CPU، 8Gi، no-cpu-throttling، min 0). المصدر المعدّل في `E:\3engs\velxio-src` فرع `pub`، منشور (شرط AGPL) على github.com/hosam-zaqout/3engs-velxio: بعد أي تعديل يُنشر على السيرفر: `git -C E:\3engs\velxio-src push threeengs pub:main`. برنامج 3ENG Gateway (MIT) **خاص — لا يُرفع كوده**. البناء والنشر: `powershell -ExecutionPolicy Bypass -File E:\3engs\velxio-src\deploy-3engs.ps1` في تبويب الطرفية (gcloud في `E:\3engs\gcsdk`).
- **الإقلاع البارد ~35 ثانية** (كان ~3 دقائق): أنوية Arduino (avr، rp2040، ATTinyCore 1.4.1) مثبّتة داخل الصورة في `/opt/arduino15` (لأن `/root/.arduino15` VOLUME في الصورة الأساسية) عبر `Dockerfile.3engs(-fast)`، و`docker/entrypoint.sh` يتخطى التثبيت عند وجود `/opt/arduino15/.3engs-baked`. الصفحة توقظ الخادم فور فتحها (fetch no-cors) وتعرض شاشة انتظار بعدّاد حتى رسالة `3engs:ready`. لا تستخدم min-instances (~$230/شهر).
- الدخول إلزامي: الصفحة ترسل Firebase ID token عبر postMessage إلى `3engs-bridge.js`، والخادم (`backend/app/threeengs_gate.py`) يتحقق ويعدّ الترجمات في `sim_usage/{uid}`: 20 أسبوعياً، و200 لمشتركي الأدوات المتقدمة، والأدمن بلا عدّ.
- **ذاكرة الترجمة**: الكود المطابق لكود تُرجم سابقاً يُخدم من الكاش مجاناً (لا يُعدّ، ويعمل حتى بعد نفاد الرصيد). الكاش في bucket `engs-website-sim-cache` (مركّب على `/mnt/cache`، صلاحية سنة).
- 52 مثالاً جاهزاً (مصفوفة `EX`، رابط `?ex=<id>`)، منها أمثلة خادم ويب عربية (`3engs-web-led|dht22|servo`، `3engs-softap`) في `frontend/src/data/examples-3engs.ts`. `?warm=1` للأدمن يترجم كل الأمثلة تلقائياً لملء الكاش.
- صفحة اللوحة عبر بوابة المحاكي السحابية (أيقونة الواي فاي ← IP 192.168.4.15). softAP لا يعمل في المحاكي (قيد المحرك).
- **🔌 شبكتي المحلية (مجانية)**: برنامج `3ENG Gateway` (نسخة من wokwi/wokwigw، MIT، المصدر في `E:\3engs\3eng-gateway`، يُبنى بـ Cloud Build إلى `gs://engs-website_cloudbuild/3eng-gateway/`) يُنزَّل من `/downloads/3eng-gateway.exe`. الصفحة تنقل إطارات الشبكة بين `ws://127.0.0.1:9011` و `wss://…/api/3engs/localnet/<tab session>?t=<token>` (`backend/app/threeengs_localnet.py`، مع تصحيح عناوين MAC). صفحة اللوحة على `http://localhost:9080` أو `http://<IP الجهاز>:9080` من الهاتف. يجب الاتصال قبل تشغيل المحاكاة. مُختبر فعلياً على جهاز حسام والهاتف.
- البناء: `build-test-3engs.ps1` (نسخة `velxio-test` الخاصة، `-Fast` للتعديلات الخلفية فقط) ثم للإنتاج `gcloud run services update velxio --image …:<build id>`. الصورة الأساسية منسوخة إلى `sim/velxio-base:master` (`cloudbuild.mirror.yaml`). نفق الاختبار: `node tools-3engs/test-proxy.mjs` → localhost:8090.
- **3ENG Gateway 1.1.1**: فيه معلومات البرنامج والأيقونة (`winres/winres.json` عبر go-winres في cloudbuild.yaml) لتقليل إنذارات برامج الحماية؛ أي بناء جديد يبدأ سمعته من الصفر في SmartScreen، فلا تُعِد البناء دون حاجة.
- **Hotspot (3ENG Gateway 1.1)**: وقت الترجمة يحوّل `backend/app/threeengs_softap.py` كل `WiFi.softAP(ssid, pass)` إلى `_3eSoftAP("<ssid>","<pass>")` (يقرأ القيم من الكود الأصلي قبل مُعدِّل SSID)؛ اللوحة تتصل كـ Station وتطبع `[3ENG-AP]\t<ssid>\t<pass>`، فيرسلها الخادم للصفحة ثم للبرنامج الذي يشغّل Mobile Hotspot في ويندوز (WinRT عبر PowerShell، `hotspot_windows.go`) بالاسم وكلمة المرور نفسيهما، ويعيد الإعدادات السابقة عند قطع الاتصال أو إغلاق النافذة. الهاتف: `http://192.168.137.1:9080`. كلمة المرور 8 أحرف على الأقل. مُختبر على جهاز حسام والهاتف.

## الدفع — بوابة Togo (https://api.togo.ps/docs)
- المفتاح في Secret Manager: `TOGO_API_KEY` (لا يُكتب بالكود أبداً).
- التدفق: `createPayment` (POST form) → يقرأ الأسعار من Firestore → receiver address (مخزّن بـ `users/{uid}.togoReceivers`) → `POST /api/v1/actions` (Create_Visa, type RFP, USD, prevent_sms_link) → redirect إلى **`checkout_url` من رد Togo كما هو** (تحديث توثيق Togo 2026-11: الروابط المبنية يدوياً `direct-pay?orderId=` صارت ترجع 401 "Invalid or expired payment link"). إن غاب: `POST /api/v1/payment-links {orderId, locale:"ar"}`. الرابط والطلب ينتهيان بعد 60 دقيقة. روابط الدفع خاصة: `clip()` يخفيها (`redactLinks`) من Firestore واللوج.
- **Webhook موقّع (جاهز، غير مفعّل)**: `togoWebhook` يتحقق من HMAC-SHA256 (`X-Togo-Webhook-Timestamp/Signature`، نافذة 300 ثانية، `event_id` مرة واحدة في `togo_webhook_events`) ثم يسأل Togo ويحدّث الطلب. التفعيل: حسام يطلب من Togo ضبط الرابط `https://us-central1-engs-website.cloudfunctions.net/togoWebhook` ويأخذ Signing Secret → `firebase functions:secrets:set TOGO_WEBHOOK_SECRET` → إضافة `TOGO_WEBHOOK_ENABLED=1` إلى `functions/.env` → `firebase.cmd deploy --only functions:togoWebhook`. (على هذا الجهاز استخدم `firebase.cmd` لأن سياسة PowerShell تمنع firebase.ps1.)
- التأكيد **من سيرفر Togo فقط** (`GET /orders?id=` → `data.items[]`، الحالة `status`: `TO_PAY` / `CANCELLED` / **`PAID`** — مؤكَّدة بأول دفعة حقيقية $1 في 2026-11-16، والرد فيه أيضاً `transaction_id` و`bank`) عبر `syncTogoOrder`؛ `verifyPayment` + `syncTogoPayments` (كل 30 دقيقة) + زر "🔄 تحقق" للأدمن.
- ملاحظات Togo غير موثقة: receiver-address يتطلب حقل `details`. أداة `adminTogo {action:"dryrun"}` تنشئ طلب $1 وتلغيه وتعرض الردود.
- الملفات المدفوعة في `private_files/{col}__{id}` (أدمن فقط)، تُسلَّم عبر "📦 مشترياتي" (والرابط `/?myorders=1` يفتحها). طلبات يدوية (واتساب/PayPal) عبر `adminCreateOrder`.
- بجانب أزرار الشراء سطر "🔒 دفع آمن عبر Togo • استرداد خلال 7 أيام" يربط بـ `/privacy.html#refund`.

## الإيميلات (من info@3engs.com — Google Workspace)
- nodemailer عبر Gmail SMTP؛ كلمة مرور التطبيق في Secret Manager: `SMTP_PASS`.
- `sendReceipt` (trigger على `orders/{id}`): إيصال تلقائي عند تحوّل الطلب إلى `paid` (مرة واحدة: `receiptClaimedAt` / `receiptSentAt`، والخطأ في `receiptError`). النص قابل للتعديل من `site_config/emails` (لوحة التحكم ← 💳 إعدادات الدفع) بالمتغيرات `{name}` `{invoice}` `{total}`، و`adminTestReceipt` يرسل نسخة تجريبية.
- `adminWorkshopEmail`: إيميل جماعي لمسجلي ورشة (`{name}` لكل طالب، وزر تجربة)، والسجل في `workshop_emails`.
- إيصال الدفع (`sendReceipt`) أُرسل فعلياً مع أول دفعة حقيقية (2026-11-16). إيميل الورشات لم يُختبر بعد.

## الورشات
- `workshops/{id}` (title, slug, date, desc, open) و`workshop_registrations/{workshopId}__{phone}` (الاسم، الواتساب بصيغة دولية دون +، الإيميل، الدولة، التخصص، uid اختياري). التسجيل دون حساب؛ الرقم لا يتكرر في نفس الورشة.
- صفحة التسجيل: `/register/?w={slug}`. لوحة التحكم ← 🎟️ الورشات: إنشاء، فتح/إغلاق، نسخ الرابط، المسجلون، تصدير Excel (SheetJS من cdnjs، الرقم نصّي + رابط wa.me) و CSV، وإيميل جماعي.

## الحالة الحالية / المهام المفتوحة
1. ✅ الدفع الحقيقي $1 نجح وتأكد (`PAID`) والإيصال وصل. باقي: إخفاء/حذف "🧪 منتج تجريبي" (slug `payment-test`) من لوحة التحكم.
2. **اختبار إيميل الورشة** و**الأدوات المتقدمة** (طلب يدوي بمبلغ 0 لحساب حسام ثم حفظ/تقرير). **تفعيل Webhook من Togo** (انظر قسم الدفع).
3. `https://3engs.com` بدون www: سجلات A الأربعة صحيحة و http يحوّل، لكن شهادة SSL للدومين بدون www لم تصدر بعد — إن استمر: إزالة الدومين من GitHub Pages وإعادة إضافته ثم Enforce HTTPS.
4. بعد اختبار الدفع: عناوين أنظف (`/login/` بدل auth.html، `/payment/` بدل payment-success.html — انتبه لروابط الرجوع في createPayment).
5. 3ENG CAD منشور على /cad/ — توسيع الترجمة العربية في locale_ar.txt وإضافة دوائر للمكتبة حسب الحاجة.
7. **مؤجّل بطلب حسام**: نقل الاستضافة إلى Firebase Hosting (مستودع خاص، شروط GitHub Pages لا تناسب البيع، ويحل SSL لـ 3engs.com). الخطة: firebase.json (استثناء functions/src، 404، trailingSlash، Cache-Control قصير للـ HTML) ← تجربة على engs-website.web.app ← workflow يرفع لـ Firebase (service account secret) ← DNS ← بعد SSL تحويل المستودع لخاص وتخفيف cron لكل 6 ساعات (حد Actions للخاص 2000 دقيقة/شهر). التكلفة المتوقعة $0.
6. صور وروابط LinkedIn لـ م. إسراء و م. فرات؛ الدورات الحقيقية (الموقع الآن يعرض العدد الفعلي)؛ مراجعة المقالات المسودّة ونشرها؛ Google Business Profile وتقييمات حقيقية.

## 🔒 حماية الكود (Obfuscation)
- الكود المقروء لـ `assets/tools.js`، `tools-pro.js`، `cad-pro.js`، `checkout.js`، `logic.js`، و`cad/index.html`، و`cad/breadboard/index.html` موجود في `src/` (**على الجهاز فقط، مستثنى من git**). النسخ المنشورة معقّدة.
- **أي تعديل على هذه الملفات يكون في `src/`** ثم: `npm install --no-save --no-package-lock javascript-obfuscator@4 sharp@0.34` و `node obfuscate.mjs`. لا تعدّل النسخ المنشورة مباشرة.
- المستودع ما زال عاماً (وتاريخ git فيه النسخ القديمة المقروءة) — الحماية الكاملة تحتاج مستودعاً خاصاً (GitHub Pro أو Firebase Hosting). محرك CircuitJS برخصة GPL ولا يُخفى.

## قواعد مهمة
- لا تثق بأي سعر أو حالة دفع من المتصفح. الأدمن يتطلب `email_verified`.
- لا تكتب مفاتيح/أسرار بالكود أو المحادثة. قبل النشر للموقع أو Firebase أكّد مع حسام.
- المحتوى: لا تخترع خبرات أو أرقام للفريق — استخدم فقط الموجود بالموقع. الأرقام المعروضة يجب أن تكون حقيقية.
- نصوص الموقع للزوار بالفصحى ومرتبة؛ لوحة التحكم (لحسام فقط) يمكن أن تكون بالعامية.
