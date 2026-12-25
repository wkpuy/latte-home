import {remember,pickFresh,didRecently} from './living-state.js?v=look33';
import {setupHomeLife} from './home-life-play.js?v=look33';
import {radialMenu} from './radial-menu.js?v=look33';
import {setupLiving} from './living-play.js?v=look33';
import {setupLivingCamera} from './living-camera.js?v=look33';
import {setupShowMode} from './show-mode.js?v=look33';
import {setupDailyLife} from './daily-life-play.js?v=look33';
import {feeling,mealTime} from './daily-life-state.js?v=look33';
import {faceFor,UNHAPPY} from './face-state.js?v=look33';
import {OUTFITS} from './outfits.js?v=look33';
import {setupFurniture} from './furniture-play.js?v=look33';
import {scheduledNeed} from './life-state.js?v=look33';
import {afterwards,wants,hourMove} from './everyday-moods.js?v=look33';
import {furLook,nowOf} from './fur-state.js?v=look33';
import {grow,slips} from './growth-state.js?v=look33';
import {setupLifeUI} from './life-ui.js?v=look33';
import {weatherFor,sunPhase,skyMood} from './weather-state.js?v=look33';
import {overhear} from './town-life-state.js?v=look33';
import {setupBistro} from './bistro-play.js?v=look33';
import {setupCare} from './care-play.js?v=look33';
import {setupEateries} from './eatery-play.js?v=look33';
import {setupTableFriend} from './table-friend.js?v=look33';
import {createShopLife} from './shop-life.js?v=look33';
import {setupFarm} from './farm-play.js?v=look33';
import './main.js?v=look33';
import * as T from 'three';
import {initial,restore,advance,syncClock,CLOCK_RATE,SAVE_KEY,CROPS,applyEffects,plant,water,harvest} from './room-state.js?v=look33';
import {favorite} from './home-life-state.js?v=look33';
import {TOWN,NEIGHBORS,inTown} from './town-data.js?v=look33';
import {MOVES,moveSpot} from './moves-state.js?v=look33';
import {createPlayMoves} from './play-moves.js?v=look33';
import {FIXTURES,BASE_FIXTURES,HOME_LAYOUT,PLOTS,SPOTS,setFurnitureAngles,setFurnitureLayout,walkable,findPath,roomAt,roomOf,onStreet} from './house-layout.js?v=look33';
import {wearing,outfitFor,extrasFor,freshOutfit,changeName} from './dress-sense.js?v=look33';
import {setupDressing} from './dressing.js?v=look33';
import {setupClearView} from './clear-view.js?v=look33';
import {setupShopLight} from './shop-light.js?v=look33';
import {setupWearShops} from './wear-play.js?v=look33';
import {VIEWS,nextView} from './house-shell.js?v=look33';
import {createHouse} from './house-scene.js?v=look33';
import {createActivityMotion} from './activity-motion.js?v=look33';
import {createPool} from './pool-scene.js?v=look33';
import {createFestival} from './festival-scene.js?v=look33';
import {setupFestival} from './festival-play.js?v=look33';
import {setupVisit} from './visit-play.js?v=look33';
import {setupAlbum} from './album.js?v=look33';
import {setupChores} from './mess-play.js?v=look33';
import {setupPool} from './pool-play.js?v=look33';
import {createTown} from './town-scene.js?v=look33';
import {setupTownPlay} from './town-play.js?v=look33';
const $=id=>document.getElementById(id),d=window.latteDemo;
if(!d)throw new Error('Latte could not load');
let s;try{s=restore(localStorage.getItem(SAVE_KEY),Date.now(),{realTime:true});}catch{s=initial();}syncClock(s);
const asSaved=Object.fromEntries(FIXTURES.map(f=>[f.id,{...(s.furniture?.[f.id]??{}),angle:s.rotations[f.id]??s.furniture?.[f.id]?.angle??0}]));
// If the way she has arranged her home leaves no room for these where they stand now, they go back to where they were.
const asBefore=Object.fromEntries(Object.keys(HOME_LAYOUT).map(id=>[id,{x:0,z:0,angle:0}]));
// Should that not do either, one thing at a time goes back to its place, so that the rest stays the way she left it.
const settle=()=>{const kept={...asSaved};for(const f of FIXTURES){kept[f.id]=HOME_LAYOUT[f.id]??asBefore[f.id]??{x:0,z:0,angle:0};if(setFurnitureLayout(kept,s.position))return true;}return false;};
if(!setFurnitureLayout(asSaved,s.position)&&!setFurnitureLayout({...asSaved,...asBefore},s.position)&&!settle()){s.rotations={};s.furniture={};if(!setFurnitureLayout(HOME_LAYOUT,s.position))setFurnitureAngles({});}
s.furniture=Object.fromEntries(FIXTURES.map(f=>{const b=BASE_FIXTURES.find(x=>x.id===f.id);return [f.id,{x:f.x-b.x,z:f.z-b.z,angle:(f.angle??0)*180/Math.PI}]}));
const house=createHouse(d),actor=new T.Group();d.scene.add(actor);actor.add(d.root);actor.position.set(s.position.x,0,s.position.z);
const motion=createActivityMotion(d,house,actor);
const pool=createPool(d,house,actor),season=createFestival(d,house,actor),town=createTown(house);let townPlay,farm,furniture,daily,living,homeLife,show,ui;
let task=null,manualUntil=Date.now()+18000,nextAuto=Date.now()+18000,bubbleTimer,uiElapsed=0,saveElapsed=0,follow=false,lastTick=Date.now();
let chaining=false,exitMotion=null,dressing=null;
const actionQueue=[];let moves;
function nextQueued(){if(task||!actionQueue.length||document.querySelector('dialog[open]')||furniture?.open||document.hidden)return;const next=actionQueue.shift();if(!start(next,true))nextQueued();}
function leaveActivity(callback){
 if(task?.phase==='exiting')return;if(!task||task.phase!=='doing'&&!(task.phase==='walking'&&task.carry)){callback();return;}
 if(task.phase==='walking')task.anchor={x:actor.position.x,z:actor.position.z};
 exitMotion={finished:callback===complete,elapsed:0,position:actor.position.clone(),root:d.root.quaternion.clone(),bones:Object.values(d.bones).map(b=>[b,b.position.clone(),b.quaternion.clone()]),callback};
 task.phase='exiting';pose('Idle');render();
}
function stopCurrent(){leaveActivity(()=>{cancel();nextQueued();});}

