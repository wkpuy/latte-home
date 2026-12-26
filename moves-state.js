import {inTown} from './town-data.js?v=look41';
import {weatherFor,sunPhase} from './weather-state.js?v=look41';
// Things she does with her whole body, for the fun of it. `room`: needs space around her, so she goes and finds some.
export const MOVES=[
 {id:'clap',name:'ตบมือ',icon:'👏',duration:6,energy:0},
 {id:'handsup',name:'ชูมือไชโย',icon:'🙌',duration:6,energy:-1},
 {id:'spin',name:'หมุนตัว',icon:'🌀',duration:7,energy:-1},
 {id:'exercise',name:'ออกกำลังกาย',icon:'🤸',duration:16,energy:-4,room:true,gym:true},
 {id:'run',name:'วิ่งบนลู่',icon:'🏃',duration:22,energy:-5,room:true,gym:true},
 {id:'yoga',name:'เล่นโยคะ',icon:'🧘',duration:21,energy:-2,room:true,gym:true},
 {id:'lift',name:'ยกดัมเบล',icon:'🏋️',duration:18,energy:-4,room:true,gym:true,fixed:true},
 {id:'bounce',name:'เด้งบนลูกบอล',icon:'🔵',duration:17,energy:-3,room:true,gym:true,fixed:true},
 {id:'rings',name:'โหนห่วง',icon:'🤸',duration:20,energy:-5,room:true,gym:true,at:'rings'},
 {id:'legs',name:'บริหารขา',icon:'🦵',duration:19,energy:-4,room:true,gym:true,at:'legs'},
 {id:'waist',name:'บิดเอว',icon:'🌀',duration:16,energy:-3,room:true,gym:true,at:'waist'},
 {id:'arms',name:'บริหารแขน',icon:'💪',duration:19,energy:-4,room:true,gym:true,at:'arms'},
 {id:'hula',name:'เล่นฮูลาฮูป',icon:'⭕',duration:13,energy:-3,room:true},
 {id:'rope',name:'กระโดดเชือก',icon:'🪢',duration:13,energy:-4,room:true},
 {id:'ball',name:'เดาะบอล',icon:'⚽',duration:14,energy:-3,room:true}
];
import {SPOTS} from './house-layout.js?v=look41';
export const GYM={...SPOTS.mat.anchor},TREADMILL={...SPOTS.treadmill.anchor},GREEN={x:.6,z:10.6},SQUARE={x:-23.5,z:12.2};
// Exercise is done in the exercise room. Play is out on the grass on a dry day, on the square if she is in town,
// and on the mat when it is wet or dark.
export function moveSpot(s,m){
 if(!m.room)return {...s.position};
 if(m.id==='run')return {...TREADMILL};
 if(m.at)return {...SPOTS[m.at].anchor};
 if(m.fixed)return {...GYM};   // what it is done with stays in the room
 if(m.gym&&!inTown(s.position)||weatherFor(s.day).rain||sunPhase(s.minute,s.day).daylight<.15)return {...GYM};
 return {...(inTown(s.position)?SQUARE:GREEN)};
}
// What she is up to in each stretch of her exercises, counted out loud.
export const DRILLS=['march','bend','squat','star'],DRILL_NAMES={march:'ย่ำเท้า ยกเข่าสูง',bend:'เอียงตัว ซ้าย ขวา',squat:'ย่อ แล้วยืด',star:'กระโดดตบ'};
export const ASANAS=['breathe','tree','warrior','fold'],ASANA_NAMES={breathe:'หายใจเข้า หายใจออก',tree:'ท่าต้นไม้',warrior:'ท่านักรบ',fold:'ก้มตัว ยืดหลัง'};
export const asanaAt=(t,duration)=>{const k=Math.max(0,Math.min(.9999,t/duration))*ASANAS.length;return {id:ASANAS[Math.floor(k)],k:k%1};};
export const drillAt=(t,duration)=>DRILLS[Math.min(DRILLS.length-1,Math.floor(Math.max(0,t)/duration*DRILLS.length))];
// The ball goes foot, foot, foot, head: where it is `k` of the way from one touch to the next.
export const TOUCHES=['R','L','R','head'],TOUCH=.62;
export function ballAt(t){const n=Math.floor(t/TOUCH),i=((n%TOUCHES.length)+TOUCHES.length)%TOUCHES.length;return {from:TOUCHES[i],to:TOUCHES[(i+1)%TOUCHES.length],k:t/TOUCH-n};}
