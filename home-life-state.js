import {initialHealth,restoreHealth} from './care-state.js?v=look42';
import {initialFur,restoreFur,brushed} from './fur-state.js?v=look42';
import {initialYard,restoreYard} from './yard-state.js?v=look42';
import {initialSea,restoreSea} from './sea-state.js?v=look42';
import {initialStay,restoreStay} from './stay-state.js?v=look42';
import {initialOrchard,restoreOrchard} from './orchard-state.js?v=look42';
import {initialCar,restoreCar} from './transit-state.js?v=look42';
import {initialCamp,restoreCamp} from './camp-state.js?v=look42';
import {initialSki,restoreSki} from './ski-state.js?v=look42';
import {initialBag,restoreBag} from './suitcase-state.js?v=look42';
import {initialFair,restoreFair} from './fair-state.js?v=look42';
import {initialHood,restoreHood} from './hood-state.js?v=look42';
import {initialPets,restorePets} from './pet-state.js?v=look42';
import {initialRepair,restoreRepair} from './repair-state.js?v=look42';
import {restoreMess,restoreChores,restoreGrime} from './mess-state.js?v=look42';
export const THEMES={warm:{name:'อบอุ่น',wall:'#e8d9c1',floor:'#dfc5a3',curtain:'#c5a897',bed:'#bca5ac',rug:'#c5cfb0',art:'#d29f73'},garden:{name:'บ้านสวน',wall:'#d5e3cf',floor:'#cbd6bd',curtain:'#829e83',bed:'#a8bf98',rug:'#89ae9a',art:'#5e9278'},bakery:{name:'ร้านขนม',wall:'#f1d8d0',floor:'#e8cda8',curtain:'#d99ea8',bed:'#edc4cc',rug:'#ddaf94',art:'#bb8e68'}};
export const HOME_ACTIONS=[
 {id:'blowdry',name:'เป่าขน',icon:'💨',where:'vanity',duration:15,effect:{hygiene:4,joy:5}},
 {id:'brush',name:'แปรงขน',icon:'🪮',where:'vanity',duration:9,effect:{hygiene:5,joy:6}},
 {id:'ears',name:'เช็ดหู',icon:'🧼',where:'sofa',duration:9,effect:{hygiene:8,joy:4}},
 {id:'mail',name:'อ่านจดหมาย',icon:'💌',where:'sofa',duration:8,effect:{social:7,joy:4}},
 {id:'window',name:'เปิด / ปิดหน้าต่าง',icon:'🪟',where:'window',duration:4,effect:{joy:3}},
 {id:'laundry',name:'ซักและตากผ้า',icon:'👕',where:'washer',duration:18,effect:{hygiene:3}},
 {id:'collect',name:'เก็บผ้าที่แห้งแล้ว',icon:'🧺',where:'line',duration:6,effect:{joy:3}},
 {id:'nap',name:'งีบสั้นบนโซฟา',icon:'💤',where:'sofa',duration:32,effect:{energy:15}},
 {id:'makebed',name:'จัดเตียง',icon:'🛏️',where:'bed',duration:7,effect:{joy:4}},
 {id:'restock',name:'เติมของเข้าครัว 6 มื้อ',icon:'🛒',where:'market',duration:5},
 {id:'store',name:'เก็บอาหารเข้าตู้เย็น',icon:'🥡',where:'fridge',duration:5}
];
const bounded=(n,max=100)=>Number.isFinite(n)?Math.max(0,Math.min(max,n)):0;
export function initialHome(){return {wc:0,mess:{},repair:initialRepair(),yard:initialYard(),hood:initialHood(),sea:initialSea(),stay:initialStay(),fair:initialFair(),camp:initialCamp(),orchard:initialOrchard(),car:initialCar(),ski:initialSki(),bag:initialBag(),pets:initialPets(),chores:{},grime:restoreGrime(),fur:initialFur(),health:initialHealth(),bedMess:0,laundry:0,drying:0,dryClothes:0,wet:0,wetFur:0,windowOpen:false,autoPauseClose:true,provisions:6,stored:{},mailDay:0,mailText:'',decor:{theme:'warm',artStyle:'flower',...THEMES.warm},preferences:{meal:{},place:{},friend:{},hobby:{}}};}
export function restoreHome(v){const h=initialHome();if(!v)return h;for(const k of ['bedMess','laundry','drying','dryClothes','wet','wetFur','provisions','mailDay'])if(k in v)h[k]=bounded(v[k],k==='mailDay'?100000:100);if(Number.isFinite(v.wc)&&v.wc>0)h.wc=Math.min(1e9,v.wc);h.mess=restoreMess(v.mess);h.repair=restoreRepair(v.repair);h.yard=restoreYard(v.yard);h.hood=restoreHood(v.hood);h.sea=restoreSea(v.sea);h.stay=restoreStay(v.stay);h.fair=restoreFair(v.fair);h.orchard=restoreOrchard(v.orchard);h.camp=restoreCamp(v.camp);h.car=restoreCar(v.car);h.bag=restoreBag(v.bag);h.ski=restoreSki(v.ski);h.pets=restorePets(v.pets);h.chores=restoreChores(v.chores);h.grime=restoreGrime(v.grime);h.fur=restoreFur(v.fur);h.health=restoreHealth(v.health);h.windowOpen=!!v.windowOpen;h.autoPauseClose=v.autoPauseClose!==false;if(['flower','sun','mountains'].includes(v.decor?.artStyle))h.decor.artStyle=v.decor.artStyle;h.mailText=typeof v.mailText==='string'?v.mailText.slice(0,200):'';if(THEMES[v.decor?.theme])h.decor.theme=v.decor.theme;for(const k of ['wall','floor','curtain','bed','rug','art'])if(/^#[0-9a-f]{6}$/i.test(v.decor?.[k]))h.decor[k]=v.decor[k];for(const [k,n]of Object.entries(v.stored??{}))if(/^[a-z-]{1,30}$/.test(k))h.stored[k]=Math.floor(bounded(n,100000));for(const type of Object.keys(h.preferences))for(const [id,n]of Object.entries(v.preferences?.[type]??{}))if(/^[a-z-]{1,30}$/.test(id))h.preferences[type][id]=bounded(n);return h;}
// A new liking takes hold faster than an old one fades, so her taste can move without ever flatlining.
export function prefer(s,type,id){if(!id||!s.home?.preferences[type])return;const p=s.home.preferences[type];p[id]=Math.min(100,(p[id]??0)+((p[id]??0)<6?2:1));}
export function favorite(s,type){return Object.entries(s.home?.preferences[type]??{}).sort((a,b)=>b[1]-a[1])[0]?.[0]??'';}
export function advanceHome(s,seconds){const h=s.home;if(!h)return;
 // Tastes fade when she stops: a favourite is what she is into lately, not a lifetime tally.
 for(const kind of Object.values(h.preferences))for(const [id,n]of Object.entries(kind)){const left=n-seconds*.0015;if(left<1)delete kind[id];else kind[id]=left;}
 h.wet=Math.max(0,h.wet-seconds/180);h.wetFur=Math.max(0,h.wetFur-seconds/420);if(h.drying>0){h.drying=Math.max(0,h.drying-seconds);if(h.drying===0)h.dryClothes++;}}
// a trip to the shop leaves at least this much flour, butter, sugar and eggs in the kitchen
export const BAKING_STOCK=4;
export function homeBlock(s,id){const h=s.home;if(id==='laundry')return h.laundry<1?'ยังไม่มีผ้ารอซัก':h.drying>0||h.dryClothes?'ราวตากผ้ายังไม่ว่าง':'';if(id==='collect')return !h.dryClothes?'ผ้ายังไม่แห้งหรือยังไม่ได้ตาก':'';if(id==='restock')return h.provisions>94&&Object.values(s.ingredients).every(n=>n>=BAKING_STOCK)?'ตู้เย็นเต็มแล้ว':'';if(id==='store')return Object.values(s.daily.dishes).some(n=>n>0)?'':'ยังไม่มีอาหารที่ทำไว้';if(id==='mail')return h.mailDay===s.day?'อ่านจดหมายของวันนี้แล้ว':'';if(id==='makebed')return h.bedMess?'':'เตียงเรียบร้อยแล้ว';return '';}
// Every five hours or so, while she is up.
export const needsToilet=s=>s.minute>=420&&s.minute<1320&&s.day*1440+s.minute-s.home.wc>300;
export function doHome(s,id){if(homeBlock(s,id))return false;const h=s.home;
 if(id==='window')h.windowOpen=!h.windowOpen;
 if(id==='laundry'){h.laundry=0;h.drying=60;}
 if(id==='collect')h.dryClothes=0;
 if(id==='makebed')h.bedMess=0;
 if(id==='blowdry')h.wetFur=0;
 if(id==='brush')brushed(s);
 if(id==='restock'){h.provisions=Math.min(100,h.provisions+6);for(const k of Object.keys(s.ingredients))s.ingredients[k]=Math.max(s.ingredients[k],BAKING_STOCK);}
 if(id==='store')for(const [m,n]of Object.entries(s.daily.dishes)){h.stored[m]=(h.stored[m]??0)+n;s.daily.dishes[m]=0;}
 if(id==='mail'){h.mailDay=s.day;const who=favorite(s,'friend')==='poppy'?'ป๊อปปี้':'ไมโล';h.mailText=`ถึงลาเต้ วันนี้อากาศดี อย่าลืมพักและหาอะไรกินนะ ว่างแล้วมาเจอกันที่สวน — ${who}`;}
 return true;
}
export function takeStored(s,id){if(!s.home.stored[id]||!(id in s.daily.dishes)||s.daily.dishes[id]>=100000)return false;s.home.stored[id]--;s.daily.dishes[id]++;return true;}