function save(){s.last=Date.now();try{localStorage.setItem(SAVE_KEY,JSON.stringify({...s,...(dressing?.shop?boutiques.kept():task?.keeps?.())}));}catch{/* a private window: she still lives here until it closes */}}
function say(text){clearTimeout(bubbleTimer);$('bubble').textContent=text;$('bubble').classList.add('visible');bubbleTimer=setTimeout(()=>$('bubble').classList.remove('visible'),3200);}
function pose(mode,emotion=''){d.play(mode);document.querySelector(`[data-expression="${emotion}"]`)?.click();const e=$('ears');if((e.getAttribute('aria-pressed')==='true')!==(mode!=='Sleep'))e.click();}
function equip(){const bathing=task?.id==='shower'&&task.phase==='doing';const asleep=task?.mode==='Sleep'&&task.phase==='doing',seated=task?.mode==='Sit_Test'&&task.phase!=='walking',busy=/^move-/.test(task?.id??'');d.setClothes(bathing?'none':wearing(s),{tucked:asleep});
 // In bed a wide skirt lies flat under the blanket and she keeps only what is on her ears; a bag is put down to sit or to jump about; a hood is hat enough.
 d.setAccessories(extrasFor(s,{bathing,asleep,seated:seated||/^(eat-|sunbathe)/.test(task?.id??'')&&task.phase!=='walking',busy,sunny:task?.id==='sunbathe'&&!task.stars&&task.phase!=='walking'}));}
// Before what cannot be done in what she has on, she goes to her wardrobe. Far from home she does without.
function changeFirst(spec,manual){
 if(spec.changed)return false;const want=outfitFor(s,spec,isNight(s));if(want===undefined||want===wearing(s))return false;
 if(!roomOf(s.position)&&(inTown(s.position)||!roomOf(spec.anchor)&&want!=='swim'))return false;if(!findPath(s.position,SPOTS.wardrobe.anchor))return false;
 return start({id:'change',name:'ตู้เสื้อผ้า',action:'เปลี่ยนเป็น'+changeName(s,want),anchor:{...SPOTS.wardrobe.anchor},look:{...SPOTS.wardrobe.look},mode:'Idle',emotion:'Happy',duration:4.6,reason:spec.reason??'',changed:true,
  dressed(){s.wearing=want===s.clothes?'':want;equip();},complete(){this.dressed();return true;},next:()=>start({...spec,reason:'',changed:true},manual)},manual);
}
function syncPosition(){s.position={x:actor.position.x,z:actor.position.z};}
function cancel(manual=true){const old=task;exitMotion=null;town.hold(null);if(manual)manualUntil=Date.now()+18000;if(old&&['doing','exiting'].includes(old.phase)){const returnTo=old.anchor;actor.position.set(returnTo.x,0,returnTo.z);}motion.reset();daily?.reset();living?.reset();homeLife?.reset();moves?.reset();pool.reset();season.reset();visit?.reset();chores.reset();care.reset();bistro.reset();eateries.reset();tableFriend.reset();task=null;old?.undo?.();equip();s.sleeping=false;d.root.position.set(0,0,0);d.root.rotation.set(0,0,0);actor.position.y=0;house.marker.visible=false;pose('Idle');syncPosition();render();save();}
function start(spec,manual=true){
 if(furniture?.open||dressing)return false;
 // What she thought of herself can wait; what one asked for first comes first.
 if(task&&!chaining&&manual){const busy=task.manual;if(actionQueue.length>=8){say('เยอะแล้ว ขอทำที่บอกไว้ก่อนนะ');return false;}actionQueue.push({...spec,anchor:{...spec.anchor}});if(busy)say(`เดี๋ยวไป${spec.action}ต่อนะ`);else if(task.phase!=='exiting')stopCurrent();render();return true;}
 if(spec.inPlace)spec={...spec,anchor:{...s.position}};
 if(spec.validate&&!spec.validate()){say('ตอนนี้ยังทำกิจกรรมนี้ไม่ได้ ลองตรวจของที่ต้องใช้ก่อนนะ');return false;}
 const fixture=FIXTURES.find(f=>f.id===(spec.fixtureId??spec.id));if(fixture)spec={...spec,anchor:{...fixture.anchor},look:{...fixture.look}};
 if(findPath(s.position,spec.anchor)&&changeFirst(spec,manual))return true;
 const path=findPath(s.position,spec.anchor);if(!path){if(manual)say('ตรงนี้เดินไปไม่ถึง ลองเลือกพื้นว่างใกล้ ๆ นะ');return false;}
 cancel(manual);task={...spec,origin:{x:actor.position.x,z:actor.position.z},phase:'walking',path,remaining:spec.duration??0,manual};house.marker.position.set(spec.anchor.x,.08,spec.anchor.z);house.marker.visible=true;pose('Walk_Test');
 // When she chose this herself, the reason comes out of her mouth instead of only appearing as a status label.
 if(!manual&&spec.reason)say(spec.reason);
 render();return true;
}
function begin(){if(!task)return;if(task.validate&&!task.validate()){say('ของที่ต้องใช้เปลี่ยนไปแล้ว ข้ามกิจกรรมนี้ก่อนนะ');cancel(false);nextQueued();return;}task.phase='doing';task.onBegin?.();if(task.neighborId)town.hold(task.neighborId);$('bubble').classList.remove('visible');house.marker.visible=false;const f=task.look??{x:actor.position.x,z:actor.position.z+1};actor.rotation.set(0,Math.atan2(f.x-actor.position.x,f.z-actor.position.z),0);pose(task.mode??'Idle',task.emotion??'Happy');
 if(task.id==='bed'){s.sleeping=true;if(isNight(s)){task.untilDawn=true;task.duration=task.remaining=1e6;}}equip();
 save();if(!task.duration)complete();
}
function complete(){const done=task;if(!done)return;const ok=done.complete?done.complete():true;if(ok){living?.completed(done);homeLife?.completed(done);chores.completed(done);care.completed(done);}if(ok&&done.effects)applyEffects(s,done.effects);const news=ok?grow(s,done):'',mood=ok?afterwards(s,done):null;if(ok&&done.id==='shower')s.wearing=freshOutfit(s);cancel(false);nextAuto=Date.now()+10000+Math.random()*6000;const line=news||mood?.reason||done.message;if(ok&&line)say(line);render();save();if(ok&&done.next){chaining=true;try{done.next();}finally{chaining=false;}}else if(mood&&!actionQueue.length)showFeeling(mood);nextQueued();}
// The strong ones take over her whole body for a moment, wherever she is standing.
const SHOWN=['laugh','crying','furious','love','greed','fascinated'];
function showFeeling(mood){if(SHOWN.includes(mood.id))start({id:'emotion',name:mood.name,action:mood.name,anchor:{...s.position},mode:mood.mode,emotion:mood.face,duration:6,inPlace:true},false);}
function useFixture(id,manual=true,reason=''){if(daily&&id==='counter')return daily.cook(undefined,manual,reason);if(daily&&id==='fridge')return daily.snack(manual);const f=FIXTURES.find(f=>f.id===id);return f&&start({...f,reason,duration:{sofa:20,shower:14,sink:8,fridge:9,counter:14}[id]??f.duration,message:`${f.action}เสร็จแล้ว สบายตัวขึ้นเลย ♡`},manual);}
const menu=(title,actions)=>{const open=actions.filter(Boolean);if(open.length===1)open[0].run();else if(open.length)radialMenu(title,open);};
function showObjectMenu(id){const f=FIXTURES.find(x=>x.id===id);if(!f)return;const use=label=>({label,run:()=>useFixture(id)}),h=s.home,rub=(id,label)=>h.grime[id]>=.2&&{label,run:()=>chores.scrub([id])};
 menu(f.name,(({
  sofa:()=>[use('นั่งพัก'),{label:'อ่านหนังสือ',run:()=>living.hobby('read')},{label:'ฟังเพลง',run:()=>living.hobby('listen')},{label:'งีบสักหน่อย',run:()=>homeLife.act('nap')}],
  bed:()=>[task?.id==='bed'?{label:'ปลุกน้อง',run:stopCurrent}:use('เข้านอน'),h.bedMess&&task?.id!=='bed'&&{label:'จัดเตียง',run:()=>homeLife.act('makebed')}],
  shower:()=>[use('อาบน้ำ'),h.mess.water&&{label:'เช็ดพื้น',run:()=>chores.clean('water')},rub('shower','ขัดผนัง')],
  sink:()=>[use(f.action),s.daily.dirtyDishes>0&&{label:'ล้างจาน',run:washUp},rub('sink','ขัดอ่าง')],
  toilet:()=>[use(f.action),rub('toilet','ขัดชักโครก')],
  counter:()=>[use('ทำอาหาร'),townPlay.canBakeAny()&&{label:'อบขนม',run:()=>townPlay.cook()}],
  fridge:()=>[use('หาอะไรกิน')]
 })[id]??(()=>[use(f.action)]))());}
