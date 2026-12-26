import * as T from 'three';
import {contactShade} from './bedroom.js?v=look37';
import {OBSTACLES,walkable,findPath,roomOf} from './house-layout.js?v=look37';
import {createDog} from './dog-model.js?v=look37';
import {createMotion} from './dog-motion.js?v=look37';
import {good,bowls,feeder,pad,ball,collar,scarf,memorial,BED_R} from './pet-things.js?v=look37';
import {pets,grownOf,oldOf,longCoat,hungry,eats,relieved,missChance,failing} from './pet-state.js?v=look37';
import {spill} from './mess-state.js?v=look37';
// Her dogs about the house: where their things stand, and what each of them does when nobody asks anything of it.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),{clamp,smoothstep:ease}=T.MathUtils;
// Places to choose from, in order; the first that no furniture stands on is taken.
export const PLACES={bowls:[[.41,2.16],[.95,-.06],[.45,2.55],[-3.2,2.55]],feeder:[[.41,1.86],[.40,-.10],[1.15,2.55],[-4.0,2.55]],pad:[[5.72,1.30],[7.5,1.4],[6.6,.6]],kennel:[[5.55,4.75],[-7.5,5.2]],stones:[[-6.0,6.9]],beds:[[-1.72,-3.20],[-1.72,-2.15],[-1.72,-1.15],[-5.6,-.95],[-3.6,1.35]],toys:[[-3.45,1.15],[-1.9,2.25]]};
const HALF={bowls:[.33,.16],feeder:[.15,.2],pad:[.36,.27],kennel:[.45,.45],stones:[.5,.3],beds:[.46,.42],toys:[.1,.1]};
const clear=([x,z],[w,d])=>!OBSTACLES.some(([a,b,c,e])=>x+w>a&&x-w<b&&z+d>c&&z-d<e);
export const spotFor=(kind,used=[])=>PLACES[kind].find(p=>!used.includes(p)&&clear(p,HALF[kind]))??PLACES[kind].find(p=>!used.includes(p))??PLACES[kind][0];
// Somewhere to stand close to a place that is itself taken up.
export function nearTo(x,z,{r=[0,.35,.55,.8,1.1],from=null}={}){for(const k of r)for(let i=0;i<(k?10:1);i++){const a=i*Math.PI/5+(from?Math.atan2(from.x-x,from.z-z):0),q={x:x+Math.sin(a)*k,z:z+Math.cos(a)*k};if(walkable(q)&&(!from||findPath(from,q)))return q;}return null;}
export const atHome=p=>p.x>-8.7&&p.x<9&&p.z>-4.2&&p.z<7.6;
const floorAt=p=>roomOf(p)?((p.x+2.6)/1.15)**2+((p.z-1.7)/.8)**2<1?.052:.03:p.z>42?.022:-.03;
export function createPetHome(s,d,house,actor,{sound=()=>{}}={}){
 const world=new T.Group();world.name='PetHome';house.world.add(world);house.targets.push(world);
 const mark=(g,id)=>{g.userData.homeAction=id;world.add(g);return g;},dish=bowls(),mark2=mark(dish.g,'pet-bowl'),sheet=pad(),machine=feeder(),bouncer=ball();void mark2;mark(sheet.g,'pet-pad');mark(machine.g,'pet-feeder');mark(bouncer,'pet-ball');
 const beds=mark(new T.Group(),'pet-bed'),house2=mark(new T.Group(),'pet-kennel'),toys=mark(new T.Group(),'pet-toys'),stones=mark(new T.Group(),'pet-stones');let lamp=null,laid='',bedAt=[];
 const at={};
 // ---- everything in its place; done again when something was bought or moved
 function lay(){const p=pets(s),n=p.dogs.length,key=JSON.stringify([n,p.bed,p.kennel,p.own.length,p.gone,p.inKennel,...['bowls','feeder','pad','kennel'].map(k=>spotFor(k))]);if(key===laid)return;laid=key;
  for(const k of ['bowls','feeder','pad','kennel','stones']){const [x,z]=spotFor(k);at[k]={x,z};}
  dish.g.position.set(at.bowls.x,.028,at.bowls.z);sheet.g.position.set(at.pad.x,.03,at.pad.z);machine.g.position.set(at.feeder.x,.028,at.feeder.z);dish.g.visible=sheet.g.visible=n>0;machine.g.visible=n>0&&p.own.includes('feeder');bouncer.visible=n>0;
  for(const g of [beds,house2,toys,stones])g.clear();bedAt=[];const used=[];
  for(const o of p.dogs){if(o.id===p.inKennel&&p.kennel)continue;const q=spotFor('beds',used);used.push(q);bedAt.push({id:o.id,x:q[0],z:q[1]});const g=good(p.bed);g.position.set(q[0],.03,q[1]);g.userData.fit=o.id;contactShade(g,1.1,1.0,0,0,.35);beds.add(g);}
  if(p.kennel){const g=good(p.kennel);g.position.set(at.kennel.x,-.05,at.kennel.z);contactShade(g,1.3,1.3,0,0,.45,.012);house2.add(g);}
  let i=0;for(const id of p.own.filter(t=>t.startsWith('toy-'))){const g=good(id),[x,z]=PLACES.toys[i++%2];g.position.set(x,floorAt({x,z}),z);g.rotation.y=.7*i;g.name=id;toys.add(g);}toys.visible=n>0;
  if(p.gone.length){const m=memorial(p.gone);m.g.position.set(at.stones.x,-.05,at.stones.z);stones.add(m.g);lamp=m.lamp;}else lamp=null;}
 // ---- each dog
 const list=new Map();let bowlBy=0,fed=0;
 function dress(p){for(const [k,make]of [['collar',collar],['scarf',scarf]]){const want=k==='collar'&&p.o.scarf?'':p.o[k]||(k==='collar'?'collar-red':'');if(p[k+'Is']===want&&p[k]?.parent)continue;p[k]?.parent?.remove(p[k]);p[k]=null;p[k+'Is']=want;if(!want)continue;const g=make(want.split('-')[1]),{bone,rest,neckR,build,breed}=p.dog,up=rest.head.clone(),l=up.length(),fluff={dachshund:1.12,corgi:1.42,golden:1.26,pom:1.62,maltese:1.40}[breed];g.scale.setScalar(neckR*(k==='scarf'?fluff*1.02:fluff));g.position.copy(up).multiplyScalar(k==='scarf'?.22:.36);g.quaternion.setFromUnitVectors(V(0,1,0),up.normalize());g.traverse(o=>o.raycast=()=>{});void l;void build;bone.neck.add(g);p[k]=g;}}
 const lookKey=o=>[o.kind,grownOf(o.age),oldOf(o.age),Math.round(longCoat(o)*2)].join('|');
 function build(p){const old=p.dog,o=p.o;p.key=lookKey(o);p.dog=createDog(o.kind,{grown:grownOf(o.age),old:oldOf(o.age),length:1+.25*Math.round(longCoat(o)*2),seed:o.id});p.mo=createMotion(p.dog);p.g.add(p.dog.g);if(old){p.g.remove(old.g);old.dispose();}p.collar=p.scarf=null;p.collarIs=p.scarfIs=undefined;const {H,L}=p.dog.build;p.tap.scale.set(Math.max(.34,H*1.1),Math.max(.36,H*1.9),Math.max(.42,L+H*1.5));p.tap.position.y=p.tap.scale.y/2;}
 function add(o,where=null){const g=new T.Group(),p={o,g,x:-1.2,z:-1.2,y:.03,yaw:0,path:[],to:null,job:null,hold:null,seed:o.id*2.3,wait:0,since:0};p.tap=house.unseen(new T.Mesh(new T.BoxGeometry(1,1,1)));g.add(p.tap);g.userData.homeAction='pet-dog-'+o.id;world.add(g);build(p);const q=where??nearTo(...(bedAt.find(b=>b.id===o.id)?[bedAt.find(b=>b.id===o.id).x,bedAt.find(b=>b.id===o.id).z]:[-1.2,1.0]))??{x:-1.1,z:1.2};p.x=q.x;p.z=q.z;p.shade=contactShade(g,.5,.7,0,0,.38,.004);list.set(o.id,p);return p;}
 function drop(p){world.remove(p.g);p.dog.dispose();list.delete(p.o.id);}
 const size=p=>p.dog.build,muzzle=p=>{const b=size(p);return b.L*.5+b.neck[0]*.62+b.skull[0]*1.55;};
 // Towards a place; true for as long as it is still on its way.
 function walk(p,x,z,pace,dt,last=.04){
  if(!p.to||Math.hypot(p.to.x-x,p.to.z-z)>.12){p.to={x,z};const from=walkable(p)?{x:p.x,z:p.z}:nearTo(p.x,p.z),goal=nearTo(x,z,{r:[0,.3,.45,.6,.8,1.1]});const way=from&&goal&&findPath(from,goal);p.path=way?[...(walkable(p)?[]:[from]),...way,...(Math.hypot(goal.x-x,goal.z-z)>.02?[{x,z}]:[])]:[{x,z}];}
  let left=pace*dt;const x0=p.x,z0=p.z;while(p.path.length&&left>0){const q=p.path[0],dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz);if(l<=Math.max(left,p.path.length===1?last:0)){if(l<=left){p.x=q.x;p.z=q.z;left-=l;}p.path.shift();continue;}const a=Math.atan2(dx,dz),turn=wrap(a-p.yaw);p.yaw+=clamp(turn,-dt*9,dt*9);const k=Math.max(.15,Math.cos(clamp(turn,-1.4,1.4)));p.x+=dx/l*left*k;p.z+=dz/l*left*k;left=0;}
  p.pace=dt>0?Math.hypot(p.x-x0,p.z-z0)/dt:0;return p.path.length>0;}
 const face=(p,x,z,dt,k=6)=>{p.yaw+=wrap(Math.atan2(x-p.x,z-p.z)-p.yaw)*(1-Math.exp(-dt*k));},halt=p=>{p.to=null;p.path=[];};
 const trot=p=>.42+size(p).H*2.0,run=p=>1.1+size(p).H*4.2;
 // ---- by itself
 const night=()=>s.minute>=1290||s.minute<385,lying=p=>{const id=p.o.id,q=pets(s);if(q.kennel&&q.inKennel===id)return {x:at.kennel.x,z:at.kennel.z+.02,y:.035,yaw:.05,kennel:true};const b=bedAt.find(b=>b.id===id);return b?{x:b.x,z:b.z,y:.10,yaw:.9}:{x:p.x,z:p.z,y:floorAt(p),yaw:p.yaw};};
 function next(p,task){const o=p.o,q=pets(s),R=Math.random,her=actor.position,here=atHome(her);
  if(!atHome(p))return {id:'home',x:-1.2,z:1.2};
  if(o.bladder>=1)return R()<missChance(s,o)&&roomOf(p)?{id:'oops',t:3.2}:{id:'pad',...at.pad,t:3.2};
  if(q.bowl>0&&hungry(o)&&(!bowlBy||bowlBy===o.id)){bowlBy=o.id;return {id:'eat',t:7};}
  if(night()||o.ill||o.energy<22||failing(o)&&R()<.6)return {id:'sleep',t:o.ill||night()?30:60};
  if(here&&task?.id==='dining'&&task.phase==='doing'&&R()<.7)return {id:'beg',t:8};
  const young=o.age<40,old=oldOf(o.age),pick=[[here?3.2:0,{id:'follow',t:10+R()*14}],[2,{id:'sit',t:5+R()*6}],[2.2+old*2,{id:'down',t:8+R()*10}],[2,{id:'sniff',t:5}],[toys.children.length&&!old?2:0,{id:'toy',t:8}],[young?1.4:old?0:.4,{id:'zoom',t:6}],[here&&o.love>25?1:0,{id:'belly',t:7}],[o.energy<60||old?2.2+old*2:.5,{id:'sleep',t:25}],[o.clean<30?2:.25,{id:'shake',t:1.6}],[hungry(o)?3:0,{id:'waitfood',t:8}]];
  let u=R()*pick.reduce((n,[w])=>n+w,0);for(const [w,j]of pick){u-=w;if(u<=0&&w)return j;}return {id:'sit',t:5};}
 const anywhere=()=>{for(let i=0;i<12;i++){const q=Math.random()<.75?{x:-5.4+Math.random()*9.5,z:-3.2+Math.random()*5.6}:{x:-4+Math.random()*9,z:4.3+Math.random()*2.6};if(walkable(q))return q;}return {x:-1.1,z:1.2};};
 function live(p,dt,time,task){const o=p.o,b=size(p),her=actor.position,j=p.job;let pose='stand',opt={happy:o.joy>60?.35:0};
  // she comes home: whoever is awake runs to the door
  if(!j||(j.t<=0)||j.id==='sleep'&&o.bladder>=1||j.id!=='eat'&&j.id!=='pad'&&j.id!=='sleep'&&o.bladder>1.25){if(j?.id==='eat'&&bowlBy===o.id)bowlBy=0;p.job=next(p,task);halt(p);p.stage=0;p.spot=null;return live2(p,dt,time,task);}
  void b;void pose;void opt;void her;return live2(p,dt,time,task);}
 function live2(p,dt,time,task){const o=p.o,b=size(p),her=actor.position,j=p.job,watch=()=>[clamp(wrap(Math.atan2(her.x-p.x,her.z-p.z)-p.yaw),-1.1,1.1),.35],glad=o.joy>55?.5:.1;const go=(x,z,pace=trot(p),last)=>walk(p,x,z,pace,dt,last);const moving=(pace=trot(p))=>({pose:'walk',speed:Math.max(.2,p.pace??pace),happy:glad});
  switch(j.id){
   case 'home':if(go(j.x,j.z,run(p)*.8))return moving();j.t=0;return {pose:'stand'};
   case 'pad':{const x=j.x+(o.id%2?.08:-.08);if(go(x,j.z))return moving();j.t-=dt;p.yaw+=wrap(.6-p.yaw)*Math.min(1,dt*4);if(j.t<1.1&&!j.done){j.done=true;relieved(s,o,true);}return {pose:j.t>.5?'pee':'stand'};}
   case 'oops':j.t-=dt;if(j.t<1.1&&!j.done){j.done=true;relieved(s,o,false);const q={x:p.x-Math.sin(p.yaw)*b.L*.3,z:p.z-Math.cos(p.yaw)*b.L*.3};spill(s,'pee',{x:q.x,z:q.z});}return j.t>.5?{pose:'pee'}:{pose:'stand',tired:1};
   case 'eat':{const x=at.bowls.x-.155,z=at.bowls.z+muzzle(p);if(go(x,z+.01))return moving(run(p));j.t-=dt;p.yaw+=wrap(Math.PI-p.yaw)*Math.min(1,dt*8);if(j.t<.8&&!j.done){j.done=true;eats(s,o);bowlBy=0;}if(j.t<.8)j.t=Math.min(j.t,.75);return {pose:j.t>.8?'eat':'stand',happy:.9};}
   case 'waitfood':{const x=at.bowls.x+.05,z=at.bowls.z+.45;if(go(x,z))return moving();j.t-=dt;face(p,j.t%4<2?at.bowls.x:her.x,j.t%4<2?at.bowls.z:her.z,dt);return {pose:'sit',look:j.t%4<2?[0,-.4]:watch(),tired:.3};}
   case 'sleep':{const l=lying(p);if(go(l.x,l.z,trot(p),.03))return moving();j.t-=dt;p.sleepy=l;p.yaw+=wrap(l.yaw-p.yaw)*Math.min(1,dt*3);const deep=o.ill?'rest':'sleep';return {pose:p.settle>1.2?deep:'down',asleep:!o.ill};}
   case 'follow':{const l=Math.hypot(her.x-p.x,her.z-p.z);if(!atHome(her)){j.t=0;return {pose:'stand'};}j.t-=dt;if(l>1.15||p.path.length&&l>.75){p.spot??=null;if(!p.spot||Math.hypot(p.spot.x-her.x,p.spot.z-her.z)>1.2){const a=actor.rotation.y+Math.PI*.75+o.id;p.spot=nearTo(her.x+Math.sin(a)*.75,her.z+Math.cos(a)*.75)??{x:her.x,z:her.z};}if(go(p.spot.x,p.spot.z,Math.min(run(p),trot(p)*(l>2.5?2:1.35))))return moving();}else halt(p);face(p,her.x,her.z,dt,3);return {pose:'sit',look:watch(),happy:glad};}
   case 'beg':{p.spot??=nearTo(her.x+.75,her.z+.15)??{x:p.x,z:p.z};if(go(p.spot.x,p.spot.z))return moving();j.t-=dt;face(p,her.x,her.z,dt);return {pose:j.t%5<2.2?'beg':'sit',look:watch(),happy:.6};}
   case 'belly':{p.spot??=nearTo(her.x+.7,her.z+.5)??{x:p.x,z:p.z};if(go(p.spot.x,p.spot.z))return moving();j.t-=dt;return {pose:'belly',happy:.9};}
   case 'sniff':{p.spot??=anywhere();if(go(p.spot.x,p.spot.z,trot(p)*.8))return {...moving()};j.t-=dt;p.yaw+=.25*Math.sin(time*.8+p.seed)*dt;return {pose:'sniff',happy:.3};}
   case 'toy':{const g=toys.children[o.id%toys.children.length];if(!g){j.t=0;return {pose:'stand'};}const r=muzzle(p);p.spot??={x:g.position.x+r*.5,z:g.position.z+r*.85};if(go(p.spot.x,p.spot.z,run(p)))return moving();j.t-=dt;face(p,g.position.x,g.position.z,dt,9);g.rotation.y+=dt*1.6*Math.sin(time*6);g.position.y=floorAt(g.position)+.02*Math.abs(Math.sin(time*7));o.joy=Math.min(100,o.joy+dt*.8);return {pose:j.t%4<2.4?'bow':'eat',happy:1};}
   case 'zoom':{if(!p.spot||!p.path.length)p.spot=anywhere();j.t-=dt;go(p.spot.x,p.spot.z,run(p)*1.15);return {pose:'walk',speed:Math.max(.8,p.pace),happy:1};}
   case 'shake':j.t-=dt;return {pose:'shake'};
   case 'down':p.spot??=Math.random()<.5?{x:p.x,z:p.z}:anywhere();if(go(p.spot.x,p.spot.z))return moving();j.t-=dt;return {pose:oldOf(o.age)>.3||j.t%14<6?'rest':'down',look:watch(),happy:glad*.5};
   default:p.spot??=Math.random()<.5?{x:p.x,z:p.z}:anywhere();if(go(p.spot.x,p.spot.z))return moving();j.t-=dt;face(p,her.x,her.z,dt,1.5);return {pose:'sit',look:atHome(her)?watch():[.5*Math.sin(time*.4+p.seed),.1],happy:glad};}}
 // Nobody stands in anybody: who is free to move gives way.
 const free=p=>!p.held&&!p.lifted&&!['sleep','eat','pad'].includes(p.job?.id);
 function apart(dt){const all=[...list.values()],her=actor.position;for(const p of all){if(!free(p))continue;let x=0,z=0;const mine=size(p).L*.55+.05,push=(ox,oz,r)=>{let dx=p.x-ox,dz=p.z-oz,l=Math.hypot(dx,dz);if(l>=r)return;if(l<.01){dx=Math.sin(p.seed);dz=Math.cos(p.seed);l=1;}const k=(r-Math.min(l,r))/r;x+=dx/l*k;z+=dz/l*k;};
   for(const q of all)if(q!==p&&!q.lifted)push(q.x,q.z,mine+size(q).L*.55+(q.held?.30:0));push(her.x,her.z,mine+.34);if(!x&&!z)continue;const n={x:p.x+x*dt*2.2,z:p.z+z*dt*2.2};if(walkable(n)){p.x=n.x;p.z=n.z;if(p.spot&&p.now!=='walk')p.spot={x:p.x,z:p.z};}}}
 // ---- a rope in her hand, and the dog on the end of it
 const LINKS=16,rope=new T.InstancedMesh(new T.CylinderGeometry(.0065,.0065,1,6),new T.MeshStandardMaterial({color:'#c8413a',roughness:.7}),LINKS);rope.frustumCulled=false;rope.castShadow=true;rope.raycast=()=>{};rope.visible=false;world.add(rope);const M=new T.Matrix4(),Q=new T.Quaternion(),UP=V(0,1,0);
 function lead(from,to){rope.visible=!!from;if(!from)return;const l=from.distanceTo(to),sag=Math.max(.03,.34-.22*l),pt=u=>from.clone().lerp(to,u).add(V(0,-4*sag*u*(1-u),0));for(let i=0;i<LINKS;i++){const a=pt(i/LINKS),c=pt((i+1)/LINKS);a.y=Math.max(.02,a.y);c.y=Math.max(.02,c.y);const dir=c.clone().sub(a),n=dir.length();M.compose(a.add(c).multiplyScalar(.5),Q.setFromUnitVectors(UP,dir.normalize()),V(1,n*1.06,1));rope.setMatrixAt(i,M);}rope.instanceMatrix.needsUpdate=true;}
 const neckOf=p=>{p.g.updateMatrixWorld(true);return p.dog.bone.neck.localToWorld(p.dog.rest.head.clone().multiplyScalar(.35));},headOf=p=>{p.g.updateMatrixWorld(true);return p.dog.bone.head.getWorldPosition(V());};
 function update(task,dt,time,{night:dark=0}={}){
  lay();const q=pets(s);for(const p of [...list.values()])if(!q.dogs.includes(p.o))drop(p);for(const o of q.dogs)if(!list.has(o.id))add(o);
  const far=d.camera.position.distanceTo(d.controls.target)>34;sheet.show(q.pad);machine.fill(q.hopper/12);dish.food.visible=q.bowl>0;dish.food.scale.setScalar(.75+.2*q.bowl);if(q.dropped&&q.dropped!==fed){fed=q.dropped;sound('kibble');}if(lamp)lamp.emissiveIntensity=dark*1.6;
  for(const g of beds.children){const p=list.get(g.userData.fit),l=p?p.dog.build:null;if(l){const k=clamp((l.L+l.H*.55)/(BED_R*1.55),.52,1.42);g.scale.set(k,.75+.25*Math.min(1,k),k);}}
  apart(dt);
  for(const p of list.values()){if(lookKey(p.o)!==p.key&&!p.hold&&!far)build(p);dress(p);
   const o=p.o,r=p.hold?p.hold(dt,time)??{pose:'stand'}:live(p,dt,time,task);p.now=r.pose;p.since=p.last===r.pose?p.since+dt:0;p.last=r.pose;p.settle=['down','sleep','rest'].includes(r.pose)?(p.settle??0)+dt:0;
   if(!p.lifted){const bed=p.job?.id==='sleep'&&!p.hold&&r.pose!=='walk',l=bed?lying(p):null,to=l?l.y+(l.kennel?0:.02):floorAt(p);p.y+=(to-p.y)*Math.min(1,dt*7);}
   p.g.position.set(p.x,p.y,p.z);p.g.rotation.set(0,p.yaw,0);p.g.visible=!far||p.lifted;if(!p.g.visible)continue;
   p.mo.update(r.pose,Math.min(dt,.05),time+p.seed,{tired:Math.max(oldOf(o.age)*.7,o.ill?.9:0),...r,happy:o.ill?0:(r.happy??0)*(1-.5*oldOf(o.age))});p.dog.near(d.camera);if(p.shade)p.shade.visible=!p.lifted;}
  }
 return {world,at,list,rebuild:build,get beds(){return bedAt;},dish,sheet,machine,ball:bouncer,lay,update,walk,face,halt,trot,run,lead,neckOf,headOf,muzzle,floorAt,lying,add,spotOf:id=>list.get(id),stones};
}
