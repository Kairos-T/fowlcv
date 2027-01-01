import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {siteConfig,renderSiteHTML,renderManifest,renderSiteMetadata,renderRobots,renderSitemap} from '../site.config.mjs';
import {buildSite} from '../scripts/build.mjs';
test('self-hosted subdirectories configure metadata, icons, and app scope',()=>{
 const site=siteConfig({SITE_URL:'https://example.org/tools/resume',SITE_TITLE:'My <resume>',SITE_DESCRIPTION:'"Test" & build'});
 assert.equal(site.basePath,'/tools/resume/');
 assert.equal(site.image,'https://example.org/tools/resume/social-preview-v2.png');
 const meta=renderSiteMetadata(site);
 assert.match(meta,/<title>My &lt;resume&gt;<\/title>/);
 assert.match(meta,/&quot;Test&quot; &amp; build/);
 assert.match(meta,/href="\/tools\/resume\/favicon.svg"/);
 assert.equal(renderManifest(site).scope,'/tools/resume/');
 assert.match(renderRobots(site),/Sitemap: https:\/\/example.org\/tools\/resume\/sitemap.xml/);
 assert.match(renderSitemap(site),/<loc>https:\/\/example.org\/tools\/resume\/<\/loc>/);
 assert.throws(()=>siteConfig({SITE_URL:'javascript:alert(1)'}));
 assert.throws(()=>siteConfig({SITE_URL:'https://user:secret@example.org/'}));
 assert.throws(()=>siteConfig({SITE_URL:'https://example.org/?token=a'}));
});
test('build includes real artwork, icons and static crawler metadata',async()=>{
 const destination=await mkdtemp(join(tmpdir(),'fowlcv-site-test-'));
 try{
  const site=siteConfig({SITE_URL:'https://selfhost.example/cv/'});
  await buildSite({destination,site});
  const html=await readFile(join(destination,'index.html'),'utf8');
  assert.match(html,/data-base-path="\/cv\/"/);
  assert.match(html,/rel="canonical" href="https:\/\/selfhost.example\/cv\/"/);
  assert.match(html,/property="og:image" content="https:\/\/selfhost.example\/cv\/social-preview-v2.png"/);
  const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(schema.url,site.url);
  const png=await readFile(join(destination,'social-preview-v2.png'));
  assert.match(html,new RegExp(`property="og:image:width" content="${png.readUInt32BE(16)}"`));
  assert.match(html,new RegExp(`property="og:image:height" content="${png.readUInt32BE(20)}"`));
  for(const file of ['favicon.svg','favicon.ico','icons/icon-192.png','icons/icon-512.png','robots.txt','sitemap.xml'])assert.ok((await readFile(join(destination,file))).length);
  const bundledAssets=[...html.matchAll(/(?:src|href)="(\/cv\/assets\/[^"]+\.(?:js|css))"/g)].map(match=>match[1]);
  assert.ok(bundledAssets.some(path=>path.endsWith('.js')),'build includes bundled JavaScript');
  assert.ok(bundledAssets.some(path=>path.endsWith('.css')),'build includes bundled CSS');
  for(const path of bundledAssets)assert.ok((await readFile(join(destination,path.slice('/cv/'.length)))).length);
  assert.doesNotMatch(html,/src="\.\/src\/main.js"/);
  assert.equal(JSON.parse(await readFile(join(destination,'site.webmanifest'),'utf8')).start_url,'/cv/');
 }finally{await rm(destination,{recursive:true,force:true})}
});
test('HTML metadata safely escapes script endings',async()=>{
 const html=renderSiteHTML(await readFile(new URL('../index.html',import.meta.url),'utf8'),siteConfig({SITE_TITLE:'</script><img src=x>'}));
 const text=html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
 assert.doesNotMatch(text,/<img/);assert.equal(JSON.parse(text).name,'FowlCV');
});
test('literal dollar patterns in site copy are preserved',async()=>{
 const html=renderSiteHTML(await readFile(new URL('../index.html',import.meta.url),'utf8'),siteConfig({SITE_DESCRIPTION:'Build for $& and $1'}));
 assert.match(html,/content="Build for \$&amp; and \$1"/);
});
