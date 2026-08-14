/* Rule-based Arabic diacritizer (starting version).
 *
 * Strategy:
 *   1. Known words (dictionary) -> use their diacritized form.
 *   2. Common suffixes (ال, ة, ون, ين, ات, ـان) -> apply simple rules.
 *   3. Fallback -> leave the word as is (safe) or apply a default.
 */

const ARABIC = {
  // Alef, letters, digits etc. (regex ranges)
  letters: '[\u0621-\u064A]',
  diacritics: '[\u064B-\u0652\u0670\u0640]'
};

// A small dictionary of very common words. Expand as needed.
const DICT = {
  "هذا": "هَذَا",
  "هذه": "هَذِهِ",
  "هو": "هُوَ",
  "هي": "هِيَ",
  "انا": "أَنَا",
  "أنا": "أَنَا",
  "انت": "أَنْتَ",
  "أنت": "أَنْتَ",
  "نحن": "نَحْنُ",
  "هم": "هُمْ",
  "أنتما": "أَنْتُمَا",
  "انتم": "أَنْتُمْ",
  "أنتم": "أَنْتُمْ",
  "بيت": "بَيْت",
  "بيتي": "بَيْتِي",
  "بيتك": "بَيْتُكَ",
  "بيتها": "بَيْتُهَا",
  "البيت": "الْبَيْت",
  "بيوت": "بُيُوت",
  "كتاب": "كِتَاب",
  "الكتاب": "الْكِتَاب",
  "كتب": "كُتُب",
  "مكتبة": "مَكْتَبَة",
  "كاتب": "كَاتِب",
  "كلمة": "كَلِمَة",
  "كلمات": "كَلِمَات",
  "جميل": "جَمِيل",
  "جميله": "جَمِيلَة",
  "جميلة": "جَمِيلَة",
  "كبير": "كَبِير",
  "كبيرة": "كَبِيرَة",
  "صغير": "صَغِير",
  "صغيرة": "صَغِيرَة",
  "الرجل": "الرَّجُل",
  "رجل": "رَجُل",
  "رجلان": "رَجُلَان",
  "امرأة": "اِمْرَأَة",
  "امراه": "اِمْرَأَة",
  "عمل": "عَمَل",
  "عملت": "عَمِلْتُ",
  "يعمل": "يَعْمَل",
  "العمل": "الْعَمَل",
  "محمد": "مُحَمَّد",
  "الله": "اللَّه",
  "العربية": "الْعَرَبِيَّة",
  "عربي": "عَرَبِيّ",
  "عربية": "عَرَبِيَّة",
  "اللغة": "اللُّغَة",
  "لغة": "لُغَة",
  "مدينة": "مَدِينَة",
  "المدينة": "الْمَدِينَة",
  "بلاد": "بِلَاد",
  "أحب": "أُحِبُّ",
  "تحب": "تُحِبُّ",
  "يحب": "يُحِبُّ",
  "حب": "حُبّ",
  "اذهب": "اِذْهَب",
  "يذهب": "يَذْهَب",
  "أكل": "أَكَلَ",
  "يأكل": "يَأْكُل",
  "شرب": "شَرِبَ",
  "يشرب": "يَشْرَب",
  "فوق": "فَوْقَ",
  "تحت": "تَحْتَ",
  "أمام": "أَمَامَ",
  "وراء": "وَرَاءَ",
  "مع": "مَعَ",
  "من": "مِنْ",
  "عن": "عَنْ",
  "إلى": "إِلَى",
  "على": "عَلَى",
  "في": "فِي",
  "و": "وَ",
  "ثم": "ثُمَّ",
  "ليس": "لَيْسَ",
  "كان": "كَانَ",
  "يكون": "يَكُون",
  "سوف": "سَوْفَ",
  "قد": "قَدْ",
  "ما": "مَا",
  "لا": "لَا",
  "نعم": "نَعَمْ",
  "شكرا": "شُكْراً",
  "شكراً": "شُكْراً",
  "السلام": "السَّلَام",
  "عليكم": "عَلَيْكُمْ"
};

// Suffix rules: [suffix, diacritized suffix], applied when not in dictionary.
const SUFFIX_RULES = [
  ["ال", "\u0627\u0644\u0652"],       // ال + sukun on lam
  ["ات", "\u0627\u062a\u064c"],       // plural ending
  ["ان", "\u0627\u0646\u064c"],       // dual ending
  ["ين", "\u064a\u0646\u064c"],       // masculine plural
  ["ون", "\u0648\u0646\u064e"],       // nominative plural
  ["ية", "\u064a\u064e\u0629\u064c"], // nisba fem
  ["ه", "\u0647\u064f"],              // his
  ["ها", "\u0647\u064e\u0627"],       // her
  ["كم", "\u0643\u064f\u0645\u0652"], // your (m. pl)
  ["نا", "\u0646\u064e\u0627"]        // our
];

// Letters that commonly take shadda/default vowels in Quranic-style text.
function isArabicChar(ch) {
  return /[\u0621-\u064A]/.test(ch);
}

function hasAnyDiacritic(word) {
  return /[\u064B-\u0652\u0670\u0640]/.test(word);
}

// Normalize common alef/hamza forms to help dictionary lookup.
function normalize(word) {
  return word
    .replace(/\u0623/g, "\u0627") // أ -> ا
    .replace(/\u0625/g, "\u0627") // إ -> ا
    .replace(/\u0622/g, "\u0627") // آ -> ا
    .replace(/\u0649/g, "\u064A") // ى -> ي
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "");
}

// Simple rule-based fallback: tries to add a fatha to the last consonant
// and fatha-tanwin to ة endings. Conservative and safe.
function ruleBasedDiacritize(word) {
  // If it starts with "ال", keep the definite article form: ا لْ + rest
  if (word.startsWith("ال") && word.length > 2) {
    const rest = ruleBasedDiacritize(word.slice(2));
    return "\u0627\u0644\u0652" + rest;
  }
  // Try suffix rules (longest first)
  for (const [suffix, diacSuffix] of SUFFIX_RULES.slice().sort((a, b) => b[0].length - a[0].length)) {
    if (word.endsWith(suffix) && word.length > suffix.length) {
      const stem = ruleBasedDiacritize(word.slice(0, word.length - suffix.length));
      return stem + diacSuffix;
    }
  }
  // Fallback: put a fatha on every consonant, but skip alef and the long
  // vowels ya/waw (which act as matres lectionis) unless they are not vowels.
  let out = "";
  for (const ch of word) {
    if (isArabicChar(ch)) {
      if (ch === "\u0627" || ch === "\u064A" || ch === "\u0648" || ch === "\u0621") {
        out += ch;
      } else {
        out += ch + "\u064E"; // fatha
      }
    } else {
      out += ch;
    }
  }
  return out;
}

/**
 * Diacritize a single word.
 * @param {string} word
 * @param {boolean} preserveExisting
 * @returns {string}
 */
function diacritizeWord(word, preserveExisting = true) {
  if (word.length === 0) return word;
  if (preserveExisting && hasAnyDiacritic(word)) return word;

  const normalized = normalize(word);
  if (DICT[normalized]) return DICT[normalized];
  return ruleBasedDiacritize(normalized);
}

/**
 * Diacritize a full text.
 * @param {string} text
 * @param {boolean} preserveExisting
 * @returns {string}
 */
function diacritizeText(text, preserveExisting = true) {
  return text.replace(/[\u0621-\u064A]+/g, (w) => diacritizeWord(w, preserveExisting));
}
