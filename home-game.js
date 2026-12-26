import {remember,pickFresh,didRecently,FRIEND_PREFS} from './living-state.js?v=look42';
import {setupHomeLife} from './home-life-play.js?v=look42';
import {radialMenu} from './radial-menu.js?v=look42';
import {setupLiving} from './living-play.js?v=look42';
import {setupLivingCamera} from './living-camera.js?v=look42';
import {setupShowMode} from './show-mode.js?v=look42';
import {setupDailyLife} from './daily-life-play.js?v=look42';
import {feeling,mealTime} from './daily-life-state.js?v=look42';
import {faceFor,UNHAPPY} from './face-state.js?v=look42';
import {OUTFITS} from './outfits.js?v=look42';
import {setupFurniture} from './furniture-play.js?v=look42';
import {scheduledNeed} from './life-state.js?v=look42';
import {afterwards,wants,hourMove} from './everyday-moods.js?v=look42';
import {furLook,nowOf} from './fur-state.js?v=look42';
import {grow,slips} from './growth-state.js?v=look42';
import {setupLifeUI} from './life-ui.js?v=look42';
import {weatherFor,sunPhase,skyMood,showSeason} from './weather-state.js?v=look42';
import {overhear} from './town-life-state.js?v=look42';
import {setupBistro} from './bistro-play.js?v=look42';
import {setupCare} from './care-play.js?v=look42';
import {setupEateries} from './eatery-play.js?v=look42';
import {setupTableFriend} from './table-friend.js?v=look42';
import {createShopLife} from './shop-life.js?v=look42';
import {riceAction} from './farm-state.js?v=look42';
import {setupFarm} from './farm-play.js?v=look42';
import './main.js?v=look42';
import * as T from 'three';
import {initial,restore,advance,syncClock,CLOCK_RATE,SAVE_KEY,CROPS,applyEffects,plant,water,harvest} from './room-state.js?v=look42';
import {favorite} from './home-life-state.js?v=look42';
import {TOWN,NEIGHBORS,inTown} from './town-data.js?v=look42';
import {MOVES,moveSpot,GYM} from './moves-state.js?v=look42';
import {createPlayMoves} from './play-moves.js?v=look42';
import {FIXTURES,BASE_FIXTURES,HOME_LAYOUT,PLOTS,SPOTS,START,setFurnitureAngles,setFurnitureLayout,walkable,findPath,roomAt,roomOf,onStreet,shopAt} from './house-layout.js?v=look42';
import {wearing,outfitFor,extrasFor,freshOutfit,changeName,RAIN,SWIM} from './dress-sense.js?v=look42';
import {setupDressing} from './dressing.js?v=look42';
import {setupClearView} from './clear-view.js?v=look42';
import {setupShopLight} from './shop-light.js?v=look42';
import {setupWearShops} from './wear-play.js?v=look42';
import {VIEWS,nextView} from './house-shell.js?v=look42';
import {createHouse} from './house-scene.js?v=look42';
import {setupRepairs} from './repair-play.js?v=look42';
import {setupKitchenFire} from './fire-play.js?v=look42';
import {createActivityMotion} from './activity-motion.js?v=look42';
import {createPool} from './pool-scene.js?v=look42';
import {createFestival} from './festival-scene.js?v=look42';
import {setupFestival} from './festival-play.js?v=look42';
import {setupStay} from './stay-play.js?v=look42';
import {setupVisit} from './visit-play.js?v=look42';
import {setupDream} from './dream-scene.js?v=look42';
import {setupAlbum} from './album.js?v=look42';
import {setupSavePage} from './save-page.js?v=look42';
import {setupChores} from './mess-play.js?v=look42';
import {setupPool} from './pool-play.js?v=look42';
import {setupBike} from './bike.js?v=look42';
import {setupCookMenu} from './cook-menu.js?v=look42';
import {setupYard} from './yard-play.js?v=look42';
import {setupHood} from './hood-play.js?v=look42';
import {homeAt,plotAt} from './hood-data.js?v=look42';
import {setupPark} from './park-play.js?v=look42';
import {setupCinema} from './cinema-play.js?v=look42';
import {setupMusic} from './music-play.js?v=look42';
import {setupPets} from './pet-play.js?v=look42';
import {setupSea} from './sea-play.js?v=look42';
import {SEA} from './sea-data.js?v=look42';
import {staysAtSea} from './sea-state.js?v=look42';
import {setupFair} from './fair-play.js?v=look42';
import {FAIR} from './fair-data.js?v=look42';
import {staysAtFair} from './fair-state.js?v=look42';
import {setupOrchard} from './orchard-play.js?v=look42';
import {createQuarter} from './quarter-scene.js?v=look42';
import {together} from './eatery-state.js?v=look42';
import {setupBarbecue} from './barbecue-play.js?v=look42';
import {setupSpa} from './spa-play.js?v=look42';
import {setupMart} from './mart-play.js?v=look42';
import {QUARTER,inQuarter,nearCross} from './quarter-data.js?v=look42';
import {ORCHARD} from './orchard-data.js?v=look42';
import {setupFruitBasket} from './fruit-basket.js?v=look42';
import {staysAtOrchard} from './orchard-state.js?v=look42';
import {setupCamp} from './camp-play.js?v=look42';
import {CAMP} from './camp-data.js?v=look42';
import {setupSki} from './ski-play.js?v=look42';
import {setupSuitcase} from './suitcase.js?v=look42';
import {SKI} from './ski-data.js?v=look42';
import {staysAtSki} from './ski-state.js?v=look42';
import {staysAtCamp} from './camp-state.js?v=look42';
import {FAR,farAt} from './far-places.js?v=look42';
import {createElsewhere} from './elsewhere.js?v=look42';
import {setupTransit} from './transit-play.js?v=look42';
import {nearestStop} from './road-data.js?v=look42';
import {inPark,courtAt} from './park-data.js?v=look42';
import {createTown} from './town-scene.js?v=look42';
import {setupTownPlay} from './town-play.js?v=look42';
const $=id=>document.getElementById(id),d=window.latteDemo;
if(!d)throw new Error('Latte could not load');
let s;try{s=restore(localStorage.getItem(SAVE_KEY),Date.now(),{realTime:true});}catch{s=initial();}syncClock(s);
const asSaved=Object.fromEntries(FIXTURES.map(f=>[f.id,{...(s.furniture?.[f.id]??{}),angle:s.rotations[f.id]??s.furniture?.[f.id]?.angle??0}]));
// If the way she has arranged her home leaves no room for these where they stand now, they go back to where they were.
const asBefore=Object.fromEntries(Object.keys(HOME_LAYOUT).map(id=>[id,{x:0,z:0,angle:0}]));
// Should that not do either, one thing at a time goes back to its place, so that the rest stays the way she left it.
// If she herself is all that is in the way, she moves and the furniture stays: it used to go back for good.
// Far off she is not in the way of anything at home. Another day, or when it is over there, she has long gone home.
{const at=['spring','summer','autumn','winter'].indexOf(new URLSearchParams(location.search).get('season'));if(at>=0)showSeason(at);}
const farOff={sea:staysAtSea,fair:staysAtFair,camp:staysAtCamp,ski:staysAtSki,orchard:staysAtOrchard}[farAt(s.position)]?.(s)?{...s.position}:null;if(farAt(s.position))s.position={...START};
const place=layout=>{if(setFurnitureLayout(layout,s.position))return true;if(!setFurnitureLayout(layout))return false;s.position={...START};return true;};
const settle=()=>{const kept={...asSaved};for(const f of FIXTURES){kept[f.id]=HOME_LAYOUT[f.id]??asBefore[f.id]??{x:0,z:0,angle:0};if(place(kept))return true;}return false;};
if(!place(asSaved)&&!place({...asSaved,...asBefore})&&!settle()){s.rotations={};s.furniture={};if(!place(HOME_LAYOUT))setFurnitureAngles({});}
// Whole degrees: 30 came back from radians as 29.999999999999996, and the next start threw the place away with it.
const tidy=n=>Math.round(n*1e4)/1e4;
s.furniture=Object.fromEntries(FIXTURES.map(f=>{const b=BASE_FIXTURES.find(x=>x.id===f.id);return [f.id,{x:tidy(f.x-b.x),z:tidy(f.z-b.z),angle:Math.round((f.angle??0)*180/Math.PI)}]}));
if(farOff)s.position=farOff;
const house=createHouse(d),actor=new T.Group();d.scene.add(actor);actor.add(d.root);actor.position.set(s.position.x,0,s.position.z);
const motion=createActivityMotion(d,house,actor);
const pool=createPool(d,house,actor),season=createFestival(d,house,actor,{note:(...a)=>living?.audio.note(...a),away:on=>{town.away(on);hood.scene.away(on);}}),town=createTown(house);let townPlay,farm,furniture,daily,living,homeLife,show,ui;
let task=null,manualUntil=Date.now()+18000,nextAuto=Date.now()+18000,bubbleTimer,uiElapsed=0,saveElapsed=0,follow=false,lastTick=Date.now();
let chaining=false,exitMotion=null,dressing=null;
const actionQueue=[];let moves;
// The way home after an errand (with the dog, with a bag) waits while there is more to do where she is.
const homeward=[];
const stays=q=>!!q&&homeward.every(h=>h.dogId?q.dogId===h.dogId&&q.lead:farAt(q.anchor)===farAt(s.position)&&Math.hypot(q.anchor.x-s.position.x,q.anchor.z-s.position.z)<14);
function goHomeAfter(next){if(!homeward.some(h=>h.dogId&&h.dogId===next.dogId))homeward.push(next);}
function nextQueued(){if(task||!actionQueue.length&&!homeward.length||document.querySelector('dialog[open]')||furniture?.open||document.hidden)return;if(homeward.length&&!stays(actionQueue[0])){chaining=true;try{homeward.shift()();}finally{chaining=false;}if(!task)nextQueued();return;}const next=actionQueue.shift();if(!(next.again?next.again():start(next,true)))nextQueued();}   // a ride asked for earlier is thought out anew: by now the car may stand elsewhere
function leaveActivity(callback){
 if(task?.phase==='exiting')return;if(task?.phase==='doing'&&task.hold?.(callback))return;if(!task||task.phase!=='doing'&&!(task.phase==='walking'&&task.carry)){callback();return;}
 if(task.phase==='walking')task.anchor={x:actor.position.x,z:actor.position.z};
 exitMotion={finished:callback===complete,elapsed:0,position:actor.position.clone(),root:d.root.quaternion.clone(),bones:Object.values(d.bones).map(b=>[b,b.position.clone(),b.quaternion.clone()]),callback};
 task.phase='exiting';pose('Idle');render();
}
function stopCurrent(){leaveActivity(()=>{cancel();nextQueued();});}

