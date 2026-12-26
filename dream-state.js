// What she dreams of: mostly of what the day was like. Which dream, and when, but no picture.
// [what it is called, and which of her memories it comes from: the kind, or `ref` where one starts so]
export const DREAMS=[
 {id:'wheel',name:'ชิงช้าสวรรค์',from:e=>/^fair-(wheel|carousel|bumper|lights|moon)|^trip-fair/.test(e.ref)},
 {id:'doll',name:'ตุ๊กตาตัวใหญ่เท่าบ้าน',from:e=>/^fair-(darts|shoot|ducks)|^doll-hug/.test(e.ref)},
 {id:'boat',name:'เรือลำเล็กกลางทะเล',from:e=>/^sea-(swim|shell|sit|lie|boat|castle|crab)|^trip-sea/.test(e.ref)},
 {id:'kite',name:'ว่าวที่ลอยสูงถึงเมฆ',from:e=>e.ref==='sea-kite'},
 {id:'tent',name:'เต็นท์กับกองไฟบนดอย',from:e=>/^camp-|^trip-camp/.test(e.ref)},
 {id:'farm',name:'ขี่ทุเรียนลอยข้ามสวนส้ม',from:e=>/^orchard-|^trip-orchard/.test(e.ref)},
 {id:'fish',name:'ปลาที่ว่ายอยู่บนฟ้า',from:e=>e.kind==='fish'||['aquarium','feedfish'].includes(e.ref)||e.kind==='aquarium'},
 {id:'dog',name:'วิ่งเล่นกับน้องหมา',from:e=>e.kind==='pet'&&!['pet-remember'].includes(e.ref)},
 {id:'music',name:'กีตาร์ที่เล่นเพลงได้เอง',from:e=>e.kind==='music'||e.kind==='karaoke'||e.ref==='listen'},
 {id:'film',name:'ได้เป็นดาราในหนัง',from:e=>e.kind==='cinema'},
 {id:'ball',name:'เตะลูกบอลไปถึงดวงจันทร์',from:e=>/^park-(football|tennis|badminton)|^(ball|bounce)$/.test(e.ref)},
 {id:'icecream',name:'ไอศกรีมโคนยักษ์',from:e=>/^eat-(icecream|out|burger|grill|shabu)|^fair-(snack|noodle)|^sea-eat/.test(e.ref)||e.kind==='bake'},
 {id:'pumpkin',name:'ฟักทองที่โตไม่หยุด',from:e=>e.kind==='garden'},
 {id:'book',name:'หนังสือที่มีปีก',from:e=>['read','diary','draw'].includes(e.ref)},
 {id:'cake',name:'เค้กวันเกิดสูงเท่าต้นไม้',from:e=>/^birthday/.test(e.ref)},
 {id:'krathong',name:'กระทงที่ลอยไปถึงดาว',from:e=>e.ref==='fair-krathong'},
 {id:'friend',name:'จับมือเพื่อนลอยขึ้นฟ้า',from:e=>e.kind==='friend'}
];
// Nothing much happened, or it happened long ago.
export const PLAIN=[{id:'sheep',name:'นับแกะกระโดดข้ามรั้ว'},{id:'stars',name:'พระจันทร์กับดวงดาว'}];
export const dreamOf=id=>[...DREAMS,...PLAIN].find(d=>d.id===id);
// The day just gone, as far back as one night before: rarer things first, the friend and the garden of every day last.
export function dreamsFor(s,count=4){
 const now=s.day*1440+s.minute,day=s.living.memories.filter(e=>{const ago=now-(e.day*1440+e.minute);return ago>=0&&ago<1200;}),EVERYDAY=['pumpkin','book','fish','friend','dog'];
 const got=DREAMS.filter(d=>day.some(e=>d.from(e))),rare=got.filter(d=>!EVERYDAY.includes(d.id)),plain=got.filter(d=>EVERYDAY.includes(d.id)),turn=s.day%Math.max(1,plain.length);
 const list=[...rare,...plain.slice(turn),...plain.slice(0,turn)].slice(0,count).map(d=>d.id);
 // somebody whose dog is here no more still meets it at night
 if(s.home.pets?.gone?.length&&s.day%4===0&&!list.includes('dog'))list.unshift('dog');
 if(list.length<2)list.push(...PLAIN.map(d=>d.id));return list.slice(0,count);
}
// Seconds of sleep before the first one, how long each stays, and the quiet between two.
export const morningLine=id=>{const d=dreamOf(id);return d?`เมื่อคืนหนูฝันถึง${d.name}ด้วยล่ะ ♡`.replace('ฝันถึงได้','ฝันว่าได้').replace(/ฝันถึง(เตะ|วิ่ง|นับ|จับ)/,'ฝันว่าได้$1'):'';};
export const FALL=9,LAST=19,REST=8;
export function dreamAt(asleep,list){const t=asleep-FALL;if(t<0||!list.length)return null;const n=Math.floor(t/(LAST+REST)),at=t-n*(LAST+REST);return at<LAST?{id:list[n%list.length],n,at,left:LAST-at}:null;}
