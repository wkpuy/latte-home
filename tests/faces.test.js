import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initial} from '../room-state.js';
import {EMOTIONS,feel,feeling} from '../daily-life-state.js';
import {faceFor,SMILE_EVERY} from '../face-state.js';
const read=f=>readFile(new URL('../'+f,import.meta.url),'utf8');
const mood=id=>({id,...EMOTIONS[id]}),over=(m,task)=>new Set(Array.from({length:SMILE_EVERY*4},(_,i)=>faceFor(m,task,i/4)));
test('every feeling has a face of its own, and her head knows how to make it',async()=>{
 const faces=Object.values(EMOTIONS).map(e=>e.face);assert.equal(new Set(faces).size,faces.length);
 const look=await read('latte-world-look.js'),main=await read('main.js');
 for(const f of faces.filter(Boolean)){if(f!=='Happy')assert.match(look,new RegExp(`\\n ${f}:\\{`),f);assert.ok(main.includes(`['${f}',`),f);}
});
test('a pleasant feeling comes and goes, an unhappy one stays',async()=>{
 for(const id of ['happy','laugh','love','fascinated','greed'])assert.deepEqual(over(mood(id),null),new Set([EMOTIONS[id].face,'']));
 assert.deepEqual(over(mood('sulk'),null),new Set(['Sulk','Peek']),'งอนแล้วแอบมอง');assert.match(await read('latte-world-look.js'),/\n Peek:\{/);
 for(const id of ['angry','furious','regret','crying','sad'])assert.deepEqual(over(mood(id),null),new Set([EMOTIONS[id].face]));
});
test('what she is doing shows on her face, not only how the day has been',()=>{
 const doing=more=>({phase:'doing',duration:14,mode:'Idle',...more});
 assert.deepEqual(over(mood('happy'),doing({emotion:'Talk'})),new Set(['Talk']));
 assert.equal(faceFor(mood('happy'),doing({id:'chat',emotion:'Talk',remaining:1}),0),'Laugh','คุยกับเพื่อนแล้วจบด้วยเสียงหัวเราะ');
 assert.equal(faceFor(mood('sad'),doing({id:'chat',emotion:'Talk',remaining:1}),0),'Talk','เศร้าอยู่ไม่ฝืนหัวเราะ');
 assert.deepEqual(over(mood('laugh'),doing({emotion:'Laugh'})),new Set(['Laugh','']),'อ่านหนังสืออยู่ไม่หัวเราะค้าง');
 assert.deepEqual(over(mood('love'),doing({mode:'Sleep'})),new Set(['']),'หลับแล้วไม่มีหัวใจลอย');
 assert.deepEqual(over(mood('crying'),doing({id:'home-nap',emotion:''})),new Set(['']),'งีบแล้วไม่ร้องไห้');
 assert.deepEqual(over(mood('crying'),doing({id:'dining'})),new Set(['']));
 assert.deepEqual(over(mood('greed'),doing({id:'emotion'})),new Set(['Greed']));
 assert.deepEqual(over(mood('happy'),doing({duration:4,emotion:'Happy'})),new Set(['Happy']));
});
test('left alone too long she sulks, and a pat on the head makes up',()=>{
 const s=initial(100);Object.assign(s,{social:30,food:80,energy:80,joy:80});s.daily.emotion=null;assert.equal(feeling(s).id,'sulk');
 feel(s,'love');assert.equal(feeling(s).id,'love');
 s.daily.emotion=null;s.social=60;assert(['happy','calm'].includes(feeling(s).id));
});
test('blinks and words run on a clock that posed scenes cannot restart',async()=>{
 const main=await read('main.js');assert.match(main,/const blink=[^;]*simulationTime/);assert.match(main,/expressiveMouth\.update\(mouthKind,simulationTime\)/);
});