// The first fish of every kind she caught live in there, so there is always somebody to look at.
function watchTank(manual=true,reason=''){if(!Object.values(s.living.aquarium).some(Boolean)){if(manual)say('ตู้ยังว่างอยู่ ไว้ตกปลามาใส่กันนะ');return false;}return start({id:'aquarium',name:'ตู้ปลา',action:'ดูปลาในตู้',anchor:{...SPOTS.tank.anchor},look:{...SPOTS.tank.look},mode:'Idle',emotion:'Wide',duration:14,reason,effects:{joy:5}},manual);}
function washUp(){const f=FIXTURES.find(f=>f.id==='sink');start({...f,action:'ล้างจาน',carry:'plate',duration:8,validate:()=>s.daily.dirtyDishes>0,complete:()=>daily.clean(),next:()=>chores.plate()});}
function showActorMenu(){menu('ลาเต้',[{label:'♡ ลูบหัว',run:pet},...care.menu(),{label:'แปรงขน',run:()=>homeLife.act('brush')},{label:'เป่าขน',run:()=>homeLife.act('blowdry')},{label:'แต่งตัว',run:()=>ui.open('dress')},task?.id==='bed'&&{label:'ปลุกน้อง',run:stopCurrent}]);}
const FRIENDS=Object.fromEntries(NEIGHBORS.map(n=>[n.id,n.name]));
function visitTown(id){if(!FRIENDS[id]){townPlay.visit(id);return;}const go=f=>()=>{if(f())followTrip();};
 menu(FRIENDS[id],[{label:'คุยด้วย',run:go(()=>townPlay.talkTo(id,true))},{label:'เล่นด้วยกัน',run:go(()=>living.shared(id))},townPlay.hasTreat()&&{label:'ให้ขนม',run:go(()=>townPlay.gift(id))}]);}
