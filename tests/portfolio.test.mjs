import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { localized, filterProjects, parseProjectHash, safeUrl } from '../dist/lib.js';
const projects=JSON.parse(await readFile(new URL('../dist/data/projects.json',import.meta.url),'utf8'));
test('category, secondary category and tag filters intersect',()=>{
  assert.equal(filterProjects(projects,{category:'3d'}).length,2);
  assert.equal(filterProjects(projects,{category:'3d',subcategory:'landscape',tag:'space'})[0].slug,'still-pavilion');
  assert.equal(filterProjects(projects,{category:'3d',tag:'typography'}).length,0);
  assert.equal(filterProjects(projects,{featuredOnly:true}).length,6);
});
test('missing translations fall back to English and raise a visible-notice signal',()=>{
  let missing=false;assert.equal(localized({en:'Fallback'},'zh',()=>missing=true),'Fallback');assert.ok(missing);
  assert.equal(localized({},'zh'),'内容待补充');assert.equal(localized({},'en'),'Content pending');
});
test('hash parsing is safe for malformed URLs',()=>{
  assert.equal(parseProjectHash('#project/aura-headphones'),'aura-headphones');
  assert.equal(parseProjectHash('#project/%E0%A4%A'),null);assert.equal(parseProjectHash('#about'),null);
});
test('content cannot introduce executable or escaping links',()=>{
  assert.equal(safeUrl('javascript:alert(1)'),null);assert.equal(safeUrl('assets/../../secret',{local:true}),null);
  assert.equal(safeUrl('https://example.com'),'https://example.com');assert.equal(safeUrl('assets/pulse.mp4',{local:true}),'assets/pulse.mp4');
});
