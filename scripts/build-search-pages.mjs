import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { categories, escapeHtml as esc, localized, safeUrl } from '../dist/lib.js';
import { messages } from '../dist/i18n.js';

export const origin = 'https://www.dingyunguang.com/';
const zh = field => localized(field, 'zh');
const category = p => categories.find(c => c.id === p.category);
const page = p => p.slug + '.html';
const url = p => origin + 'cases/' + page(p);

function meta(location, image) {
  return `<link rel="canonical" href="${location}">
  <meta property="og:url" content="${location}">
  <meta property="og:image" content="${esc(new URL(image, origin).href)}">`;
}

function card(p) {
  return `<article class="project-card" data-kind="${esc(p.category)}">
            <a class="card-button" href="cases/${page(p)}">
              <div class="project-image"><img src="${esc(p.cover)}" width="${p.coverWidth || 1400}" height="${p.coverHeight || 1000}" loading="lazy" alt="${esc(zh(p.coverAlt || p.title))}"></div>
              <div class="card-caption"><div><h3>${esc(zh(p.title))}</h3>
                <p class="case-prompt">${esc(zh(p.strategy?.question || p.summary))}</p>
                <p>${esc(category(p).zh)}${p.demo ? ' · ' + messages.zh.concept : ''}</p></div>
                <span class="card-year">${esc(p.year)}</span></div>
            </a>
          </article>`;
}

function caseHtml(p, next, setup) {
  let missing = false;
  const pair = (field, tag = 'span') => {
    const value = lang => esc(localized(field, lang, () => { missing = true; }));
    return `<${tag} data-en="${value('en')}">${value('zh')}</${tag}>`;
  };
  const label = (key, tag) => pair({zh:messages.zh[key], en:messages.en[key]}, tag);
  const title = lang => [localized(p.title, lang), category(p)[lang], 'DYG.'].join(' | ');
  const desc = [p.strategy?.question, p.summary].filter(Boolean).map(zh).join(' ');
  const s = p.strategy || {};
  const blocks = [['audience',s.audience],['position',s.position],['decision',p.summary],
    ['outcome',p.outcome],['measure',s.measure],['next',s.next]].filter(([,v]) => v)
    .map(([k,v]) => `<section>${label(k,'h2')}${pair(v,'p')}</section>`).join('\n      ');
  const mediaPath = src => {
    if (!safeUrl(src, {local:true})) throw Error('Invalid media path in ' + p.slug);
    return esc(src.startsWith('assets/') ? '../' + src : src);
  };
  const images = p.gallery.length ? p.gallery : [{src:p.cover, alt:p.coverAlt}];
  const gallery = images.map((g,i) => `<img src="${mediaPath(g.src)}" width="${g.width || 1400}" height="${g.height || 1000}" alt="${esc(zh(g.alt))}" data-alt-en="${esc(localized(g.alt,'en'))}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>`).join('\n      ');
  return `<!doctype html>
<html lang="zh-CN" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${setup}
  <title data-en="${esc(title('en'))}">${esc(title('zh'))}</title>
  <meta name="description" content="${esc(desc)}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${esc(title('zh'))}">
  <meta property="og:description" content="${esc(desc)}">
  ${meta(url(p), p.cover)}
  <link rel="icon" href="../assets/favicon.svg">
  <link rel="stylesheet" href="../styles.css">
  <link rel="stylesheet" href="../case.css">
  <script defer src="../case.js"></script>
</head>
<body class="wrap case-page">
  <header>
    <a class="wordmark" href="../index.html" data-home><img src="../assets/favicon.svg" width="32" height="32" alt="">DYG.</a>
    <a class="text-button" href="../index.html#work" data-home>${label('allWork')}</a>
    <div class="case-options" hidden>
      <button id="language-toggle" aria-label="Switch to English">EN</button>
      <button id="theme-toggle" class="icon-button" aria-label="切换深色主题"></button>
    </div>
  </header>
  <main>
    <div class="case-meta">${pair(category(p))}${p.subcategory ? ' / ' + label(p.subcategory) : ''} · ${esc(p.year)}${p.demo ? ' · ' + label('concept') : ''}</div>
    ${pair(p.title,'h1')}
    <div class="case-body">
      <div class="case-media">
      ${p.videoUrl ? `<video controls playsinline preload="none" poster="${mediaPath(p.poster || p.cover)}" src="${mediaPath(p.videoUrl)}"></video>` : ''}
      ${gallery}
      </div>
      <div class="case-text">
      ${s.question ? pair(s.question, 'h2') : ''}
      ${blocks}
      ${p.demo && s.measure ? label('proposal','small') : ''}
      <dl><dt>${label('client')}</dt><dd>${pair(p.client)}</dd><dt>${label('role')}</dt><dd>${pair(p.role)}</dd><dt>${label('tools')}</dt><dd>${esc(p.tools.join(' / '))}</dd></dl>
      ${missing ? label('fallback','p') : ''}
      <a class="explore-link" href="../index.html#contact" data-home>${label('caseInquiry')}</a>
      </div>
    </div>
  </main>
  <footer><a class="text-button" href="../index.html#work" data-home>${label('allWork')}</a>
    <a href="${page(next)}">${label('nextProject')} · ${pair(next.title)}</a></footer>
</body>
</html>\n`.replace(/^[ \t]+$/gm, '');
}

export async function buildSearchPages(out, source, projects, profile) {
  for (const p of projects) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug)) throw Error('Invalid project slug: ' + p.slug);
  }
  const [setup] = source.match(/<script>[\s\S]*?<\/script>/);
  const home = source.replace(/<!-- site-meta:start -->[\s\S]*?<!-- site-meta:end -->/,
    () => `<!-- site-meta:start -->\n  ${meta(origin, 'assets/og.webp')}\n  <!-- site-meta:end -->`)
    .replace(/(data-i18n="(?:profileNotice|emailNotice)")(?: hidden)?>[^<]*/g, '$1 hidden>')
    .replace(/<!-- project-links:start -->[\s\S]*?<!-- project-links:end -->/,
      () => `<!-- project-links:start -->\n          ${projects.map(card).join('\n          ')}\n          <!-- project-links:end -->`)
    .replace(/<a id="email-link"[^>]*>[^<]*<\/a>/, () => `<a id="email-link" class="email-link" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>`)
    .replace(/(<(?:h2|p) [^>]*data-i18n="(aboutTitle|aboutBody|aboutBodyTwo|services)"[^>]*>)[\s\S]*?(<\/(?:h2|p)>)/g,
      (full, start, key, end) => {
        const field = profile[{aboutTitle:'name', aboutBody:'bio', aboutBodyTwo:'bioTwo', services:'services'}[key]];
        return field ? start + esc(zh(field)).replace(/\r?\n|\\n/g, '<br>') + end : full;
      });
  const links = [origin, ...projects.map(url)];
  const map = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${links.map(link => '  <url><loc>' + link + '</loc></url>').join('\n')}
</urlset>\n`;
  await mkdir(join(out, 'cases'), { recursive:true });
  await Promise.all(projects.map((p,i) =>
    writeFile(join(out,'cases',page(p)), caseHtml(p, projects[(i+1)%projects.length], setup))));
  await writeFile(join(out, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + origin + 'sitemap.xml\n');
  await writeFile(join(out, 'sitemap.xml'), map);
  await writeFile(join(out, '..', 'search-urls.txt'), links.join('\n') + '\n');
  await writeFile(join(out, 'index.html'), home);
  return home;
}
