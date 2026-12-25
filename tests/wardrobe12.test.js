import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initial,restore} from '../room-state.js';
import {OUTFITS} from '../outfits.js';
import {isGood} from '../shop-goods.js';
test('every wardrobe outfit survives save migration',()=>{for(const [id] of OUTFITS){const s=initial(100);s.clothes=id;s.owned=['clothes:'+id].filter(isGood);assert.equal(restore(JSON.stringify(s),100).clothes,id);}});
