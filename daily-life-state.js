import {prefer} from './home-life-state.js?v=look37';
import {weatherFor,sunPhase} from './weather-state.js?v=look37';
import {remember,fishingConditions} from './living-state.js?v=look37';
export const FISH=[{id:'tilapia',name:'ปลานิล',color:'#829c9c',weight:55},{id:'carp',name:'ปลาตะเพียน',color:'#d2b978',weight:30},{id:'catfish',name:'ปลาดุก',color:'#7b8582',weight:12},{id:'perch',name:'ปลากะพง',color:'#b6ccd1',weight:3}];
// slot: 0 morning, 1 noon, 2 evening, 3 a bite between meals. pan: made in a pan and not a pot.
export const MEALS=[
 {id:'porridge',name:'โจ๊กไข่นุ่ม',slot:0,color:'#ecddbc',food:32},
 {id:'toast',name:'ขนมปังไข่คน',slot:0,color:'#eac875',food:30,pan:true},
 {id:'pancake',name:'แพนเค้กกล้วยราดน้ำผึ้ง',slot:0,at:4,color:'#d79a4e',food:33,pan:true},
 {id:'patongko',name:'ปาท่องโก๋กับน้ำเต้าหู้',slot:0,at:25,color:'#cf9140',food:30,pan:true},
 {id:'eggpan',name:'ไข่กระทะ',slot:0,color:'#f4e7c4',food:34,pan:true},
 {id:'shrimpcongee',name:'ข้าวต้มกุ้ง',slot:0,at:10,color:'#f0e6cf',food:33},
 {id:'sandwich',name:'แซนด์วิชแฮมชีส',slot:0,color:'#e2b767',food:32,pan:true},
 {id:'rice',name:'ข้าวผัดผัก',slot:1,color:'#e4b674',food:38,pan:true},
 {id:'noodles',name:'บะหมี่หมูแดง',slot:1,color:'#d6a052',food:36},
 {id:'krapow',name:'ข้าวกะเพราไข่ดาว',slot:1,color:'#8f5630',food:40,pan:true},
 {id:'padthai',name:'ผัดไทยกุ้งสด',slot:1,at:4,color:'#d28f4b',food:39,pan:true},
 {id:'spaghetti',name:'สปาเกตตีซอสมะเขือเทศ',slot:1,color:'#b8492a',food:38},
 {id:'chickenrice',name:'ข้าวมันไก่',slot:1,at:25,color:'#f1e3c2',food:39},
 {id:'curryrice',name:'ข้าวแกงกะหรี่',slot:1,at:10,color:'#93551d',food:40},
 {id:'soup',name:'ซุปฟักทอง',slot:2,color:'#e59a35',food:34},
 {id:'omelet',name:'ข้าวไข่เจียว',slot:2,color:'#e8b54f',food:38,pan:true},
 {id:'greencurry',name:'แกงเขียวหวานไก่',slot:2,at:10,color:'#aebf72',food:38},
 {id:'tomyum',name:'ต้มยำกุ้ง',slot:2,at:4,color:'#d9642a',food:37},
 {id:'grilledchicken',name:'ไก่ย่างกับผักอบ',slot:2,at:4,color:'#a35f2a',food:40,pan:true},
 {id:'suki',name:'สุกี้น้ำรวมมิตร',slot:2,color:'#e6c385',food:36},
 {id:'katsu',name:'ข้าวหมูทอดทงคัตสึ',slot:2,at:25,color:'#c27c30',food:41,pan:true},
 {id:'fruit',name:'ผลไม้รวม',slot:3,color:'#e8842a',food:16},
 {id:'yogurt',name:'โยเกิร์ตกราโนลา',slot:3,color:'#f7f0e2',food:18},
 {id:'onigiri',name:'ข้าวปั้นญี่ปุ่น',slot:3,at:4,color:'#f4f0e2',food:22},
 {id:'pudding',name:'พุดดิ้งคาราเมล',slot:3,at:10,color:'#f2c768',food:17},
 {id:'mangorice',name:'ข้าวเหนียวมะม่วง',slot:3,at:25,color:'#f9b62a',food:22},
 {id:'watermelon',name:'แตงโมแช่เย็น',slot:3,color:'#e2453b',food:14},
 ...FISH.map((f,i)=>({id:'fish-'+f.id,name:['ปลานิลนึ่งขิง','ปลาตะเพียนทอด','ข้าวปลาดุกย่าง','ซุปปลากะพง'][i],fish:f.id,color:['#d8d3c4','#d59a45','#a86a34','#efe3c0'][i],food:44+i*3,pan:i===1||i===2,at:[0,0,4,10][i]})),
 // from the garden and the pond: these take what she grew or caught, and nothing out of the fridge
 {id:'carrotsoup',name:'ซุปแครอท',slot:0,color:'#ef8a2e',food:33,needs:{carrot:2}},
 {id:'fishcongee',name:'ข้าวต้มปลา',slot:0,at:4,color:'#f4ecd9',food:40,needs:{rice:1},fish:'any'},
 {id:'salad',name:'สลัดผักจากสวน',slot:1,color:'#8fbf52',food:30,raw:true,needs:{lettuce:1,carrot:1}},
 {id:'wrap',name:'หมูสับห่อผักกาด',slot:1,at:4,color:'#b0713f',food:36,pan:true,needs:{lettuce:2}},
 {id:'pumpkinrice',name:'ข้าวอบฟักทอง',slot:1,at:10,color:'#f0b45a',food:42,needs:{rice:1,pumpkin:1}},
 {id:'stirveg',name:'ผัดผักรวมมิตร',slot:2,color:'#6fa03f',food:34,pan:true,needs:{lettuce:1,carrot:1}},
 {id:'pumpkinegg',name:'ฟักทองผัดไข่',slot:2,at:4,color:'#f0a83c',food:38,pan:true,needs:{pumpkin:1}},
 {id:'saltfish',name:'ปลาเผาเกลือ',slot:2,at:10,color:'#d8c6a6',food:46,pan:true,fish:'any'},
 {id:'gaengsom',name:'แกงส้มปลากับผัก',slot:2,at:25,color:'#dc7a22',food:46,needs:{carrot:1,lettuce:1},fish:'any'},
 {id:'custard',name:'สังขยาฟักทอง',slot:3,at:25,color:'#f4d47c',food:26,needs:{pumpkin:1}},
 {id:'stuffedpumpkin',name:'ฟักทองอบชีสยัดไส้ข้าว',slot:2,at:60,color:'#f29a35',food:50,needs:{pumpkin:1,rice:1}}
];
// She learns by cooking: so many times at the stove, and the next few dishes come within reach. What she has made once she knows.
export const cookedTimes=s=>Math.round(s.daily.cookingXP/3);
export const knows=(s,m)=>!m.at||cookedTimes(s)>=m.at||!!s.living?.recipes.includes(m.id);
export const learnt=n=>MEALS.filter(m=>m.at===n);
// How far down each list the next day goes: every dish of a meal comes round before one is had again.
const STRIDE=[3,2,4,5],shared=(a,b)=>b?shared(b,a%b):a;
export const ofTheDay=(slot,s)=>{const list=MEALS.filter(m=>m.slot===slot&&!m.needs&&!m.fish&&knows(s,m));let step=STRIDE[slot]%list.length||1;while(shared(list.length,step)>1)step++;return list[(s.day-1)*step%list.length];};
export const EMOTIONS={
 love:{name:'รัก',icon:'💕',face:'Love',mode:'Wave_Test',reason:'ได้รับความใส่ใจและอยากอยู่ใกล้'},
 greed:{name:'อยากได้อีก',icon:'🤩',face:'Greed',mode:'Idle',reason:'มีของที่อยากได้ กำลังคิดถึงมันอยู่'},
 angry:{name:'โกรธ',icon:'😠',face:'Angry',mode:'Idle',reason:'มีเรื่องขัดใจ อยากมีเวลาสงบใจ'},
 fascinated:{name:'หลงใหล',icon:'✨',face:'Fascinated',mode:'Idle',reason:'เจอสิ่งที่ชอบจนละสายตาไม่ได้'},
 regret:{name:'เสียใจ',icon:'💔',face:'Regret',mode:'Idle',reason:'ผิดหวังกับสิ่งที่ตั้งใจไว้'},
 crying:{name:'ร้องไห้',icon:'💧',face:'Cry',mode:'Idle',reason:'เศร้าจนน้ำตาไหล อยากได้การปลอบใจ'},
 furious:{name:'โมโห',icon:'💢',face:'Furious',mode:'Idle',reason:'หงุดหงิดมาก ขอพักหายใจสักหน่อย'},
 sad:{name:'เศร้า',icon:'😔',face:'Sad',mode:'Idle',reason:'เหงาและคิดถึงช่วงเวลาดี ๆ'},
 sulk:{name:'งอน',icon:'😤',face:'Sulk',mode:'Idle',reason:'งอนอยู่ ลูบหัวง้อหน่อยสิ'},
 laugh:{name:'หัวเราะ',icon:'😆',face:'Laugh',mode:'Idle',reason:'เจอเรื่องขำจนหัวเราะไม่หยุด'},
 sleepy:{name:'ง่วง',icon:'🥱',face:'Sleepy',mode:'Idle',reason:'ตาจะปิดแล้ว อยากพัก'},
 bored:{name:'เบื่อ ๆ',icon:'😑',face:'Bored',mode:'Idle',reason:'ไม่มีอะไรสนุกเลย อยากขยับตัวหน่อย'},
 calm:{name:'สบาย ๆ',icon:'🙂',face:'',mode:'Idle',reason:'วันธรรมดา ๆ ที่สบายดี'},
 happy:{name:'ดีใจ',icon:'😊',face:'Happy',mode:'Dance',reason:'ได้ทำสิ่งที่ชอบ รู้สึกสดใส'}
};
// How long each feeling holds, in minutes of her clock: a laugh is over long before a quarrel is.
export const LASTS={laugh:18,greed:30,angry:35,furious:20,crying:18,regret:35,fascinated:30,sleepy:45,sad:60,love:40,happy:35,sulk:90,bored:60,calm:60};
// Strong feelings do not switch off, they wear down into a quieter one first.
export const THEN={furious:['angry',30,'โมโหน้อยลงแล้ว แต่ยังขุ่น ๆ อยู่'],crying:['sad',40,'ร้องไห้จนโล่งขึ้นหน่อย แต่ยังซึม ๆ'],laugh:['happy',30,'ยังอารมณ์ดีจากเมื่อกี้อยู่เลย']};
const count=n=>Number.isFinite(n)?Math.max(0,Math.min(100000,Math.floor(n))):0;
export const level=xp=>Math.min(10,1+Math.floor(Math.sqrt(count(xp)/3)));
export function initialDaily(){return {fish:Object.fromEntries(FISH.map(f=>[f.id,0])),dishes:Object.fromEntries(MEALS.map(m=>[m.id,0])),fishingXP:0,cookingXP:0,lastMeal:'',dirtyDishes:0,emotion:null};}
export function restoreDaily(v){const d=initialDaily();for(const f of FISH)d.fish[f.id]=count(v?.fish?.[f.id]);for(const m of MEALS)d.dishes[m.id]=count(v?.dishes?.[m.id]);for(const k of ['fishingXP','cookingXP','dirtyDishes'])d[k]=count(v?.[k]);d.dirtyDishes=Math.min(12,d.dirtyDishes);if(typeof v?.lastMeal==='string')d.lastMeal=v.lastMeal.slice(0,30);if(EMOTIONS[v?.emotion?.id]&&Number.isFinite(v.emotion.until))d.emotion={id:v.emotion.id,until:v.emotion.until,reason:typeof v.emotion.reason==='string'?v.emotion.reason.slice(0,120):EMOTIONS[v.emotion.id].reason};return d;}
export function mealSlot(s){return s.minute<660?0:s.minute<960?1:2;}
// Three meals at the hours people have them, whether or not she is starving.
export function mealTime(s){const h=s.minute/60;return h>=6.5&&h<10||h>=11.8&&h<14||h>=17.8&&h<20;}
export function mealKey(s){return `${s.day}-${mealSlot(s)}`;}
export function menuFor(s){return ofTheDay(mealSlot(s),s);}
export function snackFor(s){return ofTheDay(3,s);}
// Fit for this hour: nobody wants pancakes for supper. Fish is good at any time.
export const fits=(s,m)=>!!m&&(!!m.fish&&m.slot===undefined||m.slot===mealSlot(s));
export function feel(s,id,reason){if(!EMOTIONS[id])return;s.daily.emotion={id,reason:reason??EMOTIONS[id].reason,until:s.day*1440+s.minute+LASTS[id]};}
// Some hours are brighter than others for no reason at all, as they are for anyone.
export function spirits(s){const n=Math.sin(s.day*12.9898+Math.floor(s.minute/150)*78.233)*43758.5453;return n-Math.floor(n);}
export function feeling(s){
 const critical=s.social<22&&s.joy<30?'crying':s.food<22&&s.energy<25?'furious':s.energy<18?'furious':s.food<20?'angry':s.joy<30?'sad':null;
 // A pleasant moment can linger, but it must not hide hunger, exhaustion or loneliness.
 if(critical)return {id:critical,...EMOTIONS[critical],reason:critical==='crying'?'เหงาและใจไม่ค่อยไหว อยากได้การปลอบใจ':critical==='furious'?'เหนื่อยมากจนเริ่มไม่ไหว ขอพักก่อน':'หิวมากจนเริ่มหงุดหงิด'};
 const now=s.day*1440+s.minute,e=s.daily.emotion;if(e&&e.until>now)return {...EMOTIONS[e.id],...e};
 const [then,minutes,why]=THEN[e?.id]??[];if(then&&e.until+minutes>now)return {id:then,...EMOTIONS[then],reason:why,until:e.until+minutes};
 // Nothing in particular has happened: most of anyone's day is spent here, and what is left is how she is keeping.
 const h=s.minute/60,sun=sunPhase(s.minute,s.day);
 const [id,reason]=s.food<30?['angry','หิวจนเริ่มหงุดหงิด']:s.energy<38?['sleepy','ใช้แรงไปเยอะ เริ่มง่วงแล้ว']:s.social<35?['sulk','ไม่มีใครเล่นด้วยเลย งอนแล้วนะ']:s.joy<45?['bored','วันนี้ยังไม่ได้ทำอะไรสนุก ๆ เลย']:h>=21.5||h<sun.rise+.4?['sleepy',h>=21.5?'ดึกแล้ว ตาเริ่มจะปิด':'เพิ่งตื่น ยังงัวเงียอยู่']:s.joy>=70&&spirits(s)<.4?['happy','สบายใจ พร้อมใช้ชีวิตวันนี้']:spirits(s)>.88&&h>=10&&h<18?['bored','ไม่รู้จะทำอะไรดี']:['calm',weatherFor(s.day).rain?'ฝนตกพรำ ๆ ใจเย็นลงไปด้วย':'วันธรรมดา ๆ ที่สบายดี'];
 return {id,...EMOTIONS[id],reason};
}
// The fish there is most of, when any fish will do.
const fishFor=(s,m)=>m.fish!=='any'?m.fish:FISH.map(f=>f.id).sort((a,b)=>s.daily.fish[b]-s.daily.fish[a])[0];
export function canCook(s,id){const m=MEALS.find(m=>m.id===id);return !!m&&knows(s,m)&&(m.fish||m.needs||!s.home||s.home.provisions>0)&&(!m.fish||s.daily.fish[fishFor(s,m)]>0)&&Object.entries(m.needs??{}).every(([k,n])=>s.produce[k]>=n)&&s.daily.dishes[id]<100000;}
export function cookMeal(s,id){if(!canCook(s,id))return false;const m=MEALS.find(m=>m.id===id);if(m.fish)s.daily.fish[fishFor(s,m)]--;for(const [k,n]of Object.entries(m.needs??{}))s.produce[k]-=n;if(!m.fish&&!m.needs&&s.home)s.home.provisions--;s.daily.dishes[id]++;s.daily.cookingXP=Math.min(100000,s.daily.cookingXP+3);if(s.living&&!s.living.recipes.includes(id))s.living.recipes.push(id);remember(s,'cook',`ทำ${m.name}สำเร็จ`,id);feel(s,'happy',`ทำ${m.name}สำเร็จ ฝีมือดีขึ้นอีกนิด`);return true;}
export function eatMeal(s,id){const m=MEALS.find(m=>m.id===id);if(!m||!s.daily.dishes[id])return false;s.daily.dishes[id]--;prefer(s,'meal',id);s.daily.dirtyDishes=Math.min(12,(s.daily.dirtyDishes??0)+1);s.food=Math.min(100,s.food+m.food+level(s.daily.cookingXP));s.joy=Math.min(100,s.joy+8);s.daily.lastMeal=mealKey(s);remember(s,'meal',`ได้กิน${m.name}`,id);feel(s,'happy',`อิ่มอร่อยกับ${m.name}`);return true;}
export function cleanDishes(s){if(!s.daily.dirtyDishes)return false;s.daily.dirtyDishes--;remember(s,'home','ล้างจานและเก็บโต๊ะให้เรียบร้อย','dishes');return true;}
export function catchFish(s,random=Math.random){const skill=level(s.daily.fishingXP),conditions=fishingConditions(s);s.daily.fishingXP=Math.min(100000,s.daily.fishingXP+1);if(random()>Math.min(.97,.72+skill*.022+conditions.bonus)){remember(s,'fish-miss','ปลาหลุดไป แต่ได้ฝึกตกปลา');feel(s,'regret','ปลาว่ายหลุดไป คราวหน้าค่อยลองใหม่');return null;}const weights=FISH.map((f,i)=>(f.weight+(i>1?skill*2:0))*conditions.weights[i]),total=weights.reduce((a,b)=>a+b,0);let n=random()*total,index=0;while(index<weights.length-1&&n>=weights[index])n-=weights[index++];const f=FISH[index];s.daily.fish[f.id]=Math.min(100000,s.daily.fish[f.id]+1);if(s.living)s.living.caught[f.id]=Math.min(100000,(s.living.caught[f.id]??0)+1);remember(s,'fish',`ตกได้${f.name}`,f.id);feel(s,s.living?.caught[f.id]===1?'fascinated':'happy',s.living?.caught[f.id]===1?`ตกได้${f.name}ตัวแรกในชีวิตเลย`:`ตกได้${f.name}! เอาไปทำอาหารได้แล้ว`);return f;}
