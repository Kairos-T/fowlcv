import test from 'node:test';
import assert from 'node:assert/strict';
import {ratingMarkup,ratingSteps,ratingValue} from '../src/ratings.js';
import {normalizeResume} from '../src/options.js';
const defaults={experience:[],education:[],visible:{},customSections:[]};
test('all graphical ratings use the chosen scale and ignore missing levels',()=>{
 for(const style of ['circles','squares','stars','bar']){
  assert.match(ratingMarkup(2/3,style,6),/aria-label="4 out of 6"/);
  assert.equal(ratingMarkup(null,style),'');
 }
 assert.equal((ratingMarkup(1,'stars',10).match(/class="rating-mark filled"/g)||[]).length,10);
 assert.equal(ratingSteps('10'),10);
 assert.equal(ratingValue('1'),null);
 assert.equal(ratingValue(0),0);
});
test('language and skill ratings survive saved document round trips',()=>{
 const input={name:'Alex',experience:[],education:[],skillFormat:'stars',skillSteps:10,skillShowLevelLabel:false,skillRatings:{Design:.8,Research:0,Unsafe:Infinity},customSections:[{type:'languages',title:'Languages',visualStyle:'squares',visualSteps:5,showLevelLabel:false,entries:[{title:'English',proficiency:'native'},{title:'Korean',proficiency:''}]}]};
 const result=normalizeResume(JSON.parse(JSON.stringify(input)),defaults);
 assert.equal(result.skillFormat,'stars');assert.equal(result.skillSteps,10);
 assert.deepEqual(result.skillRatings,{Design:.8,Research:0});
 assert.equal(result.skillShowLevelLabel,false);
 assert.equal(result.customSections[0].visualStyle,'squares');
 assert.equal(result.customSections[0].visualSteps,5);
 assert.equal(result.customSections[0].showLevelLabel,false);
 assert.equal(result.customSections[0].entries[1].proficiency,'');
});
