import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initial,restore} from '../room-state.js';
import {feel,feeling,spirits,mealTime,LASTS,THEN,EMOTIONS} from '../daily-life-state.js';
import {afterwards,wants,hourMove} from '../everyday-moods.js';
import {grow,skills,slips,skillOf} from '../growth-state.js';
import {remember} from '../living-state.js';
const read=f=>readFile(new URL('../'+f,import.meta.url),'utf8');
const day=more=>Object.assign(initial(100),{food:80,energy:80,hygiene:80,social:80,joy:60,minute:720},more);
const dayOf=(low,high,more)=>{const s=day(more);while(spirits(s)<low||spirits(s)>=high)s.day++;return s;};
test('nobody picks a feeling or a pose for her: there is no button for either',async()=>{
 const page=await read('index.html'),ui=await read('life-ui.js'),game=await read('home-game.js');
 for(const e of Object.values(EMOTIONS))assert(!page.includes('>'+e.name+'<'));assert(!/EMOTIONS|MOVES/.test(ui));
 for(const call of game.match(/label:[^}]*run:[^}]*/g))assert(!/play\(|moment\(|feel\(/.test(call),call);
 assert((page.match(/<nav class="tools"[\s\S]*?<\/nav>/)[0].match(/<button/g)).length<=3,'ปุ่มบนจอไม่งอกกลับมา');
 assert.equal(page.match(/<div class="aside">.*?<\/div>/)[0].match(/<button/g).length,1,'ข้างนาฬิกามีแค่ปุ่มเร่งเวลา');
 assert(page.indexOf('id="start-show"')>page.indexOf('id="home-page"'),'โหมดโชว์อยู่ในหน้าบ้าน');
});
test('an ordinary day is mostly calm, and the state she is in colours it',()=>{
 assert.equal(feeling(dayOf(.4,.88)).id,'calm');assert.equal(feeling(dayOf(0,.4,{joy:80})).id,'happy');assert.equal(feeling(dayOf(.88,1)).id,'bored');const seen=[];for(let d=1;d<60;d++)seen.push(feeling(day({day:d,joy:95})).id);assert(seen.filter(m=>m==='calm').length>seen.length*.3,'วันธรรมดาต้องมีมากพอ');
 for(const [h,on]of [[8,1],[10.5,0],[12.5,1],[15,0],[18.5,1],[21,0]])assert.equal(mealTime({minute:h*60}),!!on);
 assert.equal(feeling(day({joy:40})).id,'bored');
 assert.equal(feeling(day({energy:34})).id,'sleepy');assert.equal(feeling(day({minute:1320})).id,'sleepy');assert.equal(feeling(day({food:28})).id,'angry');
});
test('strong feelings wear down through a quieter one before they are gone',()=>{
 for(const [id,[next,minutes]]of Object.entries(THEN)){const s=day();feel(s,id);assert.equal(feeling(s).id,id);s.minute+=LASTS[id]+1;assert.equal(feeling(s).id,next,id);s.minute+=minutes;assert(['calm','bored'].includes(feeling(s).id));}
});
test('the same afternoon does not always leave her feeling the same',()=>{
 const seen=new Set();for(let i=0;i<40;i++){const s=day(),m=afterwards(s,{id:'hobby-read'},(()=>{let k=0;return ()=>k++?.5:i/40;})());seen.add(m?.id??'');}
 for(const id of ['','fascinated','laugh','sad'])assert(seen.has(id),id);
});
test('a small pleasure does not switch off a sad mood, a pat on the head does',()=>{
 const s=day();feel(s,'sad');assert.equal(afterwards(s,{id:'shower'},()=>.5),null);assert.equal(feeling(s).id,'sad');
 assert.equal(afterwards(s,{id:'pet'}).id,'love');for(let i=0;i<3;i++)afterwards(s,{id:'pet'});assert.equal(feeling(s).id,'laugh','ลูบรัว ๆ แล้วจั๊กจี้');
});
test('losing one fish is a pity, losing three is too much',()=>{
 const s=day(),miss=()=>{s.minute+=5;remember(s,'fish-miss','ปลาหลุด');feel(s,'regret');return afterwards(s,{id:'fishing'}).id;};
 assert.deepEqual([miss(),miss(),miss()],['regret','angry','furious']);
});
test('she only wants what she can do now: no ball in the rain, no visits at night',()=>{
 const s=day({joy:40});s.day=5;assert(!wants(s).some(w=>w.dry));s.day=1;assert(wants(s).some(w=>w.id==='ball'));
 feel(s,'sad');s.minute=1400;assert(!wants(s).some(w=>w.kind==='friend'));s.daily.emotion=null;s.minute=1200;s.joy=60;assert.equal(hourMove(s,()=>0).id,'hula');s.minute=480;assert.equal(hourMove(s,()=>0).id,'exercise');
 remember(s,'move','ออกกำลังกาย','exercise');assert.equal(hourMove(s,()=>0),null,'วันละครั้งพอ');
});
test('she gets better by doing, remembers her firsts, and slips less and less',()=>{
 const s=day();assert.equal(skills(s).length,0);assert.match(grow(s,{id:'hobby-draw'}),/ครั้งแรก/);assert.equal(grow(s,{id:'hobby-draw'}),'');
 assert.equal(s.living.firsts.length,1);let news='';for(let i=0;i<8;i++)news=grow(s,{id:'hobby-draw'})||news;assert.match(news,/คล่อง/);assert.equal(skills(s)[0].stage,3);
 assert(slips(s,'rope',()=>.4));for(let i=0;i<30;i++)grow(s,{id:'move-rope'});assert(!slips(s,'rope',()=>.4));
 const r=restore(JSON.stringify(s),100);assert.deepEqual(r.living.practice,s.living.practice);assert.deepEqual(r.living.firsts,s.living.firsts);
 assert.deepEqual(restore(JSON.stringify({...s,living:{...s.living,practice:{'<b>':9,draw:-4},firsts:[{day:'x'},null]}}),100).living.practice,{draw:0});
 assert.equal(skillOf({id:'counter',recipe:'cookie'}),'bake');assert.equal(skillOf({id:'counter'}),'cook');assert.equal(skillOf({id:'sofa'}),'');
});
