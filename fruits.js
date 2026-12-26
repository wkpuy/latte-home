import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {add,leg,lathe,pipe} from './furniture.js?v=look42';
import {draw,roll} from './surfaces.js?v=look42';
import {blob} from './farm-animals.js?v=look42';
// The fruit of the farm, each in one piece with its colours in it, so that a hundred of them on a tree cost no more than one.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),TAU=Math.PI*2;
const tinted=(g,color,by=null)=>{const c=new T.Color(),k=new T.Color(),p=g.attributes.position,l=[];c.set(color);for(let i=0;i<p.count;i++){k.copy(c);by?.(k,p.getX(i),p.getY(i),p.getZ(i));l.push(k.r,k.g,k.b);}const q=g.index?g.toNonIndexed():g;if(q!==g){const n=q.attributes.position.count,m=[];for(let i=0;i<g.index.count;i++){const j=g.index.getX(i);m.push(l[j*3],l[j*3+1],l[j*3+2]);}void n;q.setAttribute('color',new T.Float32BufferAttribute(m,3));}else q.setAttribute('color',new T.Float32BufferAttribute(l,3));for(const a of Object.keys(q.attributes))if(!['position','normal','color'].includes(a))q.deleteAttribute(a);return q;};
const leafy=(len,wide,a,y,tilt=.5)=>{const g=new T.PlaneGeometry(wide,len,2,4),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=p.getY(i)/len+.5,x=p.getX(i)*Math.sin(Math.PI*Math.min(1,v*.94+.05));p.setXYZ(i,x,Math.abs(x)*.5-.22*len*v*v,v*len);}g.computeVertexNormals();g.rotateX(-tilt);g.rotateY(a);g.translate(0,y,0);return tinted(g,'#5f8f3e');};
const spikes=(n,rx,ry,rz,r,h,base,tip,sides=5)=>{const out=[],q=new T.Quaternion(),UP=V(0,1,0);for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.39996,k=Math.sqrt(1-y*y),d=V(k*Math.cos(a),y,k*Math.sin(a)),p=V(d.x*rx,d.y*ry,d.z*rz),o=V(d.x/rx,d.y/ry,d.z/rz).normalize(),g=new T.ConeGeometry(r,h,sides,1,true).translate(0,h*.42,0);const c=tinted(g,base,(k,x,yy)=>k.lerp(TIP.set(tip),T.MathUtils.clamp(yy/h,0,1)));c.applyQuaternion(q.setFromUnitVectors(UP,o));c.translate(p.x,p.y,p.z);out.push(c);}return out;},TIP=new T.Color();
const MAKE={
 orange:()=>{const r=roll(5);return [tinted(blob(.074,.069,.074,2.05,22),'#f28a1c',(k,x,y)=>k.offsetHSL(.012*(y/.07),0,.03*(r()-.5))),tinted(new T.CylinderGeometry(.006,.009,.014,6).translate(0,.070,0),'#6d8a45'),leafy(.075,.036,.6,.070,.35),leafy(.060,.030,3.4,.070,.30)];},
 mango:()=>{const g=blob(.058,.098,.052,2.15,24),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+.030*(p.getY(i)/.098)**2-.010);g.computeVertexNormals();return [tinted(g,'#f6b72f',(k,x,y)=>k.lerp(TIP.set('#b7bf4a'),T.MathUtils.smoothstep(y,-.01,.10)*.75).lerp(TIP.set('#ef8a45'),T.MathUtils.smoothstep(x,.02,.075)*.35)),tinted(new T.CylinderGeometry(.005,.007,.030,6).translate(.018,.108,0),'#7a6a48')];},
 rambutan:()=>[tinted(blob(.050,.058,.050,2.05,18),'#c8283a'),...spikes(64,.049,.057,.049,.0062,.034,'#d2303c','#c9cf52',3),tinted(new T.CylinderGeometry(.005,.006,.03,6).translate(0,.068,0),'#7a6a48')],
 durian:()=>[tinted(blob(.128,.168,.128,2.1,24),'#7d8a3c'),...spikes(150,.127,.167,.127,.022,.040,'#7d8a3c','#c9c36a',4),tinted(new T.CylinderGeometry(.018,.022,.09,10).translate(0,.205,0),'#8a7450')],
 egg:()=>{const g=new T.SphereGeometry(.036,20,16),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setY(i,y*(y>0?1.38:1.05));}g.computeVertexNormals();return [tinted(g,'#e9b98c')];}};
