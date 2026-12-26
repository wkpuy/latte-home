import {weatherFor,seasonIndex,sunPhase,clockText} from './weather-state.js?v=look41';

export const FRIEND_PREFS={milo:{name:'ไมโล',likes:'cookie',likeName:'คุกกี้เนย',hobby:'read',hobbyName:'อ่านหนังสือ'},poppy:{name:'ป๊อปปี้',likes:'carrotCake',likeName:'มัฟฟินแครอท',hobby:'draw',hobbyName:'วาดรูป'}};
export const HOBBIES=[
 {id:'read',name:'อ่านหนังสือ',icon:'📖',where:'armchair',joy:9},
 {id:'waterplants',name:'รดน้ำต้นไม้',icon:'💧',where:'garden',joy:7},
 {id:'feedfish',name:'ให้อาหารปลา',icon:'🐟',where:'pond',joy:8},
 {id:'draw',name:'วาดรูป',icon:'🎨',where:'desk',joy:12},
 {id:'diary',name:'เขียนไดอารี่',icon:'📔',where:'desk',joy:8},
 {id:'listen',name:'ฟังเพลง',icon:'🎵',where:'sofa',joy:10},
 {id:'watchrain',name:'ดูฝนริมหน้าต่าง',icon:'🌧️',where:'window',joy:9},
 {id:'toy',name:'เล่นของเล่น',icon:'🧸',where:'rug',joy:12},
 {id:'tidy',name:'เก็บของเข้าที่',icon:'🧺',where:'rug',joy:6},
 {id:'wipe',name:'เช็ดโต๊ะ',icon:'🧽',where:'table',joy:5},
 {id:'sweep',name:'กวาดบ้าน',icon:'🧹',where:'rug',joy:5},
 {id:'vacuum',name:'ดูดฝุ่น',icon:'🌀',where:'rug',joy:5},
 {id:'mop',name:'ถูบ้าน',icon:'🪣',where:'rug',joy:5},
 {id:'sunbathe',name:'นั่งรับแดดเช้า',icon:'🌤️',where:'garden',joy:9},
 {id:'stargaze',name:'ดูดาว',icon:'✨',where:'garden',joy:10}
];
// What she leaves behind after an activity — the room remembers her day instead of a panel listing it.
export const TRACES=[
 {id:'book',hobby:'read',name:'หนังสือที่อ่านค้าง'},
 {id:'cup',hobby:'listen',name:'ถ้วยชาที่วางไว้'},
 {id:'doll',hobby:'toy',name:'ตุ๊กตาที่ยังไม่เก็บ'},
 {id:'canvas',hobby:'draw',name:'รูปที่วาดเสร็จ'},
 {id:'can',hobby:'waterplants',name:'บัวรดน้ำที่ลืมไว้'}
];
export const RODS=[{id:'bamboo',name:'เบ็ดไม้ไผ่',level:1,bonus:0},{id:'river',name:'เบ็ดสายน้ำ',level:3,bonus:.05},{id:'master',name:'เบ็ดชำนาญ',level:6,bonus:.10}];
export const SEASONS=['ฤดูใบไม้ผลิ','ฤดูร้อน','ฤดูใบไม้ร่วง','ฤดูหนาว'];
const count=n=>Number.isFinite(n)?Math.max(0,Math.min(100000,Math.floor(n))):0;
export const seasonFor=day=>SEASONS[seasonIndex(day)];
export const skillLevel=x=>Math.min(10,1+Math.floor(Math.sqrt(count(x)/3)));
// Latte forgets a week at a time; her neighbours do not. Each keeps a short book of what the two of THEM did and opens it when she comes back.
export const BOND_LIMIT=12;
const emptyBond=()=>({met:0,seen:0,told:0,moments:[]});
export const bond=(s,id)=>s.living?.bonds?.[id]??null;
export function recordBond(s,id,text,kind='together'){const b=bond(s,id);if(!b||typeof text!=='string'||!text)return null;
 if(!b.met)b.met=s.day;b.seen=s.day;const last=b.moments.at(-1);if(last&&last.day===s.day&&last.text===text)return last;
 const m={day:s.day,kind,text:text.slice(0,120)};b.moments.push(m);if(b.moments.length>BOND_LIMIT)b.moments.shift();return m;}
// Reading the book never changes it: the story only moves on once they have actually met again.
export function recall(s,id){const b=bond(s,id);if(!b?.moments.length)return '';const m=b.moments[b.told%b.moments.length],ago=s.day-m.day;
 return `จำได้ไหม ${ago<=0?'วันนี้':ago===1?'เมื่อวาน':`${ago} วันก่อน`}${m.text}`;}
