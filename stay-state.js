import {weatherFor,sunPhase} from './weather-state.js?v=look41';
import {FRIEND_PREFS} from './living-state.js?v=look41';
import {timesSeen} from './hood-state.js?v=look41';
import {HOMES} from './hood-data.js?v=look41';
// A friend who stays the night: what the evening is made of and how much of it is behind them. Kept from one opening of the
// game to the next, so that nobody is gone in the middle of the night.
export const GUESTS=[...Object.keys(FRIEND_PREFS),...HOMES.map(h=>h.id)];
export const nameOf=id=>FRIEND_PREFS[id]?.name??HOMES.find(h=>h.id===id)?.name??'เพื่อน';
// asked over · let in · bed laid · film · pillows · night · up again
export const PARTS=['asked','lay','film','pillow','night','morning'];
export const initialStay=()=>({id:'',day:0,part:'',last:0,times:0});
export function restoreStay(v){const a=initialStay();if(!v)return a;const n=k=>Number.isFinite(v[k])?Math.max(0,Math.min(1e6,Math.floor(v[k]))):0;a.last=n('last');a.times=n('times');if(GUESTS.includes(v.id)&&PARTS.includes(v.part)){a.id=v.id;a.part=v.part;a.day=n('day');}return a;}
export const ARRIVE=18*60+30,TOO_LATE=21*60+20,LIE_DOWN=21*60+15;
// The film after supper, the pillows after the film.
export const FROM={lay:0,film:19*60+20,pillow:20*60+10};
const DAYS_BETWEEN=5;
export const riseOf=s=>sunPhase(s.minute,s.day).rise*60;
// Whether the stay that is written down still holds at this hour: the evening it began, that night, the morning after.
export function holds(s){const a=s.home.stay;if(!a.id)return false;if(a.part==='asked')return a.day===s.day&&s.minute<TOO_LATE;return a.day===s.day&&s.minute>=ARRIVE-60||a.day+1===s.day&&s.minute<11*60;}
export const over=s=>{const a=s.home.stay;a.id='';a.part='';};
export function askOver(s,id){const a=s.home.stay;if(a.id||!GUESTS.includes(id))return false;if(s.minute>=TOO_LATE||s.home.health?.ill)return false;Object.assign(a,{id,day:s.day,part:'asked'});return true;}
// By themselves: somebody she knows well, on a dry evening, now and then.
export function whoStays(s,random=Math.random){const a=s.home.stay;if(a.id||s.home.health?.ill||s.minute<ARRIVE||s.minute>19*60+40||a.last&&s.day-a.last<DAYS_BETWEEN||weatherFor(s.day).rain)return '';
 const known=GUESTS.map(id=>[id,s.friendship[id]??Math.min(100,timesSeen(s,id)*9)]).filter(([,k])=>k>=20);if(!known.length||random()>.35)return '';let at=random()*known.reduce((n,[,k])=>n+k,0);for(const [id,k]of known)if((at-=k)<=0)return id;return known[0][0];}
// What the two of them do next, if it is time for it.
export function nextPart(s){const {part}=s.home.stay;return ['lay','film','pillow'].includes(part)&&s.minute>=FROM[part]&&s.minute<22*60?part:'';}
export const after={lay:'film',film:'pillow',pillow:'night'};
export const SAID={
 greet:['เย้ คืนนี้นอนด้วยกันนะ','เอาหมอนใบโปรดมาด้วยล่ะ','ตื่นเต้นจัง ไม่ได้นอนค้างนานแล้ว'],
 pillow:['รับไปเลย!','โอ๊ย ขำจนปวดท้อง','ยอมแล้ว ๆ'],
 night:['ฝันดีนะลาเต้','พรุ่งนี้กินข้าวเช้าด้วยกันนะ'],
 sofa:'หลับสบายมากเลย โกโก้ตอนเช้านี่ดีที่สุด',bye:'ขอบใจนะลาเต้ คราวหน้าไปนอนบ้านเราบ้าง'};
