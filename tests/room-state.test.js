import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initial,restore,advance,chooseItem,finishCookies} from '../room-state.js';
test('every gift for the house is hers to choose, and the lamp turns off again',()=>{const s=initial();assert(chooseItem(s,'sage'));assert(chooseItem(s,'rose'));assert.equal(s.hat,'rose');assert(chooseItem(s,'lamp'));assert(s.lamp);assert(chooseItem(s,'lamp'));assert(!s.lamp);assert(!chooseItem(s,'unknown'));});
test('save restores equipped items, sleep and bounded offline needs',()=>{const s=initial(1000);chooseItem(s,'sage');s.sleeping=true;s.energy=20;const r=restore(JSON.stringify(s),1000+86400000);assert.equal(r.hat,'sage');assert.equal(r.energy,100);assert.equal(r.food,15);assert.equal(r.sleeping,true);});
test('malformed data cannot equip things that do not exist',()=>{assert.equal(restore('not-json',100).food,78);const s=restore('{"version":1,"hat":"crown","rug":"lava","energy":200}',100);assert.equal(s.hat,'none');assert.equal(s.rug,'sage');assert.equal(s.energy,100);});
test('the cookie game keeps the best score and says when it is beaten',()=>{const s=initial();assert(finishCookies(s,8));assert.equal(s.best,8);assert(!finishCookies(s,5));assert.equal(s.best,8);assert(finishCookies(s,40));assert.equal(s.best,40);});
test('sleep regenerates and awake time gently decays needs',()=>{const s=initial();advance(s,20);assert(s.energy<82);s.sleeping=true;advance(s,30);assert.equal(s.energy,100);});
