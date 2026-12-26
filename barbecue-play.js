import * as T from 'three';
import {inQuarter,GRILL,TABLE,COOLER,LAWN,LAWN_SPOTS,ROUND_FIRE,STEPS} from './quarter-data.js?v=look42';
import {nameOf as TALK_NAME,SKEWERS,COOK_SECONDS,EAT_SECONDS,TURNS,PARTIES,TALK,fireBlock,comers,partyFor,wantsBarbecue,doneness} from './barbecue-state.js?v=look42';
import {createBarbecue,skewer} from './barbecue-scene.js?v=look42';
import {createParty} from './party.js?v=look42';
import {before,reachHand} from './character-contact.js?v=look42';
import {add,lathe} from './furniture.js?v=look42';
import {stretch} from './staff.js?v=look42';
import {remember} from './living-state.js?v=look42';
import {sunPhase} from './weather-state.js?v=look42';
// An evening round the fire: she fans the coals, lays out the skewers, turns them until they are done, and carries them to the
// table where everybody sits down in a row. Each skewer can be turned with a finger.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ease=T.MathUtils.smoothstep,mix=T.MathUtils.lerp,turned=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const N=6,LAY=3.6,EACH=1.35,TURN=1.45,slot=i=>GRILL.x-.46+i*.184,DOWN=GRILL.top+.036;
export function setupBarbecue(s,d,house,actor,{start,say,menu,view=()=>{},sound=()=>{},followTrip=()=>{},town,hood,free,later}){
 const scene=createBarbecue(house),party=createParty(town,hood,{free}),b=d.bones,all=scene.all;let active=null,start0=V(),yaw=0,stand=[],sit=[],beat=-1,checked=-1,idle=0;
 const sticks=Array.from({length:N},(_,i)=>{const k=skewer(SKEWERS[i].id);k.g.visible=false;all.add(k.g);return k;}),hold=o=>{o.visible=false;all.add(o);return o;};
 const fan=hold((()=>{const g=new T.Group(),m=new T.MeshStandardMaterial({color:'#e2c27c',roughness:.95,side:T.DoubleSide}),r=new T.MeshStandardMaterial({color:'#c8506a',roughness:.8});const o=add(g,new T.CircleGeometry(.15,28),m,0,.20,0);o.scale.y=.88;add(g,new T.TorusGeometry(.15,.008,8,36),r,0,.20,0).scale.y=.88;for(let i=-3;i<=3;i++)add(g,new T.BoxGeometry(.004,.24-Math.abs(i)*.03,.004),r,i*.038,.20,.003);add(g,new T.CylinderGeometry(.010,.012,.20,10),r,0,-.02,0);return g;})());
 const bottle=hold((()=>{const g=new T.Group(),m=new T.MeshStandardMaterial({color:'#f0913a',roughness:.15});add(g,lathe([[0,0],[.030,0],[.032,.11],[.013,.15],[.013,.19],[0,.19]],18),m);add(g,new T.CylinderGeometry(.0325,.0325,.05,18),new T.MeshStandardMaterial({color:'#fff6e2',roughness:.6}),0,.065,0);return g;})());
 const cups=STEPS.map((_,i)=>hold((()=>{const g=new T.Group();add(g,lathe([[0,0],[.028,0],[.036,.085],[.032,.085],[.026,.01],[0,.01]],20),new T.MeshStandardMaterial({color:'#eef8f7',roughness:.15}));add(g,new T.CylinderGeometry(.032,.029,.06,18),new T.MeshStandardMaterial({color:['#f0913a','#c8506a','#7fb24a','#f0913a'][i],roughness:.3}),0,.045,0);return g;})()));
 const poseOf=(clip,t=clip==='Idle'?.2:.65)=>{d.samplePose(clip,t);return Object.values(b).map(o=>[o,o.position.clone(),o.quaternion.clone()]);},seated=k=>{d.samplePose('Idle',.2);stand.forEach(([o,p,q],i)=>{o.position.lerpVectors(p,sit[i][1],k);o.quaternion.slerpQuaternions(q,sit[i][2],k);});};
 const fresh=()=>d.model.updateWorldMatrix(true,true),hand=side=>b['Hand_'+side].getWorldPosition(V()),reach=(side,p,k=1)=>{if(k>.004)reachHand(d,actor,side,hand(side).lerp(p,k));},at=(x,y,z)=>actor.localToWorld(V(x,y,z)),own=(x,y,z,gap)=>before(d,actor,x,y,z,gap),pair=[['L',1],['R',-1]],blink=t=>t%9<.16;
 const strides=t=>d.samplePose('Walk_Test',t%(d.clips.Walk_Test?.getClip().duration??1));
 const away=()=>{for(const o of [fan,bottle,...cups])o.visible=false;for(const k of sticks)k.g.visible=false;scene.plate.position.copy(scene.plateHome);scene.plate.rotation.set(0,0,0);scene.hot.mine=0;};
 function reset(){if(!active)return;active=null;away();}
 // ---- asking for it
 const kindsOf=()=>Array.from({length:N},(_,i)=>SKEWERS[(s.day*2+i*(s.day%2?1:5))%SKEWERS.length].id);
 function eat(ids,manual){return start({id:'bbq-eat',party:ids,name:LAWN.name,action:ids.length?'กินบาร์บีคิวกับเพื่อน ๆ':'กินบาร์บีคิว',anchor:{...LAWN_SPOTS.table.anchor},look:{...LAWN_SPOTS.table.look},mode:'Idle',emotion:'',duration:EAT_SECONDS,effects:{food:46,joy:ids.length?18:12,social:ids.length*7,energy:3},
  complete(){remember(s,ids.length?'friend':'barbecue',ids.length?`ปิ้งบาร์บีคิวกินกับ${ids.map(id=>TALK_NAME(id)).join(' ')}`:'ปิ้งบาร์บีคิวกินที่ลานส่วนกลาง','barbecue');later?.(ids);return true;},message:ids.length?'อิ่มพุงกาง สนุกที่สุดเลย ไว้มาปิ้งกันอีกนะ ♡':'อร่อยจัง คราวหน้าชวนเพื่อนมาด้วยดีกว่า'},manual);}
 function cook(ids=[],manual=true,reason=''){const no=fireBlock(s);if(no){if(manual)say(no);return false;}
  const ok=start({id:'bbq-cook',byHand:manual,party:ids,name:LAWN.name,action:ids.length?'ปิ้งบาร์บีคิวกับเพื่อน ๆ':'ปิ้งบาร์บีคิว',anchor:{...LAWN_SPOTS.grill.anchor},look:{...LAWN_SPOTS.grill.look},mode:'Idle',emotion:'',duration:COOK_SECONDS,reason,effects:{joy:10,energy:-3,social:ids.length*3},validate:()=>!fireBlock(s),onBegin(){},complete:()=>true,next:()=>eat(ids,manual)},manual);if(ok&&manual)followTrip();return ok;}
 // First she rings them up; then everybody sets out.
 function ask(list,manual=true,reason=''){const no=fireBlock(s);if(no){if(manual)say(no);return false;}const ids=comers(s,list);if(!ids.length){if(manual)say('ดึกแล้ว เพื่อน ๆ หลับกันหมดเลย');return false;}
  const missing=list.length-ids.length;return start({id:'bbq-call',party:ids,name:LAWN.name,action:'โทรนัดเพื่อนมาปิ้งบาร์บีคิว',inPlace:true,anchor:{...s.position},look:{x:s.position.x+.35,z:s.position.z+2},mode:'Idle',emotion:'',duration:5,reason,onBegin(){say(`ฮัลโหล ${TALK_NAME(ids[0])} เย็นนี้มาปิ้งบาร์บีคิวกันไหม`);},complete(){party.call(ids,ROUND_FIRE,52);idle=0;return true;},message:missing?`มาได้ ${ids.length} คน เดี๋ยวเจอกันที่ลาน!`:'ทุกคนบอกว่าจะมา เดี๋ยวเจอกันที่ลานนะ!',next:()=>cook(ids,manual)},manual);}
 const drink=(manual=true)=>start({id:'bbq-drink',name:'ถังน้ำแข็ง',action:'หยิบน้ำเย็น ๆ',anchor:{...LAWN_SPOTS.cooler.anchor},look:{...LAWN_SPOTS.cooler.look},mode:'Idle',emotion:'',duration:13,effects:{joy:4,food:4},message:'ซ่า เย็นชื่นใจ!'},manual);
 function tapped(a){if(!a.startsWith('bbq-'))return false;const id=a.slice(4);if(id==='cooler')drink();else if(id==='keeper'){sound('pop');say('ลุงถ่าน: ถ่านพร้อมแล้วหลานเอ๊ย ชวนเพื่อนมาได้เลย');}
  else menu(LAWN.name,[{label:'🎉 นัดเพื่อนมากินด้วยกัน',run:()=>menu('ชวนใครดี',PARTIES.map(p=>({label:`${p.icon} ${p.name}`,run:()=>ask(p.ids)})))},{label:'🍢 ปิ้งกินเอง',run:()=>cook([])}]);return true;}
 function auto(){if(!s.autoLife)return false;const now=Math.floor((s.day*1440+s.minute)/35);if(now===checked)return false;checked=now;if(!wantsBarbecue(s))return false;const ids=partyFor(s);return ids.length?ask(ids,false,'เย็นนี้อากาศดี นัดเพื่อนมาปิ้งบาร์บีคิวกันดีกว่า'):cook([],false,'หิวแล้ว ไปปิ้งบาร์บีคิวกินดีกว่า');}
 const chat=(t,every,i)=>{const f=party.folk[i];return f?.here&&t%every<3.2;};
 function lines(task,t,first,gap){party.folk.forEach((f,i)=>{const when=first+i*gap;if(f.here&&t>when&&t<when+4&&!(task.said??=new Set()).has(f.id)){task.said.add(f.id);task.talks=i;task.talkAt=t;say(`${f.name}: ${TALK[f.id]?.[task.id==='bbq-eat'?1:0]??'น่ากินจัง'}`);}});}
 const POSE={
  call(task,t){d.samplePose('Idle',.2);const k=ease(t,.2,.8)*(1-ease(t,4.2,4.8));fresh();reach('R',own(-.24,.60,.10,.02),k);d.setExpression(t%1.4<.7?'Talk':'Happy');task.detail='โทรชวนเพื่อน ๆ';},
  cook(task,t,dt,time){
   const D=task.duration,sk=task.sk??=kindsOf().map((kind,i)=>{const k=sticks[i];if(k.kind!==kind){all.remove(k.g);sticks[i]=skewer(kind);all.add(sticks[i].g);}sticks[i].set(0);sticks[i].left(1);sticks[i].g.rotation.set(0,0,0);return {i,turns:0,heat:0,spin:0,on:false,off:false,last:0};}),lift=D-15.5,carry=D-7.2,want=task.want??=[];d.samplePose('Idle',.2);
   scene.hot.mine=t<.6?.15:t<D-9?.35+.65*ease(t,1,3.4):.4;const fanning=ease(t,.3,.8)*(1-ease(t,2.9,3.3)),walk=t>carry;
   // what her hands are at: laying one on, turning one, taking them off
   let p=null,over=null;const n=Math.floor((t-LAY)/EACH),u=((t-LAY)/EACH)%1;const raw=i=>V(GRILL.x-.77+(i-2.5)*.045,GRILL.top+.05,GRILL.z),onto=V();
   if(t>LAY&&n<N){const o=sk[n],from=raw(n),to=V(slot(n),DOWN,GRILL.z),k=ease(u,.25,.70);onto.lerpVectors(from,to,k);onto.y+=.13*Math.sin(Math.PI*k);sticks[n].g.position.copy(onto);p=onto.clone();if(u>.70&&!o.on){o.on=true;o.last=t;sound('sizzle');scene.flare(slot(n),.7);}}
   for(const o of sk){const g=sticks[o.i].g;g.visible=true;if(!o.on&&(t<=LAY||o.i>n))g.position.copy(raw(o.i));if(o.on&&!o.off){o.heat+=dt;g.position.set(slot(o.i),DOWN,GRILL.z);g.rotation.z+=turned(g.rotation.z%(2*Math.PI),(o.turns%2)*Math.PI)*Math.min(1,dt*9);sticks[o.i].set(doneness(o.turns,o.heat));}}
   const free=sk.filter(o=>o.on&&!o.off),all_=sk.every(o=>o.on);if(all_&&t<lift-TURN&&!task.cur){let o=null;while(want.length&&!o){const q=sk[want.shift()];if(q?.on)o=q;}if(!o&&(!task.byHand||t-(task.last??0)>2.4||t>lift-14))o=free.filter(q=>t-q.last>1.2&&q.turns<TURNS).sort((a,c)=>a.turns-c.turns||a.last-c.last)[0];if(o)task.cur={o,at:t};}
   if(task.cur){const q=t-task.cur.at,o=task.cur.o,h=V(slot(o.i),DOWN+.02,GRILL.z-.24),k=ease(q,0,.45)*(1-ease(q,1.0,TURN));over=h;p=null;task.reach=k;h.y+=.05*Math.sin(Math.PI*ease(q,.4,.95));if(q>.5&&!task.cur.done){task.cur.done=true;o.turns++;o.last=t;task.last=t;sound('sizzle');if(o.turns>1){scene.flare(slot(o.i));task.wow=t;}}sticks[o.i].g.position.y=DOWN+.07*Math.sin(Math.PI*ease(q,.4,.95));if(q>=TURN)task.cur=null;}
   // off the fire, onto the plate
   const m=Math.floor((t-lift)/1.2),w=((t-lift)/1.2)%1,pile=i=>V(scene.plate.position.x+(i%3-1)*.085,scene.plate.position.y+.04+Math.floor(i/3)*.055,scene.plate.position.z);let taking=null;
   if(t>lift&&m<N){const o=sk[m],k=ease(w,.25,.8);o.off=true;onto.lerpVectors(V(slot(m),DOWN,GRILL.z),pile(m),k);onto.y+=.12*Math.sin(Math.PI*k);sticks[m].g.position.copy(onto);sticks[m].set(1);taking=onto.clone();if(w>.7&&beat!==200+m){beat=200+m;sound('cork');}}
   // and over to the end of the table with it
   const way=[[carry,start0.x,start0.z],[carry+1.9,4.35,33.42],[carry+3.2,4.95,34.42],[D-3.4,4.95,34.62]],put=ease(t,D-3.2,D-2.2),busy=carry-.1<t;let face=yaw;
   if(walk){let i=0;while(i<way.length-2&&t>=way[i+1][0])i++;const [t0,x0,z0]=way[i],[t1,x1,z1]=way[i+1],k=T.MathUtils.clamp((t-t0)/(t1-t0),0,1),far=Math.hypot(x1-x0,z1-z0);actor.position.set(mix(x0,x1,k),0,mix(z0,z1,k));face=t<way[2][0]?Math.atan2(x1-x0,z1-z0):Math.PI/2;if(far>.05&&k<1&&t<way[3][0])strides(t);task.anchor={x:actor.position.x,z:actor.position.z};}
   else actor.position.set(start0.x,0,start0.z);actor.rotation.set(0,actor.rotation.y+turned(actor.rotation.y,face)*Math.min(1,dt*7),0);
   if(b.Spine)b.Spine.rotation.x+=.10*(p||over||taking?1:.4)*(walk?0:1);b.Head.rotation.x+=walk?0:.12;b.Head.rotation.z+=.05*Math.sin(t*1.3);const glance=party.folk.some(f=>f.here)&&!task.cur&&t%7>5.4;if(glance)b.Head.rotation.y+=.5;fresh();
   fan.visible=fanning>.05;if(fanning){const f=at(-.08+.05*Math.sin(t*13),.60,.50);fan.position.copy(f);fan.rotation.set(-.5+.4*Math.sin(t*13),.25,-.15);reach('R',f.clone().add(V(0,-.05,-.02)),fanning);reach('L',at(.17,.36,.30),fanning);if(Math.random()<dt*9)scene.spark(2);}
   else if(p){reach('R',p.clone().add(V(0,.02,-.23)));reach('L',at(.16,.42,.34),.8);}
   else if(over){reach(over.x>GRILL.x+.1?'L':'R',over,task.reach);reach(over.x>GRILL.x+.1?'R':'L',at(over.x>GRILL.x+.1?-.17:.17,.40,.32),.8);}
   else if(taking){reach('L',taking.clone().add(V(0,.02,-.20)));reach('R',at(-.17,.40,.32),.8);}
   else if(!busy)for(const [side,e]of pair)reach(side,at(e*.18,.40+.015*Math.sin(t*3+e),.32),.8);
   if(busy){const k=ease(t,carry-.1,carry+.5),h=at(0,.50,.40),end=V(5.62,TABLE.top+.012,TABLE.z);const q=scene.plateHome.clone().lerp(h,k).lerp(end,put);scene.plate.position.copy(q);scene.plate.rotation.y=(actor.rotation.y-yaw)*(1-put)+(put?Math.PI/2*put:0);const c=Math.cos(scene.plate.rotation.y),z=Math.sin(scene.plate.rotation.y);for(const o of sk){const ox=(o.i%3-1)*.085;sticks[o.i].g.position.set(q.x+ox*c,q.y+.04+Math.floor(o.i/3)*.055,q.z-ox*z);sticks[o.i].g.rotation.y=scene.plate.rotation.y;}for(const [side,e]of pair)reach(side,q.clone().add(V(e*.17*Math.cos(actor.rotation.y),.0,-e*.17*Math.sin(actor.rotation.y))),k*(1-ease(t,D-2.1,D-1.6)));}
   if(t>carry-1.6&&t<carry-.2)for(const [side,e]of pair)reach(side,at(e*.40,1.0+.04*Math.sin(t*10),.14),ease(t,carry-1.6,carry-1.2)*(1-ease(t,carry-.6,carry-.2)));
   lines(task,t,15,7);if(task.byHand&&t>LAY+N*EACH&&!task.told){task.told=true;say('แตะไม้ไหน หนูพลิกไม้นั้นเลย!');}
   const wow=t-(task.wow??-9)<.9;d.setExpression(walk?(put>.5?'Love':'Cheer'):t>carry-1.6?'Cheer':fanning>.4?'Perk':wow?'Wide':task.cur?'Fascinated':blink(t)?'Sleepy':t%9<5?'Happy':'Greed');
   const left=party.folk.filter(f=>!f.here).length;task.detail=walk?'ยกไปที่โต๊ะ ร้อน ๆ เลย!':t<3.4?'พัดถ่านให้แดง ๆ':t<LAY+N*EACH?'วางลงเตา ฉ่า...':t>lift?'สุกแล้ว ตักใส่จาน!':wow?'ไฟลุกแล้ว ฟู่!':left?`พลิกไปพลิกมา รอเพื่อนอีก ${left} คน`:'พลิกให้สุกทั่ว ๆ หอมมาก';
   gather(task,t,dt,time);},
  eat(task,t,dt,time){
   const D=task.duration,waiting=party.folk.some(f=>!f.here)&&(task.waited??0)<14&&t>2.2&&t<2.6;if(waiting){task.waited=(task.waited??0)+dt;task.remaining+=dt;}
   const k=ease(t,.4,1.5)*(1-ease(t,D-1.5,D-.3)),seat=V(TABLE.x+TABLE.seats[0],TABLE.bench,TABLE.z+TABLE.sit);seated(k);actor.position.lerpVectors(start0,seat,k);actor.position.y+=.16*Math.sin(Math.PI*k);actor.rotation.set(0,yaw+turned(yaw,0)*k,0);
   // the plate slides to the middle, and everybody takes one
   const slide=ease(t,1.4,2.4);scene.plate.position.lerpVectors(V(5.62,TABLE.top+.012,TABLE.z),V(TABLE.x,TABLE.top+.012,TABLE.z+.14),slide);scene.plate.rotation.y=Math.PI/2;const kinds=task.kinds??=sticks.map((o,i)=>{o.set(1);return i;}),many=1+party.folk.filter(f=>f.here).length;void kinds;
   const lie=i=>V(scene.plate.position.x,scene.plate.position.y+.04+Math.floor(i/3)*.055,scene.plate.position.z+(i%3-1)*.085),from=3.4,till=D-10,half=(till-from)/2;
   for(let i=0;i<N;i++){const g=sticks[i].g;g.rotation.set(0,Math.PI/2,0);g.position.copy(lie(i));g.visible=true;sticks[i].left(1);}
   // two rounds of it: `who` takes one off the plate, and what is left of it goes to the mouth and back
   const bite=(who,t2)=>{const round=t2<half?0:1,q=t2-round*half,i=round*many+who;if(i>=N||t2<0)return null;const c=(q-1.4)%3.1,eat=q>1.4&&q<half-1,up=eat?ease(c,.4,1.1)*(1-ease(c,1.9,2.6)):0,left=1-(eat?Math.min(1,Math.floor((q-1.4)/3.1+.55)/Math.floor((half-2.4)/3.1)):q>=half-1?1:0);return {o:sticks[i],i,take:ease(q,.1,.8),lift:ease(q,.8,1.4),up,left,gone:q>half-.7,chew:eat&&(c<.4||c>1.9)};};
   const hers=bite(0,t-from),toast=ease(t,D-9.2,D-8.4)*(1-ease(t,D-4.6,D-3.8)),clink=ease(t,D-8.2,D-7.7)*(1-ease(t,D-7.4,D-6.9)),sip=ease(t,D-6.6,D-6.0)*(1-ease(t,D-5.2,D-4.7));
   b.Head.rotation.z+=.05*Math.sin(t*1.2)*k;if(task.talkAt&&t-task.talkAt<3)b.Head.rotation.y+=.45*(party.folk[task.talks]&&STEPS[task.talks+1].x>STEPS[0].x?1:-1);b.Head.rotation.x+=hers?.04*(1-hers.up):0;fresh();
   if(hers&&!hers.gone&&!toast){const p=lie(hers.i).lerp(at(-.02,.40,.42),hers.lift).lerp(own(.02,.545,.40,.03),hers.up*hers.lift);hers.o.g.position.copy(p).add(V(-.05*hers.lift,0,0));hers.o.left(Math.max(.01,hers.left));reach('R',p.clone().add(V(-.20,-.01,-.01)),hers.take);reach('L',at(.15,.33,.30),k);if(hers.chew&&beat!==Math.floor(t/3.1)){beat=Math.floor(t/3.1);sound('pop');}}
   else{if(hers?.gone&&!toast)hers.o.g.visible=false;if(!toast)for(const [side,e]of pair)reach(side,at(e*.15,.32,.30),k);}
   if(t>from+half*2-.7)for(let i=0;i<Math.min(N,many*2);i++)sticks[i].g.visible=false;
   cups.forEach((g,i)=>{g.visible=i===0&&toast>.02;});if(toast){const p=V(TABLE.x+TABLE.seats[0]+.17,TABLE.top,TABLE.z+.04).lerp(V(TABLE.x-.12,TABLE.top+.36,TABLE.z+.10).lerp(own(-.01,.52,.36,.03),sip),toast);p.y+=.05*clink;cups[0].position.copy(p);cups[0].rotation.set(-.7*sip,0,0);reach('L',at(.15,.33,.30),k);reach('R',p.clone().add(V(-.04,.04,-.02)),toast);if(clink>.8&&beat!==500){beat=500;sound('clink');say(many>1?'ชนแก้ว! ♡':'ชื่นใจ!');}}
   const laugh=t>D-3.6;d.setExpression(waiting?'Perk':laugh?'Laugh':sip>.5?'Shy':toast>.4?'Cheer':hers?.up>.6?'Eat':hers?.chew?'Love':blink(t)?'Sleepy':t%8<4?'Happy':'Fascinated');task.detail=waiting?'รอเพื่อน ๆ มานั่งให้ครบก่อน':toast>.3?'ชนแก้วกันหน่อย!':laugh?'อิ่มมาก หัวเราะจนท้องแข็ง':t<from?'กลิ่นหอมจนน้ำลายไหล':many>1?'กินไปคุยไปกับเพื่อน ๆ':'กินไม้ร้อน ๆ จากเตา';
   lines(task,t,7,6);
   party.folk.forEach((f,i)=>party.send(i,STEPS[i+1]));let who=0;party.update(dt,(f,i)=>{const me=f.here?++who:0,x=TABLE.x+TABLE.seats[i+1],talk=task.talks===i&&t-(task.talkAt??-9)<3;return {at:{x,y:TABLE.bench-.13,z:TABLE.z+TABLE.sit,yaw:0},sit:true,talk,turn:talk?(x<seat.x?.5:-.5):.25*Math.sin(t*.5+i),pose:(v,q)=>{if(q<.9)return;v.g.updateMatrixWorld(true);const e=me?bite(me,t-from-.5*me):null,mouth=v.head.localToWorld(V(0,.12,.42));
     if(toast){const p=V(x+.14,TABLE.top+.02,TABLE.z).lerp(V(TABLE.x+(x-TABLE.x)*.35,TABLE.top+.36,TABLE.z+.12).lerp(mouth.clone().add(V(0,-.04,0)),sip),toast),g=cups[i+1];g.visible=true;g.position.copy(p);g.rotation.set(-.6*sip,0,0);stretch(v,0,p.clone().add(V(-.03,.04,-.02)),toast);v.head.rotation.x=-.1*toast;return;}
     if(e&&!e.gone){const p=lie(e.i).lerp(v.g.localToWorld(V(0,.50,.42)),e.lift).lerp(mouth,e.up*e.lift);e.o.g.position.copy(p).add(V(-.06*e.lift,0,0));e.o.left(Math.max(.01,e.left));stretch(v,0,p.clone().add(V(-.20,-.01,-.01)),e.take);if(!talk)v.speak(e.chew?.6*Math.abs(Math.sin(time*8+i)):0);}else if(e)e.o.g.visible=false;if(laugh){v.speak(.6*Math.abs(Math.sin(t*8+i)));v.head.rotation.z=.08*Math.sin(t*7+i);}}};},t<D-1.6);},
  drink(task,t){const D=task.duration,low=ease(t,.4,1.0)*(1-ease(t,1.6,2.2)),up=ease(t,3.2,3.9)*(1-ease(t,7.6,8.3)),k=ease(t,.4,1)*(1-ease(t,D-1.4,D-.6));d.samplePose('Idle',.2);if(b.Spine)b.Spine.rotation.x+=.45*low;fresh();const tub=V(COOLER.x,.34,COOLER.z);bottle.visible=t>1.1&&t<D-1.2;const p=tub.clone().lerp(at(-.06,.40,.36).lerp(own(-.01,.47,.36,.03),up),ease(t,1.2,2.2));bottle.position.copy(p).add(V(0,-.06,0));bottle.rotation.set(-1.0*up,0,.1);reach('R',t<1.2?tub:p.clone().add(V(-.02,0,-.02)),k);reach('L',at(.16,.32,.28),k);if(t>1.1&&beat!==1){beat=1;sound('cork');}d.setExpression(up>.5?'Shy':t<2?'Perk':t>8.4?'Cheer':'Happy');task.detail=t<2?'หยิบน้ำจากถังน้ำแข็ง':up>.4?'ดื่มอึก ๆ':'เย็นเจี๊ยบเลย';}
 };
 // While it cooks they stand about, look at the fire, and one of them always has something to say.
 function gather(task,t,dt,time){const seats=t>task.duration-7.3;party.folk.forEach((f,i)=>party.send(i,seats?STEPS[i+1]:ROUND_FIRE[i]));party.update(dt,(f,i)=>{if(seats)return {face:{x:STEPS[i+1].x,z:TABLE.z+3}};const talk=task.talks===i&&t-(task.talkAt??-9)<3,wow=t-(task.wow??-9)<1;return {face:{x:GRILL.x,z:GRILL.z-.3},talk,turn:talk?.2:.18*Math.sin(t*.6+i*2),wave:0,pose:(v,k)=>{v.g.updateMatrixWorld(true);if(wow||t>task.duration-9&&t<task.duration-7.4)for(const j of [0,1])stretch(v,j,v.g.localToWorld(V((j?1:-1)*.30,.86+.04*Math.sin(time*9+j),.16)),k);else for(const j of [0,1])stretch(v,j,v.g.localToWorld(V((j?1:-1)*.05,.50+.012*Math.sin(time*3+i),.32)),k*.9);}};});}
 // ---- a finger on a skewer: that one next
 function touched(kind,ray){const task=active;if(kind!=='tap'||task?.id!=='bbq-cook'||!task.sk)return false;let best=-1,near=.15;for(const o of task.sk){if(!o.on||o.off)continue;const l=Math.min(ray.distanceToPoint(V(slot(o.i),DOWN,GRILL.z)),ray.distanceToPoint(V(slot(o.i),DOWN,GRILL.z+.14)),ray.distanceToPoint(V(slot(o.i),DOWN,GRILL.z-.18)));if(l<near){near=l;best=o.i;}}if(best<0)return false;if(task.want.length<4&&!task.want.includes(best))task.want.push(best);sound('pop');return true;}
 const EYE={cook:[[GRILL.x+.45,.66,GRILL.z-.25],[GRILL.x+1.25,1.85,GRILL.z+4.0]],eat:[[TABLE.x+.05,.78,TABLE.z-.35],[TABLE.x-.35,1.75,TABLE.z+4.1]],drink:[[COOLER.x,.62,COOLER.z-.4],[COOLER.x-1.0,1.3,COOLER.z+2.7]]};
 function update(task,dt,time){
  const mine=task?.id?.startsWith('bbq-')?task:null;if(mine||!party.size)idle=0;else if((idle+=dt)>1.6)party.end();
  if(mine?.phase==='doing'){const kind=mine.id.slice(4);
   if(active!==mine){const was=active;if(!(was?.id==='bbq-cook'&&kind==='eat'))reset();active=mine;start0.copy(actor.position);yaw=actor.rotation.y;beat=-1;stand=poseOf('Idle');sit=poseOf('Sit_Test');if(EYE[kind]){const wide=innerWidth<innerHeight?1.45:1,[t,e]=EYE[kind];view(V(...t),V(t[0]+(e[0]-t[0])*wide,t[1]+(e[1]-t[1])*wide,t[2]+(e[2]-t[2])*wide));}}
   POSE[kind](mine,mine.duration-mine.remaining,dt,time);
  }else{if(active&&!(mine?.id==='bbq-eat'&&mine.phase==='walking')&&mine?.phase!=='exiting')reset();
   if(party.size)party.update(dt,()=>({face:{x:GRILL.x,z:GRILL.z}}));}
  // After dark the one lamp that can be moved hangs over whatever she is doing here.
  const dark=1-sunPhase(s.minute,s.day).daylight;if(active&&mine?.phase==='doing'&&dark>.15&&inQuarter(actor.position)){const h=house.hearth,atTable=active.id==='bbq-eat';h.on=true;h.at.set(...(atTable?[TABLE.x-.1,1.72,TABLE.z+1.25]:[GRILL.x+.2,1.62,GRILL.z+1.0]));h.power=dark*(atTable?7:5.6);}
  scene.update(s,dt,time);}
 return {scene,party,ask,cook,drink,tapped,auto,hand:touched,update,reset,shops:scene.shops,leave(a){if(active&&a>.4&&active.id!=='bbq-cook')for(const o of [fan,bottle,...cups])o.visible=false;},get active(){return active;}};
}