const asKept=()=>({...s,...(dressing?.shop?boutiques.kept():task?.keeps?.())});let moving=false;
function save(){if(moving)return;s.last=Date.now();try{localStorage.setItem(SAVE_KEY,JSON.stringify(asKept()));}catch{/* a private window: she still lives here until it closes */}}
function say(text){living?.audio.talk(text);clearTimeout(bubbleTimer);$('bubble').textContent=text;$('bubble').classList.add('visible');bubbleTimer=setTimeout(()=>$('bubble').classList.remove('visible'),3200);}
function pose(mode,emotion=''){d.play(mode);document.querySelector(`[data-expression="${emotion}"]`)?.click();const e=$('ears');if((e.getAttribute('aria-pressed')==='true')!==(mode!=='Sleep'))e.click();}
let worn={hat:'none'},ski;
function equip(){const bathing=task?.id==='shower'&&task.phase==='doing';const asleep=(task?.mode==='Sleep'||task?.id==='ski-sleep')&&task.phase==='doing',seated=task?.mode==='Sit_Test'&&task.phase!=='walking',busy=/^(move-|park-(tennis|badminton|football|running)$)/.test(task?.id??'');d.setClothes(bathing?'none':wearing(s),{tucked:asleep});
 // In bed a wide skirt lies flat under the blanket and she keeps only what is on her ears; a bag is put down to sit or to jump about; a hood is hat enough.
 d.setAccessories(worn=extrasFor(s,{bathing,asleep,warm:ski?.warm(),seated:seated||/^(eat-|sunbathe|sea-|fair-|camp-|ski-|orchard-(milk|fall|eat|treat)|bike|cinema-film|music-drums|music-piano|park-bench|ride)/.test(task?.id??'')&&task.phase!=='walking',busy,sunny:['sunbathe','sea-lie'].includes(task?.id)&&!task.stars&&task.phase!=='walking'}));}
