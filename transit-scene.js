import * as T from 'three';
import {ROAD,RING,ROUND,STOPS,ringAt as ring,offRoad} from './road-data.js?v=look43';
import {farRoadAt} from './far-places.js?v=look43';
import {slab,contactShade} from './bedroom.js?v=look43';
import {add,cushion,pipe,leg,steel} from './furniture.js?v=look43';
import {surface,draw} from './surfaces.js?v=look43';
import {bakeColours} from './rooms.js?v=look43';
import {hire,stretch} from './staff.js?v=look43';
import {signBoard,picture,FONT} from './eatery-scene.js?v=look43';
import {middled} from './picture.js?v=look43';
import {createMyCar} from './my-car.js?v=look43';
// The road round the neighbourhood, the four places where one waits, and what drives there: a bus and two taxis, made
// small and round like everything else, with a roof of glass, so that one sees who is sitting inside.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mat=(color,roughness=.7,more={})=>new T.MeshStandardMaterial({color,roughness,...more});
// In a vehicle z is ahead and x to its left, where the pavement is. Where she sits, and where she steps in.
export const CABIN={bus:{seat:[.27,.50,-.18],door:[.62,.30,1.30],high:1.98},taxi:{seat:[.24,.42,-.46],door:[.62,.22,-.38],high:1.52}};
const LOOK={bus:{body:'#f6ecd6',low:'#c9584f',trim:'#e8b04a',seat:'#4f7f8f'},pink:{body:'#ee9db4',low:'#ee9db4',trim:'#fff3ea',seat:'#8a5a4a'},green:{body:'#f2c84b',low:'#4f9a63',trim:'#fff6df',seat:'#6b5a4a'}};
// One strip of the road, so many metres to the left of its middle.
function strip(left,wide,y,from=0,to=ROUND){const n=Math.max(1,Math.round((to-from)/(to-from>9?.6:.3))),p=[],ix=[];for(let i=0;i<=n;i++){const u=from+(to-from)*i/n;for(const e of [wide/2,-wide/2]){const q=ring(u,left+e);p.push(q.x,y,q.z);}if(i){const k=i*2;ix.push(k-2,k-1,k,k-1,k+1,k);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();return g;}
function strips(list){const p=[],ix=[];for(const g of list){const o=p.length/3;p.push(...g.attributes.position.array);ix.push(...[...g.index.array].map(i=>i+o));}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();return g;}
export function createTransit(house){
 const all=new T.Group(),{garden,floors,targets}=house;all.name='Transit';house.world.add(all);
 // the cars are apart from the road, for they go to the sea as well
 const road=new T.Group();road.name='Vehicles';house.world.add(road);
 // ---- the road
 const box=RING.reduce((b,p)=>({x0:Math.min(b.x0,p.x),x1:Math.max(b.x1,p.x),z0:Math.min(b.z0,p.z),z1:Math.max(b.z1,p.z)}),{x0:99,x1:-99,z0:99,z1:-99}),half=ROAD.wide/2;
 garden.bare.push((x,z)=>x>box.x0-2&&x<box.x1+2&&z>box.z0-2&&z<box.z1+2&&offRoad(x,z)<half+.16);
 const lay=(g,m)=>{const o=new T.Mesh(g,m);o.receiveShadow=true;o.castShadow=false;all.add(o);return o;},tar=lay(strip(0,ROAD.wide,ROAD.y),surface('stone','#77777c',{scale:2.2,bump:.35}));floors.push(tar);
 lay(strips([strip(half+.07,.15,ROAD.y+.012),strip(-half-.07,.15,ROAD.y+.012)]),mat('#d9d2c2',.9));
 lay(strips(Array.from({length:Math.floor(ROUND/2.4)},(_,i)=>strip(0,.07,ROAD.y+.006,i*2.4,i*2.4+1.1))),mat('#f4efe2',.85));
 // ---- where one waits
 for(const [x0,x1,z0,z1]of [[-7.5,-6.05,22.6,24.2]]){const o=add(all,new T.BoxGeometry(x1-x0,.05,z1-z0),surface('stone','#cdc2b0'),(x0+x1)/2,-.047,(z0+z1)/2);o.castShadow=false;floors.push(o);garden.bare.push((x,z)=>x>x0-.05&&x<x1+.05&&z>z0-.05&&z<z1+.05);}
 const post=mat('#3f6a78',.5),posts=new T.Group();all.add(posts);
 for(const p of STOPS){const g=new T.Group();g.position.set(p.sign.x,-.03,p.sign.z);g.userData.homeAction='stop-'+p.id;all.add(g);const s=new T.Group();s.position.copy(g.position);posts.add(s);add(s,new T.CylinderGeometry(.13,.15,.05,20),post,0,.025,0);add(s,leg(1.72,.028,.032),post,0,.88,0);add(s,new T.SphereGeometry(.045,14,10),mat('#e8b04a',.4),0,1.76,0);
  // the round board faces those who come from the house or the town, front and back alike
  const face=add(g,new T.CylinderGeometry(.22,.22,.035,32),[post,picture(192,192,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.font='104px "Apple Color Emoji","Noto Color Emoji",sans-serif';x.fillStyle='#000';middled(x,'🚌',w/2,h/2+6);}),picture(192,192,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.font='104px "Apple Color Emoji","Noto Color Emoji",sans-serif';x.fillStyle='#000';middled(x,'🚕',w/2,h/2+6);})],0,1.50,.0);face.rotation.set(Math.PI/2,Math.PI/2,0);face.position.z=.03;
  const plate=picture(320,96,(x,w,h)=>{x.fillStyle='#3f6a78';x.fillRect(0,0,w,h);x.fillStyle='#fff6e2';x.font='600 42px '+FONT;middled(x,p.name,w/2,h/2+4);});add(g,new T.BoxGeometry(.72,.21,.03),[post,post,post,post,plate,plate],0,1.13,.03);
  const tap=house.unseen(new T.Mesh(new T.BoxGeometry(.8,1.8,.6)));tap.position.set(0,.9,0);g.add(tap);targets.push(g);contactShade(all,.6,.6,p.sign.x,p.sign.z,.4,-.02);}
 bakeColours(posts);
 // ---- what drives there
 const glass=new T.MeshStandardMaterial({color:'#dff0f2',transparent:true,opacity:.17,roughness:.05,metalness:.1,depthWrite:false,side:T.DoubleSide}),light=mat('#fff6d8',.3,{emissive:'#ffe2a0',emissiveIntensity:0}),red=mat('#c8372f',.35,{emissive:'#ff4a35',emissiveIntensity:.1}),shine=draw('head-light',128,128,(c,w,h)=>{const g=c.createRadialGradient(w/2,h*.62,0,w/2,h*.55,w/2);g.addColorStop(0,'rgba(255,238,196,1)');g.addColorStop(1,'rgba(255,230,180,0)');c.fillStyle=g;c.fillRect(0,0,w,h);}),beam=new T.MeshBasicMaterial({map:shine,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),dark=mat('#33343a',.8),chrome=steel(),lamplit=new Map();
 const lit=g=>g.traverse(o=>{const m=o.material;if(!o.isMesh||!m?.isMeshStandardMaterial||m.map||m.transparent||m===light||m===red||m.metalness>.5)return;if(!lamplit.has(m)){const c=m.clone();c.emissive.set('#ffe0b4');if(!m.vertexColors)c.emissive.multiply(m.color);else{c.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vColor.rgb;');};c.customProgramCacheKey=()=>'lamplit';}c.emissiveIntensity=0;lamplit.set(m,c);}o.material=lamplit.get(m);});
 function vehicle(id){
  const bus=id==='bus',c=LOOK[id],g=new T.Group(),b=new T.Group(),L=bus?4.4:2.6,W=bus?1.14:1.10,F=bus?.30:.22,R=bus?.23:.20,TOP=bus?1.98:1.52,WAIST=bus?.92:.72,axles=bus?[-1.35,1.30]:[-.80,.82],back=bus?-2.14:-.94,nose=bus?2.14:.60,x=W/2;
  g.name='Vehicle-'+id;g.userData.homeAction='ride-'+(bus?'bus':id);g.add(b);road.add(g);const body=mat(c.body,.34),low=mat(c.low,.34),trim=mat(c.trim,.4),seat=mat(c.seat,.9),in_=mat('#efe3cf',.8);
  // the floor and the sides, open where the door is
  const door=bus?[1.05,1.62]:[-.66,-.08],sides=(z0,z1,left)=>{if(z1-z0<.05)return;const l=z1-z0,z=(z0+z1)/2,px=left?x-.03:-x+.03;add(b,slab(.06,(WAIST-F)*(bus?.55:1),l,.02),low,px,F+(WAIST-F)*(bus?.275:.5),z);if(bus)add(b,slab(.06,(WAIST-F)*.46,l,.02),body,px,WAIST-(WAIST-F)*.23,z);add(b,slab(.075,.035,l,.012),trim,px,bus?F+(WAIST-F)*.55:WAIST-.13,z);};
  add(b,slab(W-.04,.07,(bus?nose-back:L-.1),.02),dark,0,F-.02,0);
  sides(back,nose,false);sides(back,door[0],true);sides(door[1],nose,true);
  if(bus){// a flat nose with a big smile of a bumper
   for(const [z,e]of [[nose,1],[back,-1]]){add(b,slab(W,(WAIST-F)*.55,.08,.035),low,0,F+(WAIST-F)*.275,z);add(b,slab(W,(WAIST-F)*.47,.08,.035),body,0,WAIST-(WAIST-F)*.235,z);add(b,slab(W+.05,.12,.14,.05),trim,0,F+.02,z+e*.05);}
  }else{// a bonnet and a boot, both round
   const hood=add(b,cushion(W-.02,.50,.78,{puff:.30,seed:3}),low,0,F+.22,.93);hood.castShadow=true;add(b,cushion(W-.02,.48,.52,{puff:.30,seed:4}),low,0,F+.21,-1.08);for(const [z,e]of [[1.29,1],[-1.29,-1]])add(b,slab(W+.02,.09,.12,.04),trim,0,F+.02,z-e*.01);if(id==='green'){add(b,slab(W-.10,.03,.62,.012),body,0,F+.475,.90);add(b,slab(W-.12,.03,.36,.012),body,0,F+.455,-1.08);}}
  // pillars, the frame of the roof and the glass
  const zs=bus?[back+.03,-1.30,-.45,.40,door[0],door[1],nose-.03]:[back+.05,door[0]-.0,door[1],nose-.02],ph=TOP-WAIST,tilt=bus?.0:.16;
  for(const e of [1,-1])for(const [i,z]of zs.entries()){if(bus&&e<0&&i===5)continue;const end=i===zs.length-1,o=add(b,slab(.055,ph,.055,.02),body,e*(x-.035),WAIST+ph/2,z-(end&&!bus?.09:0)+(i===0&&!bus?.05:0));if(!bus)o.rotation.x=end?-tilt:i===0?tilt:0;}
  if(bus)for(const e of [1,-1])add(b,slab(.05,F+.02,.05,.015),body,x-.035,F+(WAIST-F)/2,e>0?door[1]:door[0]).scale.y=2.6;
  const rf=bus?nose-.03:nose-.19,rb=bus?back+.03:back+.14;for(const e of [1,-1])add(b,slab(.10,.09,rf-rb+.08,.035),body,e*(x-.05),TOP,(rf+rb)/2);for(const z of bus?[rf,.95,-.25,-1.25,rb]:[rf,rb])add(b,slab(W,.09,z===rf||z===rb?.10:.05,.035),body,0,TOP,z);
  const pane=(w,h,x0,y,z,ry=0,rx=0)=>{const o=add(g,new T.PlaneGeometry(w,h),glass,x0,y,z);o.rotation.set(rx,ry,0);o.castShadow=o.receiveShadow=false;return o;};
  pane(W-.1,rf-rb,0,TOP+.01,(rf+rb)/2,0,-Math.PI/2);pane(W-.12,ph,0,WAIST+ph/2,nose-(bus?.02:.11),0,bus?0:-tilt);pane(W-.12,ph,0,WAIST+ph/2,back+(bus?.02:.10),0,bus?0:tilt);
  for(const e of [1,-1])for(let i=0;i<zs.length-1;i++){if(e>0&&zs[i]===door[0])continue;pane(zs[i+1]-zs[i]-.04,ph-.03,e*(x-.03),WAIST+ph/2,(zs[i]+zs[i+1])/2,Math.PI/2);}
  // inside: the wheel to steer by and the seats
  const dz=bus?1.62:.02,ds=bus?.50:.40;const chair=(px,pz,w,h=.50)=>{add(b,slab(w,.10,.42,.03),dark,px,ds-.13,pz);add(b,cushion(w,.12,.42,{puff:.4,seed:8}),seat,px,ds-.05,pz);add(b,cushion(w,h,.11,{puff:.4,seed:9}),seat,px,ds+h/2-.03,pz-.22).rotation.x=-.08;add(b,slab(w*.5,ds-F-.12,.10,.02),chrome,px,F+(ds-F-.12)/2,pz);};
  chair(-.27,dz,.42);if(bus){for(const z of [-.18,-1.02,-1.80])for(const e of [1,-1])chair(e*.28,z,.42);chair(-.28,.62,.42);add(b,slab(W-.1,.30,.16,.04),in_,0,WAIST-.05,nose-.12);for(const z of [.42,1.05])add(b,leg(TOP-F,.014,.014),mat('#e8b04a',.35),.16,F+(TOP-F)/2,z);}else{chair(.27,.02,.42);chair(0,-.46,.94,.50);add(b,slab(W-.1,.18,.16,.05),in_,0,WAIST-.05,nose-.08);}
  const wheel=add(b,new T.TorusGeometry(.125,.016,10,28),dark,-.27,ds+.20,dz+.34);wheel.rotation.x=-.95;const col=add(b,leg(.22,.014,.014),dark,-.27,ds+.13,dz+.42);col.rotation.x=.62;
  // lamps, mirrors, plate, name
  const lamp=(m,px,y,z,r=.075)=>{const o=add(g,new T.SphereGeometry(r,16,12),m,px,y,z);o.scale.z=.45;o.castShadow=false;o.userData.moves=true;return o;};const fz=bus?nose+.045:1.27,bz=bus?back-.045:-1.29;for(const e of [1,-1]){lamp(light,e*.38,bus?.56:.50,fz);lamp(red,e*.40,bus?.60:.50,bz,.055);const m=add(b,slab(.05,bus?.17:.10,.09,.02),trim,e*(x+.05),WAIST+.12,nose-(bus?.0:.06));m.castShadow=false;}
  add(b,slab(.34,.10,.02,.006),mat('#fffdf4',.6),0,F+.10,fz+(bus?.08:.045));if(!bus){for(const e of [-1,0,1])add(b,slab(.44,.022,.02,.006),chrome,0,F+.24+e*.035,1.325);}
  if(bus){const s=add(g,new T.BoxGeometry(.86,.20,.05),[trim,trim,trim,trim,signBoard('รอบเมือง','🚌','#7a2636','#ffe9b0'),trim],0,TOP+.13,nose-.08);s.castShadow=false;}
  let vacant=null;if(!bus){const name=picture(256,96,(k,w,h)=>{k.fillStyle='#fff6d8';k.fillRect(0,0,w,h);k.fillStyle='#8c2f3b';k.font='800 60px '+FONT;middled(k,'TAXI',w/2,h/2+3);});name.emissive.set('#fff');name.emissiveMap=name.map;name.emissiveIntensity=.15;g.userData.name=name;const s=add(g,new T.BoxGeometry(.46,.17,.13),[trim,trim,trim,trim,name,name],0,TOP+.12,rf-.12);s.castShadow=false;
   const free=picture(160,80,(k,w,h)=>{k.fillStyle='#7a1a16';k.fillRect(0,0,w,h);k.fillStyle='#ffd9c8';k.font='700 50px '+FONT;middled(k,'ว่าง',w/2,h/2+2);});free.emissive.set('#fff');free.emissiveMap=free.map;free.emissiveIntensity=.55;vacant=add(g,new T.BoxGeometry(.24,.12,.02),[trim,trim,trim,trim,free,trim],.28,WAIST+.12,nose-.05);vacant.castShadow=false;vacant.userData.moves=true;}
  // the door: it slides back on the bus, and swings out on a taxi
  const leaf=new T.Group(),dl=door[1]-door[0];leaf.userData.moves=true;leaf.position.set(x-.03,0,bus?0:door[1]);g.add(leaf);const o0=bus?(door[0]+door[1])/2:-dl/2;add(leaf,slab(.05,WAIST-F,dl-.03,.018),bus?body:low,0,F+(WAIST-F)/2,o0);add(leaf,slab(.06,.035,dl-.03,.01),trim,0,bus?F+(WAIST-F)*.55:WAIST-.13,o0);if(!bus)add(leaf,slab(.03,.03,.12,.01),chrome,.035,WAIST-.07,-dl+.14);else for(const e of [-1,0,1])add(leaf,slab(.05,ph,.035,.012),body,0,WAIST+ph/2,o0+e*(dl/2-.03));bakeColours(leaf);
  // wheels
  const wheels=axles.flatMap(z=>[1,-1].map(e=>{const w=new T.Group();w.position.set(e*(x-.05),R,z);w.userData.moves=true;const t=add(w,new T.CylinderGeometry(R,R,.13,26),dark);t.rotation.z=Math.PI/2;const h=add(w,new T.CylinderGeometry(R*.58,R*.58,.14,20),trim);h.rotation.z=Math.PI/2;for(let i=0;i<5;i++)add(w,new T.CylinderGeometry(.018,.018,.15,8),dark,0,Math.cos(i*1.257)*R*.34,Math.sin(i*1.257)*R*.34).rotation.z=Math.PI/2;bakeColours(w);g.add(w);const arch=add(b,new T.CylinderGeometry(R+.045,R+.045,.08,28,1,false,0,Math.PI),low,e*(x-.02),R+.01,z);arch.rotation.set(0,0,Math.PI/2);arch.castShadow=false;return w;}));
  bakeColours(b);
  const v=hire({bus:'busdriver',pink:'taxipink',green:'taxigreen'}[id],g,[-.27,dz,0]);v.g.position.y=ds-.12;v.g.scale.setScalar(bus?.92:.82);v.sit(1);v.g.updateMatrixWorld(true);
  const pool=add(g,new T.PlaneGeometry(2.4,3.6).rotateX(-Math.PI/2),beam,0,.02,L/2+1.7);pool.castShadow=pool.receiveShadow=false;contactShade(g,W+.5,L+.5,0,0,.55,.012);
  lit(g);{const tap=house.unseen(new T.Mesh(new T.BoxGeometry(W+.1,TOP,L)));tap.position.y=TOP/2;g.add(tap);}targets.push(g);
  return {id,bus,g,v,leaf,wheels,vacant,R,open:0,cabin:CABIN[bus?'bus':'taxi'],grip:[1,-1].map(e=>V(-.27+e*.11,ds+.23,dz+.33)),swing(k){if(bus)leaf.position.z=-.60*k;else leaf.rotation.y=-1.15*k;leaf.position.x=x-.03+(bus?.05*Math.min(1,k*4):0);}};
 }
 const fleet={bus:vehicle('bus'),pink:vehicle('pink'),green:vehicle('green'),mine:createMyCar(house,road,{light,red,beam,lit})};
 const at=(id,p)=>{const q=fleet[id].g;return q.localToWorld(V(...p));};
 function update(cars,dt,time,night){
  for(const c of cars){const by=c.coast,ringAt=by?(u,left)=>farRoadAt(by.place,by.far+u-c.u,left):ring,o=fleet[c.id],g=o.g,p=ringAt(c.u,c.side),n=ringAt(c.u+.9,c.side),a=ringAt(c.u-.9,c.side);g.position.set(p.x,ROAD.y+.005+.006*Math.sin(time*11+c.u)*Math.min(1,c.v),p.z);g.rotation.y=Math.atan2(n.x-a.x,n.z-a.z)+c.yaw;for(const w of o.wheels)w.rotation.x=c.went/o.R;
   o.swing(o.open);if(o.vacant)o.vacant.visible=!c.aboard&&!c.hail;const bend=T.MathUtils.clamp(Math.atan2(Math.sin(ringAt(c.u+2.4).yaw-p.yaw),Math.cos(ringAt(c.u+2.4).yaw-p.yaw)),-.8,.8);if(!o.v){o.bend=(o.bend??0)+(bend+(c.yaw??0)*1.6-(o.bend??0))*Math.min(1,dt*5);o.steer(o.bend);g.updateMatrixWorld(true);continue;}o.v.head.rotation.set(.02*Math.sin(time*1.1+c.u),bend*.6+(o.look??0),.02*Math.sin(time*.9));o.v.torso.scale.y=1+.012*Math.sin(time*1.8);o.v.blink((time+o.R*9)%3.7<.12);g.updateMatrixWorld(true);if(!o.waves)for(const i of [0,1])stretch(o.v,i,g.localToWorld(o.grip[i?0:1].clone().add(V(0,.05*Math.sin(bend*2)*(i?1:-1),0))));else{o.v.otherArm.scale.set(1,1,1);o.v.otherArm.rotation.set(-.4,0,2.3+.3*Math.sin(time*8));}}
  light.emissiveIntensity=night*2.2;red.emissiveIntensity=.1+night*.9;beam.opacity=night*.42;for(const o of Object.values(fleet))if(o.g.userData.name)o.g.userData.name.emissiveIntensity=.12+night*.8;for(const m of lamplit.values())m.emissiveIntensity=night*.32;}
 return {g:all,vehicles:road,fleet,at,update};
}
