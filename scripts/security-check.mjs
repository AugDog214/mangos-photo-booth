// Dependency-free checks of the published static files. No third-party requests.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pages=['index.html',...readdirSync(root,{withFileTypes:true}).filter(d=>d.isDirectory()&&!d.name.startsWith('.')&&d.name!=='upload-api'&&existsSync(join(root,d.name,'index.html'))).map(d=>`${d.name}/index.html`)];
for (const entry of readdirSync(join(root, 'blog'), { withFileTypes: true })) {
  if (entry.isDirectory()) pages.push(`blog/${entry.name}/index.html`);
}
const bookingOrigin='https://mangos-photo-booth-and-entertainment.checkcherry.com';
let bookingLinks=0;
for(const file of pages){
  const html=readFileSync(join(root,file),'utf8');
  assert.ok(html.includes('http-equiv="Content-Security-Policy"'),`${file}: missing CSP`);
  assert.ok(html.includes("base-uri 'self'; object-src 'none';"),`${file}: CSP baseline missing`);
  assert.ok(html.includes('name="referrer" content="strict-origin-when-cross-origin"'),`${file}: missing referrer policy`);
  const policy=html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/i)?.[1];
  const expectedForm=file==='packages/index.html' ? "form-action 'self'" :
    "form-action 'self' https://checkcherry.com https://*.checkcherry.com";
  assert.ok(policy?.split(';').some(rule=>rule.trim()===expectedForm),file);
  let reservations=0;
  for(const a of html.matchAll(/<a\b[^>]*>/gi)){
    const tag=a[0];if(/target="_blank"/.test(tag))assert.match(tag,/rel="[^"]*noopener/,`${file}: unsafe new tab link`);
    const href=tag.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1];
    if(href){
      const url=new URL(href,'https://mangosphotobooth.com/');
      if(/^\/reservation(?:\/|$)/.test(url.pathname)){
        assert.equal(url.origin,bookingOrigin,file);
        assert.ok(!url.username && !url.password,file);
        reservations++;
        bookingLinks++;
      }
    }
    assert.doesNotMatch(tag,/href\s*=\s*["']\s*(?:javascript|data):/i);
  }
  if(file!=='packages/index.html')assert.ok(reservations>0,file);
  assert.doesNotMatch(html,/<input[^>]*type=["']file/i,`${file}: uploads must stay disabled`);
  for(const match of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi))JSON.parse(match[1]);
}
assert.ok(bookingLinks>0);
const workflow=readFileSync(join(root,'.github/workflows/security.yml'),'utf8');
const pins=[...workflow.matchAll(/uses:\s+github\/codeql-action\/(init|analyze)@([a-f0-9]{40})\s/g)];
assert.deepEqual(pins.map(m=>m[1]),['init','analyze']);
assert.equal(pins[0][2],pins[1][2],'Update both CodeQL steps together');
for(const name of readdirSync(join(root,'js')).filter(name=>name.endsWith('.js'))){
  const js=readFileSync(join(root,'js',name),'utf8');
  assert.doesNotMatch(js,/\b(?:eval|Function)\s*\(|\.innerHTML\s*=|document\.write\s*\(/);
}
console.log(`Verified ${pages.length} static pages, ${bookingLinks} HTTPS booking links, CSP/referrer metadata, JSON-LD, new-tab links and disabled uploads.`);
