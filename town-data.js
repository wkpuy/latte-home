export const INGREDIENTS=[{id:'flour',name:'แป้ง',icon:'🌾'},{id:'sugar',name:'น้ำตาล',icon:'🧂'},{id:'butter',name:'เนย',icon:'🧈'},{id:'egg',name:'ไข่',icon:'🥚'}];
export const RECIPES=[
 {id:'riceCookie',name:'คุกกี้ข้าวหอม',icon:'🌾',ingredients:{butter:1,sugar:1},produce:{rice:1},yield:2,food:24},
 {id:'cookie',name:'คุกกี้เนย',icon:'🍪',ingredients:{flour:1,butter:1,sugar:1},produce:{},yield:2,food:14},
 {id:'carrotCake',name:'มัฟฟินแครอท',icon:'🧁',ingredients:{flour:1,egg:1,sugar:1},produce:{carrot:1},yield:2,food:22},
 {id:'pumpkinPie',name:'พายฟักทอง',icon:'🥧',ingredients:{flour:1,butter:1,egg:1},produce:{pumpkin:1},yield:2,food:30},
 {id:'gardenBun',name:'ขนมปังผัก',icon:'🥯',ingredients:{flour:1,butter:1},produce:{lettuce:1},yield:2,food:22},
];
export const TOWN_PLACES=[
 {id:'market',name:'ร้านของชำใบชา',icon:'🛒',x:-4.5,z:10,w:4.5,d:3,anchor:{x:-4.5,z:12},color:'#adbd9e'},
 {id:'seedShop',name:'ร้านเมล็ดซันนี่',icon:'🌱',x:4.5,z:10,w:4.5,d:3,anchor:{x:4.5,z:12},color:'#e4c292'},
 // Somewhere in town to stop for its own sake, rather than one more counter that hands her inputs.
 {id:'teahouse',name:'ร้านน้ำชาป้านิ่ม',icon:'🍵',x:2.6,z:16.4,w:2.4,d:2,anchor:{x:2.6,z:14.8},color:'#c9a9bd'},
];
export const NEIGHBORS=[{id:'milo',name:'ไมโล',species:'หมี',color:'#b49b7d',x:3.8,z:15.7,anchor:{x:2.7,z:15.1},line:'หอมขนมมาถึงสวนเลย วันนี้ทำอะไรอร่อย ๆ มาบ้าง?'},{id:'poppy',name:'ป๊อปปี้',species:'กระต่าย',color:'#e6d7c4',x:6.3,z:13.8,anchor:{x:5.4,z:13.4},line:'แวะมาคุยกันได้ทุกวันนะ เราชอบฟังเรื่องสวนของเธอ!'}];
// What the neighbours feel like eating today. She makes it because she wants to; nobody pays her.
export function wishesFor(day){return [0,1,2].map((i)=>({id:`${day}-${i}`,neighbor:NEIGHBORS[i%2].id,recipe:i===2?'riceCookie':RECIPES.filter(r=>r.id!=='riceCookie')[(day-1+i)%4].id,quantity:2}));}
