import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initial,restore} from '../room-state.js';
import {OUTFITS,SLOTS,PICTURES,SHEET,wearable} from '../outfits.js';
import {MEALS,menuFor} from '../daily-life-state.js';
import {findPath,SPOTS} from '../house-layout.js';
import {VIEWS,nextView} from '../house-shell.js';
import {isGood} from '../shop-goods.js';

const back=s=>restore(JSON.stringify(s),100);
test('everything she can put on is still on her after coming back',()=>{for(const [slot,{items}]of Object.entries(SLOTS))for(const [id]of items){const s=initial(100);s.owned=[slot+':'+id].filter(isGood);if(slot==='hat')s.hat=id;else s.wear[slot]=id;const r=back(s);assert.equal(slot==='hat'?r.hat:r.wear[slot],id);}});
test('something she does not own is left off, and an old save without any of it opens',()=>{const s=initial(100);s.hat='crown';s.wear={ears:'__proto__',neck:'scarf',face:7,bag:null};const r=back(s);assert.equal(r.hat,'none');assert.deepEqual(r.wear,{ears:'none',neck:'scarf',face:'none',bag:'none',feet:'none',hands:'none'});const old=initial(100);delete old.wear;assert.deepEqual(back(old).wear,initial(100).wear);assert.equal(wearable('hat','none'),false);});
test('every outfit and every thing to wear has its own picture on the sheet',async()=>{assert.equal(new Set(PICTURES).size,PICTURES.length);assert.equal(PICTURES.length,OUTFITS.length+Object.values(SLOTS).reduce((n,s)=>n+s.items.length,0));
 const b=await readFile(new URL('../assets/dress-pictures.webp',import.meta.url));assert.equal(b.toString('latin1',8,12),'WEBP');
 // The sheet was made for this many pictures: add something to wear and it has to be taken again.
 const kind=b.toString('latin1',12,16),[w,h]=kind==='VP8X'?[b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1]:[b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];
 assert.equal(h/(w/SHEET.cols),Math.ceil(PICTURES.length/SHEET.cols));});
test('the walls come back the way they were left, and go round all three ways',()=>{assert.equal(initial(100).view,'low');for(const {id}of VIEWS){const s=initial(100);s.view=id;assert.equal(back(s).view,id);}const s=initial(100);s.view='sky';assert.equal(back(s).view,'low');let at='low';const seen=new Set();for(let i=0;i<3;i++){seen.add(at);at=nextView(at).id??nextView(at);}assert.equal(seen.size,3);assert.equal(at,'low');});
test('she can walk to every place in the new rooms',()=>{for(const [name,{anchor}]of Object.entries(SPOTS))assert.ok(findPath({x:0,z:1},anchor),name);});
test('every meal has a dish drawn for it',async()=>{const food=await readFile(new URL('../food.js',import.meta.url),'utf8');for(const {id}of Array.isArray(MEALS)?MEALS:Object.values(MEALS))assert.match(food,new RegExp(`\\b${id}\\b`),id);});
test('no breakfast, lunch or dinner is the same twice in a week',()=>{for(const minute of [7*60,12*60,18*60]){const week=Array.from({length:7},(_,i)=>{const s=initial(100);s.day=5+i;s.minute=minute;s.daily.cookingXP=75;return menuFor(s).id;});assert.equal(new Set(week).size,7,week.join());}});
test('the dishes have their pictures on a sheet, one for each',async()=>{const {DISH_SHEET}=await import('../cook-menu.js');const b=await readFile(new URL('../assets/dish-pictures.webp',import.meta.url)),kind=b.toString('latin1',12,16),[w,h]=kind==='VP8X'?[b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1]:[b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];assert.equal(h/(w/DISH_SHEET.cols),Math.ceil(MEALS.length/DISH_SHEET.cols));});
