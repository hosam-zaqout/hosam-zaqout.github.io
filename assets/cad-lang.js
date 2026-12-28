// 3ENG CAD — لغة البداية حسب مكان المستخدم: عربي في الدول العربية، وإنجليزي خارجها.
// المكان من توقيت الجهاز نفسه (لا يُرسل شيء لأي خدمة). اختيار المستخدم من زر اللغة يغلب دائماً.
(function () {
  var ARAB = /^(Asia\/(Gaza|Hebron|Amman|Beirut|Damascus|Baghdad|Riyadh|Kuwait|Bahrain|Qatar|Dubai|Muscat|Aden)|Africa\/(Cairo|Tripoli|Tunis|Algiers|Casablanca|El_Aaiun|Khartoum|Nouakchott|Mogadishu|Djibouti)|Indian\/Comoro)$/;
  window.cadLang = function () {
    try {
      var q = new URLSearchParams(location.search).get("lang");
      if (q === "ar" || q === "en") return q;
      var saved = localStorage.getItem("cad-lang");
      if (saved === "ar" || saved === "en") return saved;
    } catch (e) {}
    try {
      // محركات البحث ترى النسخة العربية المكتوبة في الصفحة
      if (/bot|crawl|spider|lighthouse/i.test(navigator.userAgent)) return "ar";
      var langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""]).join(",").toLowerCase();
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (ARAB.test(tz)) return "ar";
      // أجهزة كثيرة في الضفة والقدس مضبوطة على هذا التوقيت
      if (tz === "Asia/Jerusalem" || tz === "Asia/Tel_Aviv") return /^he|^iw/.test(langs) ? "en" : "ar";
      if (!tz || /^(UTC|Etc\/)/.test(tz)) return /(^|,)ar/.test(langs) ? "ar" : "en";
      return "en";
    } catch (e) { return "ar"; }
  };
})();