// What goes in an empty bed: whatever she has, and least of what she grew lately.
const seedToSow=()=>pickFresh(s,CROPS.filter(c=>!c.paddy&&s.seeds[c.id]>0))?.id;
function plotAction(index,manual=true){const p=s.plots[index],c=CROPS.find(c=>c.id===p?.crop),layout=PLOTS[index];if(!layout)return false;
 const id=!p?'plant':!p.watered?'water':p.growth>=c.seconds?'harvest':'inspect';
 if(id==='inspect'){say(`${c.name}กำลังโต อีกไม่นานก็ได้กินแล้ว`);return false;}
 const crop=seedToSow();if(id==='plant'&&!crop)return townPlay.seeds(manual);
 const name=c?.name??CROPS.find(c=>c.id===crop)?.name;
 return start({id,name:'แปลงผัก',action:{plant:'ปลูก',water:'รดน้ำ',harvest:'เก็บ'}[id]+name,anchor:{x:layout.x,z:layout.z+.7},look:layout,mode:'Idle',duration:3,complete:()=>id==='plant'?plant(s,index,crop):id==='water'?water(s,index):harvest(s,index),message:{plant:`ปลูก${name}แล้ว 🌱`,water:'ชุ่มฉ่ำแล้ว 💧',harvest:`${name}โตเต็มที่เลย เอาไปทำขนมดีกว่า 🧺`}[id]},manual);
}
function pet(){start({id:'pet',name:'อยู่ด้วยกัน',action:'รับความรัก',anchor:{...s.position},mode:'Wave_Test',emotion:'Shy',duration:3,effects:{joy:8,social:15},message:'อยู่ด้วยกันแล้วอุ่นใจจัง ♡'});}
const NIGHT_PACE=12,isNight=s=>s.minute>=1290||s.minute<sunPhase(s.minute,s.day).rise*60;
// A day she is not well: something to eat, and something quiet. The housework can wait.
function takeItEasy(){
 if(visit.auto())return;   // somebody already at the door is not left standing there
 if(isNight(s)||s.energy<35){useFixture('bed',false);return;}
 if((mealTime(s)||s.food<45)&&daily.auto())return;
 if(Math.random()<.7&&living?.hobby(pickFresh(s,['read','listen','diary','draw'].map(id=>({id})))?.id,false,'ยังไม่ค่อยสบาย ขอทำอะไรเบา ๆ ก่อน'))return;
 useFixture('sofa',false);
}
function runAuto(){if(task||furniture?.open||document.hidden||dressing||Date.now()<manualUntil||Date.now()<nextAuto)return;nextAuto=Date.now()+14000;
 if(care.auto())return;
 if(care.ill()){takeItEasy();return;}
 if(chores.auto())return;
 if(bistro.auto()||eateries.auto()||boutiques.auto())return;
 if(mealTime(s)&&daily.auto())return;
 if(visit.auto())return;
 if(followHeart())return;
 if(festival.auto())return;
 if(homeLife?.auto())return;
 if(living?.auto())return;
 const low=[['energy',35,'bed'],['food',45,'fridge'],['hygiene',45,'shower'],['joy',45,'sofa']].filter(([k,n])=>s[k]<n).sort((a,b)=>s[a[0]]-s[b[0]]);
 if(low.length&&low[0][0]==='food'&&daily?.auto())return;
 if(low.length){useFixture(low[0][2],false);return;}
 if(daily?.auto())return;
 const planned=scheduledNeed(s);
 const friend=pickFresh(s,NEIGHBORS);if(planned==='social'&&s.position.z<=7.3&&!NEIGHBORS.some(n=>didRecently(s,n.id,150))&&townPlay.talkTo(friend.id,false,'อยากไปคุยกับเพื่อนช่วงบ่าย'))return;
 if(['bed','fridge','shower','sofa'].includes(planned)&&s[planned==='bed'?'energy':planned==='fridge'?'food':planned==='shower'?'hygiene':'joy']<72){useFixture(planned,false);return;}
 if(s.social<55){hello();return;}
 if(townPlay?.auto())return;
 if(swim.auto())return;
 if(garden())return;
 if(isNight(s)){useFixture('bed',false);return;}
 const choices=[()=>watchTank(false,'ไปดูน้องปลาหน่อย'),...(s.living.memories.some(e=>e.kind.startsWith('fish')&&e.day===s.day&&s.minute-e.minute<100)?[]:[()=>daily.fish(false)]),()=>moment('perk',false),()=>moment('stretch',false),()=>moment('lookaround',false),()=>moment('hum',false),()=>useFixture('sofa',false),()=>start({id:'stroll',name:'สวน',action:'เดินชมสวน',anchor:{x:-1.4,z:5},mode:'Idle',duration:5,effects:{joy:7}},false)];choices[Math.floor(Math.random()*choices.length)]();
}
// What she feels like doing because of how she feels, once for each feeling, and what the hour is good for.
let answered='',settled=0;
function followHeart(){
 const now=s.day*1440+s.minute,mood=feeling(s),key=mood.until?mood.id+mood.until:mood.id;
 if(Math.min(s.food,s.energy,s.hygiene)<30)return false;
 if(key!==answered||now-settled>120){answered=key;settled=now;const options=wants(s),w=options[Math.floor(Math.random()*options.length)];
  if(w&&(UNHAPPY.includes(mood.id)||Math.random()<.65)&&carryOut(w))return true;}
 const m=hourMove(s);return !!m&&play(m.id,false,m.reason);
}
function carryOut({kind,id,reason}){return kind==='moment'?moment(id,false,reason):kind==='move'?play(id,false,reason):kind==='hobby'?living.hobby(id,false,reason):kind==='home'?homeLife.act(id,false):kind==='friend'?townPlay.talkTo(favorite(s,'friend')||pickFresh(s,NEIGHBORS).id,false,reason):kind==='stroll'?living.stroll(reason):kind==='hello'?hello(reason):dance();}
const hello=(reason='')=>start({id:'hello',name:'พี่',action:'ชวนพี่คุย',anchor:{...s.position},mode:'Wave_Test',emotion:'Talk',duration:4,reason,effects:{social:22,joy:4},message:'วันนี้พี่เป็นยังไงบ้าง ♡'},false);
const dance=()=>start({id:'dance',name:'มุมโปรด',action:'เต้นเล่น',anchor:{x:-1.1,z:1.55},mode:'Dance',emotion:'Happy',duration:6,effects:{joy:9,energy:-2}},false);
// Her garden is hers to keep: by day she picks what is ready, waters what is dry and sows what is bare.
function garden(){const {daylight}=sunPhase(s.minute,s.day);if(daylight<.3||s.energy<45||Math.random()<.35)return false;if(farm.runAuto())return true;
 const next=['harvest','water','plant'].map(kind=>s.plots.findIndex(p=>kind==='plant'?!p:kind==='water'?p&&!p.watered:p&&p.growth>=CROPS.find(c=>c.id===p.crop).seconds)).find(i=>i>=0);
 return next!==undefined&&!(weatherFor(s.day).rain&&!s.plots[next]?.watered)&&plotAction(next,false);}
