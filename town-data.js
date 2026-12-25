export const INGREDIENTS=[{id:'flour',name:'แป้ง',icon:'🌾'},{id:'sugar',name:'น้ำตาล',icon:'🧂'},{id:'butter',name:'เนย',icon:'🧈'},{id:'egg',name:'ไข่',icon:'🥚'}];
export const RECIPES=[
 {id:'riceCookie',name:'คุกกี้ข้าวหอม',icon:'🌾',ingredients:{butter:1,sugar:1},produce:{rice:1},yield:2,food:24},
 {id:'cookie',name:'คุกกี้เนย',icon:'🍪',ingredients:{flour:1,butter:1,sugar:1},produce:{},yield:2,food:14},
 {id:'carrotCake',name:'มัฟฟินแครอท',icon:'🧁',ingredients:{flour:1,egg:1,sugar:1},produce:{carrot:1},yield:2,food:22},
 {id:'pumpkinPie',name:'พายฟักทอง',icon:'🥧',ingredients:{flour:1,butter:1,egg:1},produce:{pumpkin:1},yield:2,food:30},
 {id:'gardenBun',name:'ขนมปังผัก',icon:'🥯',ingredients:{flour:1,butter:1},produce:{lettuce:1},yield:2,food:22},
];
// The town lies west of her house. Its street runs from the arch by her garden to the tea house at the far end,
// with every building on the north and west sides: from where one usually looks, none of it hides another, or her.
export const TOWN={x0:-32.2,x1:-9.2,z0:2,z1:17,middle:{x:-20.4,z:8.6},entrance:{x:-11.2,z:8.8}};
export const inTown=p=>p.x<-8.6;
export const TOWN_PLACES=[
 {id:'market',name:'ร้านของชำเลอ มาร์เช่',short:'ของชำ',icon:'🛒',x:-16.7,z:4.4,w:4.5,d:3,anchor:{x:-16.1,z:6.85},color:'#adbd9e'},
 {id:'seedShop',name:'ร้านเมล็ดซันนี่',short:'เมล็ดพันธุ์',icon:'🌱',x:-21.6,z:4.4,w:4.5,d:3,anchor:{x:-21,z:6.85},color:'#e4c292'},
 // Somewhere in town to stop for its own sake, rather than one more counter that hands her inputs.
 {id:'teahouse',name:'ร้านน้ำชาป้านิ่ม',short:'น้ำชา',icon:'🍵',x:-29.9,z:9.2,w:3.6,d:2.8,turn:Math.PI/2,anchor:{x:-27.5,z:8.6},color:'#c9a9bd'},
];
export const TOWN_HOUSES=[
 {id:'milo',name:'บ้านไมโล',x:-12.3,z:4.5,w:3.2,d:2.8,wall:'#e7d9c4',roof:'#a5917b'},
 {id:'poppy',name:'บ้านป๊อปปี้',x:-29.9,z:13.6,w:3.2,d:2.8,turn:Math.PI/2,wall:'#f3dfd6',roof:'#c98f86'},
];
export const TOWER={x:-26.1,z:4.3,w:2.2,d:2.2},FOUNTAIN={x:-21.2,z:12.1},WISHES={x:-13.6,z:11.4,anchor:{x:-13.6,z:12.4}};
export const LAMPS=[[-14.2,7.4],[-19.1,7.4],[-24.2,7.4],[-12,10.3],[-16.6,10.2],[-26.3,14.2]];
export const BENCHES=[[-23.6,13.7,2.6],[-18.9,13.6,-2.6],[-23.9,10.7,Math.PI/2+.35]];
export const TREES=[[-11,13.2,1],[-31,16.1,1.1],[-25,15.7,.9],[-12.9,15.8,1.1],[-21.4,16.2,1],[-30.7,5.6,1.15],[-9.7,4.2,.9]];
export const STALLS=[[-16.4,14.6],[-19.1,15.3]];
const block=(x,z,w,d)=>[x-w/2,x+w/2,z-d/2,z+d/2];
// What cannot be walked through: [x0,x1,z0,z1]
export const TOWN_BLOCKS=[...[...TOWN_PLACES,...TOWN_HOUSES,TOWER].map(p=>p.turn?block(p.x,p.z,p.d,p.w):block(p.x,p.z,p.w,p.d)),block(FOUNTAIN.x,FOUNTAIN.z,2,2),block(WISHES.x,WISHES.z,1.8,.2),
 ...LAMPS.map(([x,z])=>block(x,z,.12,.12)),...BENCHES.map(([x,z])=>block(x,z,.8,.6)),...TREES.map(([x,z])=>block(x,z,.25,.25)),...STALLS.map(([x,z])=>block(x,z,2.1,.9)),[-9.75,-9.45,7.2,7.5],[-9.75,-9.45,10,10.3]];
export const NEIGHBORS=[{id:'milo',name:'ไมโล',species:'หมี',color:'#b49b7d',x:-19.4,z:11.4,anchor:{x:-18.6,z:10.4},line:'หอมขนมมาถึงสวนเลย วันนี้ทำอะไรอร่อย ๆ มาบ้าง?'},{id:'poppy',name:'ป๊อปปี้',species:'กระต่าย',color:'#e6d7c4',x:-18,z:11.4,anchor:{x:-16.9,z:11.6},line:'แวะมาคุยกันได้ทุกวันนะ เราชอบฟังเรื่องสวนของเธอ!'}];
// What the neighbours feel like eating today. She makes it because she wants to; nobody pays her.
export function wishesFor(day){return [0,1,2].map((i)=>({id:`${day}-${i}`,neighbor:NEIGHBORS[i%2].id,recipe:i===2?'riceCookie':RECIPES.filter(r=>r.id!=='riceCookie')[(day-1+i)%4].id,quantity:2}));}
