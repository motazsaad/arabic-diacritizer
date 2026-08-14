# Arabic Diacritizer

Add diacritics (tashkeel — الحركات) to Arabic text entirely in the browser.

**Live page:** https://motazsaad.github.io/arabic-diacritizer/

## What it does

- Paste undiacritized Arabic text and click "شكِّل النص" (Diacritize)
- Rule-based engine: dictionary of common words + suffix rules (ال, ة, ون, ين, ات, dual/plural endings)
- Copy the result to the clipboard
- Optional: preserve any existing diacritics

## Status

This is a **starting version**. The rule-based approach gives reasonable results for
common words but is far from the quality of neural diacritizers. Great next steps:

- Expand `js/diacritizer.js` `DICT` with thousands of frequent words/verb conjugations
- Add context-aware rules (e.g., verb/particle/pronoun disambiguation)
- Add a case-desinence (i'rab) module for sentence-final vowels
- Integrate an in-browser model (e.g., ONNX Runtime Web + a trained model) for high quality

## Tech

- Plain HTML, CSS, vanilla JS — no build step, no dependencies, no server
- Google Fonts: Amiri

## Run locally

Open `index.html` in any browser — no server needed.

## Structure

```
index.html           Page markup (RTL, Arabic UI)
css/style.css        Styling
js/diacritizer.js    Dictionary + rule-based diacritization logic
js/main.js           UI glue, copy, clear
```
