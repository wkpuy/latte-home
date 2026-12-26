import * as T from 'three';
import {createNeighbor} from './neighbor-models.js?v=look43';
import {slab} from './bedroom.js?v=look43';
import {add,cushion,lathe,leg,steel} from './furniture.js?v=look43';
import {bakeColours} from './rooms.js?v=look43';
import {atEase,stretch,handOf} from './staff.js?v=look43';
import {STREET,findPath} from './house-layout.js?v=look43';
// Nobody stands about in an empty shop. Whoever keeps one goes from one small job to the next all day, and half a dozen
// customers go from shop to shop, sit down, are seen to, and move on. When Latte comes, she is the customer.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ease=T.MathUtils.smoothstep,mat=(color,roughness=.7,more={})=>new T.MeshStandardMaterial({color,roughness,...more});
export const CUSTOMERS=['mimi','bobo','lulu','kiki','nana','toto'];
const GATE={x:-31.6,z:23.4};
// where they stop to look about them on the way
const STROLL=[{x:-22.6,z:22.9,look:[-22.6,19]},{x:-16.0,z:25.6,look:[-13,28]},{x:-26,z:30.9,look:[-26,28]},{x:-19.4,z:30.9,look:[-19.4,28]},{x:-8.2,z:20.4,look:[-12,21]},{x:-30.4,z:22.95,look:[-30.4,20]}];
const TOOLS={
 cloth:g=>add(g,cushion(.12,.03,.09,{puff:.5,seed:3}),mat('#f3d98f',1)),
 broom:g=>{add(g,leg(.95,.012,.012),mat('#b98b62'),0,.50,0);add(g,slab(.24,.05,.06,.015),mat('#8b5f41'),0,.045,0);add(g,slab(.25,.05,.07,.01),mat('#e2c27c',1),0,0,0);},
 board:g=>{add(g,slab(.20,.26,.012,.006),mat('#b98b62'),0,0,0);add(g,slab(.17,.21,.004,.002),mat('#fffdf6',.9),0,-.01,.009);add(g,slab(.07,.02,.012,.004),steel(),0,.12,.008);for(let i=0;i<4;i++)add(g,slab(.12,.006,.002,.001),mat('#9aa7ad'),0,.05-i*.035,.012);},
 pen:g=>add(g,leg(.11,.005,.004),mat('#c9584f',.4),0,.03,0),
 tongs:g=>{for(const s of [-1,1])add(g,slab(.008,.20,.012,.003),steel(),s*.013,.08,0).rotation.z=-s*.08;},
 ladle:g=>{add(g,leg(.24,.006,.006),steel(),0,.11,0);add(g,new T.SphereGeometry(.036,16,8,0,Math.PI*2,Math.PI/2,Math.PI/2),steel(),0,0,0);},
 scoop:g=>{add(g,leg(.12,.012,.010),mat('#d3647c',.4),0,.07,0);add(g,new T.SphereGeometry(.034,16,12),mat('#f6c6cf',.8),0,-.005,0);},
 cone:g=>{add(g,new T.ConeGeometry(.032,.11,18),mat('#d9a25a',.8),0,-.05,0).rotation.x=Math.PI;add(g,new T.SphereGeometry(.036,16,12),mat('#fbeed2',.8),0,.02,0);},
 jar:g=>{add(g,lathe([[0,0],[.036,0],[.038,.09],[.028,.105],[0,.105]],20),mat('#a9bf97',.3),0,-.05,0);add(g,new T.CylinderGeometry(.03,.03,.02,18),mat('#fbf7ee'),0,.065,0);},
 folded:g=>{for(const [y,c]of [[0,'#d39a9c'],[.035,'#fbf1de']])add(g,cushion(.20,.045,.16,{puff:.5,seed:9}),mat(c,1),0,y,0);},
 scope:g=>{add(g,new T.CylinderGeometry(.035,.035,.016,22),steel()).rotation.x=Math.PI/2;},
 probe:g=>{add(g,leg(.15,.008,.006),steel(),0,.07,0);},
 comb:g=>{add(g,slab(.15,.018,.007,.003),mat('#b49cc6',.4),0,.02,0);for(let i=0;i<12;i++)add(g,slab(.005,.035,.004,.001),mat('#b49cc6',.4),-.066+i*.012,-.004,0);},
 shoe:g=>{const m=mat('#cf4f49',.6),w=mat('#fffaf0',.7);add(g,slab(.09,.022,.18,.011),w,0,0,0);add(g,lathe([[0,0],[.042,0],[.043,.09],[.034,.095],[0,.08]],18),m,0,.01,-.04);const f=add(g,new T.SphereGeometry(.043,16,12),w,0,.016,.036);f.scale.set(1,.8,1.15);},
 hanger:g=>{add(g,slab(.24,.012,.014,.005),mat('#b98b62'),0,.08,0);add(g,leg(.05,.004,.004),steel(),0,.11,0);const m=mat('#a9c8ea',.8);const b=add(g,lathe([[.05,.07],[.10,.03],[.085,-.08],[.17,-.30],[.165,-.30],[.07,-.07]],24),m);b.scale.z=.4;b.material.side=T.DoubleSide;},
 cup:g=>{add(g,lathe([[0,0],[.03,0],[.036,.06],[.031,.06],[.027,.006]],20),mat('#fbf7ee',.3),0,-.03,0);},
 cape:g=>{const m=mat('#f3d9d3',.95,{side:T.DoubleSide});add(g,lathe([[.13,.44],[.17,.42],[.27,.28],[.36,.10],[.39,-.02]],40),m);}
};
// Lighter to draw than those who live here: no weave, no down, and one mesh for each part that moves.
export function plainAnimal(id){
 const v=createNeighbor({id}),plain=new Map();v.g.traverse(o=>{if(!o.isMesh||o.material.transparent||o.material.isMeshBasicMaterial)return;const m=o.material;if(!plain.has(m))plain.set(m,mat(m.color,Math.min(1,m.roughness),{side:m.side}));o.material=plain.get(m);});
 const parts=[v.head,v.torso,v.arm,v.otherArm,...v.legs];for(const j of parts)j.userData.moves=true;v.head.children.forEach(o=>{if(o.isGroup||o.scale.y<.001)o.userData.moves=true;});for(const j of parts)bakeColours(j);
 v.home=[0,0,0];v.rests=[new T.Euler(.03,0,-.16),new T.Euler(.03,0,.16)];return v;}
