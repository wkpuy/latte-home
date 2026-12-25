import {festivalOn,festiveWish,greeting} from './festival-state.js?v=look35';
import {CORNER} from './house-layout.js?v=look35';
// The house is dressed by the real calendar, looked at again every so often so that it changes over midnight too.
const PLACES={tree:{anchor:{x:CORNER.x-.82,z:CORNER.z+.42},look:{...CORNER}},gift:{anchor:{x:CORNER.x-.75,z:CORNER.z+.95},look:{x:CORNER.x-.45,z:CORNER.z+4}},sparkler:{anchor:{x:-1.1,z:5.2},look:{x:-.3,z:9}},splash:{anchor:{x:-1.3,z:5.2},look:{x:.3,z:9}}};
const LASTS={tree:18,gift:14,sparkler:20,splash:17},FELT={tree:'Fascinated',gift:'Perk',sparkler:'Fascinated',splash:'Laugh'},TOLD={tree:'ยืนดูไฟต้นคริสต์มาส',gift:'ได้เปิดของขวัญใต้ต้นคริสต์มาส',sparkler:'เล่นไฟเย็นแล้วดูพลุ',splash:'เล่นสาดน้ำสงกรานต์'};
export function setupFestival(s,scene,{start,remember}){
 const asked=new URLSearchParams(location.search).get('festival'),now=()=>asked??festivalOn();let checked=-1;scene.show(now());
 const go=(wish,manual=false)=>start({id:'festive-'+wish.id,name:wish.name,action:wish.name,...structuredClone(PLACES[wish.id]),mode:wish.id==='gift'?'Sit_Test':'Idle',emotion:FELT[wish.id],duration:LASTS[wish.id],reason:wish.reason,effects:{joy:12},complete(){remember(s,'festival',TOLD[wish.id],wish.id);return true;}},manual);
 return {greeting,auto(){const wish=festiveWish(s,scene.id);return !!wish&&go(wish);},look(time){const at=Math.floor(time/30);if(at!==checked){checked=at;scene.show(now());}}};
}
