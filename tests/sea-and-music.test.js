import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,restore} from '../room-state.js';
import {START,SHOPS,CINEMA,MUSIC,KARAOKE,findPath,walkable,roomAt} from '../house-layout.js';
import {PLACES_TO_PLAY,STAGE} from '../music-data.js';
import {INSTRUMENTS,PIECES,SONGS,HOURS,LEAD,INTRO,long,playedAt,strokes,slip,sungAt,songTime,lessonTime,points,wantsMusic,wantsKaraoke,practisedNow,sangNow} from '../music-state.js';
import {SEA_SPOTS,SEA_STOP,CHAIRS,atSea} from '../sea-data.js';
import {ACTS,actBlock,seaSwimAt,feetAt,nextAct,wantsSea,staysAtSea,buildCastle,findShells,shellCount} from '../sea-state.js';
import {skillOf,grow,practised} from '../growth-state.js';
import {offRoad} from '../road-data.js';
const at=(o={})=>Object.assign(initial(100),{day:4,minute:840,energy:90,food:90,joy:80},o);

test('the beach is a place of its own: every spot on it can be walked to from the taxi, and none from the village',()=>{
 const stop=SEA_STOP.at;assert.ok(atSea(stop)&&walkable(stop));
 for(const [id,p]of Object.entries(SEA_SPOTS)){const a=p.anchor??p;assert.ok(walkable(a),id);assert.ok(findPath(stop,a),'to '+id);assert.ok(findPath(a,stop),'back from '+id);assert.equal(findPath(START,a),null,id+' is only reached by car');}
 assert.equal(CHAIRS.length,2);});

test('into the water and out again without a jump, and never under it',()=>{
 let was=null;for(let t=0;t<=ACTS.swim.seconds;t+=.05){const p=seaSwimAt(t);assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.z));if(was)assert.ok(Math.hypot(p.x-was.x,p.z-was.z)<.16,`a jump at ${t.toFixed(2)}`);was=p;}});

test('a wet day keeps her out of the sea, but not from her supper; and when it is dark nobody swims',()=>{
 const wet=at({day:5}),dark=at({minute:1230});assert.ok(actBlock(wet,'swim'));assert.ok(!actBlock(wet,'eat'));assert.ok(actBlock(dark,'swim'));assert.ok(!actBlock(at(),'swim'));});

test('a day at the sea comes to an end by itself, and it is not every day',()=>{
 const s=at({minute:600});s.home.sea.came=s.day;let n=0,id;while((id=nextAct(s,()=>.5))&&n<40){n++;s.living.memories.push({kind:'sea',ref:'sea-'+id,day:s.day,minute:s.minute,text:''});s.minute+=8;}assert.ok(n>2&&n<20,`${n} things`);
 let trips=0;for(let d=1;d<=60;d++){const q=at({day:d,minute:600});q.living.memories=[];if(wantsSea(q))trips++;}assert.ok(trips<45);});

test('what she built and found is still there tomorrow, and a broken save does no harm',()=>{
 const s=at();buildCastle(s);findShells(s);const r=restore(JSON.stringify(s),100);assert.deepEqual(r.home.sea,s.home.sea);assert.ok(shellCount(r)>0);
 const bad=JSON.parse(JSON.stringify(s));bad.home.sea={castle:'x',shells:[1],came:null};const q=restore(JSON.stringify(bad),100);assert.ok(Number.isFinite(q.home.sea.castle));assert.equal(staysAtSea(at({day:9})),false);});

test('the two music shops stand clear of the road, and every instrument and the stage can be reached',()=>{
 for(const r of [MUSIC,KARAOKE]){assert.ok(SHOPS.some(o=>o.id===r.id));for(const x of [r.x0,r.x1])for(const z of [r.z0,r.z1,r.front])assert.ok(offRoad(x,z)>1.35,`${r.id} ${x},${z}`);assert.equal(roomAt(r.anchor),r.name);}
 assert.ok(KARAOKE.x1<MUSIC.x0&&CINEMA.x1<KARAOKE.x0);
 for(const [id,p]of [...Object.entries(PLACES_TO_PLAY).map(([k,v])=>[k,v.anchor]),['duet',STAGE.friend],['sofa',STAGE.sofa.way]]){assert.ok(walkable(p),id);assert.ok(findPath(START,p),id);assert.ok(findPath(p,START),id);}
 assert.deepEqual(Object.keys(PLACES_TO_PLAY).sort(),Object.keys(INSTRUMENTS).sort());for(const o of Object.values(INSTRUMENTS))assert.ok(INSTRUMENTS[o.with]);});

test('every tune fills its bars, from the first beat to the last',()=>{
 for(const p of PIECES){assert.equal(long(p.notes),32,p.id);assert.equal(p.chords.length,4);assert.ok(!playedAt(p,LEAD-.1).on&&playedAt(p,LEAD+.01).on&&!playedAt(p,lessonTime(p)-.5).on);for(let t=LEAD;t<LEAD+63*p.beat;t+=.07){const b=playedAt(p,t);assert.ok(b.note&&b.since>=0&&b.since<b.note.len+1e-9);assert.ok(Number.isFinite(b.chord));}}
 for(const s of SONGS){for(const n of s.notes)assert.equal(long(n),8,s.id);assert.ok(s.lines.length>=8&&songTime(s)<45);assert.equal(sungAt(s,INTRO+.01).line,0);assert.equal(sungAt(s,songTime(s)-.1).part,'end');for(let t=INTRO;t<songTime(s);t+=.09)assert.ok(sungAt(s,t).part==='end'||sungAt(s,t).note);}
 for(let b=0;b<64;b++)for(const side of ['L','R']){const h=strokes(b)[side];assert.ok(h===null||['snare','hat','tom1','tom2','floor','crash'].includes(h));}});

test('she plays fewer wrong notes the more she practises, and it counts as the skill it is',()=>{
 const wrong=stage=>{let n=0;for(let seed=0;seed<60;seed++)for(let i=0;i<20;i++)if(slip(stage,seed,0,i))n++;return n;};assert.ok(wrong(0)>wrong(2)&&wrong(2)>wrong(4)&&wrong(5)===0);
 for(const id of Object.keys(INSTRUMENTS)){const task={id:'music-'+id,play:id};assert.equal(skillOf(task),id);const s=at();grow(s,task);assert.equal(practised(s,id),1);}assert.equal(skillOf({id:'karaoke-sing'}),'sing');
 for(let i=0;i<50;i++){const n=points(at());assert.ok(n>=80&&n<=100);}});

test('she goes to play or sing now and then of herself, never at night, ill or two days running',()=>{
 let m=0,k=0;for(let d=1;d<=300;d++){if(wantsMusic(at({day:d})))m++;if(wantsKaraoke(at({day:d,minute:1100})))k++;}assert.ok(m>5&&m<70,`${m}`);assert.ok(k>8&&k<90,`${k}`);
 const yes=()=>0;assert.ok(wantsMusic(at(),yes));assert.ok(wantsKaraoke(at({minute:1100}),yes));assert.equal(wantsMusic(at({minute:HOURS.music[1]+5}),yes),'');assert.equal(wantsKaraoke(at({minute:1400}),yes),null);
 const s=at();practisedNow(s,'piano',PIECES[0]);assert.equal(wantsMusic(s,yes),'');s.minute=1100;sangNow(s,SONGS[0],90);assert.equal(wantsKaraoke(s,yes),null);});