export function createShopLife(house,shops){
 const world=new T.Group();world.name='ShopLife';house.world.add(world);const byId=Object.fromEntries(shops.map(o=>[o.id,o]));
 const keepers=shops.filter(o=>o.v).map((o,i)=>({o,v:o.v,i:i%o.jobs.length,t:0,seconds:6+i%4,path:[],x:o.v.home[0],z:o.v.home[1],tools:{},served:false,seed:i*1.7}));
 const tool=(k,name,p,turn)=>{let g=k.tools[name];if(!g){g=k.tools[name]=new T.Group();TOOLS[name](g);bakeColours(g);world.add(g);}g.visible=true;if(p)g.position.copy(p);if(turn)g.rotation.set(...turn);return g;},putAway=k=>{for(const g of Object.values(k.tools))g.visible=false;};
 const stay=(k,time)=>{const v=k.v;v.torso.scale.y=1+.012*Math.sin(time*1.9+k.seed);v.head.rotation.set(.03*Math.sin(time*.7+k.seed),.16*Math.sin(time*.4+k.seed*2),.03*Math.sin(time*.5+k.seed));v.blink(Math.sin(time*1.1+k.seed)>.985);v.speak(0);v.ears(time,k.seed);v.torso.rotation.set(0,0,0);};
 // ---- one small job
 const DO={
  wipe(k,j,time){const p=j.point.clone().add(V(.13*Math.sin(time*3.2),.015,.05*Math.cos(time*3.2)));stretch(k.v,1,p.clone().add(V(0,.03,0)));stretch(k.v,0,p,0);tool(k,'cloth',p,[0,k.v.g.rotation.y,0]);k.v.head.rotation.x=.20;},
  sort(k,j,time){const u=(time*.28+k.seed)%1,to=ease(u,.15,.4)*(1-ease(u,.65,.9)),near=k.v.g.localToWorld(V(.02,.60,.30)),p=near.lerp(j.point,to);stretch(k.v,1,p.clone().add(V(.02,.01,0)));stretch(k.v,0,k.v.g.localToWorld(V(-.06,.56,.30)));tool(k,k.o.thing??'jar',p,[0,k.v.g.rotation.y,0]);k.v.head.rotation.x=.10-.1*to;},
  write(k,j,time){const p=k.v.g.localToWorld(V(-.02,.62,.36)),y=k.v.g.rotation.y,q=k.v.g.localToWorld(V(.05+.045*Math.sin(time*5),.64+.02*Math.sin(time*1.3),.385));stretch(k.v,0,k.v.g.localToWorld(V(-.11,.58,.33)));stretch(k.v,1,q);const b=tool(k,'board',p);b.rotation.set(-.9,y,0,'YXZ');tool(k,'pen',q.add(V(0,.02,.0)),[.5,y,-.5]);k.v.head.rotation.x=.24;k.v.head.rotation.y=.1*Math.sin(time*.8);},
  sweep(k,j,time){const s=Math.sin(time*2.3),g=k.v.g,foot=g.localToWorld(V(.05+.26*s,.0,.46)),top=g.localToWorld(V(.10*s+.05,.86,.24)),b=tool(k,'broom',foot);b.quaternion.setFromUnitVectors(V(0,1,0),top.clone().sub(foot).normalize());for(const i of [0,1])stretch(k.v,i,foot.clone().lerp(top,i?.70:.92));k.v.torso.rotation.y=.14*s;k.v.head.rotation.set(.2,-.12*s,0);},
  turn(k,j,time){const u=(time*.45+k.seed)%1,x=(Math.floor(time*.45+k.seed)%3-1)*.10,p=j.point.clone().add(V(x,.05+.07*Math.sin(Math.PI*ease(u,.3,.8)),0));stretch(k.v,1,p.clone().add(V(.01,.13,-.03)));stretch(k.v,0,p,0);tool(k,'tongs',p,[-.5,0,-.1+.9*ease(u,.3,.7)*(1-ease(u,.75,.9))]);k.v.head.rotation.x=.18;},
  stir(k,j,time){const p=j.point.clone().add(V(.05*Math.cos(time*2.6),.03,.04*Math.sin(time*2.6)));stretch(k.v,1,p.clone().add(V(.02,.16,-.03)));stretch(k.v,0,p,0);tool(k,'ladle',p,[-.15,0,-.12]);k.v.head.rotation.set(.18,0,.05*Math.sin(time*1.3));},
  scoop(k,j,time){const u=(time*.33+k.seed)%1,hold=k.v.g.localToWorld(V(-.10,.62,.40)),p=j.point.clone().add(V(0,.05*Math.sin(u*20)*(u<.4?1:0),0)).lerp(hold.clone().add(V(0,.09,0)),ease(u,.42,.62)*(1-ease(u,.82,.98)));stretch(k.v,1,p.clone().add(V(.02,.10,-.03)));stretch(k.v,0,hold.clone().add(V(0,-.07,-.02)));tool(k,'scoop',p,[-.4,0,-.3]);tool(k,'cone',hold);k.v.head.rotation.x=.16;},
  fold(k,j,time){const u=(time*.4+k.seed)%1,o=.13*(1-ease(u,.1,.45)*(1-ease(u,.8,1))),y=k.v.g.rotation.y;for(const i of [0,1])stretch(k.v,i,j.point.clone().add(V((i?1:-1)*(.05+o),.05+.05*Math.sin(Math.PI*ease(u,.1,.45)),0).applyAxisAngle(V(0,1,0),y)));tool(k,'folded',j.point,[0,y,0]).scale.set(1+o*3,1-o*2.4,1);k.v.head.rotation.x=.22;},
  greet(k,j,time){k.v.arm.scale.set(1,1,1);k.v.arm.rotation.copy(k.v.rests[0]);k.v.arm.rotation.z-=2.3+.3*Math.sin(time*8);k.v.otherArm.rotation.copy(k.v.rests[1]);k.v.speak(time%1.1<.5?.6*Math.abs(Math.sin(time*9)):0);k.v.head.rotation.z=.08*Math.sin(time*2);}
 };
 // ---- and how a customer is seen to; those who are fed bring their own way with them
 const TEND={
  doctor(k,g,t,time){const chest=g.g.localToWorld(V(.03*Math.sin(time),.44,.26));if(t%12<6){stretch(k.v,0,chest);stretch(k.v,1,k.v.head.localToWorld(V(.28,.22,.12)),.8);tool(k,'scope',chest,[0,g.g.rotation.y,0]);k.v.head.rotation.set(.14,0,.06);g.torso.scale.y=1+.03*Math.sin(time*2.2);}else{DO.write(k,null,time);k.v.speak(t%2<1?.5*Math.abs(Math.sin(time*9)):0);g.head.rotation.x=.06*Math.sin(time*4);}},
  dentist(k,g,t,time){const m=g.head.localToWorld(V(.02*Math.sin(time*5),.14,.36));g.head.rotation.x=-.28;if(t%13<9){g.speak(.9);stretch(k.v,0,m.clone().add(V(.02,.10,.02)));stretch(k.v,1,m.clone().add(V(.10,.02,.05)),.8);tool(k,'probe',m,[.4,0,-.4]);k.v.head.rotation.set(.18,0,.08);}else{g.speak(0);g.otherArm.rotation.set(-.2,0,2.2+.2*Math.sin(time*8));k.v.head.rotation.x=.1*Math.abs(Math.sin(time*5));stretch(k.v,0,V(),0);stretch(k.v,1,V(),0);}},
  salon(k,g,t,time){const u=time*.7,p=g.head.localToWorld(V(.34*Math.cos(u),.42+.14*Math.sin(u*1.7),.10+.18*Math.sin(u)));stretch(k.v,0,p);const c=tool(k,'comb',p,[0,0,Math.sin(time*6)*.3]);c.visible=true;const q=g.head.localToWorld(V(.30,.2+.05*Math.sin(time*6),.12));stretch(k.v,1,q,.9);tool(k,'cape',g.g.position.clone().add(V(0,.20,0)),[0,g.g.rotation.y,0]);k.v.head.rotation.set(.12,0,.05*Math.sin(time*2));g.head.rotation.z=.04*Math.sin(time*1.1);},
  wear(k,g,t,time){const y=.62+.05*Math.sin(time*1.6);g.head.rotation.set(-.03,.25*Math.sin(time*.9),.10*Math.sin(time*1.4));g.g.rotation.y+=.5*Math.sin(time*.8);if(t%10<6){DO.fold(k,{point:k.v.g.localToWorld(V(0,y,.36))},time);}else DO.greet(k,null,time);g.arm.rotation.set(-.5,0,-.5+.2*Math.sin(time*2));g.otherArm.rotation.set(-.5,0,.5-.2*Math.sin(time*2));}
 };
 function keep(k,s,dt,time,guest,near){
  const {o,v}=k,open=o.open(s),mine=o.busy()||!!o.tends?.();v.g.visible=open||mine;
  // where Latte is the customer and nothing else is done for her, whoever keeps the place stands by and tells her how it looks
  if(mine&&o.serve){k.t=99;k.path=[];putAway(k);stay(k,time);if(walkTo(k,[o.serve],dt,time))return;v.legs.forEach(l=>l.rotation.x=0);v.g.position.y=.02;v.g.rotation.y=o.serve[2];v.g.updateMatrixWorld(true);const u=(time+k.seed)%15;if(u<3.4)DO.greet(k,null,time);else if(u<8)DO.fold(k,{point:v.g.localToWorld(V(0,.60,.36))},time);else if(u<11.5){for(const i of [0,1])stretch(v,i,v.g.localToWorld(V((i?1:-1)*(.02+.06*Math.abs(Math.sin(time*6))),.62,.34)));v.head.rotation.z=.10*Math.sin(time*3);v.speak(.5*Math.abs(Math.sin(time*8)));}else v.head.rotation.x=.16*Math.abs(Math.sin(time*2.6));return;}
  if(mine||!v.g.visible){if(!k.served){k.served=true;putAway(k);}return;}
  if(k.served){k.served=false;atEase(v);k.x=v.home[0];k.z=v.home[1];k.path=[];k.t=0;}
  putAway(k);stay(k,time);
  if(guest){if(o.guest){if(o.guest(guest.v,guest.t,s.day,time)){k.x=o.hub[0];k.z=o.hub[1];k.path=[];k.t=0;return;}}
   else if(guest.k===1){const [x,z,turn]=v.home;if(!walkTo(k,[[x,z]],dt,time)){v.g.rotation.y=turn;v.g.updateMatrixWorld(true);TEND[o.tend]?.(k,guest.v,guest.t,time);}k.t=99;return;}}
  // from one job to the next, by way of the middle of the floor
  if(k.t>k.seconds&&!k.path.length){k.i=(k.i+1)%o.jobs.length;k.t=0;k.seconds=7+5*Math.abs(Math.sin(k.seed+time));const a=o.jobs[k.i].at??[k.x,k.z];if(Math.hypot(a[0]-k.x,a[1]-k.z)>.05)k.path=[...(o.hub&&Math.hypot(o.hub[0]-k.x,o.hub[1]-k.z)>.3&&Math.hypot(o.hub[0]-a[0],o.hub[1]-a[1])>.3?[o.hub]:[]),a];}
  if(walkTo(k,k.path,dt,time))return;
  k.t+=dt;const j=o.jobs[k.i];v.g.position.set(k.x,.02,k.z);v.legs.forEach(l=>l.rotation.x=0);v.g.rotation.y=j.turn??v.home[2];v.g.updateMatrixWorld(true);
  if(near&&k.t%9<3.2)DO.greet(k,j,time);else DO[j.kind](k,j,time);
 }
 function walkTo(k,path,dt,time){let go=dt*.62,moved=false;while(path.length&&go>1e-6){const [x,z]=path[0],dx=x-k.x,dz=z-k.z,l=Math.hypot(dx,dz);if(l<.02){path.shift();continue;}moved=true;const u=Math.min(1,go/l);k.x+=dx*u;k.z+=dz*u;go-=l*u;k.v.g.rotation.y=Math.atan2(dx,dz);if(u===1)path.shift();}
  if(!moved)return false;const v=k.v;v.g.position.set(k.x,.02+.016*Math.abs(Math.sin(time*7)),k.z);v.legs.forEach((l,i)=>l.rotation.x=.5*Math.sin(time*7+(i?Math.PI:0)));for(const [i,a]of [v.arm,v.otherArm].entries()){a.scale.set(1,1,1);a.rotation.copy(v.rests[i]);a.rotation.x+=.4*Math.sin(time*7+(i?0:Math.PI));}return true;}
 // ---- the customers
 const people=CUSTOMERS.map((id,i)=>{const v=plainAnimal(id);v.g.name='customer-'+id;v.g.visible=false;world.add(v.g);return {id,v,phase:'away',t:0,k:0,path:[],shop:null,last:'',seed:i*2.3,wait:i*.4};});
 const taken=o=>people.some(p=>p.shop===o);
 let hers='';const busy=o=>o.busy()||o.id===hers;   // the one she is in, or on her way to
 function choose(p,s){const open=shops.filter(o=>o.way&&o.open(s)&&!busy(o)&&!taken(o)&&o.id!==p.last);return open.length?open[Math.floor(Math.random()*open.length)]:null;}
 function head(p,to){p.path=findPath({x:p.v.g.position.x,z:p.v.g.position.z},to)??[];if(!p.path.length)p.v.g.position.set(to.x,0,to.z);}
 function next(p,s){const o=Math.random()<.22?null:choose(p,s);p.t=0;if(o){p.shop=o;p.last=o.id;p.phase='walk';head(p,o.way);return;}
  p.shop=null;if(shops.some(o=>o.way&&!o.late&&o.tend!=='doctor'&&o.open(s))){p.spot=STROLL[Math.floor(Math.random()*STROLL.length)];p.phase='stroll';head(p,p.spot);}else{p.phase='home';head(p,GATE);}}
 const SEATED=1.3;
 function live(p,s,dt,time){
  const {v}=p,g=v.g;
  if(p.phase==='away'){if((p.wait-=dt)>0)return;const o=choose(p,s);if(!o){p.wait=4;return;}g.visible=true;p.shop=o;p.last=o.id;if(p.seen){g.position.set(GATE.x,0,GATE.z);p.phase='walk';head(p,o.way);}else{p.seen=true;g.position.set(o.way.x,0,o.way.z);p.phase='sit';p.k=1;p.t=p.seed%9;p.path=[];}}
  v.arm.scale.set(1,1,1);v.otherArm.scale.set(1,1,1);v.torso.rotation.set(0,0,0);v.torso.scale.y=1+.012*Math.sin(time*1.8+p.seed);v.head.rotation.set(.03*Math.sin(time*.8+p.seed),.14*Math.sin(time*.45+p.seed),0);v.blink((time+p.seed)%4.1<.12);v.speak(0);v.ears(time,p.seed);for(const [i,a]of [v.arm,v.otherArm].entries())a.rotation.copy(v.rests[i]);
  let walking=false;const o=p.shop;
  if(p.path.length){let go=dt*.95;walking=true;while(go>0&&p.path.length){const q=p.path[0],dx=q.x-g.position.x,dz=q.z-g.position.z,l=Math.hypot(dx,dz);if(l>.001)g.rotation.y=Math.atan2(dx,dz);if(l<=go){g.position.x=q.x;g.position.z=q.z;p.path.shift();go-=l;}else{g.position.x+=dx/l*go;g.position.z+=dz/l*go;go=0;}}}
  g.position.y=walking?.03*Math.abs(Math.sin(time*7.5+p.seed)):0;v.legs.forEach((l,i)=>l.rotation.set(walking?.62*Math.sin(time*7.5+p.seed+i*Math.PI):0,0,0));if(walking){v.arm.rotation.x=.55*Math.sin(time*7.5+p.seed);v.otherArm.rotation.x=-v.arm.rotation.x;}
  if(p.phase==='walk'){if(busy(o)||!o.open(s)){p.shop=null;next(p,s);}else if(!p.path.length){p.phase='sit';p.k=0;p.t=0;}return;}
  if(p.phase==='stroll'){if(!p.path.length){p.t+=dt;g.rotation.y=Math.atan2(p.spot.look[0]-g.position.x,p.spot.look[1]-g.position.z);v.head.rotation.y=.4*Math.sin(time*.7+p.seed);if(p.t>8+p.seed%5)next(p,s);}return;}
  if(p.phase==='home'){if(!p.path.length){g.visible=false;p.phase='away';p.wait=5+p.seed;}return;}
  const over=p.t>o.seconds||busy(o)||!o.open(s);if(p.phase==='sit'&&over)p.phase='leave';
  p.k=T.MathUtils.clamp(p.k+(p.phase==='sit'?dt:-dt)/SEATED,0,1);p.t+=dt;const k=ease(p.k,0,1);
  g.position.set(T.MathUtils.lerp(o.way.x,o.at.x,k),o.at.y*k+(o.sit?.10*Math.sin(Math.PI*k):0),T.MathUtils.lerp(o.way.z,o.at.z,k));const turn=o.at.yaw-g.rotation.y;g.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*5);if(o.sit)v.sit(k);
  if(p.phase==='leave'&&p.k===0){o.done?.();p.shop=null;if(busy(o)){p.spot=STROLL[Math.floor(p.seed*3)%STROLL.length];p.phase='stroll';p.t=0;head(p,p.spot);}else next(p,s);}
 }
 function update(s,task,dt,time,actor){
  if(dt<=0)return;hers=task?.id??'';for(const p of people)live(p,s,dt,time);world.updateMatrixWorld(true);
  // a seat nobody has to serve: whoever sits there sees to themselves
  for(const p of people)if(p.phase==='sit'&&!p.shop.v)p.shop.guest?.(p.v,p.t,s.day,time);
  for(const k of keepers){const guest=people.find(p=>p.shop===k.o&&p.phase==='sit'),w=k.o.way??k.o.stand,near=!!w&&Math.hypot(actor.position.x-w.x,actor.position.z-w.z)<3.4;keep(k,s,dt,time,guest,near);}
 }
 return {update,people,keepers,byId};
}
