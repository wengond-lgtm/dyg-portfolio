const root = document.documentElement;
const language = document.querySelector('#language-toggle');
const theme = document.querySelector('#theme-toggle');
const text = [...document.querySelectorAll('[data-en]')].map(el => [el, el.textContent]);
const images = [...document.querySelectorAll('[data-alt-en]')].map(el => [el, el.alt]);
function persist(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}
function updateTheme() {
  const dark = root.dataset.theme === 'dark';
  const en = root.lang === 'en';
  theme.textContent = dark ? '☀' : '☾';
  theme.setAttribute('aria-label', dark ? (en ? 'Light mode' : '切换浅色主题') : (en ? 'Dark mode' : '切换深色主题'));
}
function updateLanguage() {
  const en = root.lang === 'en';
  for (const [el, zh] of text) el.textContent = en ? el.dataset.en : zh;
  for (const [el, zh] of images) el.alt = en ? el.dataset.altEn : zh;
  language.textContent = en ? '中文' : 'EN';
  language.setAttribute('aria-label', en ? '切换为中文' : 'Switch to English');
  updateTheme();
}
language.addEventListener('click', () => {
  root.lang = root.lang === 'en' ? 'zh-CN' : 'en';
  persist('dyg-lang', root.lang === 'en' ? 'en' : 'zh');
  updateLanguage();
});
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  persist('dyg-theme', root.dataset.theme);
  updateTheme();
});
document.querySelectorAll('[data-home]').forEach(a => {
  a.href = (location.protocol === 'file:' ? '../../index.html' : '../') + a.hash;
});
updateLanguage();
document.querySelector('.case-options').hidden = false;