// Before what cannot be done in what she has on, she goes to her wardrobe. Far from home she does without.
function changeFirst(spec,manual){
 if(inQuarter(s.position)||inQuarter(spec.anchor)){const own=spa.changeFirst(spec,manual);if(own!==null)return own;}
 if(farAt(s.position))return farAt(s.position)==='sea'&&sea.changeFirst(spec,manual);
 if(spec.changed)return false;const want=outfitFor(s,spec,isNight(s));if(want===undefined||want===wearing(s))return false;
 if(!roomOf(s.position)&&(inTown(s.position)||!roomOf(spec.anchor)&&!SWIM.includes(want)))return false;if(!findPath(s.position,SPOTS.wardrobe.anchor))return false;
 return start({id:'change',name:'ตู้เสื้อผ้า',action:'เปลี่ยนเป็น'+changeName(s,want),anchor:{...SPOTS.wardrobe.anchor},look:{...SPOTS.wardrobe.look},mode:'Idle',emotion:'Happy',duration:4.6,reason:spec.reason??'',changed:true,
  dressed(){s.wearing=want===s.clothes?'':want;equip();},complete(){this.dressed();return true;},next:()=>start({...spec,reason:'',changed:true},manual)},manual);
}
function syncPosition(){s.position={x:actor.position.x,z:actor.position.z};}
function cancel(manual=true){const old=task;exitMotion=null;town.hold(null);if(manual)manualUntil=Date.now()+18000;if(old&&['doing','exiting'].includes(old.phase)){const returnTo=old.anchor;actor.position.set(returnTo.x,0,returnTo.z);}motion.reset();daily?.reset();living?.reset();homeLife?.reset();moves?.reset();pool.reset();season.reset();visit?.reset();stay?.reset();chores.reset();repairs.reset();fire.reset();bike.reset();yard.reset();hood.reset();park.reset();film.reset();music.reset();transit.reset();sea.reset();fair.reset();camp.reset();ski.reset();orchard.reset();fruit.reset();luggage.reset();care.reset();pets.reset();bistro.reset();eateries.reset();tableFriend.reset();task=null;old?.undo?.();equip();s.sleeping=false;d.root.position.set(0,0,0);d.root.rotation.set(0,0,0);actor.position.y=0;house.marker.visible=false;pose('Idle');syncPosition();render();save();}
function start(spec,manual=true){
 if(furniture?.open||dressing)return false;
 if(stay.id&&(spec.neighborId===stay.id||spec.company?.id===stay.id)){if(manual)say('อยู่บ้านด้วยกันแล้วไง ♡');return false;}
 if(fire.refuses(spec)){if(manual)say('ดับไฟก่อน!');return false;}if(repairs.refuses(spec,manual))return false;
 // What she thought of herself can wait; what one asked for first comes first.
 if(task&&!chaining&&manual){const busy=task.manual;if(actionQueue.length>=8){say('เยอะแล้ว ขอทำที่บอกไว้ก่อนนะ');return false;}actionQueue.push({...spec,anchor:{...spec.anchor}});if(busy)say(`เดี๋ยวไป${spec.action}ต่อนะ`);else if(task.phase!=='exiting')stopCurrent();render();return true;}
 if(spec.inPlace)spec={...spec,anchor:{...s.position}};
 if(spec.validate&&!spec.validate()){say('ตอนนี้ยังทำกิจกรรมนี้ไม่ได้ ลองตรวจของที่ต้องใช้ก่อนนะ');return false;}
 const fixture=FIXTURES.find(f=>f.id===(spec.fixtureId??spec.id));if(fixture)spec={...spec,anchor:{...fixture.anchor},look:{...fixture.look}};
 // What is asked of her in the other place, she goes there for; of her own accord she does what there is to do here.
 if(farAt(spec.anchor)!==farAt(s.position)){if(!manual||spec.id==='ride')return false;const to=farAt(spec.anchor)||nearestStop(spec.anchor).id,ok=transit.go(transit.best(to)?'car':'taxi',to,{then:{...spec,anchor:{...spec.anchor}}});if(ok)say(FAR[to]?.words.off??'เดี๋ยวนั่งแท็กซี่กลับไปก่อนนะ');return ok;}
 if(findPath(s.position,spec.anchor)&&changeFirst(spec,manual))return true;
 const path=findPath(s.position,spec.anchor)??(spec.inPlace?[{...s.position}]:null);if(!path){if(manual)say('ตรงนี้เดินไปไม่ถึง ลองเลือกพื้นว่างใกล้ ๆ นะ');return false;}
 cancel(manual);task={...spec,origin:{x:actor.position.x,z:actor.position.z},phase:'walking',path,remaining:spec.duration??0,manual};house.marker.position.set(spec.anchor.x,.08,spec.anchor.z);house.marker.visible=true;pose('Walk_Test');
 // When she chose this herself, the reason comes out of her mouth instead of only appearing as a status label.
 if(!manual&&spec.reason)say(spec.reason);
 render();return true;
}
function begin(){if(!task)return;if(task.validate&&!task.validate()){say('ของที่ต้องใช้เปลี่ยนไปแล้ว ข้ามกิจกรรมนี้ก่อนนะ');cancel(false);nextQueued();return;}task.phase='doing';task.onBegin?.();if(task.neighborId)town.hold(task.neighborId);$('bubble').classList.remove('visible');house.marker.visible=false;const f=task.look??{x:actor.position.x,z:actor.position.z+1};actor.rotation.set(0,Math.atan2(f.x-actor.position.x,f.z-actor.position.z),0);pose(task.mode??'Idle',task.emotion??'Happy');
 if(task.id==='bed'||task.overnight){s.sleeping=true;if(isNight(s)){task.untilDawn=true;task.duration=task.remaining=1e6;}}equip();
 save();if(!task.duration)complete();
}
function complete(){const done=task;if(!done)return;const ok=done.complete?done.complete():true;if(ok){living?.completed(done);homeLife?.completed(done);chores.completed(done);care.completed(done);}if(ok&&done.effects)applyEffects(s,done.effects);const dreamt=ok?dream.told(done):'';if(dreamt)remember(s,'dream',dreamt.replace('หนูฝัน','ฝัน').replace('ด้วยล่ะ ♡',''),'dream');const news=ok?grow(s,done):'',mood=ok?afterwards(s,done):null;if(ok&&done.id==='shower')s.wearing=freshOutfit(s);cancel(false);nextAuto=Date.now()+10000+Math.random()*6000;const gone=ok?repairs.completed(done):'',line=gone||news||dreamt||mood?.reason||done.message;if(ok&&line)say(line);render();save();if(ok&&done.next?.home)goHomeAfter(done.next);else if(ok&&done.next){chaining=true;try{done.next();}finally{chaining=false;}}else if(mood&&!actionQueue.length)showFeeling(mood);nextQueued();}
// The strong ones take over her whole body for a moment, wherever she is standing.
const SHOWN=['laugh','crying','furious','love','greed','fascinated'];
function showFeeling(mood){if(SHOWN.includes(mood.id))start({id:'emotion',name:mood.name,action:mood.name,anchor:{...s.position},mode:mood.mode,emotion:mood.face,duration:6,inPlace:true},false);}
function useFixture(id,manual=true,reason=''){if(daily&&id==='counter')return daily.cook(undefined,manual,reason);if(daily&&id==='fridge')return daily.snack(manual);const f=FIXTURES.find(f=>f.id===id);return f&&start({...f,reason,duration:{sofa:20,shower:14,sink:8,fridge:9,counter:14}[id]??f.duration,message:`${f.action}เสร็จแล้ว สบายตัวขึ้นเลย ♡`},manual);}
const menu=(title,actions)=>{const open=actions.filter(Boolean);if(open.length===1)open[0].run();else if(open.length)radialMenu(title,open);};
function showObjectMenu(id){const f=FIXTURES.find(x=>x.id===id);if(!f||repairs.tapped(id))return;const use=label=>({label,run:()=>useFixture(id)}),h=s.home,rub=(id,label)=>h.grime[id]>=.2&&{label,run:()=>chores.scrub([id])};
 menu(f.name,(({
  sofa:()=>[use('นั่งพัก'),{label:'อ่านหนังสือ',run:()=>living.hobby('read',true,'','sofa')},{label:'ฟังเพลง',run:()=>living.hobby('listen')},{label:'งีบสักหน่อย',run:()=>homeLife.act('nap')}],
  bed:()=>[task?.id==='bed'?{label:'ปลุกน้อง',run:stopCurrent}:use('เข้านอน'),h.bedMess&&task?.id!=='bed'&&{label:'จัดเตียง',run:()=>homeLife.act('makebed')}],
  shower:()=>[use('อาบน้ำ'),h.mess.water&&{label:'เช็ดพื้น',run:()=>chores.clean('water')},rub('shower','ขัดผนัง')],
  sink:()=>[use(f.action),s.daily.dirtyDishes>0&&{label:'ล้างจาน',run:washUp},rub('sink','ขัดอ่าง')],
  toilet:()=>[use(f.action),rub('toilet','ขัดชักโครก')],
  counter:()=>[{label:'ทำอาหาร',run:()=>ui.open('cook')},townPlay.canBakeAny()&&{label:'อบขนม',run:()=>townPlay.cook()}],
  fridge:()=>[use('หาอะไรกิน')]
 })[id]??(()=>[use(f.action)]))());}
// The first fish of every kind she caught live in there, so there is always somebody to look at.
function watchTank(manual=true,reason=''){if(!Object.values(s.living.aquarium).some(Boolean)){if(manual)say('ตู้ยังว่างอยู่ ไว้ตกปลามาใส่กันนะ');return false;}return start({id:'aquarium',name:'ตู้ปลา',action:'ดูปลาในตู้',anchor:{...SPOTS.tank.anchor},look:{...SPOTS.tank.look},mode:'Idle',emotion:'Wide',duration:14,reason,effects:{joy:5}},manual);}
function washUp(){const f=FIXTURES.find(f=>f.id==='sink');start({...f,action:'ล้างจาน',carry:'plate',duration:8,validate:()=>s.daily.dirtyDishes>0,complete:()=>daily.clean(),next:()=>chores.plate()});}
function showActorMenu(){menu('ลาเต้',[{label:'♡ ลูบหัว',run:pet},...care.menu(),{label:'แปรงขน',run:()=>homeLife.act('brush')},{label:'เป่าขน',run:()=>homeLife.act('blowdry')},{label:'แต่งตัว',run:()=>ui.open('dress')},task?.id==='bed'&&{label:'ปลุกน้อง',run:stopCurrent}]);}
const FRIENDS=Object.fromEntries(NEIGHBORS.map(n=>[n.id,n.name]));
function visitTown(id){if(!FRIENDS[id]){townPlay.visit(id);return;}const go=f=>()=>{if(f())followTrip();};
 menu(FRIENDS[id],[{label:'คุยด้วย',run:go(()=>townPlay.talkTo(id,true))},{label:'เล่นด้วยกัน',run:go(()=>living.shared(id))},{label:'ชวนมานอนค้าง',run:()=>stay.ask(id)},townPlay.hasTreat()&&{label:'ให้ขนม',run:go(()=>townPlay.gift(id))}]);}
