import * as T from 'three';
import {pictureOf} from './picture.js?v=look40';
// Soft round things in the air: smoke, flames, the powder out of an extinguisher. Each has its own way, size and colour, and thins out.
let soft;
const blob=()=>soft??=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d',{willReadFrequently:true}),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.62)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return pictureOf(c);})();
export function createPuffs(parent,count,{glow=false}={}){
 const g=new T.Group();parent.add(g);const list=Array.from({length:count},()=>{const o=new T.Sprite(new T.SpriteMaterial({map:blob(),transparent:true,depthWrite:false,opacity:0,toneMapped:!glow}));o.raycast=()=>{};o.visible=false;g.add(o);return {o,age:9,life:1,p:new T.Vector3(),v:new T.Vector3(),a:new T.Color(),b:new T.Color(),from:.1,to:.2,thick:1,tall:1,drag:0};});let next=0;
 return {
  one(p,v,{life=1,from=.1,to=.2,color='#fff',then=color,thick=1,tall=1,drag=0}={}){const e=list[next=(next+1)%count];e.age=0;e.p.copy(p);e.v.copy(v);Object.assign(e,{life,from,to,thick,tall,drag});e.a.set(color);e.b.set(then);},
  update(dt){for(const e of list){e.age+=dt;const k=e.age/e.life;e.o.visible=k<1;if(k>=1)continue;const t=e.drag?(1-Math.exp(-e.drag*e.age))/e.drag:e.age,size=e.from+(e.to-e.from)*k;e.o.position.copy(e.p).addScaledVector(e.v,t);e.o.scale.set(size,size*e.tall,1);e.o.material.color.lerpColors(e.a,e.b,k);e.o.material.opacity=e.thick*Math.min(1,k*6)*(1-k*k);}},
  clear(){for(const e of list){e.age=99;e.o.visible=false;}}};
}
