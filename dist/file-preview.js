(()=>{
const categories = [
  { id: 'graphic', en: 'Graphic Design', zh: '平面设计' },
  { id: '3d', en: '3D Rendering', zh: '3D 渲染' },
  { id: 'motion', en: 'Motion & Video', zh: '动态影像' },
  { id: 'web', en: 'Web Design', zh: '网站设计' },
  { id: 'ai', en: 'AI Visual', zh: 'AI 视觉' },
];
const tags = { branding:{zh:'品牌视觉',en:'Branding'}, typography:{zh:'字体排版',en:'Typography'}, product:{zh:'产品',en:'Product'}, space:{zh:'空间',en:'Space'}, experiment:{zh:'实验',en:'Experimental'}, digital:{zh:'数字体验',en:'Digital'}, animation:{zh:'动画',en:'Animation'} };
function localized(value, lang, onMissing = () => {}) {
  if (typeof value === 'string') return value;
  if (value?.[lang]?.trim()) return value[lang];
  onMissing();
  return value?.en?.trim() || (lang === 'zh' ? '内容待补充' : 'Content pending');
}
function filterProjects(projects, { category='all', subcategory='all', tag='all', featuredOnly=false }={}) {
  return projects.filter(p => (category === 'all' || p.category === category) && (subcategory === 'all' || p.subcategory === subcategory) && (tag === 'all' || p.tags.includes(tag)) && (!featuredOnly || p.featured));
}
function safeUrl(value, { local=false }={}) {
  if (!value || typeof value !== 'string') return null;
  if (/^https?:\/\//i.test(value)) return value;
  if (local && /^(assets|dist\/assets|data)\/[a-z\d_./-]+$/i.test(value) && !value.includes('..')) return value;
  return null;
}
function parseProjectHash(hash) {
  if (!hash.startsWith('#project/')) return null;
  try { return decodeURIComponent(hash.slice(9)); } catch { return null; }
}
function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

const messages = {
  "zh": {
    "skip": "跳至主要内容",
    "navWork": "案例",
    "navDisciplines": "领域",
    "navAbout": "关于",
    "navContact": "联系",
    "menu": "导航菜单",
    "heroIntro": "我是 DYG，专注品牌策略与视觉设计。<br>我帮你找到顾客选择你的理由，用设计讲清楚。",
    "explore": "查看案例",
    "selectedLabel": "精选案例",
    "workLabel": "案例",
    "reset": "重置筛选",
    "emptyTitle": "还没有这样的组合",
    "emptyText": "换个标签，可能会有新的发现。",
    "viewAll": "查看全部案例",
    "viewFeatured": "返回精选案例",
    "demoNotice": "概念案例展示设计思路，验证计划尚未实施。",
    "disciplinesLabel": "创作领域",
    "aboutLabel": "关于我",
    "aboutTitle": "设计从一个问题开始。",
    "aboutBody": "我是 DYG，独立视觉设计师。每次开始设计，我都想先弄清楚一件事：当顾客把你的产品和另一款放在一起时，什么会让他们选你？",
    "aboutBodyTwo": "我会和你一起看顾客的原话、竞品的表达和真实的购买场景，把值得强调的差异做成品牌标志、产品画面和网站。下一次上新时，我们再对照反馈，决定哪些值得沿用，哪些需要重做。",
    "servicesLabel": "可以一起做的事",
    "services": "品牌定位与视觉识别 / 产品发布与网站设计<br>持续创意支持与效果复盘",
    "profileNotice": "简介为示例文案，待替换为真实个人资料。",
    "contactLabel": "聊聊你的品牌",
    "emailNotice": "示例邮箱 · 请在发布前替换联系方式",
    "footer": "以热爱驱动，以设计表达。",
    "backTop": "回到顶部",
    "status": "独立设计 · 多元探索",
    "concept": "自主概念 · 策略推演",
    "galleryHint": "左右键切换画面 · 滑动浏览 · 点击放大",
    "outcome": "设计产出",
    "copyProject": "复制项目链接",
    "prevProject": "上一项目",
    "nextProject": "下一项目",
    "dialogFooter": "每一次探索，都有新的可能。",
    "all": "全部",
    "allTags": "全部标签",
    "all3d": "全部 3D",
    "industrial": "工业产品",
    "landscape": "景观",
    "projects": "个项目",
    "year": "年份",
    "client": "委托方",
    "role": "职责",
    "tools": "工具",
    "fallback": "部分译文暂缺，已显示英文；未提供内容标记为待补充。",
    "error": "作品加载失败，请刷新页面重试。",
    "retry": "重新加载",
    "close": "关闭项目",
    "prevImage": "上一张",
    "nextImage": "下一张",
    "zoom": "放大图片",
    "unzoom": "恢复图片尺寸",
    "dark": "切换深色主题",
    "light": "切换浅色主题",
    "copyEmail": "复制邮箱",
    "copied": "已复制到剪贴板",
    "copyFailed": "无法自动复制，请手动复制：",
    "live": "访问项目",
    "caseStudy": "查看完整案例",
    "categoryLabel": "作品分类",
    "subcategoryLabel": "3D 二级分类",
    "tagFilter": "标签筛选",
    "navLabel": "主导航",
    "sectionNav": "章节导航",
    "image": "画面",
    "video": "播放影片",
    "notFound": "这个项目链接不存在，已返回作品列表。",
    "example": "示例链接",
    "metaTitle": "DYG. — 品牌策略与视觉设计",
    "metaDescription": "我是 DYG，独立视觉设计师。通过品牌定位、产品视觉与网站设计，让顾客看懂选择你的理由。浏览概念案例、设计方法与长期合作方式。",
    "mediaError": "媒体暂时无法播放，请稍后重试。",
    "openProject": "打开项目",
    "total": "共",
    "home": "返回首页",
    "monogram": "DYG 个人字标",
    "navApproach": "方法",
    "navPlans": "合作",
    "navChallenges": "品牌问题",
    "talk": "聊聊你的品牌",
    "needsTitle": "你的品牌遇到了什么问题？",
    "relatedCase": "查看概念案例",
    "matchPlan": "了解合作方式",
    "allWork": "全部案例",
    "audience": "顾客需求假设",
    "position": "定位方向",
    "decision": "视觉策略",
    "measure": "如何验证",
    "next": "下一轮怎么改",
    "facts": "项目资料",
    "proposal": "以下为验证方案，暂无实测数据。",
    "caseInquiry": "讨论类似需求",
    "processTitle": "我如何做设计决策",
    "deliverable": "交付",
    "disciplineTitle": "专业能力",
    "planTitle": "选择适合你的合作方式",
    "planIntro": "可以从一个具体问题开始。",
    "enquire": "咨询",
    "ongoingTitle": "这次上新，能为下次留下什么？",
    "ongoingIntro": "以 AURA 耳机为例。假设顾客想在通勤时享受片刻安静，却又担心戴久了夹耳。",
    "cycleOne": "发布前",
    "cycleTwo": "上线后",
    "cycleThree": "下次上新",
    "before": "做两版主图，一版突出参数，一版呈现通勤场景。约定测试周期和加购率的计算方式，让同一渠道的访客随机看到其中一版。",
    "after": "对照加购率和售前咨询。如果顾客看懂了卖点，却还在问「戴久了夹耳吗」，就补上侧面佩戴图和耳垫尺寸。",
    "later": "把验证有效的构图存成模板，把常见顾虑写进拍摄清单。下一款耳机沿用这套资料，再看加购率、制作工时和返工次数。",
    "scope": "每期开始前，双方确认交付清单、数量、修改轮次、响应时间和复盘日期。期末一起决定下一轮保留、调整或暂停哪些工作。",
    "brief": "告诉我你的产品、想触达的顾客和眼下最难解决的问题。也可以直接发来一个产品链接。",
    "mailSubject": "项目咨询",
    "mailBody": "品牌或产品链接：\n希望触达的人：\n想解决的问题：\n预计时间："
  },
  "en": {
    "skip": "Skip to content",
    "navWork": "Work",
    "navDisciplines": "Disciplines",
    "navAbout": "About",
    "navContact": "Contact",
    "menu": "Navigation menu",
    "heroIntro": "I’m DYG. I work in brand strategy and visual design.<br> I help brands show why customers should choose them.",
    "explore": "View cases",
    "selectedLabel": "Selected cases",
    "workLabel": "Cases",
    "reset": "Reset filters",
    "emptyTitle": "No projects in this mix",
    "emptyText": "Try another tag. Discover something unexpected.",
    "viewAll": "View all cases",
    "viewFeatured": "Back to selected cases",
    "demoNotice": "Concept studies with proposed evaluation plans.",
    "disciplinesLabel": "Creative disciplines",
    "aboutLabel": "A LITTLE ABOUT ME",
    "aboutTitle": "Design starts with a question.",
    "aboutBody": "I’m DYG, an independent visual designer. My first question is simple. When someone puts your product next to an alternative, what would make them choose yours?",
    "aboutBodyTwo": "We’ll look at customers’ own words, competing offers and where people buy. That guides the identity, product imagery and website. Before the next launch, we’ll review the response and decide what to keep or change.",
    "servicesLabel": "LET’S CREATE",
    "services": "Brand positioning and identity / Product launches and websites<br>Ongoing design and performance reviews",
    "profileNotice": "Sample biography. Replace with verified personal details.",
    "contactLabel": "Discuss your brand",
    "emailNotice": "Example email · Replace contact details before sharing",
    "footer": "Driven by curiosity. Expressed through design.",
    "backTop": "Back to top",
    "status": "INDEPENDENT DESIGN · OPEN EXPLORATION",
    "concept": "Self-initiated concept study",
    "galleryHint": "Arrow keys to browse · Swipe to explore · Click to zoom",
    "outcome": "Design output",
    "copyProject": "Copy project link",
    "prevProject": "Previous project",
    "nextProject": "Next project",
    "dialogFooter": "Every exploration opens a new possibility.",
    "all": "All",
    "allTags": "All tags",
    "all3d": "All 3D",
    "industrial": "Industrial product",
    "landscape": "Landscape",
    "projects": "projects",
    "year": "Year",
    "client": "Client",
    "role": "Role",
    "tools": "Tools",
    "fallback": "Some translations are unavailable. English is shown; missing content is marked as pending.",
    "error": "Projects could not be loaded. Please try again.",
    "retry": "Try again",
    "close": "Close project",
    "prevImage": "Previous image",
    "nextImage": "Next image",
    "zoom": "Zoom image",
    "unzoom": "Reset image size",
    "dark": "Switch to dark theme",
    "light": "Switch to light theme",
    "copyEmail": "Copy email address",
    "copied": "Copied to clipboard",
    "copyFailed": "Please copy manually: ",
    "live": "Visit project",
    "caseStudy": "Read full case study",
    "categoryLabel": "Project categories",
    "subcategoryLabel": "3D subcategories",
    "tagFilter": "Filter by tag",
    "navLabel": "Main navigation",
    "sectionNav": "Section navigation",
    "image": "Image",
    "video": "Play film",
    "notFound": "This project link does not exist. Showing all work.",
    "example": "example",
    "metaTitle": "DYG. — Brand strategy and visual design",
    "metaDescription": "Independent visual designer working across brand positioning, product imagery and websites. Explore concept studies, my process and ongoing design partnerships.",
    "mediaError": "This media could not be played. Please try again later.",
    "openProject": "Open project",
    "total": "of",
    "home": "Back to home",
    "monogram": "DYG personal monogram",
    "navApproach": "Process",
    "navPlans": "Services",
    "navChallenges": "Challenges",
    "talk": "Discuss a project",
    "needsTitle": "What’s getting in your way?",
    "relatedCase": "Explore the concept",
    "matchPlan": "Explore services",
    "allWork": "All cases",
    "audience": "Customer hypothesis",
    "position": "Positioning",
    "decision": "Visual direction",
    "measure": "How to evaluate",
    "next": "Next iteration",
    "facts": "Project details",
    "proposal": "Proposed evaluation, with no measured results yet.",
    "caseInquiry": "Discuss a similar project",
    "processTitle": "How I make design decisions",
    "deliverable": "You receive",
    "disciplineTitle": "Capabilities",
    "planTitle": "Ways to work together",
    "planIntro": "Start with one specific problem.",
    "enquire": "Discuss",
    "ongoingTitle": "What carries over to the next launch?",
    "ongoingIntro": "Imagine a commuter considering AURA headphones. They want a quieter journey but worry about a tight fit.",
    "cycleOne": "Before launch",
    "cycleTwo": "After launch",
    "cycleThree": "Next release",
    "before": "Prepare two lead images, one showing specs and one showing a commute. Agree on a test period and how to count cart additions. Randomly show one version to each visitor from the same channel.",
    "after": "Compare add-to-cart rates and customer questions. If people understand the benefit but still ask about fit, add a side view of someone wearing the headphones and show the ear pad dimensions.",
    "later": "Keep layouts that worked as templates and turn recurring questions into a shot list. Reuse both for the next model and track add-to-cart rates, production hours and revisions.",
    "scope": "Before each cycle we agree on deliverables, quantities, revision rounds, response times and a review date. At the review, we decide what to keep, change or pause.",
    "brief": "Tell me what you sell, who you want to reach and where you’re stuck. A product link is a good starting point too.",
    "mailSubject": "Project enquiry",
    "mailBody": "Brand or product link:\nAudience:\nChallenge:\nTiming:"
  }
};

const esc=escapeHtml;


const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let lang = root.lang === 'en' ? 'en' : 'zh';
let projects = [], profile = {}, currentProject = null, mediaIndex = 0, dialogSequence = [], media = [];
let profileFallback = false, missingTranslation = false, returnFocus = null, scrollPosition = 0, toastTimer, renderVersion = 0;
let category = 'all', subcategory = 'all', tag = 'all', featuredOnly = true, visibleProjects = [];
const dialog = $('#project-dialog');
const t = key => messages[lang][key] ?? messages.en[key] ?? key;
const local = value => localized(value, lang, () => { missingTranslation = true; });
const assetBase = window.__ASSET_BASE__ || '';
const asset = path => assetBase + path;
const casePath = p => asset('cases/' + encodeURIComponent(p.slug) + '.html');
const persist = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
const pad = n => String(n).padStart(2, '0');
const sprite = window.__PORTFOLIO_DATA__ ? '' : 'assets/icons.svg';
const icon = name => `<svg aria-hidden="true"><use href="${sprite}#${name}"></use></svg>`;
function notify(message) {
  const node = $('#toast'); (dialog.open ? dialog : document.body).append(node); node.textContent = message; node.classList.add('visible'); clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('visible'), 4000);
}
async function copy(value) {
  try { await navigator.clipboard.writeText(value); notify(t('copied')); }
  catch { notify(t('copyFailed') + value); }
}
function updateThemeButton() {
  const dark = root.dataset.theme === 'dark';
  $('#theme-toggle').innerHTML = icon(dark ? 'sun' : 'moon');
  $('#theme-toggle').setAttribute('aria-label', t(dark ? 'light' : 'dark'));
  $('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
}
$('#theme-toggle').addEventListener('click', async event => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  const apply = () => { root.dataset.theme = theme; persist('dyg-theme', theme); updateThemeButton(); };
  if (!document.startViewTransition || motion.matches) { apply(); return; }
  const box = event.currentTarget.getBoundingClientRect(), x = box.x + box.width / 2, y = box.y + box.height / 2;
  try {
    const transition = document.startViewTransition(apply); await transition.ready;
    const r = Math.hypot(Math.max(x, innerWidth-x), Math.max(y, innerHeight-y));
    root.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${r}px at ${x}px ${y}px)`]}, {duration:450,easing:'ease-out',pseudoElement:'::view-transition-new(root)'});
  } catch { apply(); }
});
function updateInterface() {
  missingTranslation = false;
  root.lang = lang === 'zh' ? 'zh-CN' : 'en';
  $$('[data-i18n]').forEach(el => { el.innerHTML = t(el.dataset.i18n); });
  document.title = t('metaTitle'); $('meta[name="description"]').content = t('metaDescription');
  $('#language-toggle').setAttribute('aria-label', lang === 'zh' ? 'Switch to English' : '切换为中文');
  const ariaMap = {'#menu-toggle':'menu','#dialog-close':'close','#gallery-prev':'prevImage','#gallery-next':'nextImage','#zoom-image':'zoom','#copy-email':'copyEmail','#category-filters':'categoryLabel','#subcategories':'subcategoryLabel','#tag-filter':'tagFilter','.main-nav':'navLabel','.side-rail':'sectionNav','.about-art':'monogram'};
  Object.entries(ariaMap).forEach(([sel,key]) => $(sel).setAttribute('aria-label',t(key)));
  $$('.wordmark').forEach(el => el.setAttribute('aria-label','DYG — '+t('home')));
  $$('.side-rail a').forEach(a => a.setAttribute('aria-label', t(a.dataset.label)));
  const years = projects.map(p => Number(p.year)).filter(Number.isFinite);
  if (years.length) $('#years').textContent = [...new Set([Math.min(...years),Math.max(...years)])].join(' — ');
  updateThemeButton();
  renderFilters();
  renderDisciplines();
  renderProfile();
  renderNeeds();
  renderApproach();
  renderPlans();
  profileFallback = missingTranslation;
}
$('#language-toggle').addEventListener('click', () => {
  lang = lang === 'zh' ? 'en' : 'zh'; persist('dyg-lang', lang); updateInterface(); renderProjects(false);
  if (currentProject) renderDialog();
});
const menu = $('#menu-toggle');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('.site-header').classList.toggle('menu-open', open);
  if (open) $('#navigation a').focus({preventScroll:true});
}
menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', e => {
  if (!e.target.closest('.site-header') || e.target.closest('.site-header a')) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false);
    menu.focus();
  }
});
$('.site-header').addEventListener('focusout', e => {
  if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) toggleMenu(false);
});
matchMedia('(max-width: 700px)').addEventListener('change', () => toggleMenu(false));

const rail = $('.side-rail');
const links = $$('.side-rail a');
const sections = links.map(a => $(a.hash));
const headerShell = $('.header-shell');
const headerLinks = $$('.main-nav a');
const headerSections = headerLinks.map(a => sections.indexOf($(a.hash)));
const hero = $('.hero');
let scrollFrame = 0;

function updateCoverParallax() {
  if (motion.matches) return;
  const images = $$('.project-card:is([data-kind="3d"],[data-kind="ai"]) .project-image');
  const positions = images.map(image => [image, image.getBoundingClientRect()]);
  for (const [image, bounds] of positions) {
    if (bounds.bottom < 0 || bounds.top > innerHeight) continue;
    const center = bounds.top + bounds.height / 2;
    const progress = Math.max(-1, Math.min(1, 1 - 2 * center / innerHeight));
    const distance = Math.min(14, bounds.height * .025);
    image.style.setProperty('--cover-offset', (progress * distance).toFixed(2) + 'px');
    image.classList.add('parallax-cover');
  }
}

function trackSection() {
  scrollFrame = 0;
  if (dialog.open) return;
  const headerHeight = headerShell.offsetHeight;
  const point = Math.max(headerHeight + 20, Math.min(innerHeight * .38, headerHeight + 130));
  const heroBounds = hero.getBoundingClientRect();
  const progress = Math.min(1, Math.max(0, (headerHeight - heroBounds.top) / Math.max(1, heroBounds.height)));
  const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const active = bottom ? sections.length - 1 : sections.findLastIndex(el => !el.hidden && el.getBoundingClientRect().top <= point);
  const activeNav = headerSections.findLastIndex(index => index <= active);
  headerShell.classList.toggle('is-scrolled', scrollY > 8);
  const maxDepth = innerWidth <= 700 ? 20 : 64;
  hero.style.setProperty('--hero-depth', (motion.matches ? 0 : progress * maxDepth).toFixed(2) + 'px');
  headerLinks.forEach((link, index) => {
    if (index === activeNav && !link.hasAttribute('aria-current')) link.setAttribute('aria-current', 'location');
    if (index !== activeNav && link.hasAttribute('aria-current')) link.removeAttribute('aria-current');
  });
  updateCoverParallax();
  rail.hidden = active < 0 || innerWidth <= 980;
  if (rail.hidden) return;
  const contact = sections.at(-1).getBoundingClientRect();
  const centers = links.map(a => {
    const rect = a.getBoundingClientRect();
    return rect.top + rect.height / 2;
  });
  links.forEach((a, i) => {
    a.classList.toggle('on-contact', centers[i] >= contact.top && centers[i] < contact.bottom);
    if (i === active && !a.hasAttribute('aria-current')) a.setAttribute('aria-current','location');
    if (i !== active) a.removeAttribute('aria-current');
  });
}
function scheduleScrollEffects() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(trackSection);
}
window.addEventListener('scroll', scheduleScrollEffects, {passive:true});
window.addEventListener('resize', scheduleScrollEffects);
motion.addEventListener('change', scheduleScrollEffects);
new ResizeObserver(scheduleScrollEffects).observe($('#main'));
scheduleScrollEffects();

// Let the visitor dismiss the decorative opening by interacting with the page.
if (root.dataset.intro === 'play') {
  const opening = $('.opening');
  const listeners = new AbortController();
  const finishOpening = () => {
    opening.hidden = true;
    listeners.abort();
  };
  const skipOpening = () => {
    delete root.dataset.intro;
    finishOpening();
  };
  opening.addEventListener('animationend', event => {
    if (event.target === opening) finishOpening();
  }, {signal:listeners.signal});
  for (const type of ['pointerdown', 'wheel', 'touchstart', 'keydown']) {
    window.addEventListener(type, skipOpening, {passive:true, signal:listeners.signal});
  }
  motion.addEventListener('change', skipOpening, {signal:listeners.signal});
  // The CSS animation may already have finished on a slow connection.
  if (getComputedStyle(opening).visibility === 'hidden') finishOpening();
}

let selectedNeed = -1;
let processStep = 0;

function enquiryLink(topic) {
  const subject = [t('mailSubject'), topic].filter(Boolean).join(' · ');
  return 'mailto:' + profile.email + '?subject=' + encodeURIComponent(subject)
    + '&body=' + encodeURIComponent(t('mailBody'));
}

function renderNeeds() {
  const items = profile.challenges || [];
  $('#challenges').hidden = !items.length;
  $('#need-options').innerHTML = items.map((item, i) =>
    `<button data-need="${i}" aria-controls="need-response" aria-expanded="false">${esc(local(item.label))}</button>`
  ).join('');
  showNeed(selectedNeed);
}

function showNeed(index) {
  selectedNeed = index;
  const item = profile.challenges?.[index];
  const response = $('#need-response');
  $$('#need-options button').forEach((button, i) => {
    button.setAttribute('aria-expanded', String(i === index));
  });
  response.hidden = !item;
  if (!item) return;
  const example = projects.find(p => p.slug === item.project);
  const plan = profile.plans?.find(p => p.id === item.plan);
  const preview = example && safeUrl(example.coverSmall || example.cover, {local:true});
  response.innerHTML = `
    <div>
      <h3>${esc(local(item.question))}</h3>
      <p>${esc(local(item.answer))}</p>
      ${plan ? `<a class="text-button" href="#plan-${esc(plan.id)}">${t('matchPlan')} · ${esc(local(plan.title))}</a>` : ''}
    </div>
    ${preview ? `<button class="case-shortcut" data-project="${esc(example.slug)}">
      <img src="${esc(preview)}" width="140" height="100" loading="lazy" alt="">
      <span>${t('relatedCase')}<strong>${esc(local(example.title))}</strong></span>
    </button>` : ''}`;
}
$('#need-options').addEventListener('click', event => {
  const button = event.target.closest('[data-need]');
  if (!button) return;
  const index = Number(button.dataset.need);
  showNeed(index === selectedNeed ? -1 : index);
});

// Trace the outline of the eight rays in the DYG mark, then fan out the layers.
function buildProcessMark() {
  const points = [];
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    for (const [x, y] of [[110,-19], [110,19], [19 / Math.tan(Math.PI/8),19]]) {
      points.push([x*Math.cos(angle) - y*Math.sin(angle), x*Math.sin(angle) + y*Math.cos(angle)]);
    }
  }
  $('#process-star').innerHTML = Array.from({length: 13}, (_, i) =>
    `<polygon points="${points.join(' ')}" style="--layer:${i}"/>`
  ).join('');
}
buildProcessMark();

function renderApproach() {
  const steps = profile.approach || [];
  $('#approach').hidden = !steps.length;
  $('#process-list').innerHTML = steps.map((step, i) => `
    <details name="process" data-step="${i}" ${i === processStep ? 'open' : ''}>
      <summary><span>${pad(i+1)}</span>${esc(local(step.title))}</summary>
      <div class="step-copy">
        <p>${esc(local(step.body))}</p>
        <p><b>${t('deliverable')}</b>${esc(local(step.output))}</p>
      </div>
    </details>`).join('');
}
$('#process-list').addEventListener('toggle', event => {
  if (!event.target.open) return;
  processStep = Number(event.target.dataset.step);
  $('#process-star').style.setProperty('--turn', (processStep + 1) * 1.4 + 'deg');
}, true);

function renderPlans() {
  const plans = profile.plans || [];
  $('#partnership').hidden = !plans.length;
  $('#plans').innerHTML = plans.map(plan => {
    const title = local(plan.title);
    const label = lang === 'zh' ? t('enquire') + title : t('enquire') + ' ' + title.toLowerCase();
    return `<article class="plan" id="plan-${esc(plan.id)}" tabindex="-1">
      <span class="cadence">${esc(local(plan.cadence))}</span>
      <h3>${esc(title)}</h3>
      <p>${esc(local(plan.fit))}</p>
      <ul>${plan.outputs.map(output => `<li>${esc(local(output))}</li>`).join('')}</ul>
      <a class="text-button" href="${esc(enquiryLink(title))}">${esc(label)}</a>
    </article>`;
  }).join('');
}

function renderCaseStudy(p) {
  const study = p.strategy;
  const block = key => study?.[key]
    ? `<h3>${t(key)}</h3><p>${esc(local(study[key]))}</p>` : '';
  $('#case-intro').innerHTML = study
    ? `<p class="case-question">${esc(local(study.question))}</p>${block('audience')}${block('position')}` : '';
  $('#case-review').innerHTML = study
    ? `${block('measure')}${block('next')}${p.demo ? `<small>${t('proposal')}</small>` : ''}` : '';
  $('#decision-label').hidden = !study;
  $('.case-facts').open = !study;
  $('#case-inquiry').href = enquiryLink(local(p.title));
}

function renderProfile() {
  if (!Object.keys(profile).length) return;
  const withLineBreaks = value => esc(value).replace(/\r\n?|\n|\\n/g, '<br>');
  const email = profile.email || 'hello@example.com';
  $('#email-link').textContent = email; $('#email-link').href = profile.email ? enquiryLink() : 'mailto:' + email;
  $('#social-links').replaceChildren();
  (profile.socials || []).forEach(s => {
    if (s.demo || !safeUrl(s.url)) return;
    const a = document.createElement('a'); a.href = s.url; a.target='_blank'; a.rel='noopener noreferrer';
    a.textContent = s.name; $('#social-links').append(a);
  });
  if (profile.bio) $('.about-copy > [data-i18n="aboutBody"]').textContent = local(profile.bio);
  if (profile.bioTwo) $('.about-copy > [data-i18n="aboutBodyTwo"]').textContent = local(profile.bioTwo);
  if (profile.services) $('[data-i18n="services"]').innerHTML = withLineBreaks(local(profile.services)).replaceAll(' / ',' /<wbr> ');
  if (profile.name) $('.about-copy > [data-i18n="aboutTitle"]').innerHTML = withLineBreaks(local(profile.name));
  $('[data-i18n="profileNotice"]').hidden = !profile.demo;
  $('[data-i18n="emailNotice"]').hidden = !profile.demo;
}
function renderFilters() {
  const group = $('#category-filters');
  const options = [{id:'all',zh:t('all'),en:t('all')},...categories];
  if (group.lang !== root.lang) {
    group.lang = root.lang;
    group.innerHTML = options.map(c => `<button class="filter-button" data-category="${c.id}">${esc(c[lang])}</button>`).join('');
    $('#subcategories').innerHTML = [['all','all3d'],['industrial','industrial'],['landscape','landscape']].map(([id,key])=>`<button data-subcategory="${id}">${t(key)}</button>`).join('');
    $('#tag-filter').innerHTML = `<option value="all">${t('allTags')}</option>` + Object.entries(tags).map(([id,value])=>`<option value="${id}">${esc(value[lang])}</option>`).join('');
  }
  $$('#category-filters button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.category === category)));
  $$('#subcategories button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.subcategory === subcategory)));
  $('#subcategories').hidden = category !== '3d';
  $('#tag-filter').value = tag;
  $('.tag-filter').classList.toggle('filtered', tag !== 'all');
  const heading = category === 'all' && tag === 'all' ? 'allWork' : 'workLabel';
  $('#work-title').textContent = t(featuredOnly ? 'selectedLabel' : heading);
  $('#reset-filters').hidden = category === 'all' && tag === 'all' && subcategory === 'all';
  $('#view-all [data-i18n]').textContent = t(featuredOnly ? 'viewAll' : 'viewFeatured');
  $('#all-count').textContent = pad(featuredOnly ? projects.length : projects.filter(p=>p.featured).length);
}
function projectTotal(id) {
  const count = projects.filter(p => p.category === id).length;
  return pad(count) + (count === 1 ? ' PROJECT' : ' PROJECTS');
}
function renderDisciplines() {
  $('#discipline-list').innerHTML = categories.map((c,i) => `<button class="discipline-row reveal" data-category="${c.id}" aria-label="${esc((lang==='zh'?'查看':'Explore')+' '+c[lang])}"><span class="discipline-number">${pad(i+1)}</span><span class="discipline-en">${c.en}</span><span class="discipline-detail">${lang==='zh'?c.zh:projectTotal(c.id)}${c.id==='3d'?`<small>${t('industrial')} / ${t('landscape')}</small>`:''}</span><span class="discipline-plus" aria-hidden="true">+</span></button>`).join('');
}
async function renderProjects(animate=true) {
  const version = ++renderVersion, grid = $('#project-grid');
  grid.setAttribute('aria-busy','true');
  if (animate && !motion.matches) { grid.classList.add('filtering'); await new Promise(r=>setTimeout(r,150)); }
  if (version !== renderVersion) return;
  missingTranslation = profileFallback;
  visibleProjects = filterProjects(projects,{category,subcategory,tag,featuredOnly});
  grid.innerHTML = visibleProjects.map(p => {
    const name = local(p.title), cat = categories.find(c=>c.id===p.category)?.[lang] || p.category;
    const label = [cat, p.subcategory ? t(p.subcategory) : tags[p.tags[0]]?.[lang]].filter(Boolean).join('  /  ');
    const question = p.strategy?.question ? local(p.strategy.question) : '';
    const cover = safeUrl(p.cover,{local:true}) || asset('assets/og.webp');
    return `<article class="project-card reveal" data-kind="${esc(p.category)}">
      <a class="card-button" href="${casePath(p)}" data-project="${esc(p.slug)}" aria-haspopup="dialog" aria-label="${t('openProject')}: ${esc(name)}">
        <div class="project-image">
          <img src="${esc(cover)}"${p.coverSmall ? ` srcset="${esc(p.coverSmall)} 640w, ${esc(cover)} 1400w" sizes="(max-width:700px) 92vw, (min-width:1700px) 890px, 52vw"`:''} width="${p.coverWidth||1400}" height="${p.coverHeight||1000}" alt="${esc(local(p.coverAlt || p.title))}" loading="lazy" decoding="async">
          <span class="card-hover-title">${esc(name)} · ${esc(cat)} · ${esc(p.year)}</span>
          <span class="card-open" aria-hidden="true">+</span>
          ${p.videoUrl?`<span class="video-indicator">${icon('play')}</span>`:''}
        </div>
        <div class="card-caption">
          <div>
            <h3>${esc(name)}</h3>
            ${question ? `<p class="case-prompt">${esc(question)}</p>` : ''}
            <p>${esc(label)}${p.demo ? ' · ' + t('concept') : ''}</p>
          </div>
          <span class="card-year">${esc(p.year)}</span>
        </div>
      </a>
    </article>`;
  }).join('');
  grid.setAttribute('aria-busy','false'); grid.classList.remove('filtering');
  $('#empty-state').hidden = visibleProjects.length !== 0;
  $('.work-footer [data-i18n="demoNotice"]').hidden = !visibleProjects.some(p => p.demo);
  $('#project-count').innerHTML = `<span aria-hidden="true">(${pad(visibleProjects.length)})</span><span class="sr-only">${visibleProjects.length} ${t('projects')}</span>`;
  observeReveals();
  scheduleScrollEffects();
  $('#content-warning').textContent = t('fallback'); $('#content-warning').hidden = !missingTranslation;
  renderFilters();
}
function setCategory(value) { category=value; subcategory='all'; featuredOnly=false; renderFilters(); renderProjects(); }
$('#category-filters').addEventListener('click', e=>{const b=e.target.closest('[data-category]'); if(b)setCategory(b.dataset.category);});
$('#discipline-list').addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(b){tag='all';setCategory(b.dataset.category);$('#work').scrollIntoView({behavior:motion.matches?'instant':'smooth'});}});
$('#subcategories').addEventListener('click',e=>{const b=e.target.closest('[data-subcategory]');if(b){subcategory=b.dataset.subcategory;renderFilters();renderProjects();}});
$('#tag-filter').addEventListener('change',e=>{tag=e.target.value;featuredOnly=false;renderProjects();});
function resetFilters() { category='all';subcategory='all';tag='all';featuredOnly=false;renderProjects(); }
$('#reset-filters').addEventListener('click',resetFilters);$('#empty-reset').addEventListener('click',resetFilters);
$('#view-all').addEventListener('click',async () => {
  featuredOnly=!featuredOnly;category='all';subcategory='all';tag='all';
  await renderProjects();
  $('#work').scrollIntoView({block:'start'});
  $('#category-filters button').focus({preventScroll:true});
});
$('#main').addEventListener('click',e=>{
  const b=e.target.closest('[data-project]');if(!b)return;
  if (b.matches('a')) {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !projects.length) return;
    e.preventDefault();
  }
  returnFocus = b;
  dialogSequence = b.closest('#project-grid') ? visibleProjects.slice() : projects.slice();
  history.pushState({dygDialog:true},'',`#project/${encodeURIComponent(b.dataset.project)}`);syncHash();
});
function lockPage() { scrollPosition=window.scrollY;document.body.style.position='fixed';document.body.style.top=`-${scrollPosition}px`;document.body.style.width='100%'; }
function unlockPage() { document.body.style.position='';document.body.style.top='';document.body.style.width='';window.scrollTo({top:scrollPosition,behavior:'instant'}); }
function stopVideo() { $('#gallery-stage video')?.pause(); }
function closeDialogUI() {
  if (!dialog.open) return;
  stopVideo();dialog.close();currentProject=null;unlockPage();
  const target=returnFocus?.isConnected?returnFocus:$('#project-grid .card-button');target?.focus({preventScroll:true});
  returnFocus = null;
}
function requestClose() {
  if (history.state?.dygDialog) history.back();
  else {history.replaceState(null,'','#work');closeDialogUI();}
}
function syncHash() {
  const slug=parseProjectHash(location.hash);
  if (!slug) {closeDialogUI();return;}
  const p=projects.find(item=>item.slug===slug);
  if(!p){notify(t('notFound'));history.replaceState(null,'','#work');closeDialogUI();return;}
  if (!dialog.open) {
    if (!returnFocus?.isConnected) returnFocus = document.activeElement;
    lockPage();
    dialog.showModal();
  }
  if (!dialogSequence.some(x=>x.id===p.id)) dialogSequence=projects.slice();
  currentProject=p;mediaIndex=0;renderDialog();dialog.scrollTop=0;$('#dialog-close').focus({preventScroll:true});
}
function renderDialog() {
  missingTranslation=false;const p=currentProject;
  $('#dialog-title').textContent=local(p.title);
  $('#dialog-summary').textContent=local(p.summary);
  renderCaseStudy(p);
  $('#dialog-category').textContent=(categories.find(c=>c.id===p.category)?.[lang]||p.category)+(p.subcategory?' / '+t(p.subcategory):'');
  $('#dialog-demo').hidden=!p.demo;
  $('#dialog-position').textContent=`${pad(dialogSequence.findIndex(x=>x.id===p.id)+1)} / ${pad(dialogSequence.length)}`;
  $('#dialog-facts').innerHTML=[['year',p.year],['client',local(p.client)],['role',local(p.role)],['tools',p.tools.join(' / ')]].map(([key,value])=>`<dt>${t(key)}</dt><dd>${esc(value)}</dd>`).join('');
  $('#dialog-outcome').textContent=local(p.outcome);
  $('#dialog-links').innerHTML=[['live',p.liveUrl],['caseStudy',p.caseUrl]].filter(([,url])=>safeUrl(url,{local:true})).map(([key,url])=>`<a class="pill-button" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${t(key)}</a>`).join('');
  if (!p.caseUrl) $('#dialog-links').insertAdjacentHTML('beforeend', `<a class="pill-button" href="${casePath(p)}">${t('caseStudy')}</a>`);
  media=(p.gallery?.length?p.gallery:[{src:p.cover,alt:p.coverAlt}]).map(g=>typeof g==='string'?{src:g,alt:p.title}:g).filter(g=>safeUrl(g.src,{local:true}));
  if(safeUrl(p.videoUrl,{local:true}))media.push({type:'video',src:p.videoUrl,poster:p.poster||p.cover,alt:p.title});
  mediaIndex=Math.min(mediaIndex,Math.max(0,media.length-1));renderMedia();
  $('#dialog-fallback').hidden=!missingTranslation;$('#dialog-fallback').textContent=t('fallback');
}
function renderMedia() {
  stopVideo();const item=media[mediaIndex], stage=$('#gallery-stage');
  stage.classList.remove('zoomed');stage.replaceChildren();
  if(!item)return;
  if(item.type==='video'){
    const v=document.createElement('video');v.src=item.src;v.poster=item.poster;v.controls=true;v.playsInline=true;v.preload='none';v.setAttribute('aria-label',t('video')+': '+local(currentProject.title));
    v.addEventListener('error',()=>notify(t('mediaError')));stage.append(v);
  }else{
    const img=document.createElement('img');img.src=item.src;img.alt=local(item.alt||currentProject.title);img.width=item.width||1400;img.height=item.height||1000;img.decoding='async';
    img.addEventListener('click',toggleZoom);stage.append(img);
  }
  $('#gallery-counter').textContent=`${pad(mediaIndex+1)} / ${pad(media.length)}`;
  $('#zoom-image').disabled=item.type==='video';$('#zoom-image').setAttribute('aria-pressed','false');$('#zoom-image').setAttribute('aria-label',t('zoom'));
  $('#gallery-prev').disabled=media.length<2;$('#gallery-next').disabled=media.length<2;
  $('#gallery-thumbnails').innerHTML=media.map((m,i)=>`<button data-media="${i}" aria-label="${m.type==='video'?t('video'):t('image')+' '+(i+1)}" aria-current="${i===mediaIndex}"><img src="${esc(m.poster||m.src)}" alt="" width="70" height="54" loading="lazy">${m.type==='video'?icon('play'):''}</button>`).join('');
}
function changeMedia(step) { mediaIndex=(mediaIndex+step+media.length)%media.length;renderMedia(); }
function toggleZoom() {
  if(media[mediaIndex]?.type==='video')return;
  const zoomed=$('#gallery-stage').classList.toggle('zoomed');$('#zoom-image').setAttribute('aria-pressed',String(zoomed));$('#zoom-image').setAttribute('aria-label',t(zoomed?'unzoom':'zoom'));
}
function changeProject(step) {
  const index=dialogSequence.findIndex(p=>p.id===currentProject.id), p=dialogSequence[(index+step+dialogSequence.length)%dialogSequence.length];
  history.replaceState(history.state,'',`#project/${encodeURIComponent(p.slug)}`);currentProject=p;mediaIndex=0;renderDialog();dialog.scrollTop=0;
}
$('#gallery-prev').addEventListener('click',()=>changeMedia(-1));$('#gallery-next').addEventListener('click',()=>changeMedia(1));
$('#zoom-image').addEventListener('click',toggleZoom);
$('#gallery-thumbnails').addEventListener('click',e=>{const b=e.target.closest('[data-media]');if(b){mediaIndex=Number(b.dataset.media);renderMedia();$('#gallery-thumbnails [aria-current="true"]').focus({preventScroll:true});}});
$('#project-prev').addEventListener('click',()=>changeProject(-1));$('#project-next').addEventListener('click',()=>changeProject(1));
$('#dialog-close').addEventListener('click',requestClose);
$('#dialog-home').addEventListener('click',e=>{e.preventDefault();requestClose();});
dialog.addEventListener('cancel',e=>{e.preventDefault();requestClose();});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)requestClose();}});
dialog.addEventListener('keydown',e=>{
  if(e.key==='Tab'){
    const focusable=[...dialog.querySelectorAll('button:not(:disabled), a[href], summary, video[controls], [tabindex="0"]')].filter(el=>!el.closest('[hidden]')&&el.getClientRects().length);
    const first=focusable[0],last=focusable.at(-1);
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }
  if(e.target.tagName==='VIDEO'||$('#gallery-stage').classList.contains('zoomed'))return;
  if(e.key==='ArrowLeft'){e.preventDefault();e.shiftKey?changeProject(-1):changeMedia(-1);}
  if(e.key==='ArrowRight'){e.preventDefault();e.shiftKey?changeProject(1):changeMedia(1);}
});
let touchStart=null;
$('#gallery-stage').addEventListener('touchstart',e=>{if(e.touches.length===1&&!$('#gallery-stage').classList.contains('zoomed')&&media[mediaIndex]?.type!=='video')touchStart={x:e.touches[0].clientX,y:e.touches[0].clientY};else touchStart=null;},{passive:true});
$('#gallery-stage').addEventListener('touchend',e=>{if(!touchStart)return;const dx=e.changedTouches[0].clientX-touchStart.x,dy=e.changedTouches[0].clientY-touchStart.y;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4)changeMedia(dx>0?-1:1);touchStart=null;},{passive:true});
$('#share-project').addEventListener('click',()=>copy(location.href));$('#copy-email').addEventListener('click',()=>copy(profile.email||'hello@example.com'));
window.addEventListener('hashchange',syncHash);window.addEventListener('popstate',syncHash);
function updateClock(){ $('#local-time').textContent=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Shanghai',hour12:false}).format(new Date()); }
updateClock();setInterval(updateClock,60000);
const observer = new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');observer.unobserve(e.target);}});},{rootMargin:'0px 0px 80px',threshold:.01});
function observeReveals(){if(!motion.matches)$$('.reveal:not(.js-reveal)').forEach(el=>{el.classList.add('js-reveal');observer.observe(el);});}
async function init(){
  updateInterface();
  try{
    if (window.__PORTFOLIO_DATA__) {
      projects = window.__PORTFOLIO_DATA__.projects;
      profile = window.__PORTFOLIO_DATA__.profile;
      updateInterface(); await renderProjects(false); syncHash(); return;
    }
    const [data,config]=await Promise.all([fetch('data/projects.json').then(r=>{if(!r.ok)throw Error('projects');return r.json();}),fetch('data/profile.json').then(r=>{if(!r.ok)throw Error('profile');return r.json();})]);
    projects=data;profile=config;updateInterface();await renderProjects(false);syncHash();
  }catch{
    $('#project-grid').setAttribute('aria-busy','false');$('#project-grid').innerHTML=`<div class="load-error"><p>${t('error')}</p><button class="pill-button" id="retry-load">${t('retry')}</button></div>`;$('#retry-load').addEventListener('click',init);
  }
}
init();

})();