import * as T from 'three';
import {COAST} from './sea-data.js?v=look42';
import {ROAD} from './road-data.js?v=look42';
import {surface} from './surfaces.js?v=look42';
import {add,leg} from './furniture.js?v=look42';
import {contactShade} from './bedroom.js?v=look42';
import {bakeColours} from './rooms.js?v=look42';
import {picture,FONT} from './eatery-scene.js?v=look42';
import {middled} from './picture.js?v=look42';
// The road that passes a far-off place, the pavement along it, and the sign where the taxi stops. `middle`: where the place is.
const mat=(color,roughness=.7)=>new T.MeshStandardMaterial({color,roughness});
export function createRoadside(g,house,{id,middle,stop}){
 const {targets,floors,unseen}=house,road=(w,z,l,m,y)=>{const o=new T.Mesh(new T.PlaneGeometry(l,w).rotateX(-Math.PI/2),m);o.position.set(0,y,z);o.receiveShadow=true;g.add(o);return o;};
 floors.push(road(ROAD.wide,COAST.z,170,surface('stone','#77777c',{scale:2.2,bump:.35}),ROAD.y));for(const s of [-1,1])road(.15,COAST.z+s*(ROAD.wide/2+.07),170,mat('#d9d2c2',.9),ROAD.y+.012);
 {const n=60,o=new T.InstancedMesh(new T.PlaneGeometry(1.1,.07).rotateX(-Math.PI/2),mat('#f4efe2',.85),n),m=new T.Matrix4();for(let i=0;i<n;i++)o.setMatrixAt(i,m.makeTranslation(-71+i*2.4,ROAD.y+.006,COAST.z));o.frustumCulled=false;o.raycast=()=>{};g.add(o);}
 {const o=add(g,new T.BoxGeometry(160,.12,1.28),surface('tile','#e3d3b8',{scale:.7}),0,-.062,9.13);o.castShadow=false;floors.push(o);const lip=add(g,new T.BoxGeometry(160,.14,.12),surface('stone','#cbb99b',{axis:'x'}),0,-.06,8.5);lip.castShadow=false;}
 const post=mat('#3f6a78',.5),[x,z]=[stop.sign.x-middle.x,stop.sign.z-middle.z],s=new T.Group();s.position.set(x,0,z);s.userData.homeAction='stop-'+id;g.add(s);const p=new T.Group();s.add(p);add(p,new T.CylinderGeometry(.13,.15,.05,20),post,0,.025,0);add(p,leg(1.72,.028,.032),post,0,.88,0);add(p,new T.SphereGeometry(.045,14,10),mat('#e8b04a',.4),0,1.76,0);bakeColours(p);
 const board=picture(192,192,(k,w,h)=>{k.fillStyle='#fffaf0';k.fillRect(0,0,w,h);k.font='104px "Apple Color Emoji","Noto Color Emoji",sans-serif';k.fillStyle='#000';middled(k,'🚕',w/2,h/2+6);}),plate=picture(320,96,(k,w,h)=>{k.fillStyle='#3f6a78';k.fillRect(0,0,w,h);k.fillStyle='#fff6e2';let size=42;do k.font=`600 ${size--}px `+FONT;while(k.measureText(stop.name).width>w-24);middled(k,stop.name,w/2,h/2+4);});
 const face=add(s,new T.CylinderGeometry(.22,.22,.035,32),[post,board,board],0,1.5,.03);face.rotation.set(Math.PI/2,Math.PI/2,0);add(s,new T.BoxGeometry(.72,.21,.03),[post,post,post,post,plate,plate],0,1.13,.03);const b=unseen(new T.Mesh(new T.BoxGeometry(.8,1.8,.6)));b.position.y=.9;s.add(b);targets.push(s);contactShade(g,.6,.6,x,z,.4,.004);}
