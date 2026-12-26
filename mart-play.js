import * as T from 'three';
import {MART,COUNTER,FRIDGE,SHELF,BAR,MART_SPOTS} from './quarter-data.js?v=look43';
import {MART_FOOD,CLERKS,clerkNow,ORDER_SECONDS,MART_EAT,BASKET_SECONDS,fillLarder,wantsMart} from './quarter-state.js?v=look43';
import {createMart,snack} from './mart-scene.js?v=look43';
import {V,ease,mix,bodyKit} from './body-kit.js?v=look43';
import {add,lathe,pipe} from './furniture.js?v=look43';
import {slab} from './bedroom.js?v=look43';
import {bakeColours} from './rooms.js?v=look43';
import {atEase,stretch} from './staff.js?v=look43';
import {remember} from './living-state.js?v=look43';
import {sunPhase} from './weather-state.js?v=look43';
// In she goes, whatever the hour: something warm from the counter and a seat at the window, or a basket filled for the kitchen.
const SIZE={dimsum:1.75,toastie:1.30,roll:1.25,noodles:1.5,tea:1.45,ice:1.45};
export function setupMart(s,d,house,actor,{start,say,menu,view=()=>{},sound=()=>{},followTrip=()=>{}}){
 const scene=createMart(house),k=bodyKit(d,actor),{b,pair,at,own,reach,fresh,blink}=k,world=house.world;let active=null,beat=-1,checked=-1,chimed=false;
 const mat=(color,roughness=.7,more={})=>new T.MeshStandardMaterial({color,roughness,...more}),keep=o=>{o.visible=false;world.add(o);return o;};
 const foods=Object.fromEntries(MART_FOOD.map(f=>{const o=snack(f.id);keep(o.g);return [f.id,o];}));
 // the paper bag she carries off, and the basket
 const bag=keep((()=>{const g=new T.Group(),p=mat('#f3e3c4',.95);add(g,slab(.17,.19,.10,.008),p,0,-.17,0);add(g,slab(.172,.05,.102,.004),mat('#2f8f7a',.9),0,-.18,0);for(const z of [-.03,.03])add(g,pipe([[-.045,-.08,z],[-.03,-.01,z*.4],[.03,-.01,z*.4],[.045,-.08,z]],.004,14),mat('#c99a68',.9));bakeColours(g);return g;})());
 const basket=keep((()=>{const g=new T.Group(),m=mat('#f39a3a',.6);add(g,slab(.30,.02,.20,.006),m,0,-.20,0);for(const z of [-.10,.10])for(let i=0;i<3;i++)add(g,slab(.32,.016,.012,.004),m,0,-.17+i*.05,z*(1+.05*i));for(const x of [-.155,.155])for(let i=0;i<3;i++)add(g,slab(.012,.016,.21,.004),m,x*(1+.03*i),-.17+i*.05,0);add(g,pipe([[-.16,-.07,0],[-.12,.0,0],[0,.02,0],[.12,.0,0],[.16,-.07,0]],.009,20),mat('#33302e',.6));bakeColours(g);return g;})());
 const goods=['#fffdf4','#7fb24a','#e8584f','#ffd166'].map((c,i)=>keep((()=>{const g=new T.Group();if(i===0){add(g,slab(.07,.12,.06,.008),mat(c,.6));add(g,slab(.072,.05,.062,.004),mat('#4a90b8',.6),0,-.01,0);}else if(i===3)add(g,slab(.13,.05,.08,.02),mat(c,.7));else add(g,lathe([[0,-.05],[.034,-.05],[.034,.05],[.028,.058],[0,.058]],16),mat(c,.5));bakeColours(g);return g;})()));
 const clear=()=>{for(const o of [bag,basket,...goods,...Object.values(foods).map(f=>f.g)])o.visible=false;for(const g of scene.doors)g.rotation.y=0;};
 function reset(){if(active)atEase(scene.clerk);active=null;scene.busy=false;clear();}
 // ---- asking
 const food=id=>MART_FOOD.find(f=>f.id===id);
 function eat(id,manual){const f=food(id);return start({id:'mart-eat',food:id,name:MART.name,action:'กิน'+f.name+'ริมหน้าต่าง',anchor:{...MART_SPOTS.bar.anchor},look:{...MART_SPOTS.bar.look},mode:'Idle',emotion:'',duration:MART_EAT,effects:{food:f.food,joy:8},complete(){remember(s,'mart',`แวะกิน${f.name}ที่ร้านสะดวกซื้อ`,'mart');return true;},message:'อิ่มท้องอุ่นใจ ร้านนี้ดีจัง ♡'},manual);}
 function buy(id,manual=true,reason=''){const f=food(id),ok=start({id:'mart-order',food:id,name:MART.name,action:'ซื้อ'+f.name,anchor:{...MART_SPOTS.till.anchor},look:{...MART_SPOTS.till.look},mode:'Idle',emotion:'',duration:ORDER_SECONDS,reason,effects:{},complete:()=>true,next:()=>eat(id,manual)},manual);if(ok&&manual)followTrip();return ok;}
 function shop(manual=true,reason=''){const ok=start({id:'mart-shop',name:MART.name,action:'ซื้อของเข้าครัว',anchor:{...MART_SPOTS.shelf.anchor},look:{...MART_SPOTS.shelf.look},mode:'Idle',emotion:'',duration:BASKET_SECONDS,reason,effects:{joy:4,energy:-2},complete(){fillLarder(s);remember(s,'mart','หิ้วของจากร้านสะดวกซื้อมาเติมครัว','mart');return true;},message:'ได้ของครบแล้ว ตู้เย็นเต็มแน่นอน!'},manual);if(ok&&manual)followTrip();return ok;}
 const ask=()=>menu(MART.name,[...MART_FOOD.map(f=>({label:`${f.icon} ${f.name}`,run:()=>buy(f.id)})),{label:'🧺 ซื้อของเข้าครัว',run:()=>shop()}]);
 function tapped(a){if(a!=='mart'&&!a.startsWith('mart-'))return false;if(a==='mart-fridge'||a==='mart-shelf')shop();else if(a==='mart-chest')buy('ice');else ask();return true;}
 function auto(){if(!s.autoLife)return false;const now=Math.floor((s.day*1440+s.minute)/40);if(now===checked)return false;checked=now;const id=wantsMart(s);if(!id)return s.home.provisions<8&&s.minute>560&&s.minute<1200&&s.energy>45&&Math.random()<.4?shop(false,'ของในครัวใกล้หมดแล้ว'):false;return buy(id,false,s.minute>1290?'หิวตอนดึก ร้าน 24 ชั่วโมงยังเปิดอยู่นี่นา':'อยากกิน'+food(id).name+'จัง');}
 // ---- the one behind the counter
 const clerkAt=(x,turn=0,z=scene.clerk.home[1])=>{const v=scene.clerk;v.g.position.set(x,.02,z);v.g.rotation.y=turn;v.legs.forEach(l=>l.rotation.x=0);v.head.rotation.set(0,0,0);v.speak(0);v.g.updateMatrixWorld(true);return v;};
 const POSE={
  order(task,t,dt,time){
   const f=food(task.food),o=foods[f.id],D=task.duration;d.samplePose('Idle',.2);const v=clerkAt(mix(COUNTER.x+.10,f.at==='roller'?COUNTER.x+.62:f.at==='steamer'?COUNTER.x-.60:COUNTER.x+.10,ease(t,2.4,3.4)*(1-ease(t,5.0,6.0)))),talk=t<2.2||t>6.2&&t<9,look=ease(t,.2,.8);b.Head.rotation.x-=.10*look;b.Head.rotation.y+=.10*Math.sin(t*1.2);if(t<2.6)b.Head.rotation.z+=.14*Math.sin(t*2);fresh();
   v.speak(talk?.6*Math.abs(Math.sin(time*9)):0);v.head.rotation.x=t>6.8&&t<8?.22:.04;const give=ease(t,6.4,7.4),get=ease(t,7.8,8.8),src=f.at==='roller'?V(COUNTER.x+.70,COUNTER.top+.16,COUNTER.z-.05):f.at==='steamer'?V(COUNTER.x-.70,COUNTER.top+.22,COUNTER.z-.10):V(COUNTER.x+.10,COUNTER.top+.06,COUNTER.z-.12),mid=V(COUNTER.x+.02,COUNTER.top+.045,COUNTER.z+.16),mine=at(.0,.42,.34);
   const show=t>3.6;o.g.visible=show&&t<8.0;bag.visible=t>7.6;o.left(1);if(show){const p=src.clone().lerp(mid,give);p.y+=.10*Math.sin(Math.PI*give);o.g.position.copy(p);o.g.rotation.set(0,.2,0);stretch(v,1,p.clone().add(V(.03,.04,-.04)));stretch(v,0,p.clone().add(V(-.07,.02,-.05)));}else{const p=v.g.localToWorld(V(-.07,.44,.36));stretch(v,0,p);stretch(v,1,v.g.localToWorld(V(.07,.44,.36)));}
   if(f.at==='steamer'&&t>3.4&&t<4.6)scene.steamAt(src,1);
   if(t<2.6){const p=t<1.4?V(COUNTER.x-.62,COUNTER.top+.30,COUNTER.z+.26):V(COUNTER.x+.52,COUNTER.top+.22,COUNTER.z+.26);reach('R',own(-.20,.62,.36,.04).lerp(p,.35),look);reach('L',at(.16,.40,.32),look);}
   else if(t<7.6)for(const [side,e]of pair)reach(side,V(actor.position.x+(side==='L'?-1:1)*.17,COUNTER.top+.05,COUNTER.z+.30),1);
   if(bag.visible){const p=mid.clone().add(V(0,.24,0)).lerp(at(-.20,.34,.24),get);bag.position.copy(p);bag.rotation.y=actor.rotation.y;reach('R',p,ease(t,7.6,8.2));const wai=ease(t,9.0,9.4)*(1-ease(t,10.2,10.7));reach('L',at(.12,.42,.30).lerp(own(.03,.52,.34,.03),wai),1);b.Head.rotation.x+=.18*wai;}
   if(t>.7&&beat<1){beat=1;say(`${CLERKS[clerkNow(s)]}: สวัสดีค่ะ รับ${task.food==='dimsum'?'ซาลาเปาไส้หมูสับหรือไส้ครีมดีคะ':'ขนมจีบซาลาเปาเพิ่มไหมคะ'}`);}
   if(t>5.6&&beat<2){beat=2;sound('beep');}if(t>6.6&&beat<3){beat=3;say(`${CLERKS[clerkNow(s)]}: ${f.line}`);}if(t>7.7&&beat<4){beat=4;sound('kibble');}
   d.setExpression(t<2.6?'Fascinated':t<6?'Greed':t>9?'Cheer':blink(t)?'Sleepy':'Happy');task.detail=t<2.6?'เลือกอยู่ว่าจะเอาอะไรดี':t<7?'รอของร้อน ๆ':t<9?'รับถุงมาแล้ว':'ขอบคุณค่ะ!';},
  eat(task,t,dt,time){
   const f=food(task.food),o=foods[f.id],D=task.duration,u=ease(t,.3,1.3)*(1-ease(t,D-1.4,D-.3)),out=ease(t,2.2,3.2),done=t>D-3.4;k.down(u,BAR.seats[0],BAR.stool,BAR.z+BAR.sit,0);b.Head.rotation.z+=.05*Math.sin(t*1.1)*u;const top=V(BAR.seats[0]+.02,BAR.top+.002,BAR.z-.02),from=3.6,till=D-4.4,left=1-T.MathUtils.clamp((t-from)/(till-from),0,1);
   bag.visible=t<3.0;const put=ease(t,.5,1.4);bag.position.copy(at(-.20,.34,.24)).lerp(V(BAR.seats[0]-.30,BAR.top+.265,BAR.z),put);bag.rotation.set(0,actor.rotation.y*(1-put),0);bag.scale.setScalar(1-.9*ease(t,2.5,3.0));
   const cyc=f.way==='sip'?4.2:3.3,c=(t-from)%cyc,eating=t>from&&t<till,up=eating?ease(c,.4,1.1)*(1-ease(c,f.way==='sip'?2.4:1.8,f.way==='sip'?3.1:2.5)):0,chew=eating&&(c<.4||c>2);if(up>.6)b.Head.rotation.x-=f.way==='sip'?.12:.0;else if(eating)b.Head.rotation.x+=.05;fresh();
   o.g.visible=t>2.1&&(!done||f.way==='sip');o.g.scale.setScalar(Math.max(.05,out)*SIZE[f.id]);const L=f.way==='pieces'?Math.ceil(left*4-.02)/4:f.way==='bite'?Math.ceil(left*5)/5:left;o.left(Math.max(f.way==='sip'?.02:0,L));
   if(f.way==='pieces'){o.g.position.copy(top);o.g.rotation.set(0,.1,0);const n=Math.ceil(left*4-.02)-1,p=o.parts[n];if(p&&eating){const rest=o.g.localToWorld(p.userData.at??=p.position.clone()),m=rest.lerp(own(-.01,.545,.40,.025),up);p.position.copy(o.g.worldToLocal(m.clone()));reach('R',m.clone().add(V(-.05,.0,-.05)));reach('L',top.clone().add(V(.14,.04,-.05)));}else for(const [side,e]of pair)reach(side,top.clone().add(V(e*.13,.04,-.05)),u);}
   else if(f.way==='bite'){const m=at(-.02,.44,.36).lerp(own(-.01,f.id==='ice'?.47:.50,.40,.03),up);o.g.position.copy(m);if(f.id==='ice')o.g.rotation.set(.35*up,0,.08);else{o.g.rotation.set(-Math.PI/2+.25*up,0,.10);o.g.position.y-=.05+(f.id==='roll'?.05:0);}reach('R',m.clone().add(f.id==='ice'?V(-.02,-.11,-.01):f.id==='roll'?V(-.02,-.20,-.01):V(-.09,-.09,.0)),out);reach('L',f.id==='toastie'?m.clone().add(V(.09,-.09,.0)):at(.15,.33,.30),u);}
   else{const m=top.clone().add(V(0,.0,0)).lerp(own(-.01,f.id==='tea'?.32:.42,.40,.07),up);o.g.position.copy(m);o.g.rotation.set(-(f.id==='tea'?.12:.65)*up,0,0);for(const [side,e]of pair)reach(side,m.clone().add(V(e*.085,.085,-.02)),out);if(f.id==='noodles'&&eating&&up<.5&&Math.random()<dt*7)scene.steamAt(m.clone().add(V(0,.17,0)));}
   if(eating&&chew&&beat!==Math.floor((t-from)/cyc)){beat=Math.floor((t-from)/cyc);sound(f.way==='sip'?'pour':'pop');}if(done)for(const [side,e]of pair)reach(side,at(e*(.10-.03*Math.sin(t*6)),.30,.32),u);
   d.setExpression(up>.6?(f.way==='sip'?'Shy':'Eat'):chew&&eating?'Love':done?'Laugh':t<from?'Greed':blink(t)?'Sleepy':'Happy');const late=s.minute>1290||s.minute<300;task.detail=t<from?'แกะถุงออกมา':done?'หมดเกลี้ยงเลย':late?'กินไปมองถนนเงียบ ๆ ไป':'กินไปดูรถวิ่งผ่านไป';},
  shop(task,t,dt,time){
   const D=task.duration,a=MART_SPOTS.shelf.anchor,f=MART_SPOTS.fridge.anchor,p=MART_SPOTS.till.anchor,way=[[0,a.x,a.z],[9,a.x,a.z],[10.2,f.x,f.z],[13.2,f.x,f.z],[20,f.x,f.z],[21,2.45,24.98],[22.6,2.62,26.15],[24.2,p.x,p.z],[D,p.x,p.z]],going=k.going(task,t,way,t<9?0:Math.PI,dt);if(!going)b.Head.rotation.x+=t<9?.08:-.02;if(!going&&t>4&&t<5)b.Head.rotation.z+=.2;fresh();
   const v=scene.clerk;if(t>22)clerkAt(COUNTER.x+.10);basket.visible=t<25.4;const hang=at(.24,.36,.16);basket.position.copy(t<24.2?hang:hang.clone().lerp(V(p.x+.34,COUNTER.top+.24,COUNTER.z+.12),ease(t,24.2,25.0)));basket.rotation.y=actor.rotation.y;reach('L',basket.position.clone(),1-ease(t,25,25.4));
   // two from the shelf, two from the cold
   const PICK=[[1.2,V(1.04,.72,SHELF.z-.10)],[5.0,V(1.38,.72,SHELF.z-.08)],[13.9,V(1.55,.95,FRIDGE.z+.30)],[17.0,V(1.28,.70,FRIDGE.z+.30)]];let hand=null;PICK.forEach(([t0,q],i)=>{const g=goods[i],q0=t-t0,take=ease(q0,.0,.9),look=ease(q0,.9,1.6),drop=ease(q0,2.2,3.0),inn=basket.position.clone().add(V((i%2-.5)*.12,-.13,(Math.floor(i/2)-.5)*.08).applyAxisAngle(V(0,1,0),basket.rotation.y));g.visible=q0>.7&&t<25+i*.6+.35;if(q0<0)return;const m=q.clone().lerp(own(-.10,.50,.40,.05),look).lerp(inn,drop);if(q0>.7)g.position.copy(m);if(q0<3)hand=[m,Math.min(take,1-ease(q0,2.7,3))];
     if(t>25){const w=ease(t,25+i*.6,25.3+i*.6);g.position.lerp(V(COUNTER.x+.10,COUNTER.top+.09,COUNTER.z+.02),w);if(w>.5&&beat<20+i){beat=20+i;sound('beep');}}});
   const door=scene.doors[2];door.rotation.y=-1.25*ease(t,13.2,13.8)*(1-ease(t,19.2,19.8));if(hand)reach('R',hand[0],hand[1]);if(t>25&&t<28){const q=V(COUNTER.x+.10,COUNTER.top+.12,COUNTER.z-.02);stretch(v,1,q.clone().add(V(.05,0,-.03)));stretch(v,0,q.clone().add(V(-.06,0,-.03)));}else if(t>22){stretch(v,0,v.g.localToWorld(V(-.07,.44,.36)));stretch(v,1,v.g.localToWorld(V(.07,.44,.36)));}
   bag.visible=t>28;bag.scale.setScalar(1);if(bag.visible){const q=V(COUNTER.x+.02,COUNTER.top+.28,COUNTER.z+.12).lerp(at(-.20,.34,.24),ease(t,28.6,29.6));bag.position.copy(q);bag.rotation.y=actor.rotation.y;reach('R',q,ease(t,28.3,28.8));}
   if(t>25&&task.said!==1){task.said=1;say(`${CLERKS[clerkNow(s)]}: ถือไหวไหมคะ คราวนี้ซื้อเยอะเลย`);}if(t>28.2&&beat<30){beat=30;sound('kibble');}v.speak(t>25&&t<28?.5*Math.abs(Math.sin(time*9)):0);
   d.setExpression(t%6<2?'Fascinated':t>28.5?'Cheer':blink(t)?'Sleepy':'Happy');task.detail=t<9?'หยิบขนมปังกับซอส':t<13?'ไปตู้แช่ต่อ':t<20?'นมกับผักเย็นเจี๊ยบ':t<25?'ไปคิดเงิน เอ๊ย ไปใส่ถุง':'ปี๊บ ๆ ๆ ครบแล้ว';}
 };
 const EYE={order:[[COUNTER.x+.02,.72,COUNTER.z+.28],[6.02,1.78,24.30]],eat:[[BAR.seats[0]+.12,.80,BAR.z-.30],[BAR.seats[0]+.75,1.25,BAR.z+2.75]],shop:[[1.9,.62,25.3],[2.9,2.0,29.2]]};
 function update(task,dt,time){
  const mine=task?.id?.startsWith('mart-')?task:null,inside=actor.position.x>MART.x0&&actor.position.x<MART.x1&&actor.position.z<MART.z1&&actor.position.z>MART.z0;
  if(inside!==chimed){chimed=inside;if(inside)sound('chime');}scene.busy=!!mine&&mine.phase!=='walking'&&mine.id!=='mart-eat';
  if(mine?.phase==='doing'){const kind=mine.id.slice(5);if(active!==mine){reset();active=mine;scene.busy=kind!=='eat';if(kind!=='eat')atEase(scene.clerk);beat=-1;k.begin();bag.scale.setScalar(1);view(...(kind==='order'&&innerWidth<innerHeight?[V(4.10,.64,25.16),V(8.4,2.15,26.5)]:k.wide(...EYE[kind],kind==='order'?1:1.42)));}POSE[kind](mine,mine.duration-mine.remaining,dt,time);}
  else{if(active&&mine?.phase!=='exiting')reset();if(mine?.id==='mart-eat'&&mine.phase==='walking'){bag.visible=true;bag.scale.setScalar(1);fresh();const h=k.hand('R');bag.position.copy(h);bag.rotation.y=actor.rotation.y;}}
  if(inside){const dark=1-sunPhase(s.minute,s.day).daylight;if(dark>.15){const h=house.hearth;h.on=true;h.at.set(active?.id==='mart-eat'?BAR.seats[0]+.3:actor.position.x-.4,1.75,active?.id==='mart-eat'?BAR.z+.55:actor.position.z+.75);h.power=3.4*dark;}}
  scene.update(s,dt,time);}
 return {scene,buy,shop,eat,ask,tapped,auto,update,reset,shops:scene.shops,leave(a){if(active&&a>.4)clear();},get active(){return active;}};
}
