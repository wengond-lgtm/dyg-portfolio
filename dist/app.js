import { categories, tags, localized, filterProjects, safeUrl, parseProjectHash, escapeHtml as esc } from './lib.js';
import { messages } from './i18n.js';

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
