import test from 'node:test';
import assert from 'node:assert/strict';
import {keepChickInBounds,stepChick} from '../src/chick-companion.js';
test('the chick stays inside the Information viewport after pointer moves and resize',()=>{
 assert.deepEqual(keepChickInBounds({x:-500,y:900},390,600),{x:28,y:512});
 assert.deepEqual(keepChickInBounds({x:2000,y:-100},390,600),{x:362,y:30});
 assert.deepEqual(keepChickInBounds({x:100,y:100},40,40),{x:20,y:20});
});
test('movement never overshoots food or leaps after a background pause',()=>{
 assert.deepEqual(stepChick({x:0,y:0},{x:3,y:4},.05),{x:3,y:4});
 const position=stepChick({x:0,y:0},{x:1000,y:0},20);
 assert.equal(position.x,9.5);assert.equal(position.y,0);
 assert.deepEqual(stepChick({x:10,y:20},{x:10,y:20},.016),{x:10,y:20});
});
