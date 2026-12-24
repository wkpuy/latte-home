import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {surface,water as waterSurface} from './surfaces.js?v=look31';
import {blades,swaying} from './scenery.js?v=look31';
import {PADDIES,RICE,expandFarm,plantRice,waterRice,harvestRice,riceAction,nextFarmAction} from './farm-state.js?v=look31';
import {first} from './growth-state.js?v=look31';
export function setupFarm(s,house,{start,say,seeds}){
 s.farm.auto=true;   // it is her paddy: she looks after it without being told
 const views=[],materials=new Map();
 const KIND={'#857052':['soil','#6f553c'],'#b3a078':['soil','#8f7350'],'#a38966':['wood','#8b6a48'],'#e7d5af':['wood','#c9a878']};
 const mat=color=>{if(!materials.has(color))materials.set(color,KIND[color]?surface(...KIND[color],{scale:1.3}):new T.MeshStandardMaterial({color,roughness:.85}));return materials.get(color);};
 const rice=swaying('#ffffff',.5);
 function box(g,w,h,d,color,x,y,z){const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat(color));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
 for(const p of PADDIES){const g=new T.Group();g.position.set(p.x,0,p.z);g.userData.paddy=p.id;house.world.add(g);house.targets.push(g);
  box(g,2,.09,1.3,'#857052',0,.015,0);for(const x of [-1,1])box(g,.09,.14,1.38,'#b3a078',x,.05,0);for(const z of [-.65,.65])box(g,2.08,.14,.09,'#b3a078',0,.05,z);
  const water=box(g,1.91,.015,1.2,'#a0c8c1',0,.07,0);water.material=waterSurface('#6b7355',{opacity:.72,scale:1.6});water.castShadow=false;const crops=new T.Group();g.add(crops);water.visible=false;
  const sign=new T.Group();g.add(sign);sign.position.set(0,0,0);box(sign,.06,.58,.06,'#a38966',0,.3,0);box(sign,.65,.3,.045,'#e7d5af',0,.58,0);
  views.push({g,water,crops,sign,signature:''});
 }
 function act(i,manual=true){const action=riceAction(s,i),p=PADDIES[i];if(action==='locked'){say('นาแปลงนี้ยังว่างอยู่ ไว้ปลูกข้าวเก่งกว่านี้ก่อนนะ');return false;}if(action==='growing'){say('ข้าวกำลังโต รอรวงเป็นสีทองก่อนนะ 🌾');return false;}if(action==='plant'&&!s.seeds.rice)return seeds(manual);
  return start({id:action,rice:true,name:`นาแปลง ${i+1}`,action:{plant:'ปักดำข้าว',water:'เติมน้ำเข้านา',harvest:'เกี่ยวข้าว'}[action],anchor:p.anchor,look:p,mode:'Idle',duration:4,complete:()=>{const ok=({plant:plantRice,water:waterRice,harvest:harvestRice}[action])(s,i);
   // After a few good harvests she wants more room, and digs the second one over by herself.
   if(ok&&action==='harvest'&&s.farm.harvested>=9&&expandFarm(s))first(s,'paddy-2','ปลูกข้าวเก่งจนขยายนาอีกแปลง');return ok;},message:{plant:'ปักดำเสร็จแล้ว 🌱',water:'น้ำเต็มนาแล้ว 💧',harvest:'ได้ข้าวแล้ว เอาไปทำคุกกี้ข้าวหอมดีกว่า 🌾'}[action]},manual);
 }
 function update(time){views.forEach((v,i)=>{const p=s.farm.paddies[i],stage=!p?0:p.growth>=180?3:p.growth>=80?2:1,sig=`${stage}:${i<s.farm.unlocked}`;v.water.visible=!!p&&p.water>0;v.sign.visible=i>=s.farm.unlocked;v.water.position.y=.071+Math.sin(time)*.002;
  if(sig!==v.signature){v.signature=sig;for(const o of [...v.crops.children]){v.crops.remove(o);o.traverse(c=>c.geometry?.dispose());}if(stage){
   // Seedlings stand in rows; by harvest every stalk is bowed under its own grain.
   const h=[0,.20,.34,.46][stage],stalks=[],grain=[],tone=new T.Color(['','#8fbf4e','#7fae45','#d2ae52'][stage]);let n=0;
   for(let x=-.78;x<=.8;x+=.195)for(let z=-.48;z<=.5;z+=.19){const px=x+.025*Math.sin(n*5.1),pz=z+.025*Math.cos(n*3.7),b=blades(stage===1?4:9,h,.013,n%17+stage*20,{lean:stage===3?.62:.34,spread:.025,dark:.5});b.translate(px,.075,pz);stalks.push(b);
    if(stage===3)for(let k=0;k<3;k++){const a=n*2.4+k*2.1,l=.13;for(let q=0;q<7;q++){const t=q/6,g=new T.OctahedronGeometry(.0105);g.scale(1,1.9,1);const out=.05+t*.09;g.translate(px+Math.cos(a)*out+.006*Math.sin(q*9),.075+h*.93-t*t*.13,pz+Math.sin(a)*out+.006*Math.cos(q*9));grain.push(g);}}n++;}
   const plants=mergeGeometries(stalks),c=plants.attributes.color;for(let i=0;i<c.count;i++)c.setXYZ(i,c.getX(i)*tone.r,c.getY(i)*tone.g,c.getZ(i)*tone.b);const o=new T.Mesh(plants,rice);o.castShadow=o.receiveShadow=true;v.crops.add(o);if(grain.length){const g=new T.Mesh(mergeGeometries(grain),mat('#dcb65c'));g.castShadow=true;v.crops.add(g);}}}
 });}
 return {update,act,runAuto:()=>{const i=nextFarmAction(s);return i>=0&&act(i,false);}};
}
