import {BATH,splash,soil,dull,wantsScrub,scrubbed,MESSES,CHORES,RACK,PACE,messes,mishap,spill,cleaned,footprint,landing,standBy,rows,alongPrints,wayLength,PRINT_STEP,PRINTS} from './mess-state.js?v=look40';
import {FIXTURES,roomOf,findPath} from './house-layout.js?v=look40';
import {remember,pickFresh,tidyTrace} from './living-state.js?v=look40';
import {MEALS} from './daily-life-state.js?v=look40';
import {DINING} from './daily-life-scene.js?v=look40';
import {weatherFor} from './weather-state.js?v=look40';
import {createMessScene} from './mess-scene.js?v=look40';
import {createBathScene,CADDY} from './bath-scene.js?v=look40';
// Dropping, spilling, treading mud in, and putting it right again: she fetches what she needs, cleans, and hangs it back.
export function setupChores(s,d,house,actor,{start,say,getTask}){
 const scene=createMessScene(s,d,house,actor),bath=createBathScene(s,d,house,actor);let mud=0,last=null;
 const recall=(kind,text)=>remember(s,'mishap',text,kind);
 // With the tool from the rack, or straight on if she is still holding it.
 function withTool(tool,holding,then,manual){if(holding===tool)return then();const fetch=()=>start({id:'tool-fetch',name:'ลานซักล้าง',action:'หยิบ'+{broom:'ไม้กวาด',mop:'ไม้ถูพื้น',vacuum:'เครื่องดูดฝุ่น'}[tool],takes:tool,anchor:{...RACK.anchor},look:{...RACK.look},mode:'Idle',duration:1.7,next:then},manual);return holding?putBack(holding,manual,fetch):fetch();}
 function putBack(tool,manual,next){return start({id:'tool-back',name:'ลานซักล้าง',action:'เอาของไปเก็บที่',tool,anchor:{...RACK.anchor},look:{...RACK.look},mode:'Idle',duration:1.4,next},manual);}
 function finish(tool,manual){const more=messes(s)[0];return more?clean(more,manual,tool):putBack(tool,manual);}
 function clean(kind=messes(s)[0],manual=true,holding=''){
  const m=s.home.mess[kind],about=MESSES[kind];if(!m)return false;
  return withTool(about.tool,holding,()=>{const prints=m.points?alongPrints(s.position,m.points):null,at=m.points?{x:m.points[0][0],z:m.points[0][1]}:m,stand=prints?.[0]??standBy(s.position,at);if(!stand){cleaned(s,kind);return putBack(about.tool,manual);}
   return start({id:'clean-'+kind,name:about.name,action:about.action,tool:about.tool,keep:true,way:prints,anchor:{...stand},look:prints?{...prints[1]}:{...at},mode:'Idle',emotion:'',duration:prints?wayLength(prints)/PACE*1.5+2:kind==='shards'?12:10,validate:()=>!!s.home.mess[kind],
    complete(){cleaned(s,kind);remember(s,'home',about.action+'จนสะอาด','clean-'+kind);return true;},message:about.done,next:()=>finish(about.tool,manual)},manual);},manual);}
 // Sponge from the caddy, one thing after another, sponge back; the toilet has a brush of its own. What she rinsed off is on the floor then.
 function scrub(which=dull(s),manual=true){
  if(!which.length){if(manual)say('ห้องน้ำยังสะอาดอยู่เลย');return false;}
  const caddy=(id,action,holds)=>({id,name:'ห้องน้ำ',action,holds,anchor:{...CADDY.anchor},look:{...CADDY.look},mode:'Idle',duration:1.5}),wipe=which.filter(k=>k!=='toilet');
  const work=k=>({id:'scrub-'+k,fixtureId:k,anchor:{},look:{},name:BATH[k].name,action:BATH[k].action,holds:k==='toilet'?'':'sponge',mode:'Idle',emotion:'',duration:k==='shower'?15:12,effects:{hygiene:-2,joy:3},message:BATH[k].done,
   complete(){scrubbed(s,k);if(k==='shower'){s.home.wet=1;splash(s,FIXTURES.find(f=>f.id==='shower'));}remember(s,'home',BATH[k].action+'จนวาว','scrub-'+k);return true;}});
  const steps=[...wipe.length?[{...caddy('scrub-fetch','หยิบฟองน้ำที่','')},...wipe.map(work),caddy('scrub-back','เก็บฟองน้ำที่','sponge')]:[],...which.includes('toilet')?[work('toilet')]:[]];
  if(!manual)steps[0].reason='ห้องน้ำเริ่มเป็นคราบแล้ว ไปขัดกันดีกว่า';
  const go=i=>i<steps.length?start({...steps[i],next:()=>go(i+1)},manual):s.home.mess.water?clean('water',manual):false;return go(0);}
 // The whole floor of a room, up and down.
 function floor(id,manual=true,reason=''){
  const c=CHORES[id];if(!c)return false;const room=pickFresh(s,c.rooms.filter(r=>r!=='laundry'||!weatherFor(s.day).rain).map(r=>({id:id+'-'+r,room:r}))).room;
  const go=()=>{const way=rows(s.position,room);if(!way)return putBack(c.tool,manual);
   return start({id:'chore-'+id,name:c.name,action:c.name,tool:c.tool,keep:true,way,anchor:{...way[0]},look:{...way[1]},mode:'Idle',emotion:'Happy',duration:Math.min(34,wayLength(way)/PACE+2),effects:{joy:4,energy:-3},
    complete(){s.living.tidiness=Math.min(100,s.living.tidiness+35);const put=tidyTrace(s);if(put)remember(s,'tidy',`เก็บ${put.name}เข้าที่`,put.id);remember(s,'hobby','ได้'+c.name,id);remember(s,'chore',c.name,id+'-'+room);(s.home.chores??={})[id]=s.day;return true;},next:()=>finish(c.tool,manual)},manual);};
  // the reason is said at the start of the errand
  return start({id:'tool-fetch',name:'ลานซักล้าง',action:'หยิบของไป'+c.name,takes:c.tool,reason,anchor:{...RACK.anchor},look:{...RACK.look},mode:'Idle',duration:1.7,next:go},manual);}
 // On the way to the table with a full plate. True if that was the end of the meal.
 function drop(meal,manual){
  if(!mishap(s,'drop'))return false;return dropNow(meal,manual);}
 function dropNow(meal,manual=false){const path=findPath(s.position,DINING);if(!path)return false;const way=[{...s.position},...path],half=wayLength(way)*.5;let left=half,at={...s.position};
  for(let i=1;i<way.length;i++){const l=Math.hypot(way[i].x-way[i-1].x,way[i].z-way[i-1].z);if(left<=l){const k=l?left/l:0;at={x:way[i-1].x+(way[i].x-way[i-1].x)*k,z:way[i-1].z+(way[i].z-way[i-1].z)*k};break;}left-=l;}
  const m=MEALS.find(m=>m.id===meal),to=landing(at);
  return start({id:'mishap-drop',name:'โต๊ะกินข้าว',action:'ยกจานไปที่โต๊ะ',carry:'meal',meal,anchor:at,look:to,at:to,mode:'Idle',emotion:'',duration:6.4,validate:()=>s.daily.dishes[meal]>0,
   broke(china){if(s.daily.dishes[meal]>0)s.daily.dishes[meal]--;spill(s,'food',{...to,color:m.color});spill(s,'shards',{...to,color:china});recall('drop',`ทำ${m.name}หล่น จานแตกเลย`);say('ว้าย! จานหล่น');this.action='ทำจานแตก';},complete(){return true;},next:()=>clean('shards',manual)},manual);}
 // Drying up, a wet plate slips.
 function plate(manual=false,sure=false){
  if(!sure&&!mishap(s,'plate'))return false;const f=FIXTURES.find(f=>f.id==='sink'),to=landing(f.anchor);
  return start({id:'mishap-plate',name:f.name,action:'เช็ดจานให้แห้ง',anchor:{...f.anchor},look:to,at:to,mode:'Idle',emotion:'',duration:7.4,
   broke(){spill(s,'shards',to);recall('plate','จานลื่นหลุดมือ แตกไปหนึ่งใบ');say('อุ๊ย! จานลื่นหลุดมือ');this.action='ทำจานแตก';},complete(){return true;},next:()=>clean('shards',manual)},manual);}
 // What the cook is told: does the pot boil over this time?
 function boils(){if(!mishap(s,'boil'))return null;return boilNow();}
 function boilNow(){return {over(task){const at=landing(task.anchor,.8);const m=MEALS.find(m=>m.id===task.meal);spill(s,'food',{...at,color:m?.color});recall('boil',m?.pan?'ผัดแรงไป กระเด็นลงพื้น':'หม้อเดือดล้น หกลงพื้น');say(m?.pan?'อ๊ะ! กระเด็นออกจากกระทะ':'อ๊ะ! หม้อเดือดล้นแล้ว');return at;}};}
 function completed(task){
  soil(s,task.id);if(task.id==='shower')splash(s,FIXTURES.find(f=>f.id==='shower'));
  if(task.id==='dining'&&mishap(s,'crumbs')){spill(s,'crumbs',landing(DINING,.42));recall('crumbs','ทำเศษข้าวหล่นใต้โต๊ะ');}
  if(['plant','water','harvest'].includes(task.id)&&!mud&&(mishap(s,'mud')||weatherFor(s.day).rain&&mishap(s,'mud')))mud=PRINTS;
  if(['swim','shower'].includes(task.id))mud=0;}
 // Mud comes off a step at a time, once she is on her own floor.
 function tread(task){
  if(!mud){last=null;return;}const p=actor.position;if(task?.phase!=='walking'||!roomOf(p)||roomOf(p).id==='laundry'){if(last&&!(task?.phase==='walking')){mud=0;noticed();}return;}
  if(last&&Math.hypot(p.x-last.x,p.z-last.z)<PRINT_STEP)return;const side=mud%2?1:-1,a=actor.rotation.y;last={x:p.x,z:p.z};
  if(!footprint(s,{x:p.x+Math.cos(a)*.075*side,z:p.z-Math.sin(a)*.075*side},a)||!--mud){mud=0;noticed();}}
 function noticed(){recall('mud','เดินเท้าเปื้อนดินเข้าบ้าน');say('อุ๊ย พื้นเป็นรอยเท้าหมดเลย');}
 // ?mishap=drop, plate or mud: to see one without waiting for it
 let asked=new URLSearchParams(location.search).get('mishap');
 const show=()=>{const what=asked;asked=null;if(what==='plate')return plate(false,true);if(what==='mud'){mud=PRINTS;return false;}if(what!=='drop')return false;const id=Object.keys(s.daily.dishes).find(k=>s.daily.dishes[k]>0)??MEALS[0].id;s.daily.dishes[id]=Math.max(1,s.daily.dishes[id]??0);return dropNow(id);};
 const auto=()=>{if(asked&&show())return true;const kind=messes(s)[0];if(kind)return s.energy>22&&clean(kind,false);return wantsScrub(s)&&scrub(dull(s),false);};
 function update(task,dt,time){tread(task);scene.update(task,dt,time);bath.update(task,dt);}
 return {floor,clean,scrub,drop,plate,boils,completed,auto,update,reset(){scene.reset();bath.reset();},leave(a,finished){scene.leave(a,finished);bath.leave(a,finished);},muddy:()=>{mud=PRINTS;},now:{drop:dropNow,plate:()=>plate(false,true),boil:boilNow},get tools(){return scene.rack;}};
}
