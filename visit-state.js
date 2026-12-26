import {weatherFor} from './weather-state.js?v=look42';
import {SPOTS,CORNER} from './house-layout.js?v=look42';
import {GUEST_LINES,timesSeen} from './hood-state.js?v=look42';
import {HOMES} from './hood-data.js?v=look42';
// A friend's call, from the door to the door: what the two of them do, one thing after another, and where each stands for it.
export const DOOR={x:-.95,z:1.35},SOFA={x:-3.7,z:.36};
const greet={id:'greet',name:'รับเพื่อนที่ประตู',seconds:6,friend:{...DOOR},her:{x:-1.95,z:1.45}};
const sofa={id:'sofa',name:'นั่งดื่มโกโก้ด้วยกัน',seconds:34,friend:{x:-3.1,z:1.2},her:{x:-4.1,z:1.2},look:{x:-3.7,z:4}};
const tank={id:'tank',name:'ดูปลาด้วยกัน',seconds:18,friend:{x:-6.4,z:.62},her:{...SPOTS.tank.anchor},look:{...SPOTS.tank.look}};
const corner=name=>({id:'corner',name,seconds:16,friend:{x:-1.75,z:.85},her:{x:-1.42,z:.05},look:{...CORNER}});
const bye={id:'bye',name:'ส่งเพื่อนกลับบ้าน',seconds:6,friend:{...DOOR},her:{x:-1.95,z:1.45}};
const SEEN={christmas:'ดูต้นคริสต์มาสด้วยกัน',newyear:'ดูลูกโป่งปีใหม่ด้วยกัน',songkran:'รดน้ำขอพรด้วยกัน',birthday:'ดูของขวัญวันเกิดด้วยกัน',loykrathong:'ดูกระทงที่ทำเองด้วยกัน'};
export function visitPlan(s,festival=''){const steps=[greet,sofa];if(Object.values(s.living.aquarium).some(Boolean))steps.push(tank);if(SEEN[festival])steps.push(corner(SEEN[festival]));else if(steps.length<3)steps.push(corner('ดูแจกันดอกไม้ด้วยกัน'));return structuredClone([...steps,bye]);}
export const morningAfter=()=>structuredClone([{...sofa,name:'ดื่มโกโก้ยามเช้าด้วยกัน'},bye]);
// Somebody comes by on a dry day, once at most; the nearer the friendship, the likelier.
export function mayVisit(s){return !s.home?.health?.ill&&s.minute>=600&&s.minute<1050&&s.living.lastVisitDay!==s.day&&!weatherFor(s.day).rain;}
export const visitChance=(s,id)=>Math.min(.5,.12+(s.friendship[id]??Math.min(100,timesSeen(s,id)*9))*.006);
export const SAID={...GUEST_LINES,
 milo:{greet:'หอมจังเลย มีขนมอยู่ใช่ไหม',sofa:'โกโก้อุ่น ๆ แบบนี้นั่งได้ทั้งวันเลย',tank:'ตัวนั้นว่ายมาทักเราด้วย',corner:'สวยจัง เราขอดูใกล้ ๆ นะ',bye:'ขอบใจนะลาเต้ ไว้มาใหม่'},
 poppy:{greet:'มาแล้วจ้า คิดถึงจังเลย',sofa:'เล่าให้ฟังหน่อย วันนี้ทำอะไรมาบ้าง',tank:'ปลาบ้านนี้ดูมีความสุขดีนะ',corner:'น่ารักมากเลย ใครเป็นคนจัดเหรอ',bye:'สนุกมากเลย คราวหน้าไปบ้านเรานะ'}
};
