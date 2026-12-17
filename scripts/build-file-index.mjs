import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { buildSearchPages } from './build-search-pages.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const out=resolve(root,'dist');
const [source,projects,profile,lib,i18n,app,symbols,font]=await Promise.all([
  readFile(resolve(out,'index.html'),'utf8'),
  readFile(resolve(out,'data/projects.json'),'utf8').then(JSON.parse),
  readFile(resolve(out,'data/profile.json'),'utf8').then(JSON.parse),
  readFile(resolve(out,'lib.js'),'utf8'),
  readFile(resolve(out,'i18n.js'),'utf8'),
  readFile(resolve(out,'app.js'),'utf8'),
  readFile(resolve(out,'assets/icons.svg'),'utf8'),
  readFile(resolve(out,'assets/space-grotesk-latin.woff2')),
]);
const html=await buildSearchPages(out, source, projects, profile);
const bundle=`(()=>{\n${lib.replaceAll('export const ','const ').replaceAll('export function ','function ')}\n${i18n.replaceAll('export const ','const ')}\nconst esc=escapeHtml;\n${app.replace(/^import .*?;\s*$/gm,'')}\n})();`;
await writeFile(resolve(out,'file-preview.js'),bundle,'utf8');
const data={projects:projects.map(project=>{
  const update=value=>typeof value==='string'?value.replace(/(?<![\w/])assets\//g,'dist/assets/'):value;
  return {...project,cover:update(project.cover),coverSmall:update(project.coverSmall),poster:update(project.poster),videoUrl:update(project.videoUrl),gallery:project.gallery.map(item=>({...item,src:update(item.src)}))};
}),profile};
const encoded=JSON.stringify(data).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
const standalone=html
  .replace(/\s*<link rel="preload" href="assets\/space-grotesk-latin\.woff2"[^>]*>/,'')
  .replace('href="assets/favicon.svg"','href="dist/assets/favicon.svg"')
  .replace('href="styles.css"','href="dist/styles.css"')
  .replaceAll('assets/icons.svg#','#')
  .replaceAll('src="assets/','src="dist/assets/')
  .replaceAll('href="cases/','href="dist/cases/')
  .replace('</head>',`<style>@font-face{font-family:Space Grotesk;src:url(data:font/woff2;base64,${font.toString('base64')}) format('woff2');font-style:normal;font-weight:300 700;font-display:swap}</style></head>`)
  .replace('<script type="module" src="app.js"></script>',`<script>window.__ASSET_BASE__='dist/';window.__PORTFOLIO_DATA__=${encoded};</script><script defer src="dist/file-preview.js"></script>`)
  .replace('</body>',`${symbols.replace('<svg xmlns="http://www.w3.org/2000/svg"><defs>','<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden"><defs>').replace('</defs>\n</svg>','</defs></svg>')}\n</body>`);
await writeFile(resolve(root,'index.html'),standalone,'utf8');
console.log('Updated index.html. Open it directly in your browser to preview the latest JSON content.');
