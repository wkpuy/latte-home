import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {newTune,bar,BARS,ROADS,moodOf} from '../soft-music.js';import {createAmbience,HEARD} from '../ambience.js';import {initialLiving,restoreLiving} from '../living-state.js';
const read=f=>readFile(new URL('../'+f,import.meta.url),'utf8');
test('one hears her world without looking for a switch, and a choice of silence is kept',()=>{
 assert.equal(initialLiving().audio.enabled,true);
 assert.equal(restoreLiving({audio:{enabled:false,music:.18,effects:.45}}).audio.enabled,true,'ปิดเพราะไม่เคยแตะ ไม่ใช่เพราะเลือก');
 const off=restoreLiving({audio:{chosen:true,enabled:false,music:.2,effects:.3}}).audio;assert.deepEqual([off.enabled,off.music,off.chosen],[false,.2,true]);
});
test('most of the time one hears nothing: a bird now and then, people hardly ever, crickets and a gecko only after dark',()=>{
 let seed=7;const random=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const listen=(where,seconds=7200)=>{const a=createAmbience(random),n={};let sound=0,last='',rest=0;for(let t=0;t<seconds;t+=.25){const k=a.step(t,where);if(k){n[k]=(n[k]??0)+1;sound+=HEARD[k].lasts;}}return {n,share:sound/seconds};};
 const day=listen({place:'home',hour:14,light:1}),night=listen({place:'home',hour:23,light:0}),town=listen({place:'town',hour:14,light:1,outside:true}),wet=listen({place:'home',hour:14,light:.8,rain:1});
 assert(day.share<.12,'กลางวันที่บ้านเงียบเกือบตลอด '+day.share);assert(night.share<.3);assert(town.share<.3);
 assert(day.n.bird>100&&day.n.crow>20&&day.n.people>15&&day.n.people<90);assert(!day.n.cricket&&!day.n.gecko);assert(night.n.cricket&&night.n.gecko&&!night.n.bird&&!night.n.people);assert(town.n.people>day.n.people*2);assert(!wet.n.bird&&!wet.n.people);
 assert(listen({place:'home',hour:6,light:.4}).n.rooster>0);
});
test('music only while she listens or dances, and the sound can be put out from the house page',async()=>{const a=await read('living-audio.js'),p=await read('index.html');assert(/plays=\/\^\(hobby-listen\|move-dance\)\$\//.test(a));assert(/if\(listening\)tunes\.play/.test(a));assert(p.includes('id="go-sound"')&&p.includes('id="sound-toggle"'));});
test('every tune is whole: each bar has a bass and chords, no two tunes alike, and it ends at home',()=>{
 for(let i=0;i<40;i++){const t=newTune();assert(ROADS.some(r=>r.every((c,k)=>c===t.road[k])));for(let n=0;n<BARS;n++){const v=bar(t,n,moodOf(i%24));assert(v.some(x=>x.kind==='bass')&&v.filter(x=>x.kind==='pad').length===4);for(const x of v)assert(x.at>=0&&x.at<4&&x.semi>=-30&&x.semi<=26&&x.vol<=.35);}assert(bar(t,BARS-1,moodOf(9)).some(x=>x.semi===12));}
 assert.notDeepEqual(newTune(),newTune());assert(moodOf(23).beat>moodOf(10).beat,'กลางคืนช้ากว่ากลางวัน');
});
test('sound may begin with any kind of touch, again and again',async()=>{const a=await read('living-audio.js');assert(!/once:true/.test(a));for(const k of ['pointerup','touchend','click'])assert(a.includes("'"+k+"'"));});
test('what a scene adds to a bone does not stay for the next frame',async()=>{const m=await read('main.js');assert(/backToClip\(\);mixer\.update\(dt\*speed\);keepClip\(\);/.test(m));});
test('time runs faster by a button, in small steps, and a new visit begins at the usual pace',async()=>{const g=await read('home-game.js'),m=await read('main.js'),p=await read('index.html');assert(p.includes('id="time-pace"'));assert(/PACES=\[1,3,10,20\]/.test(g));assert(/let pace=1/.test(g)&&!/s\.pace/.test(g));assert(/Math\.ceil\(all\/STEP/.test(m));});
test('she walks without a sound',async()=>{const a=await read('living-audio.js');assert(!/walking|lastStep/.test(a));});
test('a pose taken by hand is known to the clips, so that no hips of somebody sitting come along on a walk',async()=>{const m=await read('main.js');assert(/samplePose=[^\n]*mixer\.update\(0\);keepClip\(\);/.test(m));});
test('the find button always finds her',async()=>{const g=await read('home-game.js');assert(/\$\('camera-home'\)\.onclick=\(\)=>findHer\(\);/.test(g));});