export function metAgain(s,id){const b=bond(s,id);if(!b)return;b.told++;b.seen=s.day;}
export function daysApart(s,id){const b=bond(s,id);return b?.seen?Math.max(0,s.day-b.seen):0;}
export function initialLiving(){return {memories:[],caught:{},recipes:[],aquarium:{},rod:'bamboo',audio:{enabled:true,chosen:false,music:.5,effects:.6},lastVisitDay:0,sharedDay:{},tidiness:85,traces:[],heard:{},practice:{},firsts:[],bonds:Object.fromEntries(Object.keys(FRIEND_PREFS).map(id=>[id,emptyBond()]))};}
export function restoreLiving(v){const a=initialLiving();if(!v||typeof v!=='object')return a;
 a.memories=Array.isArray(v.memories)?v.memories.filter(e=>Number.isFinite(e.day)&&Number.isFinite(e.minute)&&typeof e.text==='string'&&typeof e.kind==='string').slice(-DIARY).map(e=>({day:Math.max(1,count(e.day)),minute:Math.min(1439,count(e.minute)),kind:e.kind.slice(0,30),text:e.text.slice(0,160),ref:typeof e.ref==='string'?e.ref.slice(0,40):''})):[];
 for(const id of ['tilapia','carp','catfish','perch']){a.caught[id]=count(v.caught?.[id]);a.aquarium[id]=Math.min(1,count(v.aquarium?.[id]));}
 a.recipes=Array.isArray(v.recipes)?[...new Set(v.recipes.filter(x=>typeof x==='string'&&x.length<50))].slice(0,80):[];
 if(RODS.some(r=>r.id===v.rod))a.rod=v.rod;
 // Sound used to be off unless one found the switch; only a choice made since then counts as one.
 if(v.audio?.chosen===true){a.audio.chosen=true;a.audio.enabled=v.audio.enabled===true;for(const k of ['music','effects'])if(Number.isFinite(v.audio[k]))a.audio[k]=Math.max(0,Math.min(1,v.audio[k]));}
 a.lastVisitDay=count(v.lastVisitDay);for(const id of Object.keys(FRIEND_PREFS))a.sharedDay[id]=count(v.sharedDay?.[id]);a.tidiness=Number.isFinite(v.tidiness)?Math.max(0,Math.min(100,v.tidiness)):85;
 for(const [id,n]of Object.entries(v.practice??{}))if(/^[a-z]{1,20}$/.test(id))a.practice[id]=count(n);
 a.firsts=Array.isArray(v.firsts)?v.firsts.filter(e=>e&&Number.isFinite(e.day)&&typeof e.id==='string'&&typeof e.text==='string').slice(-60).map(e=>({day:Math.max(1,count(e.day)),id:e.id.slice(0,40),text:e.text.slice(0,120)})):[];
 a.traces=Array.isArray(v.traces)?[...new Set(v.traces.filter(id=>TRACES.some(t=>t.id===id)))].slice(0,6):[];
 // Kept generic on purpose: the town roster lives downstream of this module, so it must not be imported back here.
 if(v.heard&&typeof v.heard==='object')for(const [id,n] of Object.entries(v.heard).slice(0,20))if(typeof id==='string'&&id.length<40&&Number.isFinite(n))a.heard[id.slice(0,40)]=count(n);
 for(const id of Object.keys(FRIEND_PREFS)){const raw=v.bonds?.[id],b=emptyBond();b.met=count(raw?.met);b.seen=count(raw?.seen);b.told=count(raw?.told);
  b.moments=Array.isArray(raw?.moments)?raw.moments.filter(m=>m&&Number.isFinite(m.day)&&typeof m.text==='string'&&m.text).slice(-BOND_LIMIT).map(m=>({day:Math.max(1,count(m.day)),kind:typeof m.kind==='string'?m.kind.slice(0,20):'together',text:m.text.slice(0,120)})):[];
  a.bonds[id]=b;}
 return a;
}
// Enough for the week she looks back over; a full day is over a hundred entries.
const DIARY=600;
export function remember(s,kind,text,ref=''){if(!s.living)return;const list=s.living.memories,last=list.at(-1);if(last&&last.day===s.day&&last.kind===kind&&last.ref===ref&&s.minute-last.minute<2)return;list.push({day:s.day,minute:Math.floor(s.minute),kind,text,ref});s.living.memories=list.filter(e=>e.day>=s.day-6).slice(-DIARY);}
export function leaveTrace(s,hobbyId){const t=TRACES.find(t=>t.hobby===hobbyId);if(!t||!s.living?.traces||s.living.traces.includes(t.id))return null;s.living.traces.push(t.id);if(s.living.traces.length>6)s.living.traces.shift();return t;}
// Tidying puts one thing away at a time, so a long lazy afternoon takes a few rounds to clear.
export function tidyTrace(s){const id=s.living?.traces?.shift();return TRACES.find(t=>t.id===id)??null;}
export function memoryLine(s){const today=s.living.memories.filter(e=>e.day===s.day);const fish=today.filter(e=>e.kind==='fish').length,meal=today.filter(e=>e.kind==='meal').at(-1),friend=today.filter(e=>e.kind==='friend').at(-1);if(friend)return friend.text;if(fish)return `วันนี้ตกปลาได้ ${fish} ตัวแล้ว`;if(meal)return meal.text;const yesterday=s.living.memories.filter(e=>e.day===s.day-1).at(-1);return yesterday?`เมื่อวาน${yesterday.text}`:'วันนี้ยังมีเวลาให้ลองทำอะไรเพลิน ๆ อีกนะ';}
export function sleptLate(s){return s.living.memories.some(e=>e.kind==='sleep'&&((e.day===s.day-1&&e.minute>=1380)||(e.day===s.day&&e.minute<300)));}
export function didRecently(s,ref,minutes=75){return s.living.memories.some(e=>e.ref===ref&&e.day===s.day&&s.minute-e.minute<minutes);}
export function recentCount(s,ref,days=3){return s.living?.memories?.filter(e=>e.ref===ref&&e.day>s.day-days).length??0;}
// What she has done a lot of lately gets picked less often — the same afternoon on repeat is what makes a life read as scripted.
export function pickFresh(s,options,roll=Math.random()){if(!options.length)return null;const weights=options.map(o=>1/(1+recentCount(s,o.id))),total=weights.reduce((a,b)=>a+b,0);let n=roll*total;for(let i=0;i<options.length;i++){n-=weights[i];if(n<=0)return options[i];}return options.at(-1);}
export function favoriteHobby(s){const counts={};for(const e of s.living.memories)if(e.kind==='hobby'&&HOBBIES.some(h=>h.id===e.ref))counts[e.ref]=(counts[e.ref]??0)+1;return Object.entries(counts).sort((a,b)=>b[1]-a[1])[0]?.[0]??'';}
export function autonomy(s){
 if(s.energy<35)return {kind:'fixture',id:'bed',reason:sleptLate(s)?'เมื่อคืนพักดึก วันนี้ขอนอนเติมพลัง':'ง่วงมาก อยากนอนพัก'};
 if(s.food<45)return {kind:'meal',reason:'ท้องเริ่มร้อง อยากทำอาหารแล้วนั่งกิน'};
 if(s.hygiene<40)return {kind:'fixture',id:'shower',reason:'ตัวไม่สดชื่น ขออาบน้ำก่อนออกไปหาเพื่อน'};
 if(s.social<40)return {kind:'friend',reason:'คิดถึงเพื่อน อยากมีคนคุยด้วย'};
 if(s.joy<35)return {kind:'hobby',id:'read',reason:'ใจไม่ค่อยดี ขอนั่งอ่านหนังสือเงียบ ๆ'};
 if(s.living.tidiness<40)return {kind:'hobby',id:'sweep',reason:'บ้านเริ่มรก อยากเก็บให้สบายตา'};
 if((s.living.traces?.length??0)>=3)return {kind:'hobby',id:'tidy',reason:'ของที่วางค้างไว้เริ่มเต็มห้อง อยากเก็บเข้าที่'};
 // She wakes with the light rather than with the clock, so her hours drift through the year along with it.
 const h=s.minute/60,sun=sunPhase(s.minute,s.day);if(h>=22||h<sun.rise){if(s.energy<90||h<22||didRecently(s,'stargaze',240))return {kind:'fixture',id:'bed',reason:h<sun.rise?'ฟ้ายังไม่สาง ขอนอนต่ออีกหน่อย':'ดึกแล้ว ไปพักบนเตียงดีกว่า'};return {kind:'hobby',id:'stargaze',reason:'ยังไม่ง่วง ขอออกไปดูดาวสักครู่'};}
 if(weatherFor(s.day).rain&&h>=7&&h<19&&!didRecently(s,'watchrain'))return {kind:'hobby',id:'watchrain',reason:'ฝนกำลังตก อยากนั่งฟังเสียงฝนริมหน้าต่าง'};
 if(sun.daylight<=0&&!didRecently(s,'stargaze'))return {kind:'hobby',id:'stargaze',reason:`ฤดูนี้ฟ้ามืดตั้งแต่ ${clockText(sun.set)} ออกไปดูดาวก่อนเข้าบ้าน`};
 if(h>=sun.rise+1&&h<sun.rise+4&&s.energy<75)return {kind:'hobby',id:'sunbathe',reason:'แสงเช้าอุ่นดี ขอออกไปรับแดด'};
 // Going into town for no errand at all: the town is worth walking through, not only worth shopping at.
 if(sun.daylight>0&&s.energy>45&&s.social<78&&!weatherFor(s.day).rain&&!didRecently(s,'stroll',200))return {kind:'stroll',reason:'อากาศกำลังดี อยากเดินเล่นดูเมืองสักหน่อย'};
 return null;
}
// He greets her out of his own book, not out of hers, so what comes up is something they were both there for.
export function dialogue(s,id){const p=FRIEND_PREFS[id];if(!p)return '';if(s.joy<35)return `${p.name}: วันนี้ดูเงียบ ๆ นะ มานั่งด้วยกันได้นะ`;if(s.energy<35)return `${p.name}: ดูง่วงแล้ว พักก่อนก็ได้ เดี๋ยวค่อยคุยกัน`;
 const away=daysApart(s,id);if(away>=3)return `${p.name}: ไม่ได้เจอกันตั้ง ${away} วัน คิดถึงนะ ช่วงนี้เป็นยังไงบ้าง`;
 const story=recall(s,id);if(story)return `${p.name}: ${story} วันนี้อยาก${p.hobbyName}ด้วยกันไหม`;
 return `${p.name}: เราชอบ${p.likeName}กับ${p.hobbyName}นะ วันนี้เธอทำอะไรมาบ้าง`;
}
export function shareFriend(s,id){if(!FRIEND_PREFS[id])return false;if(s.living.sharedDay[id]!==s.day){s.friendship[id]=Math.min(100,s.friendship[id]+8);s.living.sharedDay[id]=s.day;}s.social=Math.min(100,s.social+18);s.joy=Math.min(100,s.joy+10);remember(s,'friend',`ได้ใช้เวลาด้วยกันกับ${FRIEND_PREFS[id].name}`,id);recordBond(s,id,`ได้${FRIEND_PREFS[id].hobbyName}ด้วยกัน`);metAgain(s,id);return true;}
export function exchangeFish(s,id){if(!FRIEND_PREFS[id])return null;const fish=Object.keys(s.daily.fish).find(k=>s.daily.fish[k]>0);if(!fish||s.ingredients.flour>999998||s.ingredients.egg>999999)return null;s.daily.fish[fish]--;s.ingredients.flour+=2;s.ingredients.egg++;s.friendship[id]=Math.min(100,s.friendship[id]+3);remember(s,'trade',`แลกปลากับ${FRIEND_PREFS[id].name} ได้แป้งและไข่`,fish);recordBond(s,id,'แลกปลากันเป็นแป้งกับไข่','trade');return fish;}
export function keepFish(s,id){if(!Object.hasOwn(s.daily.fish,id)||s.daily.fish[id]<1||s.living.aquarium[id])return false;s.daily.fish[id]--;s.living.aquarium[id]=1;remember(s,'aquarium','ย้ายปลาที่จับได้มาเลี้ยงในตู้',id);return true;}
export function releaseAquarium(s,id){if(!s.living.aquarium[id])return false;s.living.aquarium[id]=0;s.daily.fish[id]++;return true;}
export function rodFor(s){const selected=RODS.find(r=>r.id===s.living?.rod);return selected&&skillLevel(s.daily.fishingXP)>=selected.level?selected:RODS[0];}
export function fishingConditions(s){const h=s.minute/60,season=seasonFor(s.day),rain=weatherFor(s.day).rain;return {season,rain,h,bonus:rodFor(s).bonus+(rain?.05:0),weights:[h<10?1.35:1,season===SEASONS[0]?1.5:1,(h>=18||h<6?1.8:1)*(rain?1.6:1),season===SEASONS[1]?2:season===SEASONS[3]?.6:1]};}
