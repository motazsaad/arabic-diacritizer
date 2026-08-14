/* Simple EN/AR localization. */
const I18N = {
  ar: {
    home: "← العودة إلى الصفحة الرئيسية",
    title: "مشكِّل النصوص العربية",
    subtitle: "أضف الحركات (التشكيل) إلى النص العربي تلقائياً داخل المتصفح",
    placeholder: "الصق هنا نصاً بدون تشكيل، مثلاً: هذا هو بيتي الجميل الكبير",
    diacritize: "شكِّل النص",
    clear: "مسح",
    copy: "نسخ النتيجة",
    preserve: "الحفاظ على التشكيل الموجود",
    result: "النتيجة",
    aboutTitle: "حول المشروع",
    aboutText: "نسخة أولية تعتمد على قاموس للكلمات الشائعة ومجموعة قواعد لاحقة (مثل ال التعريف ونهايات الفعل المضارع). الجودة غير مثالية مقارنة بالنماذج العصبية، ويمكن تطويرها بإضافة قاموس أكبر أو دمج نموذج تعلّم عميق يعمل داخل المتصفح.",
    footerName: "مشكِّل النصوص العربية",
    empty: "أدخل نصاً أولاً.",
    copied: "تم النسخ إلى الحافظة.",
    copyFailed: "تعذّر النسخ في هذا المتصفح.",
    charsDiacritized: "حرفاً"
  },
  en: {
    home: "← Back to homepage",
    title: "Arabic Diacritizer",
    subtitle: "Add diacritics (tashkeel) to Arabic text automatically, right in your browser",
    placeholder: "Paste undiacritized Arabic text, e.g.: هذا هو بيتي الجميل الكبير",
    diacritize: "Diacritize",
    clear: "Clear",
    copy: "Copy result",
    preserve: "Preserve existing diacritics",
    result: "Result",
    aboutTitle: "About",
    aboutText: "An early version using a dictionary of common words plus suffix rules (ال, ة, ون, ين, ات, and dual/plural endings). Quality is not yet at neural-model level. Future steps: grow the dictionary, add context-aware rules, and integrate an in-browser deep-learning model.",
    footerName: "Arabic Diacritizer",
    empty: "Please enter some text first.",
    copied: "Copied to clipboard.",
    copyFailed: "Copy is not supported in this browser.",
    charsDiacritized: "characters"
  }
};

const langBtnAr = document.querySelector('[data-lang="ar"]');
const langBtnEn = document.querySelector('[data-lang="en"]');

function setLang(lang) {
  const t = I18N[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = t.title;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (t[key] !== undefined) el.textContent = t[key];
  });
  const input = document.getElementById('input');
  if (t.placeholder !== undefined) input.placeholder = t.placeholder;
  langBtnAr.setAttribute('aria-pressed', String(lang === 'ar'));
  langBtnEn.setAttribute('aria-pressed', String(lang === 'en'));
  langBtnAr.classList.toggle('active', lang === 'ar');
  langBtnEn.classList.toggle('active', lang === 'en');
  try { localStorage.setItem('diacritizer-lang', lang); } catch {}
}

langBtnAr.addEventListener('click', () => setLang('ar'));
langBtnEn.addEventListener('click', () => setLang('en'));

let savedLang = 'ar';
try { savedLang = localStorage.getItem('diacritizer-lang') || 'ar'; } catch {}
setLang(savedLang === 'en' ? 'en' : 'ar');
