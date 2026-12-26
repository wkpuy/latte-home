import {SEA,CHAIRS} from './sea-data.js?v=look42';
import {CAMP,TENT} from './camp-data.js?v=look42';
import {SKI,LODGE} from './ski-data.js?v=look42';
import {farAt} from './far-places.js?v=look42';
// Her suitcase. It stands in the dressing room; before a journey she packs it, it goes with her in the taxi, stands where she
// stays, and comes home again. The evening market is no journey: there she goes as she is.
export const HOME={at:{x:-5.32,z:-2.95,yaw:-1.2},stand:{x:-6.9,z:-2.95}};
const spot=(c,x,z,yaw,sx,sz)=>({at:{x:c.x+x,z:c.z+z,yaw},stand:{x:c.x+sx,z:c.z+sz}});
export const RESTS={sea:spot(SEA,CHAIRS[0].x-1.0,CHAIRS[0].z+.25,.35,CHAIRS[0].x-1.0,CHAIRS[0].z+1.1),camp:spot(CAMP,TENT.x+1.75,TENT.z+1.0,.3,TENT.x+1.75,TENT.z+1.75),ski:spot(SKI,LODGE.x+2.0,LODGE.z-.35,-.45,LODGE.x+1.65,LODGE.z+.5)};
export const isTrip=id=>Object.hasOwn(RESTS,id);
export const restAt=p=>RESTS[farAt(p)]??HOME;
// What goes into it: three folded things in the colours of the place, and the little bear.
export const PACKING={sea:['#6fc0d6','#ffe08a','#f2a0b0'],camp:['#8aa36a','#d98a4e','#f2e3c4'],ski:['#d8503f','#fff4e0','#3b5b82']};
export const initialBag=()=>({packed:'',back:false});
export function restoreBag(v){const h=initialBag();if(v&&typeof v==='object'){if(typeof v.packed==='string'&&isTrip(v.packed))h.packed=v.packed;}return h;}
// Does she still have to pack for this? `off`: the place she is in now, '' for the village.
export const mustPack=(s,to,off='')=>!off&&isTrip(to)&&!s.home.bag.packed;
