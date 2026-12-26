import {initialHome,restoreHome,advanceHome} from './home-life-state.js?v=look43';
import {initialLiving,restoreLiving} from './living-state.js?v=look43';
import {initialDaily,restoreDaily} from './daily-life-state.js?v=look43';
import {OUTFITS,wearable} from './outfits.js?v=look43';
import {isGood,owns} from './shop-goods.js?v=look43';
import {RICE,initialFarm,restoreFarm,advanceFarm} from './farm-state.js?v=look43';
import {START,walkable,HOME_LAYOUT} from './house-layout.js?v=look43';
import {INGREDIENTS,RECIPES,NEIGHBORS,wishesFor} from './town-data.js?v=look43';
export const SAVE_KEY='latte-little-room-v1';
export const NEEDS=['food','joy','energy','hygiene','social'];
export const CROPS=[RICE,{id:'carrot',name:'แครอท',icon:'🥕',seconds:60,yield:2,color:'#edaa5d'},{id:'lettuce',name:'ผักกาด',icon:'🥬',seconds:100,yield:2,color:'#99b66d'},{id:'pumpkin',name:'ฟักทอง',icon:'🎃',seconds:150,yield:2,color:'#d99751'}];
export const ITEMS=[{id:'sage',name:'หมวกใบชา',kind:'hat',icon:'👒',description:'หมวกนุ่ม ๆ สีเดียวกับสวน'},{id:'rose',name:'หมวกชมพู',kind:'hat',icon:'🎀',description:'เติมสีหวานให้วันธรรมดา'},{id:'peach',name:'พรมพีช',kind:'rug',icon:'🌸',description:'มุมโปรดที่อุ่นขึ้นอีกนิด'},{id:'lamp',name:'โคมไฟดวงจันทร์',kind:'lamp',icon:'🌙',description:'แสงนวลข้างเพื่อนตัวเล็ก'}];
const clamp=(n,max=100)=>Math.max(0,Math.min(max,n));
const count=(n,fallback=0)=>Number.isFinite(n)?Math.floor(clamp(n,1000000)):fallback;
// Latte lives four times faster than we do, so one of her days passes in six real hours.
export const CLOCK_RATE=4;
const anchorClock=(s,now)=>{s.clockEpoch=now-(Number.isFinite(s.minute)?s.minute:480)*60000/CLOCK_RATE;s.clockDay=Math.max(1,count(s.day,1));};
export function syncClock(s,now=Date.now()){
 if(!Number.isFinite(now))return;
 // While the owner has stopped time the anchor moves along with the real clock, so nothing passes, tab open or closed.
 const seen=s.clockSeen;s.clockSeen=now;if(s.timeScale===0&&Number.isFinite(seen)&&now>seen&&Number.isFinite(s.clockEpoch))s.clockEpoch+=now-seen;
 if(!Number.isFinite(s.clockEpoch)||!Number.isFinite(s.clockDay))anchorClock(s,now);
 const elapsed=(now-s.clockEpoch)/60000*CLOCK_RATE;
 // A device clock that moved backwards re-anchors rather than running her days backwards.
 if(!Number.isFinite(elapsed)||elapsed<0){anchorClock(s,now);return;}
 const days=Math.floor(elapsed/1440),day=Math.max(1,s.clockDay+days);
 if(day!==s.day){s.day=day;s.ordersDone=[];}
 s.minute=elapsed-days*1440;
}
export function initial(now=Date.now()){return {version:4,home:initialHome(),living:initialLiving(),daily:initialDaily(),clothes:'wonder',wearing:'',rotations:{},furniture:JSON.parse(JSON.stringify(HOME_LAYOUT)),arranged:2,farm:initialFarm(),food:78,joy:75,energy:82,hygiene:85,social:80,hat:'none',wear:{ears:'none',neck:'none',face:'none',bag:'none',feet:'none',hands:'none'},owned:[],rug:'sage',lamp:false,sleeping:false,last:now,best:0,visits:1,view:'low',autoLife:true,timeScale:1,minute:480,day:1,position:{...START},seeds:{rice:2,carrot:3,lettuce:1,pumpkin:1},produce:{rice:0,carrot:0,lettuce:0,pumpkin:0},plots:Array.from({length:6},()=>null),ingredients:{flour:4,butter:2,sugar:2,egg:2},pastries:Object.fromEntries(RECIPES.map(r=>[r.id,0])),friendship:Object.fromEntries(NEIGHBORS.map(n=>[n.id,0])),talkedDay:{},ordersDone:[],bakedTotal:0};}
export function restore(raw,now=Date.now(),{realTime=false}={}){
 let v;try{v=JSON.parse(raw);}catch{return initial(now);}if(!v||![1,2,3,4,5].includes(v.version))return initial(now);
 const s=initial(now);s.home=restoreHome(v.home);s.daily=restoreDaily(v.daily);s.living=restoreLiving(v.living);for(const k of NEEDS)if(Number.isFinite(v[k]))s[k]=clamp(v[k]);
 for(const k of ['best','visits'])if(Number.isFinite(v[k]))s[k]=Math.max(0,Math.min(1000000,Math.floor(v[k])));
 s.owned=Array.isArray(v.owned)?[...new Set(v.owned)].filter(isGood):[];s.lastShopped=count(v.lastShopped,0);
 // What she only tried on in a shop stays there.
 const has=(slot,id)=>wearable(slot,id)&&owns(s,slot+':'+id),dress=id=>OUTFITS.some(([i])=>i===id)&&owns(s,'clothes:'+id);
 s.hat=has('hat',v.hat)?v.hat:'none';for(const slot of Object.keys(s.wear))if(has(slot,v.wear?.[slot]))s.wear[slot]=v.wear[slot];s.rug=v.rug==='peach'?'peach':'sage';s.lamp=!!v.lamp;s.sleeping=v.sleeping===true;
 if(['low','full','roof'].includes(v.view))s.view=v.view;s.autoLife=v.autoLife!==false;s.timeScale=[0,1].includes(v.timeScale)?v.timeScale:1;s.clothes=dress(v.clothes)?v.clothes:'wonder';s.wearing=dress(v.wearing)&&v.wearing!=='none'?v.wearing:'';
 if(v.version>=2){
  s.minute=Number.isFinite(v.minute)?clamp(v.minute,1439.999):480;s.day=Math.max(1,count(v.day,1));
  // Carrying the anchor across reloads is what lets her days keep passing while the tab is closed.
  if(Number.isFinite(v.clockEpoch)&&Number.isFinite(v.clockDay)){s.clockEpoch=v.clockEpoch;s.clockDay=Math.max(1,count(v.clockDay,1));s.clockSeen=Number.isFinite(v.clockSeen)?v.clockSeen:Number.isFinite(v.last)?v.last:now;}
  if(walkable(v.position))s.position={x:v.position.x,z:v.position.z};
  for(const crop of CROPS){s.seeds[crop.id]=count(v.seeds?.[crop.id],s.seeds[crop.id]);s.produce[crop.id]=count(v.produce?.[crop.id]);}
  s.plots=s.plots.map((_,i)=>{const p=v.plots?.[i],c=CROPS.find(c=>c.id===p?.crop);return c&&!c.paddy?{crop:c.id,watered:p.watered===true,growth:Number.isFinite(p.growth)?clamp(p.growth,c.seconds):0}:null;});
 }
 if(v.version>=3){
  for(const i of INGREDIENTS)s.ingredients[i.id]=count(v.ingredients?.[i.id],s.ingredients[i.id]);
  for(const r of RECIPES)s.pastries[r.id]=count(v.pastries?.[r.id]);
  for(const n of NEIGHBORS){s.friendship[n.id]=clamp(count(v.friendship?.[n.id]));s.talkedDay[n.id]=Math.min(s.day,count(v.talkedDay?.[n.id]));}
  s.ordersDone=Array.isArray(v.ordersDone)?[...new Set(v.ordersDone.filter(id=>wishesFor(s.day).some(o=>o.id===id)))]:[];s.bakedTotal=count(v.bakedTotal);
 }
 if(v.version>=4){s.farm=restoreFarm(v.farm);for(const id of ['bed','sofa','shower','sink','toilet','fridge','counter']){const a=v.rotations?.[id];if(Number.isFinite(a)&&a>=0&&a<360&&a%15===0)s.rotations[id]=a;const p=v.furniture?.[id],angle=Math.abs(p?.angle-Math.round(p?.angle))<1e-6?Math.round(p.angle):NaN;if(p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&Math.abs(p.x)<=.9&&Math.abs(p.z)<=.9&&angle>=0&&angle<360&&angle%15===0)s.furniture[id]={x:p.x,z:p.z,angle};}
  // Saves from before these two were turned round: turn them, unless somebody had already moved them.
  if(!(v.arranged>=1))for(const id of Object.keys(HOME_LAYOUT)){const p=v.furniture?.[id];if(s.rotations[id]||p&&(p.x||p.z||p.angle))continue;s.furniture[id]={...HOME_LAYOUT[id]};delete s.rotations[id];}
  // For one day (2026-12-25) the game itself turned both of them back at every start, and saved them so.
  else if(v.arranged<2){const ids=Object.keys(HOME_LAYOUT),back=id=>{const p=v.furniture?.[id];return p&&!p.x&&!p.z&&!p.angle;};if(ids.every(back))for(const id of ids){s.furniture[id]={...HOME_LAYOUT[id]};delete s.rotations[id];}}}
 const seconds=Math.min(8*3600,Math.max(0,(now-(Number.isFinite(v.last)?v.last:now))/1000));
 advance(s,seconds,realTime?{clock:false,rate:CLOCK_RATE/60}:undefined);s.last=now;s.visits++;if(realTime)syncClock(s,now);return s;
}
// `wear` is how much harder a day is on her while she is up and doing things than while nobody is home.
export function advance(s,seconds,{clock=true,rate=1,wear=1}={}){if(!Number.isFinite(seconds)||seconds<=0)return;seconds*=s.timeScale??1;seconds*=rate;advanceFarm(s,seconds);advanceHome(s,seconds);s.living.tidiness=Math.max(0,s.living.tidiness-seconds*.008);for(const [key,rate] of Object.entries({food:.025,joy:.015,energy:.018,hygiene:.02,social:.018}))s[key]=Math.max(15,s[key]-seconds*rate*.5*(s.sleeping?1:wear));if(s.sleeping)s.energy=clamp(s.energy+seconds*1.6);if(clock){const total=s.minute+seconds;if(total>=1440)s.ordersDone=[];s.day+=Math.floor(total/1440);s.minute=total%1440;}for(const p of s.plots){if(!p?.watered)continue;const c=CROPS.find(c=>c.id===p.crop);p.growth=Math.min(c.seconds,p.growth+seconds);}}
export function applyEffects(s,effects){for(const key of NEEDS)if(Number.isFinite(effects[key]))s[key]=clamp(s[key]+effects[key]);}
export function chooseItem(s,id){const item=ITEMS.find(i=>i.id===id);if(!item)return false;if(item.kind==='hat')s.hat=id;if(item.kind==='rug')s.rug=id;if(item.kind==='lamp')s.lamp=!s.lamp;return true;}
export function takeSeed(s,id){const c=CROPS.find(c=>c.id===id);if(!c||s.seeds[id]>=1000000)return false;s.seeds[id]++;return true;}
export function plant(s,index,id){const c=CROPS.find(c=>c.id===id);if(!Number.isInteger(index)||index<0||index>=s.plots.length||!c||c.paddy||s.plots[index]||s.seeds[id]<1)return false;s.seeds[id]--;s.plots[index]={crop:id,watered:false,growth:0};applyEffects(s,{energy:-2,hygiene:-2,joy:2});return true;}
export function water(s,index){const p=s.plots[index];if(!p||p.watered)return false;p.watered=true;applyEffects(s,{energy:-1,joy:2});return true;}
export function harvest(s,index){const p=s.plots[index],c=CROPS.find(c=>c.id===p?.crop);if(!c||!p.watered||p.growth<c.seconds)return false;s.produce[c.id]=clamp(s.produce[c.id]+c.yield,1000000);s.plots[index]=null;applyEffects(s,{joy:6,energy:-2,hygiene:-2});return true;}
export function plotStatus(p){if(!p)return 'แปลงว่าง';const c=CROPS.find(c=>c.id===p.crop);return !p.watered?'รอรดน้ำ':p.growth>=c.seconds?'เก็บได้แล้ว':`โตอีก ${Math.ceil(c.seconds-p.growth)} วินาที`;}
