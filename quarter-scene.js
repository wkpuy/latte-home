import * as T from 'three';
import {CROSS,LANE,QUARTER} from './quarter-data.js?v=look42';
import {ROAD} from './road-data.js?v=look42';
import {slab,contactShade} from './bedroom.js?v=look42';
import {add,leg,pottedPlant} from './furniture.js?v=look42';
import {surface} from './surfaces.js?v=look42';
import {bakeColours} from './rooms.js?v=look42';
import {picture,FONT} from './eatery-scene.js?v=look42';
import {middled} from './picture.js?v=look42';
// The way over the road to the new quarter: white bars on the tar, a sign to each side of them, and the lane beyond.
const mat=(color,roughness=.8)=>new T.MeshStandardMaterial({color,roughness});
export function createQuarter(house){
 const all=new T.Group();all.name='Quarter';house.world.add(all);const {garden,floors}=house,white=mat('#f6f2e8',.85),bars=new T.Group();all.add(bars);
 for(let x=-5.80;x<-3.3;x+=.40){const o=add(bars,new T.PlaneGeometry(.24,CROSS.z1-CROSS.z0).rotateX(-Math.PI/2),white,x,ROAD.y+.013,(CROSS.z0+CROSS.z1)/2);o.castShadow=false;}
 const line=add(bars,new T.PlaneGeometry(1.15,.12).rotateX(-Math.PI/2),white,-5.27,ROAD.y+.013,CROSS.z1+.62);line.castShadow=false;
 const stone=surface('stone','#cdc2b0'),pave=(x0,x1,z0,z1,y=-.0465)=>{const o=add(all,new T.BoxGeometry(x1-x0,.05,z1-z0),stone,(x0+x1)/2,y,(z0+z1)/2);o.castShadow=false;floors.push(o);garden.bare.push((x,z)=>x>x0-.05&&x<x1+.05&&z>z0-.05&&z<z1+.05);};
 pave(-7.4,-6.02,CROSS.z0,CROSS.z1);pave(-3.18,-1.35,CROSS.z0,LANE.z0);pave(-3.18,LANE.x1,LANE.z0,LANE.z1,-.0461);
 const tap=house.unseen(new T.Mesh(new T.BoxGeometry(3.1,.05,CROSS.z1-CROSS.z0)));tap.position.set(-4.6,ROAD.y-.02,(CROSS.z0+CROSS.z1)/2);all.add(tap);floors.push(tap);
 const posts=new T.Group();all.add(posts);const post=mat('#6c7478',.5),blue=picture(160,160,(c,w,h)=>{c.fillStyle='#2f6fa8';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.beginPath();c.moveTo(w/2,16);c.lineTo(w-18,h-24);c.lineTo(18,h-24);c.fill();c.font='74px "Apple Color Emoji","Noto Color Emoji",'+FONT;c.fillStyle='#000';middled(c,'🚶',w/2,h*.76);});
 for(const [x,z]of [[-6.25,CROSS.z0-.18],[-2.95,CROSS.z1+.2]]){add(posts,leg(1.62,.026,.03),post,x,.80,z);const o=add(all,new T.BoxGeometry(.36,.36,.03),[post,post,post,post,blue,blue],x,1.55,z+.02);o.castShadow=true;contactShade(all,.4,.4,x,z,.35,-.02);}
 bakeColours(posts);for(const [x,z,i]of [[-1.0,30.95,0],[17.55,30.9,1]])pottedPlant(all,x,z,{seed:170+i,tall:.5,clay:'#7f8f95',leaf:'#5c9550'});void slab;void QUARTER;
 return {all};
}