// The two places one looks at as a whole: the town with every shop in it, and the house with the pool beside it.
const PLACES={town:{x:-20.2,z:16.6,back:1.86,name:'ทั้งเมือง'},house:{x:3.3,z:.9,back:1.24,name:'ทั้งบ้าน'}};
const hereabouts=()=>inTown(actor.position)||onStreet(actor.position)?'town':'house',viewCentre=()=>PLACES[hereabouts()];
// The camera walks to where it is going instead of jumping there; a hand on the picture stops it.
let glide=null,overview='house',here='',frames=0;const vec=(x,y,z)=>new T.Vector3(x,y,z);
function look(target,position,{now=false,following=false}={}){follow=following;cameraButton();if(now){glide=null;d.controls.target.copy(target);d.camera.position.copy(position);d.controls.update();}else glide={target,position,from:[d.controls.target.clone(),d.camera.position.clone()],start:{x:actor.position.x,z:actor.position.z},t:0};}
// Real seconds, not hers: the camera still moves while her time stands still.
let cameraAt=0,room=[0,0];
function moveCamera(){
 const at=performance.now(),dt=Math.min(.05,(at-cameraAt)/1000);cameraAt=at;
 house.shell.show((follow||show.on&&!show.wide)&&roomOf(actor.position)?'low':s.view,dt);
 if(glide){glide.t=Math.min(1,glide.t+dt/1.1);const k=T.MathUtils.smootherstep(glide.t,0,1),on=follow?vec(actor.position.x-glide.start.x,0,actor.position.z-glide.start.z):vec(0,0,0);d.controls.target.lerpVectors(glide.from[0],glide.target.clone().add(on),k);d.camera.position.lerpVectors(glide.from[1],glide.position.clone().add(on),k);if(glide.t===1)glide=null;}
 else if(follow){const target=vec(actor.position.x,.5,actor.position.z),delta=target.sub(d.controls.target).multiplyScalar(1-Math.exp(-dt*5));d.controls.target.add(delta);d.camera.position.add(delta);}
 // An open sheet takes part of the window; what one was looking at moves to the middle of the rest.
 const stage=$('stage'),w=stage.clientWidth,h=stage.clientHeight,sheet=$('sheet'),open=!sheet.hidden&&!show.on,wide=innerWidth>720,want=open?wide?[sheet.offsetWidth/2,0]:[0,sheet.offsetHeight/2-(dressing?44:0)]:[0,0],ease=1-Math.exp(-dt*7);
 room=room.map((n,i)=>Math.abs(want[i]-n)<.5?want[i]:n+(want[i]-n)*ease);
 if(room[0]||room[1])d.camera.setViewOffset(w,h,room[0],room[1],w,h);else if(d.camera.view?.enabled)d.camera.clearViewOffset();
}
// One button goes round: her, all of where she is, all of the other place, and back to her. It says where it goes next.
const other=()=>overview==='town'?'house':'town',nextLook=()=>follow?hereabouts():overview===hereabouts()?other():'';
function cameraButton(){const next=nextLook(),b=$('camera-home');b.setAttribute('aria-pressed',String(follow));b.lastElementChild.textContent=next?PLACES[next].name:'หาน้อง';}
function home(now=false,place=hereabouts()){overview=place;const middle=PLACES[place],narrow=$('stage').clientWidth/$('stage').clientHeight<1,k=middle.back;d.camera.fov=narrow?48:35;d.camera.updateProjectionMatrix();
 // held upright, the town is looked at straight from the front, so that its whole width fits
 if(narrow&&place==='town')return look(vec(middle.x,0,middle.z+.4),vec(middle.x+2.5,51,middle.z+47),{now});
 look(vec(middle.x,0,middle.z),vec(middle.x+(narrow?10:7.6)*k,(narrow?24:15)*k,middle.z+(narrow?24.85:17.4)*k),{now});}
function focus(x,z){look(vec(x,.2,z),vec(x+3,8,z+8));}
function followTrip(){const {x,z}=actor.position;look(vec(x,.5,z),vec(x+4,9,z+10),{following:true});return true;}
function findHer(){const {x,z}=actor.position;look(vec(x,.7,z),vec(x+1.8,3.3,z+6),{following:true});}
$('camera-home').onclick=()=>{const next=nextLook();if(next)home(false,next);else findHer();};
// Walls down, walls up, roof on: one button goes round the three. Going in to look at her takes the walls away for as long as one looks.
const wallsButton=()=>{$('go-walls').lastElementChild.textContent=VIEWS.find(v=>v.id===s.view).name;};
$('go-walls').onclick=()=>{s.view=nextView(s.view);if(follow&&s.view!=='low')home();wallsButton();save();};wallsButton();
d.controls.zoomToCursor=true;d.controls.screenSpacePanning=true;d.controls.minDistance=2.5;d.controls.maxDistance=78;d.controls.minPolarAngle=.3;d.controls.maxPolarAngle=1.5;home(true);
matchMedia('(max-width:720px)').addEventListener('change',()=>{home(true);if(dressing)seeDressing();});matchMedia('(orientation:portrait)').addEventListener('change',()=>{if(dressing)seeDressing();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('object-menu').hidden=true;});$('stage').addEventListener('pointerdown',()=>{$('object-menu').hidden=true;});
$('cancel-action').onclick=()=>{stopCurrent();say('พักไว้ก่อนก็ได้');};
function togglePause(){s.timeScale=s.timeScale?0:1;save();render();}
function render(){
 syncClock(s);ui?.render();
 const hour=Math.floor(s.minute/60),minute=Math.floor(s.minute%60);$('clock').textContent=`${sunPhase(s.minute,s.day).daylight>0?weatherFor(s.day).icon:'🌙'} ${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')} · วันที่ ${s.day}`;
 const next=actionQueue[0]?.action;
 $('doing').textContent=(!task?'พักอยู่เฉย ๆ':task.phase==='exiting'?'กำลังลุกขึ้น':task.phase==='walking'?(task.id==='walk'?'กำลังเดินไป'+task.name:'กำลังไป'+task.action):task.action)+(next?` · เดี๋ยวไป${next}`:'');$('cancel-action').hidden=!task?.manual;
}
const festival=setupFestival(s,season,{start,remember});
const visit=setupVisit(s,d,house,actor,town,{start,getTask:()=>task,say,save,festival:()=>season.id});
const album=setupAlbum(s,d,house,actor,{friend:()=>visit.id});
const swim=setupPool(s,{start,say,remember,rinse:()=>useFixture('shower',false,'อาบน้ำล้างตัวหน่อย')});
const restock=manual=>homeLife.act('restock',manual);
townPlay=setupTownPlay(s,{restock,start,say,followTrip,getPosition:()=>s.position,getNeighborPosition:id=>town.neighborPosition(id)});
farm=setupFarm(s,house,{start,say,seeds:townPlay.seeds});
furniture=setupFurniture(s,house,{beforeEdit:()=>new Promise(resolve=>{if((d.worldTimeScale?.()??1)===0){cancel();resolve();}else leaveActivity(()=>{cancel();resolve();});}),afterEdit:nextQueued,changed:()=>{render();save();},busy:()=>!!dressing,focus});

