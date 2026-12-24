import {inTown} from './town-data.js?v=look28';
import {weatherFor,sunPhase} from './weather-state.js?v=look28';
// Things she does with her whole body, for the fun of it. `room`: needs space around her, so she goes and finds some.
export const MOVES=[
 {id:'clap',name:'ตบมือ',icon:'👏',duration:6,energy:0},
 {id:'handsup',name:'ชูมือไชโย',icon:'🙌',duration:6,energy:-1},
 {id:'spin',name:'หมุนตัว',icon:'🌀',duration:7,energy:-1},
 {id:'exercise',name:'ออกกำลังกาย',icon:'🤸',duration:16,energy:-4,room:true},
 {id:'hula',name:'เล่นฮูลาฮูป',icon:'⭕',duration:13,energy:-3,room:true},
 {id:'rope',name:'กระโดดเชือก',icon:'🪢',duration:13,energy:-4,room:true},
 {id:'ball',name:'เดาะบอล',icon:'⚽',duration:14,energy:-3,room:true}
];
export const RUG={x:-1.1,z:1.55},GREEN={x:.6,z:10.6},SQUARE={x:-23.5,z:12.2};
// Out on the grass on a dry day, on the square if she is in town, on the rug when it is wet or dark.
export function moveSpot(s,m){
 if(!m.room)return {...s.position};
 if(weatherFor(s.day).rain||sunPhase(s.minute,s.day).daylight<.15)return {...RUG};
 return {...(inTown(s.position)?SQUARE:GREEN)};
}
// What she is up to in each stretch of her exercises, counted out loud.
export const DRILLS=['march','bend','squat','star'],DRILL_NAMES={march:'ย่ำเท้า ยกเข่าสูง',bend:'เอียงตัว ซ้าย ขวา',squat:'ย่อ แล้วยืด',star:'กระโดดตบ'};
export const drillAt=(t,duration)=>DRILLS[Math.min(DRILLS.length-1,Math.floor(Math.max(0,t)/duration*DRILLS.length))];
// The ball goes foot, foot, foot, head: where it is `k` of the way from one touch to the next.
export const TOUCHES=['R','L','R','head'],TOUCH=.62;
export function ballAt(t){const n=Math.floor(t/TOUCH),i=((n%TOUCHES.length)+TOUCHES.length)%TOUCHES.length;return {from:TOUCHES[i],to:TOUCHES[(i+1)%TOUCHES.length],k:t/TOUCH-n};}
