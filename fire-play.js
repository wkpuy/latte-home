import * as T from 'three';
import {FIXTURES,walkable,findPath} from './house-layout.js?v=look40';
import {reachHand,before} from './character-contact.js?v=look40';
import {slab} from './bedroom.js?v=look40';
import {enamel,steel,pipe,lathe,add} from './furniture.js?v=look40';
import {surface} from './surfaces.js?v=look40';
import {createPuffs} from './puffs.js?v=look40';
import {remember} from './living-state.js?v=look40';
import {catchesFire,burnt} from './repair-state.js?v=look40';
// A pan goes up in flames. She jumps, runs for the extinguisher, puts it out, hangs it back and wipes up. It never spreads and always goes out.
export const HANGS={x:1.5,z:-.30,anchor:{x:1.5,z:.12},look:{x:1.5,z:-.6}};
const V=(x,y,z)=>new T.Vector3(x,y,z),PAN=[.3,.97,.27],SPRAY=6.6,ease=(t,a,b)=>T.MathUtils.smoothstep(t,a,b);
export function setupKitchenFire(s,d,house,actor,{start,say,getTask,repairs}){
 const world=house.world,flames=createPuffs(world,90,{glow:true}),smoke=createPuffs(world,34),powder=createPuffs(world,100);
 let level=0,burning=false,age=0,due=0,soot=0,held=false;
 // ---- the extinguisher, on its hook by the bathroom wall
 const bottle=new T.Group();world.add(bottle);bottle.name='Extinguisher';bottle.userData.homeAction='extinguisher';{
  const red=enamel('#cf3b30'),black=new T.MeshStandardMaterial({color:'#26272a',roughness:.5}),grey=steel();
  add(bottle,lathe([[0,0],[.062,0],[.07,.01],[.07,.24],[.058,.285],[.028,.305],[.026,.325],[0,.325]],34),red);add(bottle,lathe([[.0708,.085],[.0712,.09],[.0712,.185],[.0708,.19]],34),new T.MeshStandardMaterial({color:'#f6f1e4',roughness:.6}));
  add(bottle,slab(.045,.035,.05,.008),grey,0,.34,0);add(bottle,slab(.026,.014,.13,.005),black,0,.375,-.035).rotation.x=.16;add(bottle,slab(.024,.012,.11,.005),black,0,.345,-.05);add(bottle,new T.CylinderGeometry(.013,.013,.01,16),new T.MeshStandardMaterial({color:'#f3efe2'}),.026,.34,0).rotation.z=Math.PI/2;}
 const hose=add(bottle,pipe([[0,.335,.025],[.03,.32,.085],[.07,.20,.09],[.075,.10,.06]],.0085,30),new T.MeshStandardMaterial({color:'#26272a',roughness:.6}));const nozzle=new T.Group();world.add(nozzle);nozzle.visible=false;add(nozzle,lathe([[0,0],[.011,0],[.013,.05],[.024,.12],[.02,.12],[0,.06]],20),new T.MeshStandardMaterial({color:'#26272a',roughness:.5}));
 const line=add(world,pipe([[0,0,0],[0,.1,0]],.0085,4),hose.material);line.visible=false;line.frustumCulled=false;
 const hang=()=>{held=false;bottle.position.set(HANGS.x,.09,HANGS.z);bottle.rotation.set(0,.35,0);hose.visible=true;nozzle.visible=line.visible=false;};hang();
 // ---- what is left behind on the hob: black, and white powder over it
 const counter=house.fixtureGroups.counter,left=new T.Group();counter.add(left);left.visible=false;const black=new T.MeshStandardMaterial({color:'#1b1917',roughness:1,transparent:true,opacity:0,depthWrite:false}),dust=new T.MeshStandardMaterial({color:'#f7f8f6',roughness:1});
 for(const [x,z,r]of [[.3,.27,.27],[.12,.2,.13],[.5,.12,.12]]){const o=add(left,new T.CircleGeometry(r,30),black,x,.9095+r*.002,z);o.rotation.x=-Math.PI/2;o.castShadow=false;}
 const heaps=Array.from({length:26},(_,i)=>{const a=i*2.4,q=Math.sqrt((i+.5)/26),o=add(left,new T.SphereGeometry(1,10,7),dust,.3+Math.cos(a)*q*.36,.912,.17+Math.sin(a)*q*.22);o.castShadow=false;return {o,r:.03+.03*((i*37%11)/11)};});
 const rag=add(world,slab(.15,.022,.12,.01),surface('cloth','#e7c06a',{scale:12,bump:.6}));rag.visible=false;
 const pan=()=>counter.localToWorld(V(...PAN)),f=()=>FIXTURES.find(f=>f.id==='counter');
 // ---- the story
 function ignite(){if(burning)return;burning=true;age=0;level=.12;soot=0;burnt(s);remember(s,'mishap','ทำอาหารแล้วไฟลุกในกระทะ','fire');say('ว้าย!! ไฟลุก!');}
 const p=()=>{const q=pan();return {x:q.x,z:q.z};};
 // A step back from the heat: as far off as there is floor, on the side where one cooks.
 function off(){const q=p(),a=f().anchor,l=Math.hypot(a.x-q.x,a.z-q.z)||1;for(const turn of [0,.35,-.35,.7,-.7])for(const far of [1.3,1.15,1.0]){const x=(a.x-q.x)/l,z=(a.z-q.z)/l,c=Math.cos(turn),n=Math.sin(turn),w={x:q.x+(x*c-z*n)*far,z:q.z+(x*n+z*c)*far};if(walkable(w)&&findPath(a,w))return w;}return {...a};}
 // What the cook is given when it is going to happen: she never gets to the end of this dish.
 const meal=()=>({flares:true,duration:7.4,complete:()=>true,message:'',spill:null,slip:'',next:()=>startle()});
 function startle(){if(!burning)return false;return start({id:'fire-startle',name:'เตา',action:'ตกใจไฟไหม้',inPlace:true,anchor:{...s.position},look:p(),back:off(),mode:'Idle',emotion:'Wide',duration:2.6,next:()=>fetch()},false);}
 function fetch(){if(!burning)return false;return start({id:'fire-fetch',name:'ถังดับเพลิง',action:'คว้าถังดับเพลิง',rush:true,anchor:{...HANGS.anchor},look:{...HANGS.look},mode:'Idle',emotion:'Wide',duration:.9,complete:()=>true,next:()=>spray()},false);}
 function spray(){return start({id:'fire-spray',name:'เตา',action:'พ่นดับไฟ',rush:true,holds:true,anchor:off(),look:p(),mode:'Idle',emotion:'Wide',duration:SPRAY+1.8,complete(){burning=false;level=0;remember(s,'home','ใช้ถังดับเพลิงดับไฟได้เอง เก่งมาก','fire-out');return true;},message:'ฟู่... ไฟดับแล้ว ตกใจหมดเลย',next:()=>back()},false);}
 function back(){return start({id:'fire-back',name:'ถังดับเพลิง',action:'เก็บถังดับเพลิง',holds:true,anchor:{...HANGS.anchor},look:{...HANGS.look},mode:'Idle',emotion:'',duration:1.2,next:()=>wipe()},false);}
 function wipe(manual=false){if(!soot)return false;return start({...f(),action:'เช็ดเตา',pickupOnly:true,wiping:true,effects:{joy:3,energy:-2},emotion:'Happy',duration:8,complete(){soot=0;left.visible=false;if(Math.random()<.4)repairs.breaks('counter');return true;},message:'เตาสะอาดแล้ว คราวหน้าจะเฝ้ากระทะดี ๆ'},manual);}
 function auto(){if(burning)return held?spray():fetch();if(held)return back();return soot>0&&wipe();}
 const local=(x,y,z)=>actor.localToWorld(V(x,y,z));let gap=0,jet=0;
 function carry(aim){held=true;const at=before(d,actor,.17,.40,.27),grip=at.clone().add(V(0,.03,0));reachHand(d,actor,'L',grip);bottle.position.copy(at).add(V(0,-.36,0));bottle.quaternion.copy(actor.quaternion);
  if(!aim){hose.visible=true;nozzle.visible=line.visible=false;reachHand(d,actor,'R',before(d,actor,.02,.30,.36));return null;}
  const hand=before(d,actor,-.15,.56,.40),way=aim.clone().sub(hand).normalize();reachHand(d,actor,'R',hand);hose.visible=false;nozzle.visible=line.visible=true;nozzle.position.copy(hand).addScaledVector(way,-.03);nozzle.quaternion.setFromUnitVectors(V(0,1,0),way);
  bottle.updateWorldMatrix(true,true);const a=bottle.localToWorld(V(0,.335,.025)),mid=a.clone().lerp(hand,.5).add(V(0,-.09,0)).add(actor.getWorldDirection(V(0,0,0)).multiplyScalar(.05));line.geometry.dispose();line.geometry=new T.TubeGeometry(new T.CatmullRomCurve3([a,mid,nozzle.position.clone()]),12,.0085,8,false);
  return {from:hand.clone().addScaledVector(way,.10),way};}
 function burn(dt,time){
  const at=pan();if(burning){age+=dt;if(!(getTask()?.id==='fire-spray'&&getTask().phase==='doing'))level=Math.min(1,level+dt*.42);if(age>90){burning=false;level=0;}soot=Math.max(soot,level);}
  if(level>.02){gap-=dt;while(gap<0){gap+=.011;const a=Math.random()*6.3,q=Math.sqrt(Math.random())*.2*(.5+.5*level),hot=Math.random();
    flames.one(at.clone().add(V(Math.cos(a)*q,-.01,Math.sin(a)*q)),V(-Math.cos(a)*q*.5+.05*Math.sin(time*5),(.7+1.0*hot)*(.45+.55*level),-Math.sin(a)*q*.5),{life:.36+.34*hot,from:.30*(.4+.6*level),to:.07,color:hot>.4?'#fff0a0':'#ffb42e',then:hot>.4?'#ff7a1a':'#e23a0c',thick:1,tall:1.6});}
   if(Math.random()<dt*7)smoke.one(at.clone().add(V(0,.35+.3*level,0)),V((Math.random()-.5)*.16,.62,(Math.random()-.5)*.16),{life:3.2,from:.18,to:.75,color:'#3c3936',then:'#8d8984',thick:.42*level+.1});}
  flames.update(dt);smoke.update(dt);powder.update(dt);
  if(burning||soot>.01){const a=counter.getObjectByName('Pot'),b=counter.getObjectByName('Pan');if(a)a.visible=false;if(b)b.visible=true;}
  left.visible=soot>0;black.opacity=.75*Math.min(1,soot);}
 let white=0;
 function update(task,dt,time){
  if(asked&&task?.id==='counter')asked=false;
  const doing=task?.phase==='doing',t=doing?task.duration-task.remaining:0;rag.visible=false;
  if(doing&&task.flares&&t>5.5)ignite();
  if(doing&&task.flares&&burning)d.setExpression('Wide');
  if(task?.holds&&task.phase==='walking'&&/^fire/.test(task.id))carry();
  else if(doing&&task.id==='fire-startle'){d.setExpression('Wide');const up=ease(t,0,.25),jump=t<1.5?Math.abs(Math.sin(t*Math.PI*2/.75))*.10:0;task.from??={x:actor.position.x,z:actor.position.z};const k0=ease(t,.05,.5);actor.position.set(task.from.x+(task.back.x-task.from.x)*k0,jump+.10*Math.sin(k0*Math.PI),task.from.z+(task.back.z-task.from.z)*k0);if(k0===1)task.anchor={...task.back};for(const side of ['L','R']){const k=side==='L'?1:-1;reachHand(d,actor,side,local(k*(.36+.03*Math.sin(t*22+k)),.60+.30*up,.20));}if(d.bones.Head)d.bones.Head.rotation.z+=.05*Math.sin(t*19);}
  else if(doing&&task.id==='fire-fetch'){const from=V(HANGS.x,.09,HANGS.z);if(t<.35){const g=from.clone().add(V(0,.33,0));for(const side of ['L','R'])reachHand(d,actor,side,g);}else carry();}
  else if(doing&&task.id==='fire-back'){if(t<.6)carry();else hang();}
  else if(doing&&task.id==='fire-spray'){const aim=pan().add(V(.07*Math.sin(t*2.4),.02,.05*Math.cos(t*3.1))),on=t>.5&&t<SPRAY,j=carry(on||t<SPRAY+.3?aim:null);
   if(j&&on){actor.position.x+=.004*Math.sin(t*60);jet-=dt;while(jet<0){jet+=.012;const v=j.way.clone().multiplyScalar(2.5+Math.random()*.7).add(V((Math.random()-.5)*.4,(Math.random()-.5)*.35+.25,(Math.random()-.5)*.4));powder.one(j.from,v,{life:.75+Math.random()*.5,from:.08,to:.44,color:'#ffffff',then:'#eef0ee',thick:.95,drag:1.4});}
    if(t>1.2)level=Math.max(0,level-dt/(SPRAY-2.2));white=Math.max(white,ease(t,1.2,SPRAY-.5));}
   if(t>SPRAY-.6&&level<.03)level=0;d.setExpression(t<SPRAY-.8?'Wide':t<SPRAY+.6?'':'Happy');}
  else if(doing&&task.wiping){const k=ease(t,1.2,task.duration-1.4),c=counter.localToWorld(V(.3+.24*Math.sin(t*2.1),.95,.16+.10*Math.sin(t*4.3)));task.detail='เช็ดเตาให้สะอาด';if(t>.9&&t<task.duration-.8){reachHand(d,actor,'R',c);rag.visible=true;rag.position.copy(c).add(V(0,-.02,0));rag.rotation.y=t*.6;}white=Math.min(white,1-k);soot=Math.min(soot,Math.max(.01,1-k));}
  else if(held&&!task?.holds&&!doing&&!/^fire/.test(task?.id??''))hang();
  heaps.forEach(({o,r},i)=>{const k=Math.max(.001,Math.min(1,white*1.6-(i%7)*.09));o.scale.set(r*1.5*k,r*.42*k,r*1.3*k);o.visible=white>.02;});if(soot===0)white=0;
  burn(dt,time);
 }
 let asked=new URLSearchParams(location.search).get('fire')!==null;   // ?fire: the next thing she cooks
 return {update,auto,flares:()=>asked||catchesFire(s)?meal():null,ignite,wipe,startle,hang,
  get burning(){return burning;},get dirty(){return soot>0&&!burning;},target:bottle,
  refuses(task){return burning&&!/^fire-/.test(task.id);},
  reset(){rag.visible=false;}};
}