// What goes in an empty bed: whatever she has, and least of what she grew lately.
const seedToSow=()=>pickFresh(s,CROPS.filter(c=>!c.paddy&&s.seeds[c.id]>0))?.id;
function plotAction(index,manual=true,wanted=''){const p=s.plots[index],c=CROPS.find(c=>c.id===p?.crop),layout=PLOTS[index];if(!layout)return false;
 const id=!p?'plant':!p.watered?'water':p.growth>=c.seconds?'harvest':'inspect';
 if(id==='inspect'){say(`${c.name}กำลังโต อีกไม่นานก็ได้กินแล้ว`);return false;}
 const crop=wanted||seedToSow();if(id==='plant'&&!crop)return townPlay.seeds(manual);
 const name=c?.name??CROPS.find(c=>c.id===crop)?.name;
 return start({id,name:'แปลงผัก',action:{plant:'ปลูก',water:'รดน้ำ',harvest:'เก็บ'}[id]+name,anchor:{...layout.anchor},look:layout,mode:'Idle',duration:3,complete:()=>id==='plant'?plant(s,index,crop):id==='water'?water(s,index):harvest(s,index),message:{plant:`ปลูก${name}แล้ว 🌱`,water:'ชุ่มฉ่ำแล้ว 💧',harvest:`${name}โตเต็มที่เลย เอาไปทำกับข้าวดีกว่า 🧺`}[id]},manual);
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
 {const far=farAt(actor.position);if(far){({sea,fair,camp,ski,orchard})[far].auto();return;}}
 if(fire.auto()||repairs.auto())return;
 if(care.auto())return;
 if(care.ill()){takeItEasy();return;}
 if(chores.auto()||pets.auto()||yard.auto())return;
 // With a friend in the house for the night she stays in, and the two of them have things to do.
 if(stay.auto())return;
 if(festival.auto())return;
 if(!stay.on&&(bistro.auto()||eateries.auto()||boutiques.auto()||park.auto()||barbecue.auto()||mart.auto()||spa.auto()||film.auto()||music.auto()||sea.auto()||fair.auto()||!season.id&&(camp.auto()||ski.auto()||orchard.auto())||transit.auto()))return;
 if(mealTime(s)&&daily.auto())return;
 if(fruit.auto())return;
 if(visit.auto())return;
 if(followHeart())return;
 if(homeLife?.auto())return;
 if(living?.auto())return;
 const low=[['energy',35,'bed'],['food',45,'fridge'],['hygiene',45,'shower'],['joy',45,'sofa']].filter(([k,n])=>s[k]<n).sort((a,b)=>s[a[0]]-s[b[0]]).filter(([,,id])=>!repairs.broken(id));
 if(low.length&&low[0][0]==='food'&&daily?.auto())return;
 if(low.length){useFixture(low[0][2],false);return;}
 if(daily?.auto())return;
 const planned=scheduledNeed(s);
 const friend=pickFresh(s,NEIGHBORS);if(planned==='social'&&!stay.on&&s.position.z<=7.3&&!NEIGHBORS.some(n=>didRecently(s,n.id,150))&&townPlay.talkTo(friend.id,false,'อยากไปคุยกับเพื่อนช่วงบ่าย'))return;
 if(['bed','fridge','shower','sofa'].includes(planned)&&s[planned==='bed'?'energy':planned==='fridge'?'food':planned==='shower'?'hygiene':'joy']<72){useFixture(planned,false);return;}
 if(s.social<55){hello();return;}
 if(townPlay?.auto())return;
 if(!stay.on&&(hood.auto()||swim.auto()||bike.auto()))return;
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
const PLACES={town:{x:-19.2,z:21.6,back:2.3,name:'ทั้งเมือง'},house:{x:3.6,z:-1.5,back:1.42,name:'ทั้งบ้าน'},park:{x:-21.4,z:-9.2,back:.98,name:'สวน'},sea:{x:SEA.x+.2,z:SEA.z-2.2,back:1,name:'ทะเล',eye:[4.5,7.4,18.5]},fair:{x:FAIR.x+.2,z:FAIR.z-3.2,back:1,name:'ตลาดนัด',eye:[3.6,9.6,23.5]},orchard:{x:ORCHARD.x+.2,z:ORCHARD.z-2.0,back:1,name:'บ้านสวน',eye:[2.2,10.2,21.5]},camp:{x:CAMP.x+.2,z:CAMP.z-2.4,back:1,name:'ดอย',eye:[4.2,7.0,18.5]},ski:{x:SKI.x-.2,z:SKI.z-6,back:1,name:'ลานสกี',eye:[3.4,10.5,27]},quarter:{...QUARTER.centre,back:1,name:QUARTER.name,eye:[1.6,12.5,18.5]}},ROUND=['town','quarter','house','park'];
const hereabouts=()=>farAt(actor.position)||(inQuarter(actor.position)?'quarter':inPark(actor.position)?'park':inTown(actor.position)||onStreet(actor.position)?'town':'house'),viewCentre=()=>PLACES[hereabouts()];
// The camera walks to where it is going instead of jumping there; a hand on the picture stops it.
let glide=null,overview='house',here='',frames=0;const vec=(x,y,z)=>new T.Vector3(x,y,z);
function look(target,position,{now=false,following=false}={}){follow=following;cameraButton();if(now||farAt(target)!==farAt(d.controls.target)){glide=null;d.controls.target.copy(target);d.camera.position.copy(position);d.controls.update();}else glide={target,position,from:[d.controls.target.clone(),d.camera.position.clone()],start:{x:actor.position.x,z:actor.position.z},t:0};}
// Real seconds, not hers: the camera still moves while her time stands still.
let cameraAt=0,room=[0,0];
function moveCamera(){
 const at=performance.now(),dt=Math.min(.05,(at-cameraAt)/1000);cameraAt=at;
 house.shell.show((follow||show.on&&!show.wide)&&roomOf(actor.position)?'low':s.view,dt);
 if(glide){glide.t=Math.min(1,glide.t+dt/1.1);const k=T.MathUtils.smootherstep(glide.t,0,1),on=follow?vec(actor.position.x-glide.start.x,0,actor.position.z-glide.start.z):vec(0,0,0);d.controls.target.lerpVectors(glide.from[0],glide.target.clone().add(on),k);d.camera.position.lerpVectors(glide.from[1],glide.position.clone().add(on),k);if(glide.t===1)glide=null;}
 else if(follow){const target=task?.phase==='doing'&&task.frame?task.frame.clone():vec(actor.position.x,.5+(task?.lift??0),actor.position.z),delta=target.sub(d.controls.target).multiplyScalar(1-Math.exp(-dt*pace*(task?.id==='ride'||task?.slides?16:5)));d.controls.target.add(delta);d.camera.position.add(delta);}
 // From far off, thin things that lie on one another could not be told apart and flickered: what is near is given up there.
 {const near=T.MathUtils.clamp(d.camera.position.distanceTo(d.controls.target)*.03,.1,1.5);if(Math.abs(near-d.camera.near)>.02){d.camera.near=near;d.camera.updateProjectionMatrix();}}
 // An open sheet takes part of the window; what one was looking at moves to the middle of the rest.
 const stage=$('stage'),w=stage.clientWidth,h=stage.clientHeight,sheet=$('sheet'),open=!sheet.hidden&&!show.on,wide=innerWidth>720,want=open?wide?[sheet.offsetWidth/2,0]:[0,sheet.offsetHeight/2-(dressing?44:0)]:[0,0],ease=1-Math.exp(-dt*7);
 room=room.map((n,i)=>Math.abs(want[i]-n)<.5?want[i]:n+(want[i]-n)*ease);
 if(room[0]||room[1])d.camera.setViewOffset(w,h,room[0],room[1],w,h);else if(d.camera.view?.enabled)d.camera.clearViewOffset();
}
// One button always goes to her. The other goes round the places: all of where she is first, then the rest, and it says where next.
const nextLook=()=>{const far=farAt(actor.position),round=far?[far,...ROUND]:ROUND;return follow||!overview?hereabouts():round[(round.indexOf(overview)+1)%round.length];};
function cameraButton(){$('camera-home').setAttribute('aria-pressed',String(follow));$('look-round').lastElementChild.textContent=PLACES[nextLook()].name;}
function home(now=false,place=hereabouts()){overview=place;const middle=PLACES[place],narrow=$('stage').clientWidth/$('stage').clientHeight<1,k=middle.back;d.camera.fov=narrow?48:35;d.camera.updateProjectionMatrix();
 // held upright, the town is looked at straight from the front, so that its whole width fits
 if(narrow&&place==='town')return look(vec(middle.x-.6,0,middle.z+.4),vec(middle.x+1.6,58,middle.z+53.4),{now});
 // on its side, from low enough that the four rows of shops close up a little and all of them fit
 if(place==='town')return look(vec(-19,0,28.4),vec(-10,35.2,74.4),{now});
 if(middle.eye){const [x,y,z]=middle.eye,k=narrow?1.35:1;return look(vec(middle.x,.6,middle.z),vec(middle.x+x*(narrow?.4:1),y*k,middle.z+z*k),{now});}
 look(vec(middle.x,0,middle.z),vec(middle.x+(narrow?10:7.6)*k,(narrow?24:15)*k,middle.z+(narrow?24.85:17.4)*k),{now});}
function focus(x,z){look(vec(x,.2,z),vec(x+3,8,z+8));}
function followTrip(){const {x,z}=actor.position;look(vec(x,.5,z),vec(x+4,9,z+10),{following:true});return true;}
// What she is doing may have its own best place to be seen from (over the counter, in the cinema); then that is where she is found.
let seenFrom=null;
function findHer(){for(const o of [transit,fair])if(o.riding){follow=true;cameraButton();o.watch();return;}const {x,z}=actor.position;if(task&&seenFrom?.task===task&&task.phase==='doing')look(seenFrom.target.clone(),seenFrom.eye.clone(),{following:true});else look(vec(x,.7,z),vec(x+1.8,3.3,z+6),{following:true});}
$('camera-home').onclick=()=>findHer();$('look-round').onclick=()=>home(false,nextLook());
// Walls down, walls up, roof on: one button goes round the three. Going in to look at her takes the walls away for as long as one looks.
const wallsButton=()=>{$('go-walls').lastElementChild.textContent=VIEWS.find(v=>v.id===s.view).name;};
$('go-walls').onclick=()=>{s.view=nextView(s.view);if(follow&&s.view!=='low')home();wallsButton();save();};wallsButton();
d.controls.zoomToCursor=true;d.controls.screenSpacePanning=true;d.controls.minDistance=2.5;d.controls.maxDistance=78;d.controls.minPolarAngle=.3;d.controls.maxPolarAngle=1.5;home(true);
matchMedia('(max-width:720px)').addEventListener('change',()=>{home(true);if(dressing)seeDressing();});matchMedia('(orientation:portrait)').addEventListener('change',()=>{if(dressing)seeDressing();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('object-menu').hidden=true;});$('stage').addEventListener('pointerdown',()=>{$('object-menu').hidden=true;});
$('cancel-action').onclick=()=>{stopCurrent();say('พักไว้ก่อนก็ได้');};
// Her time, faster: she walks, cooks and grows with it. A new visit always begins at the usual pace.
let pace=1;const PACES=[1,3,10,20];
function setPace(n){pace=n;const b=$('time-pace');b.setAttribute('aria-pressed',String(n>1));b.setAttribute('aria-label',`เวลาเดินเร็ว ${n} เท่า แตะเพื่อเปลี่ยน`);b.lastElementChild.textContent='×'+n;if(n>1&&!s.timeScale){s.timeScale=1;save();}}
$('time-pace').onclick=()=>setPace(PACES[(PACES.indexOf(pace)+1)%PACES.length]);
// The clock on the wall and the waits between two things she does are counted in real time, so they are pulled along.
function hurry(dt){if(pace<=1||dt<=0)return;const more=(dt-dt/pace)*1000;s.clockEpoch-=more;manualUntil-=more;nextAuto-=more;}
function togglePause(){s.timeScale=s.timeScale?0:1;save();render();}
function render(){
 syncClock(s);ui?.render();
 const hour=Math.floor(s.minute/60),minute=Math.floor(s.minute%60);$('clock').textContent=`${sunPhase(s.minute,s.day).daylight>0?weatherFor(s.day).icon:'🌙'} ${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')} · วันที่ ${s.day}`;
 const next=actionQueue[0]?.action;
 $('doing').textContent=(!task?'พักอยู่เฉย ๆ':task.phase==='exiting'?'กำลังลุกขึ้น':task.phase==='walking'?(task.id==='walk'?'กำลังเดินไป'+task.name:'กำลังไป'+task.action):task.action)+(next?` · เดี๋ยวไป${next}`:'');$('cancel-action').hidden=!task?.manual;
}
const festival=setupFestival(s,season,{start,remember,say,elsewhere:{krathong:(manual,reason)=>fair.do.krathong(manual,reason)}});
const hood=setupHood(s,d,house,actor,{start,say,menu,getTask:()=>task,followTrip,invite:id=>visit.invite(id),stay:id=>stay.ask(id)});
const park=setupPark(s,d,house,actor,{start,say,menu,followTrip,hood:hood.scene,sound:k=>living.audio.play(k)});
// Whoever is asked in, from the town or from across the lane
const callers=Object.fromEntries(['invite','settled','guest','dismiss'].map(k=>[k,(id,...more)=>(hood.scene.has(id)?hood.scene:town)[k](id,...more)]));
const dream=setupDream(s,d,house,d);
const visit=setupVisit(s,d,house,actor,callers,{start,getTask:()=>task,say,save,festival:()=>season.id,staying:{on:()=>stay.on,begin:id=>stay.begin(id)}});
const stay=setupStay(s,d,house,actor,callers,{start,say,save,view:(...a)=>view(...a),sound:k=>living.audio.play(k),busy:()=>visit.here||!!season.id&&task?.id.startsWith('festive'),adopt:Object.assign((id,lines)=>visit.adopt(id,lines),{night:id=>visit.invite(id,true)})});
const album=setupAlbum(s,d,house,actor,{friend:()=>visit.id});
const swim=setupPool(s,{start,say,remember,rinse:()=>useFixture('shower',false,'อาบน้ำล้างตัวหน่อย')});
const bike=setupBike(s,d,house,actor,{start,say,ring:()=>living.audio.ring()}),rideOut=kind=>()=>{if(bike.ride(kind))followTrip();};
const yard=setupYard(s,d,house,actor,{start,say,menu,getTask:()=>task});
const restock=manual=>homeLife.act('restock',manual);
townPlay=setupTownPlay(s,{restock,start,say,followTrip,getPosition:()=>s.position,getNeighborPosition:id=>town.neighborPosition(id)});
farm=setupFarm(s,house,{start,say,seeds:townPlay.seeds});
furniture=setupFurniture(s,house,{beforeEdit:()=>new Promise(resolve=>{if((d.worldTimeScale?.()??1)===0){cancel();resolve();}else leaveActivity(()=>{cancel();resolve();});}),afterEdit:nextQueued,changed:()=>{render();save();},busy:()=>!!dressing,focus});

const care=setupCare(s,d,house,actor,{start,say,followTrip,nap:()=>homeLife.act('nap',false),preview:new URLSearchParams(location.search).get('ill')??''});
const bistro=setupBistro(s,d,house,actor,{start,say,followTrip,menu}),eateries=setupEateries(s,d,house,actor,{start,say,followTrip,menu});
const tableFriend=setupTableFriend(town,{say,free:id=>visit.part(id)}),boutiques=setupWearShops(s,d,house,actor,{root:$('shop-page'),start,say,followTrip,equip,changed(){equip();render();save();},open(id){s.wearing='';boutiques.begin(id);dressing={shop:id};ui.open('shop');equip();seeDressing();}});
// Something she does may be better seen from elsewhere; whoever holds the camera keeps it.
const view=(target,eye)=>{seenFrom={task,target:target.clone(),eye:eye.clone()};if(follow&&!show.on)look(target,eye,{following:true});},sound=k=>living.audio.play(k);
const pan=angle=>{if(!follow||show.on||!angle)return;const turn=p=>p.applyAxisAngle(vec(0,1,0),angle);if(glide){for(const [eye,at]of [[glide.position,glide.target],[glide.from[1],glide.from[0]]])eye.copy(turn(eye.clone().sub(at)).add(at));}const {position}=d.camera,{target}=d.controls;position.copy(turn(position.clone().sub(target)).add(target));};
const music=setupMusic(s,d,house,actor,{start,say,menu,followTrip,view,note:(...a)=>living.audio.note(...a)});
// What was chosen in a pet shop goes home with her; without anything she just stops looking.
const pets=setupPets(s,d,house,actor,{root:$('pet-page'),start,say,menu,followTrip,view,sound,openPage:id=>ui.open(id),changed(){render();save();},veil:on=>$('veil').classList.toggle('down',on&&(follow||show.on)),
 finish(id,next){if(task?.id!==id)return;if(!next){stopCurrent();return;}task.complete=()=>true;task.next=next;leaveActivity(complete);findHer();}});
const film=setupCinema(s,d,house,actor,{start,say,menu,followTrip,view,sound}),transit=setupTransit(s,d,house,actor,{start,say,menu,followTrip,view,pan,sound,arrived:to=>({sea,fair,camp,ski,orchard})[to].arrived(),crossing:()=>[actor.position,...onFoot()].some(nearCross),before:(...a)=>luggage.first(...a),after:(...a)=>luggage.after(...a),
 // The picture is dark for a moment only for whoever travels with her.
 veil:on=>$('veil').classList.toggle('down',on&&(follow||show.on)),carry(by){if(!follow&&!show.on)return;for(const v of [d.controls.target,d.camera.position,...(glide?[glide.target,glide.position,...glide.from]:[])])v.add(by);if(glide){glide.start.x+=by.x;glide.start.z+=by.z;}}});
const elsewhere=createElsewhere(house),byTaxi=(to,how)=>transit.go(transit.best(to)?'car':'taxi',to,how),sea=setupSea(s,d,house,actor,{start,say,menu,view,sound,place:elsewhere,ride:byTaxi}),fair=setupFair(s,d,house,actor,{start,say,menu,view,sound,place:elsewhere,ride:byTaxi,tune:n=>living.audio.fairground(n),festival:()=>season.id}),orchard=setupOrchard(s,d,house,actor,{start,say,menu,view,sound,place:elsewhere,ride:byTaxi}),camp=setupCamp(s,d,house,actor,{start,say,menu,view,sound,place:elsewhere,ride:byTaxi});ski=setupSki(s,d,house,actor,{start,say,menu,view,sound,place:elsewhere,ride:byTaxi,shop:()=>boutiques.go('ski'),wear(id){s.wearing=id===s.clothes?'':id;equip();}});const luggage=setupSuitcase(s,d,house,actor,{start,say,menu,view,sound,trip:()=>transit.trip,go:to=>byTaxi(to),wear(id){s.wearing=id===s.clothes?'':id;equip();}});elsewhere.stay.add(luggage.all);
createQuarter(house);const barbecue=setupBarbecue(s,d,house,actor,{start,say,menu,view,sound,followTrip,town,hood:hood.scene,free:id=>visit.part(id),later(ids){for(const id of ids)if(FRIEND_PREFS[id])together(s,id,'บาร์บีคิว','ลานปิ้งย่าง');}});
const mart=setupMart(s,d,house,actor,{start,say,menu,view,sound,followTrip});
const spa=setupSpa(s,d,house,actor,{start,say,menu,equip,view,sound,followTrip,play:(...a)=>play(...a)});
const quarter={barbecue,mart,spa};
const shopLife=createShopLife(house,[...care.shops,...bistro.shops,...eateries.shops,...boutiques.shops,...film.shops,...music.shops,...pets.shops,...barbecue.shops,...mart.shops,...spa.shops]);
// Everybody else who may be about to cross the road.
const onFoot=()=>[...shopLife.people.filter(p=>p.path.length).map(p=>p.v.g.position),...NEIGHBORS.map(n=>town.neighborPosition(n.id)),...hood.scene.folk.map(f=>f.v.g.position)].filter(Boolean);
const casters=[];d.scene.traverse(o=>{if(o.isLight&&o.castShadow)casters.push(o);});
const shopLight=setupShopLight(house.world),clearView=setupClearView(house.world,{...eateries.rooms,...boutiques.rooms});
// Out of the shop again: what was bought goes home with her, in a bag.
function leaveShop(){if(!dressing?.shop)return;const {shop}=dressing;dressing=null;const got=boutiques.end();save();if(task?.shop!==shop)return;if(!got.length){stopCurrent();return;}if(shop==='ski'){say('อุ่นจังเลย! กลับบ้านแล้วจะเก็บเข้าตู้นะ ♡');stopCurrent();findHer();return;}task.complete=()=>true;task.next=Object.assign(()=>boutiques.putAway(got),{home:true});leaveActivity(complete);findHer();}
const chores=setupChores(s,d,house,actor,{start,say});
const repairs=setupRepairs(s,d,house,actor,{start,say,getTask:()=>task}),fire=setupKitchenFire(s,d,house,actor,{start,say,getTask:()=>task,repairs});house.targets.push(fire.target);
daily=setupDailyLife(s,d,house,actor,{start,say,restock,mishaps:Object.assign(chores,{flares:fire.flares})});
living=setupLiving(s,d,house,actor,town,{start,chore:chores.floor,getTask:()=>task,useFixture,meal:(manual,reason)=>daily.cook(undefined,manual,reason),chat:(id,manual,reason)=>townPlay.talkTo(id,manual,reason),say,save});
homeLife=setupHomeLife(s,d,house,actor,{start,say,save,bathe:reason=>useFixture('shower',false,reason),relieve:()=>useFixture('toilet',false)});
const cameraView=setupLivingCamera(d,()=>[...house.targets,...town.targets,...daily.targets]);
for(const o of [transit.scene.vehicles,house.marker])elsewhere.stay.add(o);
show=setupShowMode(d,actor,cameraView,{started:()=>{freeCamera();ui.open('');$('object-menu').hidden=true;manualUntil=0;nextAuto=Math.min(nextAuto,Date.now()+3000);},center:viewCentre,floor:()=>/^(mishap|clean|chore|scrub)-/.test(task?.id??'')&&['doing','exiting'].includes(task.phase),riding:()=>task?.slides?'level':transit.riding,   // on the slope the camera stays low: from above there is nothing but snow
 dreaming:()=>dream.on});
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
// Short of something for the dish: she goes and gets it, and the cooking follows if it can.
function fetchFor(what,meal){const c=CROPS.find(c=>c.id===what);if(what==='fish'){if(daily.fish(true)){followTrip();say(`ไม่มีปลาเลย ไปตกปลามาทำ${meal.name}กัน`);}return;}
 if(c.paddy){const i=[0,1].find(i=>['harvest','plant','water'].includes(riceAction(s,i)));if(i===undefined)say('ข้าวในนากำลังโต รอรวงเป็นสีทองก่อนนะ 🌾');else if(farm.act(i))say(s.farm.paddies[i]?.growth>=180?'ไปเกี่ยวข้าวมาก่อนนะ':'ข้าวหมดแล้ว ไปปลูกในนาหลังบ้านก่อนนะ');return;}
 const at=k=>s.plots.findIndex(p=>p?.crop===what&&p.watered&&(p.growth>=c.seconds)===k),ripe=at(true);if(ripe>=0){if(plotAction(ripe))task.next=()=>daily.cook(meal.id);say(`ไปเก็บ${c.name}ในสวนมาก่อนนะ`);return;}
 if(at(false)>=0||s.plots.some(p=>p?.crop===what)){say(`${c.name}ในสวนกำลังโต รออีกนิดนะ`);return;}
 const empty=s.plots.findIndex(p=>!p);if(empty<0){say(`${c.name}หมดแล้ว ไว้แปลงว่างแล้วปลูกกันนะ`);return;}if(!(s.seeds[what]>0)){say(`เมล็ด${c.name}หมดแล้ว ไปเอาที่ร้านเมล็ดก่อนนะ`);townPlay.seeds(true);return;}
 plotAction(empty,true,what);say(`${c.name}หมดแล้ว ปลูกไว้ก่อนนะ เดี๋ยวได้กิน${meal.name}`);}
const cookMenu=setupCookMenu(s,$('cook-page'),{cook:id=>daily.cook(id),say,fetch:fetchFor,close:()=>ui.open('')});
// Another life opened from a file takes this one's place, and from then on nothing of this one is written any more.
const saves=setupSavePage($('save-page'),{current:()=>{s.last=Date.now();return asKept();},album:()=>album.all,replace(text){moving=true;try{localStorage.setItem(SAVE_KEY,text);}finally{location.reload();}}});
ui=setupLifeUI(s,{saves,ill:care.ill,cook:cookMenu,furniture,audio:living.audio,album,save,dress,shop:{close:leaveShop,title:()=>boutiques.name(dressing?.shop)},pet:{close:pets.close,title:pets.title},togglePause});
const moments=[['perk','หูตั้งฟังเสียง','Idle','Perk'],['stretch','บิดขี้เกียจ','Idle','Happy'],['lookaround','มองรอบบ้าน','Idle','Wide'],['hum','ฮัมเพลง','Sing','Happy'],['cheer','เต้นดีใจ','Dance','Laugh']];
function moment(id,manual=true,reason=''){const m=moments.find(m=>m[0]===id);return start({id:m[0],name:m[1],action:m[1],anchor:{...s.position},mode:m[2],emotion:m[3],duration:7,reason,effects:{joy:5}},manual);}
// `there` is a place she was asked to do it in, and then she sets about it in what she has on: a walk to the wardrobe first looked like not being heard.
function play(id,manual=true,reason='',there=null){const m=MOVES.find(m=>m.id===id),anchor=there??moveSpot(s,m),changed=!!there&&![...RAIN,...SWIM].includes(wearing(s)),slip=['rope','ball','hula'].includes(id)&&slips(s,id)?id:'';return start({id:'move-'+id,changed,name:m.name,action:m.name,anchor,look:id==='run'?{...SPOTS.treadmill.look}:m.at?{...SPOTS[m.at].look}:{x:anchor.x+1.5,z:anchor.z+6},mode:'Idle',emotion:'Happy',duration:slip?5.5:m.duration,slip,reason,effects:{joy:slip?2:7,energy:m.energy}},manual);}

const ray=new T.Raycaster();let down=null;const canvas=d.renderer.domElement;
canvas.setAttribute('role','application');canvas.setAttribute('aria-label','ฉากบ้านของลาเต้ แตะพื้นเพื่อเดิน แตะเฟอร์นิเจอร์เพื่อทำกิจกรรม');
const freeCamera=()=>{glide=null;overview='';if(follow)follow=false;cameraButton();};canvas.addEventListener('wheel',freeCamera,{passive:true});
const aimed=e=>{const r=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),d.camera);return ray.ray;};
// What she plays may be played with her: a module that has `hand` is asked first whether a touch was meant for its game.
const fruit=setupFruitBasket(s,d,house,actor,{start,say,menu,sound});
const games=()=>[transit,barbecue,spa,fair,camp,ski,orchard,park,music,sea,film,daily,bike].filter(m=>m?.hand),taken=(kind,e,floor)=>!show.on&&task?.phase==='doing'&&games().some(m=>m.hand(kind,aimed(e),floor));let holding=false;
const letGo=e=>{if(!holding)return false;holding=false;d.controls.enabled=true;taken('up',e);return true;};
canvas.addEventListener('pointerdown',e=>{if(e.button===0&&e.isPrimary&&taken('down',e)){holding=true;down=null;d.controls.enabled=false;return;}if(e.button!==0||!e.isPrimary){down=null;freeCamera();return;}down={x:e.clientX,y:e.clientY};},{capture:true});canvas.addEventListener('pointercancel',e=>{down=null;letGo(e);});
canvas.addEventListener('pointermove',e=>{if(holding)taken('move',e);});
// A tap on a shop goes to that shop. From far off its whole floor counts, as it is too small there to aim at a wall.
const enterShop=a=>{if(a==='bistro')bistro.ask();else if(a==='cinema')film.ask();else if(music.tapped(a)||pets.tapped(a));else if(a.startsWith('shop-'))boutiques.go(a.slice(5));else if(a.startsWith('eat-'))eateries.ask(a.slice(4));else if(a.startsWith('care-'))care.go(a.slice(5));else return false;return true;};
// Each thing in the exercise room is for what one does with it.
const exerciseWith=id=>id==='mat'?menu('เสื่อออกกำลังกาย',[['exercise','ออกกำลังกาย'],['yoga','เล่นโยคะ']].map(([m,label])=>({label,run:()=>play(m,true,'',{...GYM})}))):SPOTS[id]&&id!=='treadmill'?play(id,true,'',{...SPOTS[id].anchor}):play({weights:'lift',ball:'bounce',hoop:'hula',rope:'rope',football:'ball',treadmill:'run'}[id],true,'',id==='treadmill'?{...SPOTS.treadmill.anchor}:{...GYM});
canvas.addEventListener('pointerup',e=>{if(letGo(e))return;if(e.button!==0||!down)return;const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y);down=null;if(moved>7||show.on)return;const rect=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),d.camera);const hits=ray.intersectObjects([...house.targets,...town.targets,...daily.targets,living.aquarium,d.model,...house.floors,...town.floors],true);const hit=hits.find(h=>{let top=null;for(let node=h.object;node;node=node.parent){if(!node.visible)return false;top=node;}return top===d.scene;});if(taken('tap',e,hit&&[...house.floors,...town.floors].includes(hit.object)?{x:hit.point.x,z:hit.point.z}:null))return;if(!hit)return;let o=hit.object;while(o){if(o.userData.homeAction){if(yard.tapped(o.userData.homeAction)||hood.tapped(o.userData.homeAction)||park.tapped(o.userData.homeAction)||barbecue.tapped(o.userData.homeAction)||mart.tapped(o.userData.homeAction)||spa.tapped(o.userData.homeAction)||transit.tapped(o.userData.homeAction)||sea.tapped(o.userData.homeAction)||fair.tapped(o.userData.homeAction)||camp.tapped(o.userData.homeAction)||orchard.tapped(o.userData.homeAction)||fruit.tapped(o.userData.homeAction)||ski.tapped(o.userData.homeAction)||luggage.tapped(o.userData.homeAction)||stay.tapped(o.userData.homeAction)||festival.tapped(o.userData.homeAction,o.userData.who));else if(o.userData.homeAction.startsWith('mess-'))chores.clean(o.userData.homeAction.slice(5));else if(o.userData.homeAction==='caddy')chores.scrub();else if(enterShop(o.userData.homeAction));else if(o.userData.homeAction==='tools')menu('ของทำความสะอาด',['vacuum','mop','sweep'].map(id=>({label:{vacuum:'ดูดฝุ่น',mop:'ถูบ้าน',sweep:'กวาดบ้าน'}[id],run:()=>chores.floor(id)})));else if(o.userData.homeAction==='extinguisher'){if(!fire.wipe(true))say('ถังดับเพลิงพร้อมใช้เสมอ');}else if(o.userData.homeAction==='laundry'&&repairs.tapped('washer')||o.userData.homeAction==='gym-treadmill'&&repairs.tapped('treadmill'));else if(o.userData.homeAction==='clothesline')homeLife.act(s.home.dryClothes?'collect':'laundry');else if(o.userData.homeAction.startsWith('gym-'))exerciseWith(o.userData.homeAction.slice(4));else if(o.userData.homeAction==='pool')swim.go();else if(o.userData.homeAction==='bike')menu('จักรยาน',[{label:'ปั่นเข้าเมือง',run:rideOut('town')},{label:'ปั่นรอบบ้าน',run:rideOut('around')}]);else if(o.userData.homeAction.startsWith('lounger-'))swim.lie(Number(o.userData.homeAction.slice(8)));else if(o.userData.homeAction==='pool-side')break;else if(o.userData.homeAction==='desk')menu('โต๊ะทำงาน',[{label:'เขียนไดอารี่',run:()=>living.hobby('diary')},{label:'วาดรูป',run:()=>living.hobby('draw')}]);else if(o.userData.homeAction==='armchair')living.hobby('read');else homeLife.act(o.userData.homeAction);return;}if(o.userData.daily){if(o.userData.daily==='fish')daily.fish();else {const ready=Object.entries(s.daily.dishes).find(([,n])=>n>0);if(ready)daily.dine(ready[0]);else daily.cook();}return;}if(o.userData.wardrobe){ui.open('dress');return;}if(o===living.aquarium){watchTank();return;}if(o.userData.paddy!==undefined){farm.act(o.userData.paddy);return;}if(o.userData.town){visitTown(o.userData.town);return;}if(o.userData.fixture){if(furniture.open)furniture.select(o.userData.fixture);else showObjectMenu(o.userData.fixture);return;}if(o.userData.plot!==undefined){plotAction(o.userData.plot);return;}if(o===d.model){showActorMenu();return;}o=o.parent;}const p={x:hit.point.x,z:hit.point.z},court=hit.distance>20&&courtAt(p),shop=hit.distance>20&&shopAt(p),home=hit.distance>20&&plotAt(p);if(court){park.ask(court);return;}if(home){hood.ask(home.id);return;}if(shop){enterShop(shop.action);return;}if(walkable(p))start({id:'walk',name:roomAt(p),action:'เดิน',anchor:p,duration:0});else say('เลือกพื้นว่างที่เดินถึงได้เลยนะ');});
d.setWorldFrame((dt,time)=>{if(document.hidden)return;hurry(dt);album.update(task);syncClock(s);if(dt>0){advance(s,dt/(s.timeScale||1),{clock:false,rate:CLOCK_RATE/60,wear:3});saveElapsed+=dt;if(saveElapsed>=10){save();saveElapsed=0;}}
 if(dt>0&&task?.phase==='walking'&&task.neighborId){const p=town.neighborPosition(task.neighborId);if(p){task.look=p;if(Math.hypot(p.x-actor.position.x,p.z-actor.position.z)<1.8){task.anchor={x:actor.position.x,z:actor.position.z};task.path=[];}else if((task.repath??0)<=time){task.repath=time+.5;const candidates=[{x:p.x,z:p.z-1.2},{x:p.x-1.2,z:p.z},{x:p.x+1.2,z:p.z},{x:p.x,z:p.z+1.2}];for(const dest of candidates){const path=findPath({x:actor.position.x,z:actor.position.z},dest);if(path){task.anchor=dest;task.path=path;break;}}}}}
 if(task?.phase==='walking'){const walkingPace=s.energy<35?.62:s.joy<30?.82:1;d.clips.Walk_Test?.setEffectiveTimeScale(walkingPace);let travel=dt*1.7*walkingPace*(task.rush?1.5:1);while(travel>0&&task?.path.length){const p=task.path[0],dx=p.x-actor.position.x,dz=p.z-actor.position.z,dist=Math.hypot(dx,dz);actor.rotation.set(0,Math.atan2(dx,dz),0);if(dist<=travel){actor.position.set(p.x,0,p.z);task.path.shift();travel-=dist;}else{actor.position.x+=dx/dist*travel;actor.position.z+=dz/dist*travel;travel=0;}}syncPosition();if(dt>0&&task&&!task.path.length)begin();}
 else if(task?.phase==='doing'){task.remaining-=dt;
  // A night is eight hours of nothing to look at, so it goes by faster while she sleeps, and she gets up with the light.
  if(task.untilDawn){if(isNight(s))s.clockEpoch-=dt*1000*(NIGHT_PACE-1);else{const left=task.wake??1;task.untilDawn=false;task.duration=task.duration-task.remaining+left;task.remaining=left;}}if(task.remaining<=0)leaveActivity(complete);}
 moveCamera();
 // From so far off nobody sees a shadow come two frames late, and drawing them is a third of all the work.
 // (Never before each light has had its first shadow: without one, nothing it falls on can be drawn.)
 d.renderer.shadowMap.autoUpdate=d.camera.position.distanceTo(d.controls.target)<20||(frames=(frames+1)%3)===0||casters.some(l=>l.visible&&!l.shadow.map);
 if(follow&&hereabouts()!==here){here=hereabouts();cameraButton();}
 show.update(dt/pace);if(dressing?.shop&&task?.shop!==dressing.shop)ui.open('');boutiques.update(task,dt,time);
 elsewhere.show(farAt(d.controls.target));house.update(s,time,task,transit.riding?actor.position:null,actor.position);clearView(d.controls.target,d.camera.position);shopLight.update(s,dt);town.world.traverse(o=>{if(o.userData.overviewLabel)o.visible=!document.body.classList.contains('immersive')&&d.camera.position.distanceTo(d.controls.target)>20;});{const night=1-sunPhase(s.minute,s.day).daylight;pool.update(time,night,skyMood(s.minute,s.day).rain);
  // clothes are looked at with the light on, and the whole town with a little more than there is
  const bright=d.renderer.toneMappingExposure,wantBright=1+night*(dressing?.shop?.5:dressing?.9:task?.phase==='doing'&&['cinema-film','ride'].includes(task.id)?.5:overview==='town'&&!follow&&!show.on?.35:0);d.renderer.toneMappingExposure=Math.abs(bright-wantBright)<.004?wantBright:bright+(wantBright-bright)*(1-Math.exp(-dt*4));festival.look(time);season.update(time,night,s.minute/60);}town.update(time,s.minute,s.friendship,task,actor,s);const townEvent=town.consumeEvent();if(townEvent&&!s.living.memories.some(e=>e.day===s.day&&e.ref===townEvent.event))remember(s,'town',townEvent.text,townEvent.event);const heardFrom=town.consumeFolk();if(heardFrom)say(overhear(s,heardFrom));farm.update(time);uiElapsed+=dt;if(uiElapsed>.4){render();uiElapsed=0;}if(dt>0){if(fire.burning&&!task)fire.auto();nextQueued();runAuto();}
});
moves=createPlayMoves(d,house,actor);
// Her coat follows the days; a brush or a pair of scissors at work takes it back little by little.
const furry={long:0,tangle:0};{const how=new URLSearchParams(location.search).get('fur');if(how){const now=nowOf(s)+99;s.day+=99;s.clockDay=(s.clockDay??0)+99;s.home.fur={brushed:now-(how==='long'?0:6),cut:now-(how==='messy'?0:20)};}}
function wearFur(dt){const want=furLook(s),done=task?.phase==='doing'?T.MathUtils.clamp(1-(task.remaining-2)/Math.max(1,task.duration-4),0,1):0;if(task?.id==='home-brush'||task?.id==='care-salon')want.tangle*=1-done;if(task?.id==='care-salon')want.long*=1-done;
 for(const k in furry)furry[k]=T.MathUtils.damp(furry[k],want[k],3,dt);d.look?.coat({long:furry.long,tangle:furry.tangle*(1-.7*s.home.wetFur),bare:worn.hat!=='none'});}
