import test from 'node:test';
import assert from 'node:assert/strict';
import {formatInline,formattedText,markedText} from '../src/text-formatting.js';
test('inline emphasis renders while HTML remains text',()=>{
 assert.equal(formatInline('**Bold** and *italic* and ++underlined++ and ~~removed~~'),'<strong>Bold</strong> and <em>italic</em> and <u>underlined</u> and <s>removed</s>');
 assert.equal(formatInline('***Both***'),'<strong><em>Both</em></strong>');
 assert.equal(formatInline('<img src=x onerror=alert(1)>'),'&lt;img src=x onerror=alert(1)&gt;');
 assert.equal(formatInline('An *unfinished marker'),'An *unfinished marker');
});
test('paragraphs and explicit lists can coexist without double bullets',()=>{
 const html=formattedText('Introduction\n- **Built** a product\n• Shipped it\n\n1. Research\n2. Design\nClosing');
 assert.equal(html,'<p>Introduction</p><ul class="bullet-disc"><li><strong>Built</strong> a product</li><li>Shipped it</li></ul><ol start="1"><li>Research</li><li>Design</li></ol><p>Closing</p>');
 assert.equal(formattedText('First\n- Second',{bullets:true,bullet:'square'}),'<ul class="bullet-square"><li>First</li><li>Second</li></ul>');
});
test('bold stays valid across nested emphasis and multiple selected lines',()=>{
 assert.equal(formatInline('**Bold with *italic* inside**'),'<strong>Bold with <em>italic</em> inside</strong>');
 assert.equal(formatInline('*Italic with **bold** inside*'),'<em>Italic with <strong>bold</strong> inside</em>');
 const result=markedText('First\nSecond',{bold:true});
 assert.equal(result,'**First**\n**Second**');
 assert.equal(formattedText(result,{bullets:true}),'<ul class="bullet-disc"><li><strong>First</strong></li><li><strong>Second</strong></li></ul>');
});
test('native bold selections tolerate spaces and line breaks',()=>{
 assert.equal(markedText('bold ',{bold:true}),'**bold** ');
 assert.equal(markedText(' first\nsecond ',{bold:true}),' **first**\n**second** ');
 assert.equal(formatInline('**bold **normal'),'<strong>bold </strong>normal');
 assert.equal(formatInline('** bold **'),'<strong> bold </strong>');
 assert.equal(formattedText(markedText('first\nsecond',{bold:true})),'<p><strong>first</strong></p><p><strong>second</strong></p>');
});
test('explicit paragraph formatting overrides legacy implicit bullets',()=>{
 assert.equal(formattedText('One\nTwo',{bullets:true,format:'explicit'}),'<p>One</p><p>Two</p>');
 assert.equal(formattedText('- One\n- Two',{bullets:true,format:'explicit'}),'<ul class="bullet-disc"><li>One</li><li>Two</li></ul>');
});
test('inline links render only safe destinations and preserve emphasis',async()=>{
 const {safeInlineUrl}=await import('../src/text-formatting.js');
 assert.equal(safeInlineUrl('example.com'),'https://example.com/');
 assert.equal(safeInlineUrl('user@example.com'),'mailto:user@example.com');
 for(const value of ['javascript:alert(1)','data:text/html,test','https://user:secret@example.com','mailto:a@example.com%0d%0abcc:other@example.com'])assert.equal(safeInlineUrl(value),'');
 assert.equal(formatInline('[**Project**](https://example.com)'),'<a href="https://example.com/" target="_blank" rel="noopener noreferrer"><strong>Project</strong></a>');
 assert.equal(formatInline('[Text](javascript:bad)'),'Text');
});
