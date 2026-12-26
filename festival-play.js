import {FESTIVALS,festivalOn,festiveWish,greeting} from './festival-state.js?v=look43';
import {CORNER} from './house-layout.js?v=look43';
import {PARTY,HER_PLACE,LASTS as WHOLE} from './party-state.js?v=look43';
// The house is dressed by the real calendar, looked at again every so often so that it changes over midnight too.
const PLACES={birthday:{anchor:{...HER_PLACE},look:{x:PARTY.x,z:PARTY.z+4}},tree:{anchor:{x:CORNER.x-.82,z:CORNER.z+.42},look:{...CORNER}},gift:{anchor:{x:CORNER.x-.75,z:CORNER.z+.95},look:{x:CORNER.x-.45,z:CORNER.z+4}},sparkler:{anchor:{x:-1.1,z:5.2},look:{x:-.3,z:9}},splash:{anchor:{x:-1.3,z:5.2},look:{x:.3,z:9}}};
const LASTS={birthday:WHOLE,tree:18,gift:14,sparkler:20,splash:17},FELT={birthday:'Cheer',tree:'Fascinated',gift:'Perk',sparkler:'Fascinated',splash:'Laugh'},TOLD={birthday:'เป่าเค้กวันเกิดกับเพื่อน ๆ ทุกคน',tree:'ยืนดูไฟต้นคริสต์มาส',gift:'ได้เปิดของขวัญใต้ต้นคริสต์มาส',sparkler:'เล่นไฟเย็นแล้วดูพลุ',splash:'เล่นสาดน้ำสงกรานต์'};
export function setupFestival(s,scene,{start,remember,say=()=>{},elsewhere={}}){
 const asked=new URLSearchParams(location.search).get('festival'),now=()=>asked??festivalOn();let checked=-1;scene.show(now());
 const go=(wish,manual=false)=>elsewhere[wish.id]?elsewhere[wish.id](manual,wish.reason):start({id:'festive-'+wish.id,name:wish.name,action:wish.name,...structuredClone(PLACES[wish.id]),mode:wish.id==='gift'?'Sit_Test':'Idle',emotion:FELT[wish.id],duration:LASTS[wish.id],reason:wish.reason,effects:wish.id==='birthday'?{joy:24,social:24,food:14}:{joy:12},complete(){remember(s,'festival',TOLD[wish.id],wish.id);return true;}},manual);
 // The table can be gone to at any hour of the day it stands there, as often as one likes.
 function tapped(kind){if(kind==='party-guest'){say('สุขสันต์วันเกิดนะลาเต้ ♡');return true;}if(kind!=='party')return false;return go(FESTIVALS.birthday.act,true)!==false;}
 return {greeting:()=>asked&&FESTIVALS[asked]?FESTIVALS[asked].greeting:greeting(),tapped,auto(){const wish=festiveWish(s,scene.id);return !!wish&&go(wish);},look(time){const at=Math.floor(time/30);if(at!==checked){checked=at;scene.show(now());}}};
}