const made=new Map(),skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide});
export function fruitGeometry(id){if(!made.has(id)){const g=mergeGeometries(MAKE[id]());g.computeBoundingSphere();made.set(id,g);}return made.get(id);}
export const fruitSkin=skin;
export function fruitModel(id){const o=new T.Mesh(fruitGeometry(id),skin);o.castShadow=o.receiveShadow=true;o.name='Fruit-'+id;return o;}
export const FAT={orange:.074,mango:.075,rambutan:.066,durian:.16,egg:.04};
// ---- a basket of split bamboo, and how fruit lies in it
export function basketModel(r=.21,h=.17){
 const g=new T.Group(),m=new T.MeshStandardMaterial({color:'#ffffff',roughness:.9,side:T.DoubleSide,map:draw('split-bamboo',256,64,(c,w,hh)=>{for(let y=0;y<8;y++)for(let x=0;x<32;x++){const up=(x+y)%2,v=up?1:.80;c.fillStyle=`rgb(${214*v|0},${170*v|0},${108*v|0})`;c.fillRect(x*8,y*8,8,8);c.fillStyle=`rgba(90,58,26,${up?.16:.38})`;c.fillRect(x*8,y*8+6.4,8,1.6);c.fillRect(x*8+7,y*8,1,8);}})}),rim=new T.MeshStandardMaterial({color:'#a9743f',roughness:.8});
 const wall=lathe([[0,.006],[r*.74,.006],[r*.80,.02],[r*.95,h*.62],[r,h],[r*.955,h],[r*.90,h*.62],[r*.75,.026],[0,.022]],40);add(g,wall,m);add(g,new T.TorusGeometry(r*.985,.011,8,44),rim,0,h,0).rotation.x=Math.PI/2;
 for(const s of [-1,1]){const o=add(g,pipe([[s*r*.97,h,-.035],[s*r*1.10,h+.045,-.028],[s*r*1.10,h+.045,.028],[s*r*.97,h,.035]],.008,16),rim);o.castShadow=true;}g.name='Basket';return g;}
// The n-th thing in a basket that wide: seven in the bottom, then a heap.
export function lieIn(i,r=.21,h=.17,fat=.074){const layer=i<1?0:i<6?0:i<10?1:2,ring=[[0,0],[1,0],[1,1],[1,2],[1,3],[1,4],[.55,.5],[.55,1.75],[.55,3],[.55,4.25],[0,0],[.25,2]][i%12],a=ring[1]/5*TAU+.3;return V(Math.cos(a)*ring[0]*(r*.92-fat),h*.62+layer*fat*1.15+(i%3)*.006,Math.sin(a)*ring[0]*(r*.92-fat));}
export function fullBasket(ids,r=.21,h=.17){const g=basketModel(r,h);ids.slice(0,12).forEach((id,i)=>{const o=fruitModel(id),p=lieIn(i,r,h,FAT[id]);o.position.copy(p);if(id==='durian')o.scale.setScalar(.72);o.rotation.set(i*1.3,i*2.1,i*.7);g.add(o);});return g;}
// ---- one piece of it, opened and ready to eat; `cut` gives how much is left, 1 to 0
export function pieceModel(kind){
 const g=new T.Group(),m=(c,r=.45)=>new T.MeshStandardMaterial({color:c,roughness:r}),bite=new T.Group();bite.userData.moves=true;
 if(kind==='orange'){for(let i=0;i<7;i++){const a=(i-3)*.30,o=add(bite,blob(.018,.044,.034,2.1,14),m('#ff9f2e',.35),Math.sin(a)*.036,0,Math.cos(a)*.036-.03);o.rotation.y=a;}}
 else if(kind==='rambutan'){add(bite,blob(.036,.042,.036,2.05,20),m('#fbf6ec',.18),0,.026,0);const p=add(g,fruitGeometry('rambutan'),skin);p.scale.set(1.02,.55,1.02);p.position.y=-.020;}
 else if(kind==='mango'){const o=add(bite,blob(.046,.074,.024,2.3,20),m('#ffc02e',.35));o.castShadow=true;for(let i=-2;i<3;i++)add(bite,new T.BoxGeometry(.080,.003,.004),m('#e79a1c',.6),0,i*.024,.023);const s=add(g,leg(.14,.004,.004),m('#d9b27c',.8),0,-.11,0);s.castShadow=false;}
 else{add(bite,blob(.052,.068,.040,2.3,22),m('#f7d65a',.5));add(bite,blob(.030,.050,.012,2.2,16),m('#ffe58a',.5),-.008,.004,.034);}
 g.add(bite);return {g,cut(k){bite.visible=k>.04;bite.scale.set(.55+.45*k,Math.max(.05,k),.55+.45*k);bite.position.y=-.03*(1-k);}};}