const care=setupCare(s,d,house,actor,{start,say,followTrip,nap:()=>homeLife.act('nap',false),preview:new URLSearchParams(location.search).get('ill')??''});
const bistro=setupBistro(s,d,house,actor,{start,say,followTrip,menu}),eateries=setupEateries(s,d,house,actor,{start,say,followTrip,menu});
const tableFriend=setupTableFriend(town,{say,free:id=>visit.part(id)}),boutiques=setupWearShops(s,d,house,actor,{root:$('shop-page'),start,say,followTrip,equip,changed(){equip();render();save();},open(id){s.wearing='';boutiques.begin(id);dressing={shop:id};ui.open('shop');equip();seeDressing();}});
const shopLife=createShopLife(house,[...care.shops,...bistro.shops,...eateries.shops,...boutiques.shops]);
const casters=[];d.scene.traverse(o=>{if(o.isLight&&o.castShadow)casters.push(o);});
const shopLight=setupShopLight(house.world),clearView=setupClearView(house.world,{...eateries.rooms,...boutiques.rooms});
// Out of the shop again: what was bought goes home with her, in a bag.
function leaveShop(){if(!dressing?.shop)return;const {shop}=dressing;dressing=null;const got=boutiques.end();save();if(task?.shop!==shop)return;if(!got.length){stopCurrent();return;}task.complete=()=>true;task.next=()=>boutiques.putAway(got);leaveActivity(complete);findHer();}
const chores=setupChores(s,d,house,actor,{start,say});
daily=setupDailyLife(s,d,house,actor,{start,say,restock,mishaps:chores});
living=setupLiving(s,d,house,actor,town,{start,chore:chores.floor,getTask:()=>task,useFixture,meal:(manual,reason)=>daily.cook(undefined,manual,reason),chat:(id,manual,reason)=>townPlay.talkTo(id,manual,reason),say,save});
homeLife=setupHomeLife(s,d,house,actor,{start,say,save,bathe:reason=>useFixture('shower',false,reason)});
const cameraView=setupLivingCamera(d,()=>[...house.targets,...town.targets,...daily.targets]);
show=setupShowMode(d,actor,cameraView,{started:()=>{freeCamera();ui.open('');$('object-menu').hidden=true;manualUntil=0;nextAuto=Math.min(nextAuto,Date.now()+3000);},center:viewCentre,floor:()=>/^(mishap|clean|chore|scrub)-/.test(task?.id??'')&&['doing','exiting'].includes(task.phase)});
// Being dressed: she goes to her dressing room, or stands where she is when that is far, and comes out with a turn.
const wardrobe=setupDressing(s,$('dress-page'),{changed(){equip();render();save();}}),asWorn=()=>JSON.stringify([s.clothes,s.hat,s.wear]);
// All of her in what the page leaves free: from further off on a screen that is taller than it is wide.
function seeDressing(){const {x,z}=actor.position,far=innerWidth<=720?2.9:innerWidth<innerHeight?1.55:1,[dx,dz]=task&&!task.inPlace&&!dressing?.shop?[3.3,1.25]:[1,3.3];look(vec(x,.68,z),vec(x+dx*far,.68+1.07*far,z+dz*far),{following:true});}
function dress(on){
 if(on){const go=()=>{const now=dressing;if(!now)return;dressing=null;cancel();actionQueue.length=0;const inside=roomOf(actor.position),spot={x:-6.55,z:-1.75};start({id:'dress',name:'แต่งตัว',action:'แต่งตัว',duration:1e6,mode:'Idle',...(inside&&findPath(s.position,spot)?{anchor:spot,look:{x:spot.x+3,z:spot.z+1.1}}:{inPlace:true,look:{x:actor.position.x+.9,z:actor.position.z+3}})});dressing=now;seeDressing();};
  s.wearing='';dressing={was:asWorn(),clothes:s.clothes};wardrobe.draw();if((d.worldTimeScale?.()??1)===0||!task)go();else leaveActivity(go);return;}
 if(!dressing)return;const {was,clothes}=dressing;dressing=null;if(clothes!==s.clothes)s.home.laundry=Math.min(6,s.home.laundry+1);
 if(task?.id==='dress'){if(was!==asWorn()){task.manual=false;if(task.phase==='walking')cancel();play('spin');say('ชุดนี้เป็นไงบ้าง น่ารักไหม ♡');}else if(task.phase==='walking')cancel();else stopCurrent();}save();
}
ui=setupLifeUI(s,{ill:care.ill,furniture,audio:living.audio,album,save,dress,shop:{close:leaveShop,title:()=>boutiques.name(dressing?.shop)},togglePause});
const moments=[['perk','หูตั้งฟังเสียง','Idle','Perk'],['stretch','บิดขี้เกียจ','Idle','Happy'],['lookaround','มองรอบบ้าน','Idle','Wide'],['hum','ฮัมเพลง','Sing','Happy'],['cheer','เต้นดีใจ','Dance','Laugh']];
function moment(id,manual=true,reason=''){const m=moments.find(m=>m[0]===id);return start({id:m[0],name:m[1],action:m[1],anchor:{...s.position},mode:m[2],emotion:m[3],duration:7,reason,effects:{joy:5}},manual);}
function play(id,manual=true,reason=''){const m=MOVES.find(m=>m.id===id),anchor=moveSpot(s,m),slip=['rope','ball','hula'].includes(id)&&slips(s,id)?id:'';return start({id:'move-'+id,name:m.name,action:m.name,anchor,look:id==='run'?{...SPOTS.treadmill.look}:{x:anchor.x+1.5,z:anchor.z+6},mode:'Idle',emotion:'Happy',duration:slip?5.5:m.duration,slip,reason,effects:{joy:slip?2:7,energy:m.energy}},manual);}