d.setPoseFrame((dt,time)=>{if(dt<=0)return;wearFur(dt);
 const poorly=care.face(),face=poorly&&!(task?.phase==='doing'&&(task.emotion||task.mode==='Sleep'||task.id==='home-nap'))&&time%9<5?poorly:faceFor(feeling(s),task,time);d.setExpression(face);   // the scenes below may still ask for another
 daily?.express(face,dt);
 if(exitMotion){
  const exit=exitMotion;exit.elapsed+=dt;const a=T.MathUtils.smoothstep(exit.elapsed,0,.8);
  d.samplePose('Idle',.2);
  for(const [b,p,q]of exit.bones){b.position.lerpVectors(p,b.position.clone(),a);b.quaternion.slerpQuaternions(q,b.quaternion.clone(),a);}
  actor.position.lerpVectors(exit.position,new T.Vector3(task.anchor.x,0,task.anchor.z),task.id==='fridge'?T.MathUtils.smoothstep(a,.45,1):a);
  d.root.quaternion.slerpQuaternions(exit.root,new T.Quaternion(),a);
  moves.leave(a);motion.leave(a);daily?.leave(a,exit.finished);living?.leave(a);homeLife?.leave(a);chores.leave(a,exit.finished);care.leave(a);bistro.leave(a);eateries.leave(a);park.leave(a);film.leave(a);music.leave(a);sea.leave(a);fair.leave(a);camp.leave(a);orchard.leave(a);barbecue.leave(a);mart.leave(a);spa.leave(a);ski.leave(a);pets.leave(a,dt,time);tableFriend.update(task,dt,time,actor);shopLife.update(s,task,dt,time,actor);
  if(a===1){exitMotion=null;exit.callback();}
  return;
 }
 moves.update(task,!UNHAPPY.includes(feeling(s).id),dt);pool.pose(task,dt);season.pose(task,dt);bike.pose(task,dt);yard.update(task,dt,time);park.update(task,dt,time);transit.update(task,dt,time);sea.update(task,dt,time,{night:1-sunPhase(s.minute,s.day).daylight});fair.update(task,dt,time);camp.update(task,dt,time);orchard.update(task,dt,time);fruit.update(task,dt,time);ski.update(task,dt,time);barbecue.update(task,dt,time);mart.update(task,dt,time);spa.update(task,dt,time);luggage.update(task,dt,time);pets.update(task,dt,time,1-sunPhase(s.minute,s.day).daylight);hood.update(task,dt,time);visit.update(task,dt,time);stay.update(task,dt,time);motion.update(task);daily?.update(s,task,dt);living?.update(task,dt,time);homeLife?.update(s,task,dt,time);chores.update(task,dt,time);repairs.update(task,dt,time);fire.update(task,dt,time);care.update(s,task,dt,time);{const friend=tableFriend.update(task,dt,time,actor);bistro.update(s,task,dt,time,friend);eateries.update(s,task,dt,time,friend);film.update(task,dt,time,friend);music.update(task,dt,time,friend);}shopLife.update(s,task,dt,time,actor);motion.contacts(task,true);dream.update(task,dt,time);
});
function tick(){lastTick=Date.now();if(!document.hidden){syncClock(s);render();}}
setInterval(tick,1000);
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{tick();if(document.hidden){save();}else{manualUntil=Date.now()+5000;nextQueued();}});
// A read-only snapshot supports diagnostics without allowing UI tests to mutate the game.
window.latteHome={snapshot:()=>JSON.parse(JSON.stringify({state:s,queue:actionQueue.map(x=>x.id),task:task?{id:task.id,phase:task.phase,manual:task.manual,remaining:task.remaining}:null,actor:{x:actor.position.x,y:actor.position.y,z:actor.position.z},mode:d.mode,paused:(d.worldTimeScale?.()??1)===0,audioReady:living?.audio.ready??false}))};
const pauseNotice=document.createElement('div');pauseNotice.id='pause-notice';pauseNotice.hidden=true;pauseNotice.innerHTML='<span></span><button>เดินต่อ</button>';$('stage').after(pauseNotice);
pauseNotice.querySelector('button').onclick=()=>{if(!s.timeScale)s.timeScale=1;else s.home.autoPauseClose=false;save();render();};
d.worldTimeScale=()=>{if(show.on){pauseNotice.hidden=true;const scale=document.hidden?0:pace;living?.audio.setPaused(scale===0);return scale;}const close=s.home.autoPauseClose&&d.camera.position.distanceTo(d.controls.target)<3.5,menu=!!document.querySelector('dialog[open]')||furniture?.open||!$('object-menu').hidden;pauseNotice.hidden=menu||!close&&s.timeScale!==0;pauseNotice.querySelector('span').textContent='หยุดเวลาอยู่';const scale=document.hidden||close||menu?0:s.timeScale*pace;living?.audio.setPaused(scale===0);return scale;};
s.sleeping=false;s.autoLife=true;equip();pose('Idle');render();save();say(festival.greeting()||'พี่กลับมาแล้ว ♡');
// index.html?show=1 opens straight into the show, for a tablet that is only there to be looked at
if(new URLSearchParams(location.search).has('show'))show.start(false);