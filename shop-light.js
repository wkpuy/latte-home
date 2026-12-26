import * as T from 'three';
import {sunPhase} from './weather-state.js?v=look43';
import {shopOpen} from './shop-goods.js?v=look43';
// After dark the shops are lit from inside for as long as they are open. A real lamp in each of twelve rooms would be
// far too much work for a small screen, so their floors, walls and signs give a little of their own colour instead.
const ROOMS=['CareRooms','Bistro','Eateries','WearShops','Cinema','Music','Karaoke','Pets','Hood'],WARM=new T.Color('#ffe0b4');
export function setupShopLight(world){
 const inside=new Set(),homes=new Set(),outside=new Set(),groups=ROOMS.map(n=>world.getObjectByName(n)).filter(Boolean);
 const each=(o,f)=>o.traverse(m=>{if(m.isMesh)for(const x of [m.material].flat())f(x);});
 for(const o of world.children)if(!groups.includes(o))each(o,x=>outside.add(x));
 for(const g of groups)each(g,x=>{if(x.isMeshStandardMaterial&&!outside.has(x)&&!x.transparent&&(x.map||x.userData.lit)&&x.emissive.getHex()===0)(g.name==='Hood'?homes:inside).add(x);});for(const x of homes)inside.delete(x);
 for(const x of [...inside,...homes]){x.emissive.copy(WARM);if(x.map)x.emissiveMap=x.map;else x.emissive.multiply(x.color);if(x.map)x.emissive.multiply(x.color);x.emissiveIntensity=0;x.needsUpdate=true;}
 let now=0,lit=0;return {count:inside.size,update(s,dt){const home=(1-sunPhase(s.minute,s.day).daylight)*(s.minute>330&&s.minute<1310?.42:.07);if(Math.abs(home-lit)>.002){lit=T.MathUtils.damp(lit,home,2.5,Math.max(dt,.016));for(const x of homes)x.emissiveIntensity=lit;}const want=(1-sunPhase(s.minute,s.day).daylight)*(shopOpen(s)?.46:.05);if(Math.abs(want-now)<.002&&now===want)return;now=Math.abs(want-now)<.002?want:T.MathUtils.damp(now,want,2.5,Math.max(dt,.016));for(const x of inside)x.emissiveIntensity=now;}};}
