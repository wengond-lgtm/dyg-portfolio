export const categories = [
  { id: 'graphic', en: 'Graphic Design', zh: '平面设计' },
  { id: '3d', en: '3D Rendering', zh: '3D 渲染' },
  { id: 'motion', en: 'Motion & Video', zh: '动态影像' },
  { id: 'web', en: 'Web Design', zh: '网站设计' },
  { id: 'ai', en: 'AI Visual', zh: 'AI 视觉' },
];
export const tags = { branding:{zh:'品牌视觉',en:'Branding'}, typography:{zh:'字体排版',en:'Typography'}, product:{zh:'产品',en:'Product'}, space:{zh:'空间',en:'Space'}, experiment:{zh:'实验',en:'Experimental'}, digital:{zh:'数字体验',en:'Digital'}, animation:{zh:'动画',en:'Animation'} };
export function localized(value, lang, onMissing = () => {}) {
  if (typeof value === 'string') return value;
  if (value?.[lang]?.trim()) return value[lang];
  onMissing();
  return value?.en?.trim() || (lang === 'zh' ? '内容待补充' : 'Content pending');
}
export function filterProjects(projects, { category='all', subcategory='all', tag='all', featuredOnly=false }={}) {
  return projects.filter(p => (category === 'all' || p.category === category) && (subcategory === 'all' || p.subcategory === subcategory) && (tag === 'all' || p.tags.includes(tag)) && (!featuredOnly || p.featured));
}
export function safeUrl(value, { local=false }={}) {
  if (!value || typeof value !== 'string') return null;
  if (/^https?:\/\//i.test(value)) return value;
  if (local && /^(assets|dist\/assets|data)\/[a-z\d_./-]+$/i.test(value) && !value.includes('..')) return value;
  return null;
}
export function parseProjectHash(hash) {
  if (!hash.startsWith('#project/')) return null;
  try { return decodeURIComponent(hash.slice(9)); } catch { return null; }
}
export function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
