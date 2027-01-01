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
