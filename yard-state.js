import {nowOf} from './fur-state.js?v=look43';
import {seasonIndex,weatherFor} from './weather-state.js?v=look43';
import {GARDEN_SPOTS,FLOWER_BEDS,SHRUBS} from './grounds.js?v=look43';
// The grass grows, the flowers get thirsty and weeds come up between them, whether anybody looks after it or not.
// Kept in days, like her coat: when each was last seen to.
const KEPT=['front','back','water','weed'];
export const PLANTS={
 rose:{name:'กุหลาบ',icon:'🌹',where:'front'},jasmine:{name:'มะลิ',icon:'🤍',where:'front'},
 mango:{name:'มะม่วง',icon:'🥭',where:'back'},trumpet:{name:'ชมพูพันธุ์ทิพย์',icon:'🌸',where:'back'}};
// Low things before the house, where nothing may stand in front of it, and trees at the back and to the side.
export const PLANT_SPOTS={front:SHRUBS.slice(0,4),back:SHRUBS.slice(4)};
export const GROWN=9;   // days until a sapling is a tree
const ramp=(v,from,to)=>Math.max(0,Math.min(1,(v-from)/(to-from)));
export const initialYard=()=>({front:0,back:0,water:0,weed:0,called:false,plants:[]});
export function restoreYard(v){const y=initialYard();if(!v||typeof v!=='object')return y;for(const k of KEPT)if(Number.isFinite(v[k]))y[k]=Math.max(0,Math.min(1e6,v[k]));y.called=v.called===true;
 if(Array.isArray(v.plants))for(const p of v.plants){const kind=Object.hasOwn(PLANTS,p?.kind)&&PLANTS[p.kind],spots=kind&&PLANT_SPOTS[kind.where];if(!kind||!Number.isInteger(p.spot)||!spots[p.spot]||!Number.isFinite(p.since)||y.plants.some(q=>q.spot===p.spot&&PLANTS[q.kind].where===kind.where))continue;y.plants.push({kind:p.kind,spot:p.spot,since:Math.max(0,Math.min(1e6,p.since))});}
 return y;}
// Nobody has counted yet on an old save: then it was all done this morning.
const since=(s,k)=>{const y=s.home.yard,now=nowOf(s);if(!y[k]||y[k]>now)y[k]=now;return now-y[k];};
// Under the snow nothing grows, and nobody mows or weeds.
const asleep=s=>seasonIndex(s.day)===3;
export const tall=(s,part)=>asleep(s)?0:ramp(since(s,part),1,6);
export const thirst=s=>asleep(s)?0:weatherFor(s.day).rain?(since(s,'water'),0):ramp(since(s,'water'),1.5,4.5);
export const weeds=s=>asleep(s)?0:ramp(since(s,'weed'),2,7);
export const wildness=s=>Math.max(tall(s,'front'),tall(s,'back'),weeds(s));
export function tended(s,k){s.home.yard[k]=nowOf(s);return true;}
export const rained=s=>{if(weatherFor(s.day).rain)s.home.yard.water=nowOf(s);};
export function letGo(s,days=8){for(const k of KEPT)s.home.yard[k]=Math.max(.01,nowOf(s)-days);}
export const isYoung=(s,p)=>nowOf(s)-p.since<GROWN;
export const growth=(s,p)=>Math.max(0,Math.min(1,(nowOf(s)-p.since)/GROWN));
export function freeSpot(s,kind){const w=PLANTS[kind]?.where;if(!w)return -1;return PLANT_SPOTS[w].findIndex((_,i)=>!s.home.yard.plants.some(p=>p.spot===i&&PLANTS[p.kind].where===w));}
export function setPlant(s,kind){const spot=freeSpot(s,kind);if(spot<0)return null;const p={kind,spot,since:nowOf(s)};s.home.yard.plants.push(p);return p;}
export const plantAt=p=>{const [x,z]=PLANT_SPOTS[PLANTS[p.kind].where][p.spot];return {x,z};};
export const BEDS=FLOWER_BEDS.map(b=>({id:b.id,x:b.x,z:b.z,anchor:{wall:GARDEN_SPOTS.wall,rabbit:GARDEN_SPOTS.flowers,fountain:GARDEN_SPOTS.fountain}[b.id].anchor}));
// Which day she is in the mood for the garden: two in five, so that it does get out of hand now and then.
const keen=day=>[1,3].includes(((day%5)+5)%5);
// What she sees to herself, and when she has had enough and rings for somebody.
export function yardWish(s){const h=s.minute/60;if(h<7.5||h>17.8||weatherFor(s.day).rain||s.energy<40||s.home.yard.called)return '';const grass=Math.max(tall(s,'front'),tall(s,'back'));
 if(grass>.92&&s.energy<70||grass>=1)return 'call';if(thirst(s)>.5)return 'water';if(!keen(s.day))return '';return grass>.3?'mow':weeds(s)>.35?'weed':thirst(s)>.15?'water':'';}
export const comesToday=s=>s.home.yard.called&&s.minute>=420&&s.minute<1080&&!weatherFor(s.day).rain;
// The way over the grass with the mower, row by row and round what stands in it.
export const ROWS={
 front:[[-7.9,4.7],[-7.9,6.72],[-2.3,6.76],[1.5,6.8],[7.9,6.8],[7.9,6.1],[5.0,6.1],[5.0,4.6],[7.9,4.5],[7.9,3.7],[5.4,3.7],[1.7,4.5],[1.3,5.7],[-1.3,5.7],[-1.4,4.5],[-2.6,4.62],[-5.6,4.62],[-7.3,4.7]],
 back:[[-.55,-5.4],[5.3,-5.6],[5.3,-7.97],[.2,-7.97],[.1,-9.9],[5.3,-10.05],[-1.3,-10.0],[-5.3,-10.05],[-5.3,-7.97],[-1.6,-7.97],[-1.6,-5.6],[-5.3,-5.6]]};
