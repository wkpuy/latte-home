import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {newTune,bar,BARS,ROADS,moodOf} from '../soft-music.js';import {initialLiving,restoreLiving} from '../living-state.js';
const read=f=>readFile(new URL('../'+f,import.meta.url),'utf8');
test('one hears her world without looking for a switch, and a choice of silence is kept',()=>{
 assert.equal(initialLiving().audio.enabled,true);
 assert.equal(restoreLiving({audio:{enabled:false,music:.18,effects:.45}}).audio.enabled,true,'ปิดเพราะไม่เคยแตะ ไม่ใช่เพราะเลือก');
 const off=restoreLiving({audio:{chosen:true,enabled:false,music:.2,effects:.3}}).audio;assert.deepEqual([off.enabled,off.music,off.chosen],[false,.2,true]);
});
test('every tune is whole: each bar has a bass and chords, no two tunes alike, and it ends at home',()=>{
 for(let i=0;i<40;i++){const t=newTune();assert(ROADS.some(r=>r.every((c,k)=>c===t.road[k])));for(let n=0;n<BARS;n++){const v=bar(t,n,moodOf(i%24));assert(v.some(x=>x.kind==='bass')&&v.filter(x=>x.kind==='pad').length===4);for(const x of v)assert(x.at>=0&&x.at<4&&x.semi>=-30&&x.semi<=26&&x.vol<=.35);}assert(bar(t,BARS-1,moodOf(9)).some(x=>x.semi===12));}
 assert.notDeepEqual(newTune(),newTune());assert(moodOf(23).beat>moodOf(10).beat,'กลางคืนช้ากว่ากลางวัน');
});
test('sound may begin with any kind of touch, again and again',async()=>{const a=await read('living-audio.js');assert(!/once:true/.test(a));for(const k of ['pointerup','touchend','click'])assert(a.includes("'"+k+"'"));});
test('what a scene adds to a bone does not stay for the next frame',async()=>{const m=await read('main.js');assert(/backToClip\(\);mixer\.update\(dt\*speed\);keepClip\(\);/.test(m));});
test('time runs faster by a button, in small steps, and a new visit begins at the usual pace',async()=>{const g=await read('home-game.js'),m=await read('main.js'),p=await read('index.html');assert(p.includes('id="time-pace"'));assert(/let pace=1/.test(g)&&!/s\.pace/.test(g));assert(/Math\.ceil\(all\/STEP/.test(m));});
test('the find button always finds her',async()=>{const g=await read('home-game.js');assert(/\$\('camera-home'\)\.onclick=\(\)=>findHer\(\);/.test(g));});
