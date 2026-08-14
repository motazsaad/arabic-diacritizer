const input = document.getElementById('input');
const outputEl = document.getElementById('output');
const statusEl = document.getElementById('status');
const diacritizeBtn = document.getElementById('diacritize');
const clearBtn = document.getElementById('clear');
const copyBtn = document.getElementById('copy');
const preserveChk = document.getElementById('preserveDiacritics');

function run() {
  const text = input.value.trim();
  if (!text) {
    outputEl.textContent = '';
    statusEl.textContent = 'أدخل نصاً أولاً.';
    return;
  }
  const result = diacritizeText(text, preserveChk.checked);
  outputEl.textContent = result;
  const before = normalize(text).length;
  const after = diacritizeText(normalize(text), false).length;
  statusEl.textContent = `تم تشكيل ${before} حرفاً.` + (after > before ? '' : '');
}

diacritizeBtn.addEventListener('click', run);

clearBtn.addEventListener('click', () => {
  input.value = '';
  outputEl.textContent = '';
  statusEl.textContent = '';
  input.focus();
});

copyBtn.addEventListener('click', async () => {
  if (!outputEl.textContent) return;
  try {
    await navigator.clipboard.writeText(outputEl.textContent);
    statusEl.textContent = 'تم النسخ إلى الحافظة.';
  } catch {
    statusEl.textContent = 'تعذّر النسخ في هذا المتصفح.';
  }
});

input.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault();
    run();
  }
});
