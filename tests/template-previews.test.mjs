import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { templates } from '../src/options.js';
import { getTemplatePreviewAsset, templatePreviewManifest } from '../src/template-previews.js';
import { assertTemplatePreviewsFresh } from '../scripts/template-preview-fingerprint.mjs';

test('every template has current, bundled A4 and Letter example thumbnails',async()=>{
  const manifest=await assertTemplatePreviewsFresh();
  assert.deepEqual(templatePreviewManifest,manifest);
  assert.equal(Object.keys(manifest.templates).length,templates.length);
  for(const [id] of templates)for(const paper of ['A4','Letter']){
    const asset=getTemplatePreviewAsset(id,paper,'/fowlcv/');
    assert.ok(asset.src.startsWith('/fowlcv/template-previews/'));
    assert.ok(Number.isInteger(asset.pages)&&asset.pages>=1);
    assert.equal(asset.width,480);
    assert.equal(asset.height,Math.round(480*(paper==='A4'?842/595:792/612)));
    const image=await readFile(new URL(`../public/template-previews/${asset.file}`,import.meta.url));
    assert.equal(image.readUInt16BE(0),0xffd8,'JPEG signature');
  }
});

test('thumbnail URLs support self-hosted base paths and reject unknown choices',()=>{
  const root=getTemplatePreviewAsset('minimal','A4');
  const nested=getTemplatePreviewAsset('minimal','A4','/resumes');
  assert.equal(nested.src,`/resumes${root.src}`);
  assert.equal(getTemplatePreviewAsset('unknown','A4'),null);
  assert.equal(getTemplatePreviewAsset('__proto__','A4'),null);
  assert.equal(getTemplatePreviewAsset('minimal','toString'),null);
  assert.equal(getTemplatePreviewAsset('minimal','Unknown'),null);
});