const ray=new T.Raycaster();let down=null;const canvas=d.renderer.domElement;
canvas.setAttribute('role','application');canvas.setAttribute('aria-label','ฉากบ้านของลาเต้ แตะพื้นเพื่อเดิน แตะเฟอร์นิเจอร์เพื่อทำกิจกรรม');
const freeCamera=()=>{glide=null;overview='';if(follow)follow=false;cameraButton();};canvas.addEventListener('wheel',freeCamera,{passive:true});
canvas.addEventListener('pointerdown',e=>{glide=null;if(e.button!==0||!e.isPrimary){down=null;freeCamera();return;}down={x:e.clientX,y:e.clientY};});canvas.addEventListener('pointercancel',()=>down=null);
canvas.addEventListener('pointerup',e=>{if(e.button!==0||!down)return;const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y);down=null;if(moved>7||show.on)return;const rect=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),d.camera);const hits=ray.intersectObjects([...house.targets,...town.targets,...daily.targets,living.aquarium,d.model,...house.floors,...town.floors],true);const seen=hits.filter(h=>{for(let node=h.object;node;node=node.parent)if(!node.visible)return false;return true;}),hit=seen.find(h=>h.object.userData.card)??seen[0];if(!hit)return;let o=hit.object;while(o){if(o.userData.homeAction){if(o.userData.homeAction.startsWith('mess-'))chores.clean(o.userData.homeAction.slice(5));else if(o.userData.homeAction==='caddy')chores.scrub();else if(o.userData.homeAction==='bistro')bistro.ask();else if(o.userData.homeAction.startsWith('shop-'))boutiques.go(o.userData.homeAction.slice(5));else if(o.userData.homeAction.startsWith('eat-'))eateries.ask(o.userData.homeAction.slice(4));else if(o.userData.homeAction.startsWith('care-'))care.go(o.userData.homeAction.slice(5));else if(o.userData.homeAction==='tools')menu('ของทำความสะอาด',['vacuum','mop','sweep'].map(id=>({label:{vacuum:'ดูดฝุ่น',mop:'ถูบ้าน',sweep:'กวาดบ้าน'}[id],run:()=>chores.floor(id)})));else if(o.userData.homeAction==='clothesline')homeLife.act(s.home.dryClothes?'collect':'laundry');else if(o.userData.homeAction==='treadmill')play('run');else if(o.userData.homeAction==='pool')swim.go();else if(o.userData.homeAction.startsWith('lounger-'))swim.lie(Number(o.userData.homeAction.slice(8)));else if(o.userData.homeAction==='pool-side')break;else if(o.userData.homeAction==='desk')menu('โต๊ะทำงาน',[{label:'เขียนไดอารี่',run:()=>living.hobby('diary')},{label:'วาดรูป',run:()=>living.hobby('draw')}]);else if(o.userData.homeAction==='armchair')living.hobby('read');else homeLife.act(o.userData.homeAction);return;}if(o.userData.daily){if(o.userData.daily==='fish')daily.fish();else {const ready=Object.entries(s.daily.dishes).find(([,n])=>n>0);if(ready)daily.dine(ready[0]);else daily.cook();}return;}if(o.userData.wardrobe){ui.open('dress');return;}if(o===living.aquarium){watchTank();return;}if(o.userData.paddy!==undefined){farm.act(o.userData.paddy);return;}if(o.userData.town){visitTown(o.userData.town);return;}if(o.userData.fixture){if(furniture.open)furniture.select(o.userData.fixture);else showObjectMenu(o.userData.fixture);return;}if(o.userData.plot!==undefined){plotAction(o.userData.plot);return;}if(o===d.model){showActorMenu();return;}o=o.parent;}const p={x:hit.point.x,z:hit.point.z};if(walkable(p))start({id:'walk',name:roomAt(p),action:'เดิน',anchor:p,duration:0});else say('เลือกพื้นว่างที่เดินถึงได้เลยนะ');});
d.setWorldFrame((dt,time)=>{if(document.hidden)return;album.update(task);syncClock(s);if(dt>0){advance(s,dt/(s.timeScale||1),{clock:false,rate:CLOCK_RATE/60,wear:3});saveElapsed+=dt;if(saveElapsed>=10){save();saveElapsed=0;}}
 if(dt>0&&task?.phase==='walking'&&task.neighborId){const p=town.neighborPosition(task.neighborId);if(p){task.look=p;if(Math.hypot(p.x-actor.position.x,p.z-actor.position.z)<1.8){task.anchor={x:actor.position.x,z:actor.position.z};task.path=[];}else if((task.repath??0)<=time){task.repath=time+.5;const candidates=[{x:p.x,z:p.z-1.2},{x:p.x-1.2,z:p.z},{x:p.x+1.2,z:p.z},{x:p.x,z:p.z+1.2}];for(const dest of candidates){const path=findPath({x:actor.position.x,z:actor.position.z},dest);if(path){task.anchor=dest;task.path=path;break;}}}}}
 if(task?.phase==='walking'){const walkingPace=s.energy<35?.62:s.joy<30?.82:1;d.clips.Walk_Test?.setEffectiveTimeScale(walkingPace);let travel=dt*1.7*walkingPace;while(travel>0&&task?.path.length){const p=task.path[0],dx=p.x-actor.position.x,dz=p.z-actor.position.z,dist=Math.hypot(dx,dz);actor.rotation.set(0,Math.atan2(dx,dz),0);if(dist<=travel){actor.position.set(p.x,0,p.z);task.path.shift();travel-=dist;}else{actor.position.x+=dx/dist*travel;actor.position.z+=dz/dist*travel;travel=0;}}syncPosition();if(dt>0&&task&&!task.path.length)begin();}
 else if(task?.phase==='doing'){task.remaining-=dt;
  // A night is eight hours of nothing to look at, so it goes by faster while she sleeps, and she gets up with the light.
  if(task.untilDawn){if(isNight(s))s.clockEpoch-=dt*1000*(NIGHT_PACE-1);else{task.untilDawn=false;task.duration=task.duration-task.remaining+1;task.remaining=1;}}if(task.remaining<=0)leaveActivity(complete);}
 moveCamera();
 // From so far off nobody sees a shadow come two frames late, and drawing them is a third of all the work.
 // (Never before each light has had its first shadow: without one, nothing it falls on can be drawn.)
 d.renderer.shadowMap.autoUpdate=d.camera.position.distanceTo(d.controls.target)<20||(frames=(frames+1)%3)===0||casters.some(l=>l.visible&&!l.shadow.map);
 if(follow&&hereabouts()!==here){here=hereabouts();cameraButton();}
 show.update(dt);if(dressing?.shop&&task?.shop!==dressing.shop)ui.open('');boutiques.update(task,dt,time);
 house.update(s,time,task);clearView(d.controls.target,d.camera.position);shopLight.update(s,dt);town.sizeCards(canvas.clientHeight,d.camera.fov,Math.min(canvas.clientWidth,canvas.clientHeight)<560);town.world.traverse(o=>{if(o.userData.overviewLabel)o.visible=!document.body.classList.contains('immersive')&&d.camera.position.distanceTo(d.controls.target)>20;});{const night=1-sunPhase(s.minute,s.day).daylight;pool.update(time,night,skyMood(s.minute,s.day).rain);
  // clothes are looked at with the light on, and the whole town with a little more than there is
  const bright=d.renderer.toneMappingExposure,wantBright=1+night*(dressing?.shop?.5:dressing?.9:overview==='town'&&!follow&&!show.on?.35:0);d.renderer.toneMappingExposure=Math.abs(bright-wantBright)<.004?wantBright:bright+(wantBright-bright)*(1-Math.exp(-dt*4));festival.look(time);season.update(time,night,s.minute/60);}town.update(time,s.minute,s.friendship,task,actor,s);const townEvent=town.consumeEvent();if(townEvent&&!s.living.memories.some(e=>e.day===s.day&&e.ref===townEvent.event))remember(s,'town',townEvent.text,townEvent.event);const heardFrom=town.consumeFolk();if(heardFrom)say(overhear(s,heardFrom));farm.update(time);uiElapsed+=dt;if(uiElapsed>.4){render();uiElapsed=0;}if(dt>0){nextQueued();runAuto();}
});
moves=createPlayMoves(d,house,actor);
// Her coat follows the days; a brush or a pair of scissors at work takes it back little by little.
const furry={long:0,tangle:0};{const how=new URLSearchParams(location.search).get('fur');if(how){const now=nowOf(s)+99;s.day+=99;s.clockDay=(s.clockDay??0)+99;s.home.fur={brushed:now-(how==='long'?0:6),cut:now-(how==='messy'?0:20)};}}
function wearFur(dt){const want=furLook(s),done=task?.phase==='doing'?T.MathUtils.clamp(1-(task.remaining-2)/Math.max(1,task.duration-4),0,1):0;if(task?.id==='home-brush'||task?.id==='care-salon')want.tangle*=1-done;if(task?.id==='care-salon')want.long*=1-done;
 for(const k in furry)furry[k]=T.MathUtils.damp(furry[k],want[k],3,dt);d.look?.coat({long:furry.long,tangle:furry.tangle*(1-.7*s.home.wetFur),bare:s.hat!=='none'});}
