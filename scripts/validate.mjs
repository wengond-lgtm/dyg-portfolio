import { readFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { categories, tags, safeUrl } from '../dist/lib.js';
import { messages } from '../dist/i18n.js';
const root=fileURLToPath(new URL('../dist/',import.meta.url));
const projects=JSON.parse(await readFile(root+'data/projects.json','utf8'));
const fields=['id','slug','title','category','subcategory','year','client','role','tools','summary','cover','gallery','videoUrl','liveUrl','featured','tags','outcome'];
assert.equal(new Set(projects.map(p=>p.slug)).size,projects.length,'Unique slugs');
assert.equal(new Set(projects.map(p=>p.id)).size,projects.length,'Unique IDs');
for(const p of projects){
  for(const f of fields)assert.ok(Object.hasOwn(p,f),`${p.id}: ${f}`);
  for(const f of ['title','client','role','summary','coverAlt','outcome'])for(const lang of ['zh','en'])assert.ok(p[f][lang]?.trim(),`${p.id}.${f}.${lang}`);
  assert.ok(categories.some(c=>c.id===p.category));assert.ok(p.tags.every(t=>tags[t]));
  assert.ok(p.category==='3d'?['industrial','landscape'].includes(p.subcategory):p.subcategory===null);
  for(const path of [p.cover,p.coverSmall,p.poster,p.videoUrl,...p.gallery.map(g=>g.src)].filter(Boolean)){assert.ok(safeUrl(path,{local:true}));await access(root+path);}
  for(const g of p.gallery){assert.ok(g.width>0&&g.height>0);assert.ok(g.alt.zh&&g.alt.en);}
}
assert.deepEqual(Object.keys(messages.zh).sort(),Object.keys(messages.en).sort(),'Paired interface translations');
const html=await readFile(root+'index.html','utf8');
for(const match of html.matchAll(/data-i18n="([^"]+)"/g))assert.ok(messages.zh[match[1]],match[1]);
for(const match of html.matchAll(/(?:src|href)="((?:assets\/|styles\.css|app\.js)[^"#]*)/g))await access(root+match[1]);
for(const path of ['sitemap.xml','robots.txt','assets/og.webp','assets/space-grotesk-latin.woff2'])await access(root+path);
console.log(`PASS: ${projects.length} projects, paired translations, category structure, media and local references.`);
