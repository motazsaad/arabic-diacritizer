const input = document.getElementById('input');
const outputEl = document.getElementById('output');
const statusEl = document.getElementById('status');
const diacritizeBtn = document.getElementById('diacritize');
const clearBtn = document.getElementById('clear');
const copyBtn = document.getElementById('copy');
const preserveChk = document.getElementById('preserveDiacritics');

const currentLang = () => document.documentElement.lang;

function run() {
  const text = input.value.trim();
  if (!text) {
    outputEl.textContent = '';
    statusEl.textContent = I18N[currentLang()].empty;
    return;
  }
  const result = diacritizeText(text, preserveChk.checked);
  outputEl.textContent = result;
  const count = normalize(text).length;
  statusEl.textContent = count + ' ' + I18N[currentLang()].charsDiacritized;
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
  const t = I18N[currentLang()];
  try {
    await navigator.clipboard.writeText(outputEl.textContent);
    statusEl.textContent = t.copied;
  } catch {
    statusEl.textContent = t.copyFailed;
  }
});

input.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault();
    run();
  }
});