d.setPoseFrame((dt,time)=>{if(dt<=0)return;wearFur(dt);
 const poorly=care.face(),face=poorly&&!(task?.phase==='doing'&&(task.emotion||task.mode==='Sleep'||task.id==='home-nap'))&&time%9<5?poorly:faceFor(feeling(s),task,time);d.setExpression(face);   // the scenes below may still ask for another
 daily?.express(face,dt);
 if(exitMotion){
  const exit=exitMotion;exit.elapsed+=dt;const a=T.MathUtils.smoothstep(exit.elapsed,0,.8);
  d.samplePose('Idle',.2);
  for(const [b,p,q]of exit.bones){b.position.lerpVectors(p,b.position.clone(),a);b.quaternion.slerpQuaternions(q,b.quaternion.clone(),a);}
  actor.position.lerpVectors(exit.position,new T.Vector3(task.anchor.x,0,task.anchor.z),task.id==='fridge'?T.MathUtils.smoothstep(a,.45,1):a);
  d.root.quaternion.slerpQuaternions(exit.root,new T.Quaternion(),a);
  moves.leave(a);motion.leave(a);daily?.leave(a,exit.finished);living?.leave(a);homeLife?.leave(a);chores.leave(a,exit.finished);care.leave(a);bistro.leave(a);eateries.leave(a);tableFriend.update(task,dt,time,actor);shopLife.update(s,task,dt,time,actor);
  if(a===1){exitMotion=null;exit.callback();}
  return;
 }
 moves.update(task,!UNHAPPY.includes(feeling(s).id),dt);pool.pose(task,dt);season.pose(task,dt);visit.update(task,dt,time);motion.update(task);daily?.update(s,task,dt);living?.update(task,dt,time);homeLife?.update(s,task,dt,time);chores.update(task,dt,time);care.update(s,task,dt,time);{const friend=tableFriend.update(task,dt,time,actor);bistro.update(s,task,dt,time,friend);eateries.update(s,task,dt,time,friend);}shopLife.update(s,task,dt,time,actor);motion.contacts(task,true);
});
function tick(){lastTick=Date.now();if(!document.hidden){syncClock(s);render();}}
setInterval(tick,1000);
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{tick();if(document.hidden){save();}else{manualUntil=Date.now()+5000;nextQueued();}});
// A read-only snapshot supports diagnostics without allowing UI tests to mutate the game.
window.latteHome={snapshot:()=>JSON.parse(JSON.stringify({state:s,queue:actionQueue.map(x=>x.id),task:task?{id:task.id,phase:task.phase,manual:task.manual,remaining:task.remaining}:null,actor:{x:actor.position.x,y:actor.position.y,z:actor.position.z},mode:d.mode,paused:(d.worldTimeScale?.()??1)===0,audioReady:living?.audio.ready??false}))};
const pauseNotice=document.createElement('div');pauseNotice.id='pause-notice';pauseNotice.hidden=true;pauseNotice.innerHTML='<span></span><button>เดินต่อ</button>';$('stage').after(pauseNotice);
pauseNotice.querySelector('button').onclick=()=>{if(!s.timeScale)s.timeScale=1;else s.home.autoPauseClose=false;save();render();};
d.worldTimeScale=()=>{if(show.on){pauseNotice.hidden=true;const scale=document.hidden?0:1;living?.audio.setPaused(scale===0);return scale;}const close=s.home.autoPauseClose&&d.camera.position.distanceTo(d.controls.target)<3.5,menu=!!document.querySelector('dialog[open]')||furniture?.open||!$('object-menu').hidden;pauseNotice.hidden=menu||!close&&s.timeScale!==0;pauseNotice.querySelector('span').textContent='หยุดเวลาอยู่';const scale=document.hidden||close||menu?0:s.timeScale;living?.audio.setPaused(scale===0);return scale;};
s.sleeping=false;s.autoLife=true;equip();pose('Idle');render();save();say(festival.greeting()||'พี่กลับมาแล้ว ♡');
// index.html?show=1 opens straight into the show, for a tablet that is only there to be looked at
if(new URLSearchParams(location.search).has('show'))show.start(false);