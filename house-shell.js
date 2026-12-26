import * as T from 'three';
import {slab,woodMat,plasterOn} from './bedroom.js?v=look40';
import {add,pipe,enamel,brass} from './furniture.js?v=look40';
import {surface} from './surfaces.js?v=look40';
import {bake} from './rooms.js?v=look40';
import {WALLS} from './house-layout.js?v=look40';
import {BACK_DOOR} from './grounds.js?v=look40';
// The house can be looked at three ways: with its walls down, with them up, and with its roof on.
export const VIEWS=[{id:'low',name:'ลดกำแพง'},{id:'full',name:'กำแพงเต็ม'},{id:'roof',name:'ใส่หลังคา'}];
export const WALL_TOP=2.2,STEP=.22,LINTEL=1.74,SILL=.74,HEAD=1.56;
// [x0,x1,z0,z1]: what is walked through, so what is only closed above one's head
export const DOORWAYS=[[-5.1,-5,-1.65,-.6],[-5.1,-5,1.05,2.1],[5,5.1,-1.95,-.7],[5,5.1,.95,1.95],[-.07,.07,-2.8,-1.2],[-.07,.07,.4,2.1],[-3.4,-1.7,-.57,-.43],[1.7,3.4,-.57,-.43],[6.1,7.3,-.57,-.43],[-1,1,2.94,3.06],[BACK_DOOR.x0,BACK_DOOR.x1,-4.1,-4]];
// middle and width of each window, by the wall it is in (the back wall has its own already)
const PANES={0:[[1.95,1.1]],1:[[-2.3,1.2]],15:[[9.9,2.2]],16:[[-6.75,1.6],[-3.05,1.6]],17:[[3.0,1.6]]};
export const nextView=id=>VIEWS[(VIEWS.findIndex(v=>v.id===id)+1)%VIEWS.length].id;
export function raiseShell(world,{walls}){
 const upper=new T.Group(),top=new T.Group();upper.name='WallsUp';top.name='Roof';upper.visible=top.visible=false;world.add(upper,top);let built=false,mode='low',up=0,on=0;const glass=[];
 function build(){built=true;const white=surface('paint','#f4eddd'),wall=walls[0].material.clone();plasterOn(wall);
  const put=(x0,x1,y0,y1,z0,z1)=>{if(y1-y0<.02||x1-x0<.02||z1-z0<.02)return;add(upper,new T.BoxGeometry(x1-x0,y1-y0,z1-z0),wall,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);};
  WALLS.forEach(([x0,x1,z0,z1,h,kind],i)=>{if(kind==='fence')return;const along=x1-x0>z1-z0,at=(a,b,y0,y1)=>along?put(a,b,y0,y1,z0,z1):put(x0,x1,y0,y1,a,b),[from,to]=along?[x0,x1]:[z0,z1];let u=from;
   for(const [middle,w]of PANES[i]??[]){const a=middle-w/2,b=middle+w/2;at(u,a,h,WALL_TOP);at(a,b,h,SILL);at(a,b,HEAD,WALL_TOP);u=b;casement(middle,w,along?(z0+z1)/2:(x0+x1)/2,along);}
   at(u,to,h,WALL_TOP);});
  for(const [x0,x1,z0,z1]of DOORWAYS)put(x0,x1,LINTEL,WALL_TOP,z0,z1);
  function casement(middle,w,line,along){const g=new T.Group();g.position.set(along?middle:line,0,along?line:middle);g.rotation.y=along?0:Math.PI/2;upper.add(g);const h=HEAD-SILL,y=(HEAD+SILL)/2;
   for(const s of [-1,1])add(g,slab(.09,h+.14,.17,.02),white,s*w/2,y,0);add(g,slab(w+.14,.09,.17,.02),white,0,HEAD,0);add(g,slab(w+.26,.06,.27,.02),white,0,SILL-.01,0);add(g,slab(.045,h,.06,.012),white,0,y,0);add(g,slab(w,.035,.05,.012),white,0,y+.1,0);
   const pane=add(g,new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({color:'#cfe2e4',transparent:true,opacity:.24,roughness:.05,metalness:.2,side:T.DoubleSide,depthWrite:false,emissive:'#ffcf8a',emissiveIntensity:0}),0,y,0);pane.castShadow=false;glass.push(pane.material);}
  // frames round the doorways, corner boards, and a rail along the top
  for(const [x0,x1,z0,z1]of DOORWAYS){const along=x1-x0>z1-z0,w=along?x1-x0:z1-z0,g=new T.Group();g.position.set((x0+x1)/2,0,(z0+z1)/2);g.rotation.y=along?0:Math.PI/2;upper.add(g);for(const s of [-1,1])add(g,slab(.07,LINTEL,.17,.018),white,s*(w/2-.02),LINTEL/2,0);add(g,slab(w+.1,.09,.18,.02),white,0,LINTEL,0);}
  for(const [x,z]of [[-8.6,3.1],[12.2,-.43],[5.1,3.1],[-8.6,-4.1],[12.2,-4.1]])add(upper,slab(.16,WALL_TOP,.16,.02),white,x*.998,WALL_TOP/2,z>0?z-.03:z+.03);
  for(const [w,d,x,z]of [[13.8,.14,-1.75,3],[20.9,.14,1.8,-4.05],[.14,7.2,-8.55,-.5],[.14,3.7,12.15,-2.27],[.14,3.5,5.05,1.3],[7.1,.14,8.6,-.5]])add(upper,slab(w,.07,d,.02),white,x,WALL_TOP+.01,z);
  roofs(white,wall);for(const g of [upper,top]){bake(g);for(const o of g.children)if(o.material===wall)o.userData.decorKey='wall';}}
 function roofs(white,wall){const tiles=surface('roof','#b0674b',{scale:1.15}),timber=woodMat('#8b6446');
  // Two slopes from the ridge, thick enough to have an edge.
  const gable=(x0,x1,z0,z1,rise,eave,closed=[true,true])=>{const w=x1-x0,half=(z1-z0)/2,z=(z0+z1)/2,x=(x0+x1)/2,over=.34,slope=Math.atan2(rise,half),long=(half+over)/Math.cos(slope);
   for(const s of [-1,1]){const g=new T.Group();g.position.set(x,eave+rise,z);g.rotation.x=s*slope;top.add(g);add(g,slab(w+.5,.09,long,.02),tiles,0,.045,s*long/2);add(g,slab(w+.44,.05,.16,.012),white,0,-.03,s*(long-.06));for(const e of [-1,1])add(g,slab(.07,.17,long,.02),white,e*(w/2+.25),.02,s*long/2);}
   const ridge=add(top,new T.CylinderGeometry(.09,.09,w+.52,12,1,false,0,Math.PI),tiles,x,eave+rise+.06,z);ridge.rotation.set(0,0,Math.PI/2);
   const shape=new T.Shape();shape.moveTo(-half,0);shape.lineTo(half,0);shape.lineTo(0,rise);shape.closePath();closed.forEach((yes,i)=>{if(!yes)return;const g=add(top,new T.ExtrudeGeometry(shape,{depth:.1,bevelEnabled:false}),wall,i?x1-.1:x0,eave+.02,z);g.rotation.y=Math.PI/2;const vent=add(top,new T.CylinderGeometry(.19,.19,.05,28),white,i?x1:x0,eave+rise*.45,z);vent.rotation.z=Math.PI/2;});};
  gable(-8.6,-4.95,-4.1,3.1,1.35,WALL_TOP,[true,false]);gable(-5.1,5.1,-4.1,3.1,1.85,WALL_TOP+STEP);
  // the middle of the house stands a course higher, so that its roof lies over the other two
  for(const z of [3.02,-4.02])add(top,new T.BoxGeometry(10.2,STEP+.1,.14),wall,0,WALL_TOP+STEP/2+.03,z);gable(5,12.2,-4.1,-.43,.95,WALL_TOP,[false,true]);
  // the washing yard is under clear sheeting, on posts
  {const sheet=new T.MeshStandardMaterial({color:'#dcebea',transparent:true,opacity:.34,roughness:.18,side:T.DoubleSide,depthWrite:false}),g=new T.Group();g.position.set(6.85,2.12,-.4);g.rotation.x=.105;top.add(g);const flat=add(g,new T.BoxGeometry(3.75,.02,3.85),sheet,0,.05,1.92);flat.castShadow=false;for(const x of [-1.75,-.58,.58,1.75])add(g,slab(.06,.09,3.8,.012),timber,x,0,1.9);for(const z of [.1,1.3,2.5,3.7])add(g,slab(3.7,.05,.05,.01),timber,0,.03,z);for(const x of [5.25,8.45])add(top,slab(.1,1.76,.1,.018),timber,x,.88,3.0);}
  // a porch over the front door, with its lamp
  {const g=new T.Group();g.position.set(0,1.98,3.08);top.add(g);const shape=new T.Shape();shape.moveTo(-1.25,0);shape.lineTo(1.25,0);shape.lineTo(0,.62);shape.closePath();add(g,new T.ExtrudeGeometry(shape,{depth:.06,bevelEnabled:false}),wall,0,.02,.72);const a=Math.atan2(.62,1.25),l=1.55;for(const s of [-1,1]){const o=new T.Group();o.position.set(0,.66,.38);o.rotation.z=-s*a;g.add(o);add(o,slab(l,.07,1.05,.018),tiles,s*l/2,.03,.02);add(o,slab(l,.11,.05,.012),white,s*l/2,.0,.55);}add(g,slab(2.5,.09,.08,.015),white,0,0,.74);for(const s of [-1,1])add(g,pipe([[s*1.12,-.62,.02],[s*1.13,-.25,.12],[s*1.15,-.03,.7]],.028),timber);}
  {const x=-2.7,z=-1.9,y=WALL_TOP+1.42;add(top,new T.BoxGeometry(.5,1.35,.5),surface('brick','#b98a72'),x,y+.35,z);add(top,slab(.62,.1,.62,.02),surface('stone','#d8cfc0'),x,y+1.05,z);for(const s of [-1,1])add(top,new T.CylinderGeometry(.075,.085,.2,16),surface('roof','#a55f45'),x+s*.12,y+1.2,z);}
  for(const [x,w,z,y]of [[0,10.7,3.47,STEP-.17],[0,10.7,-4.47,STEP-.17],[-7.1,3.5,3.47,-.13],[-7.1,3.5,-4.47,-.13],[8.9,7.1,-4.47,-.17]]){const g=add(top,new T.CylinderGeometry(.055,.055,w,12,1,true,0,Math.PI),enamel('#efe8da'),x,WALL_TOP+y,z);g.material.side=T.DoubleSide;g.rotation.set(0,0,Math.PI/2);g.rotation.y=0;}
 }
 // Walls and roof block the light as walls and roofs do; with them away, the sun looks in.
 // They grow out of the low ones, and the roof is lowered on to them; `dt` in real seconds, or none to have it at once.
 function show(next,dt=1){if(!VIEWS.some(v=>v.id===next))next='low';mode=next;if(next!=='low'&&!built)build();if(!built)return;const ease=1-Math.exp(-dt*9),want=[next==='low'?0:1,next==='roof'?1:0];
  up+=(want[0]-up)*ease;on+=(want[1]-on)*ease;if(Math.abs(want[0]-up)<.004)up=want[0];if(Math.abs(want[1]-on)<.004)on=want[1];
  upper.visible=up>.03;upper.scale.y=Math.max(.03,up);top.visible=on>.03&&up>.6;top.position.y=(1-on)*2.4;}
 return {show,get mode(){return mode;},lit(k){for(const m of glass)m.emissiveIntensity=k*.8;},upper,top};
}
