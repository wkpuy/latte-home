import {KINDS,kindOf,kindName,BREEDS} from './dog-breeds.js?v=look42';
// Her dogs from day to day: what they need, how they grow up and grow old, and what is kept of those who are gone.
// Numbers only. One of her days is six real hours.
export const MOST=3;
// Days in the house: grown up, no longer young, and about how long one stays. Which of them stays a little longer is in its number.
export const GROWN=32,OLDER=160,SPAN=240;
export const GOODS=[
 {id:'bed-oat',kind:'bed',name:'เบาะข้าวโอ๊ต'},{id:'bed-berry',kind:'bed',name:'เบาะโดนัทเบอร์รี่'},{id:'bed-sage',kind:'bed',name:'เบาะใบไม้'},
 {id:'kennel-cedar',kind:'kennel',name:'บ้านไม้หลังคาแดง'},{id:'kennel-mint',kind:'kennel',name:'บ้านไม้สีมินต์'},
 {id:'feeder',kind:'feeder',name:'เครื่องให้อาหารอัตโนมัติ'},{id:'toy-rope',kind:'toy',name:'เชือกดึงเล่น'},{id:'toy-duck',kind:'toy',name:'ตุ๊กตาเป็ด'},
 {id:'collar-red',kind:'collar',name:'ปลอกคอแดง'},{id:'collar-blue',kind:'collar',name:'ปลอกคอน้ำเงิน'},{id:'collar-bell',kind:'collar',name:'ปลอกคอกระดิ่ง'},{id:'collar-flower',kind:'collar',name:'ปลอกคอดอกไม้'},
 {id:'scarf-red',kind:'scarf',name:'ผ้าพันคอลายสก็อต'},{id:'scarf-star',kind:'scarf',name:'ผ้าพันคอดาว'},{id:'scarf-sage',kind:'scarf',name:'ผ้าพันคอใบไม้'},{id:'bow-pink',kind:'scarf',name:'โบชมพู'}];
export const GOOD_KIND={bed:'ที่นอน',kennel:'บ้านหมาในสวน',feeder:'อาหาร',toy:'ของเล่น',collar:'ปลอกคอ',scarf:'ผ้าพันคอและโบ'};
// What comes home together with the first puppy.
const BASIC=['bed-oat'];
export const ILLS={tummy:{name:'ท้องเสีย',say:'ท้องร้องจ๊อก ๆ ไม่ยอมกินข้าวเลย'},cough:{name:'เป็นหวัด',say:'จามฟุดฟิด ตัวรุม ๆ'}};
export const SERVICES={check:{name:'ให้หมอตรวจ',icon:'🩺',seconds:24},bath:{name:'อาบน้ำ',icon:'🛁',seconds:28},trim:{name:'ตัดขน',icon:'✂️',seconds:26},nails:{name:'ตัดเล็บ',icon:'💅',seconds:22}};
export const NAMES=['โมจิ','ถั่วแดง','คุกกี้','ปุยนุ่น','ข้าวตัง','ลูกชิ้น','บราวนี่','ไข่ตุ๋น','มะพร้าว','เต้าหู้','ทองม้วน','วาฟเฟิล','กล้วยแขก','สำลี','ขนมครก','เฉาก๊วย'];
const clamp=(n,lo=0,hi=100)=>Math.max(lo,Math.min(hi,n)),num=(n,d,lo=0,hi=100)=>Number.isFinite(n)?clamp(n,lo,hi):d;
export const nowOf=s=>s.day+s.minute/1440;
export const initialPets=()=>({dogs:[],gone:[],own:[],bed:'bed-oat',kennel:'',inKennel:0,bowl:0,hopper:0,pad:0,seen:0,serial:0,fed:0,walked:0,shopped:0,wished:0,vet:0});
const has=id=>GOODS.some(g=>g.id===id),kindOfGood=id=>GOODS.find(g=>g.id===id)?.kind;
export const cleanName=t=>String(t??'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,16);
function restoreDog(v){if(!v||!kindOf(v.kind)||!Number.isInteger(v.id)||v.id<1)return null;
 return {id:v.id,kind:v.kind,name:cleanName(v.name)||'น้องหมา',age:num(v.age,0,0,1000),food:num(v.food,70),joy:num(v.joy,70),energy:num(v.energy,80),clean:num(v.clean,90),coat:num(v.coat,0,0,400),nails:num(v.nails,0,0,400),bladder:num(v.bladder,0,0,1.5),love:num(v.love,10),ill:ILLS[v.ill]?v.ill:'',collar:kindOfGood(v.collar)==='collar'?v.collar:'',scarf:kindOfGood(v.scarf)==='scarf'?v.scarf:'',told:num(v.told,0,0,1e6),brushed:num(v.brushed,0,0,1e6)};}
export function restorePets(v){const p=initialPets();if(!v||typeof v!=='object')return p;
 const seen=new Set();for(const raw of Array.isArray(v.dogs)?v.dogs:[]){const d=restoreDog(raw);if(d&&!seen.has(d.id)&&p.dogs.length<MOST){seen.add(d.id);p.dogs.push(d);}}
 p.gone=(Array.isArray(v.gone)?v.gone:[]).filter(g=>g&&kindOf(g.kind)&&Number.isFinite(g.day)).slice(-8).map(g=>({name:cleanName(g.name)||'น้องหมา',kind:g.kind,day:Math.floor(g.day),days:Math.floor(num(g.days,1,0,1000))}));
 p.own=Array.isArray(v.own)?[...new Set(v.own)].filter(has):[];if(kindOfGood(v.bed)==='bed')p.bed=v.bed;if(kindOfGood(v.kennel)==='kennel'&&p.own.includes(v.kennel))p.kennel=v.kennel;
 if(p.kennel&&p.dogs.some(d=>d.id===v.inKennel))p.inKennel=v.inKennel;p.bowl=Math.floor(num(v.bowl,0,0,MOST));p.hopper=Math.floor(num(v.hopper,0,0,HOPPER));p.pad=num(v.pad,0,0,1);
 for(const k of ['seen','fed','walked','shopped','wished','vet'])p[k]=num(v[k],0,0,1e7);p.serial=Math.floor(Math.max(num(v.serial,0,0,1e6),...p.dogs.map(d=>d.id),0));return p;}
export const pets=s=>s.home.pets,dogOf=(s,id)=>pets(s).dogs.find(d=>d.id===id)??null;
// ---- how old
const ease=x=>x*x*(3-2*x);
export const grownOf=age=>{const k=clamp(age/GROWN,0,1);return Math.round((.18+.82*(1-(1-k)**1.5))*24)/24;};
export const oldOf=age=>Math.round(clamp((age-OLDER)/55,0,1)*6)/6;
export const spanOf=d=>SPAN+(d.id*7)%24;
export const stageOf=age=>age<10?'ลูกหมา':age<GROWN?'วัยซน':age<OLDER?'โตเต็มวัย':'หมาแก่';
// As a dog's age is told: it came at two months, is a year old when it is grown, and about thirteen at the end.
export function ageText(age){const AT=[[0,2],[GROWN,12],[OLDER,96],[SPAN,156]];let m=2;for(let i=1;i<AT.length;i++){const [a,x]=AT[i-1],[b,y]=AT[i];if(age<=b||i===AT.length-1){m=x+(y-x)*(age-a)/(b-a);break;}}m=Math.floor(m);return m<12?`${m} เดือน`:m%12&&m<36?`${Math.floor(m/12)} ขวบ ${m%12} เดือน`:`${Math.floor(m/12)} ขวบ`;}
export const longCoat=d=>{const k=kindOf(d.kind);return k.breed==='dachshund'&&k.style==='smooth'?0:clamp((d.coat-9)/9,0,1);};
// ---- what passes with time
const PER_DAY={food:150,joy:62,clean:10},AWAY=.25;
export function advancePets(s,asleep=()=>false,random=Math.random){
 const p=pets(s),now=nowOf(s);if(!p)return;const d=now-p.seen;if(!(p.seen>0)||d<0){p.seen=now;return;}if(d<1/1440)return;p.seen=now;
 // While nobody looked, she kept them fed and clean; and one night older is as much as they get, however long it was.
 const away=d>AWAY,aged=Math.min(d,4),h=Math.min(d,AWAY);
 for(const o of p.dogs){o.age+=aged;o.coat+=aged;o.nails+=aged;const quiet=asleep(o.id);
  o.food=clamp(o.food-PER_DAY.food*h*(quiet?.35:1));o.joy=clamp(o.joy-PER_DAY.joy*h*(quiet?.3:1));o.clean=clamp(o.clean-PER_DAY.clean*aged);o.energy=clamp(o.energy+(quiet?260:-85)*h);o.bladder=Math.min(1.4,o.bladder+h*(o.age<12?5.5:3.6)*(quiet?.3:1));
  if(away){for(const k of ['food','joy','energy'])o[k]=Math.max(o[k],58);o.clean=Math.max(o.clean,45);o.bladder=Math.min(o.bladder,.6);o.coat=Math.min(o.coat,20);o.nails=Math.min(o.nails,17);}
  if(!o.ill&&o.age>2&&random()<h*.035*(o.clean<25?2:1))o.ill=random()<.5?'tummy':'cough';}
 if(away&&p.dogs.length){p.pad=Math.max(p.pad,.4);if(p.own.includes('feeder'))p.hopper=Math.max(p.hopper,4);}
 // The machine fills the bowl by itself, morning and evening.
 if(p.own.includes('feeder')&&p.hopper>0&&p.dogs.length){const slot=Math.floor(s.day*2+(s.minute>=1020?1:s.minute>=420?0:-1));if(slot>p.fed){p.fed=slot;if(p.bowl<p.dogs.length){p.bowl=p.dogs.length;p.hopper--;p.dropped=now;}}}
}
export const HOPPER=12;
export function fillBowl(s){const p=pets(s);p.bowl=Math.max(p.bowl,p.dogs.length);return true;}
export function fillHopper(s){pets(s).hopper=HOPPER;return true;}
export const hungry=d=>d.food<56&&d.ill!=='tummy'||d.food<30;
export function eats(s,d){const p=pets(s);if(p.bowl<1)return false;p.bowl--;d.food=clamp(d.food+62);d.joy=clamp(d.joy+6);d.bladder=Math.min(1.4,d.bladder+.35);return true;}
// The little ones do not always get there in time, and nobody uses a pad that is full.
export const missChance=(s,d)=>Math.min(.8,.04+.38*Math.max(0,1-d.age/12)+(pets(s).pad>=1?.45:0));
export function relieved(s,d,onPad){d.bladder=0;if(onPad)pets(s).pad=Math.min(1,pets(s).pad+.21);}
export function newPad(s){pets(s).pad=0;return true;}
const love=(d,n)=>{d.love=clamp(d.love+n);};
export function stroked(d){d.joy=clamp(d.joy+18);love(d,2);return true;}
export function played(d){d.joy=clamp(d.joy+34);d.energy=clamp(d.energy-14);love(d,3);return true;}
export function combed(s,d){d.brushed=nowOf(s);d.clean=clamp(d.clean+9);d.joy=clamp(d.joy+10);love(d,2);return true;}
export function walked(s,d){d.joy=clamp(d.joy+38);d.energy=clamp(d.energy-18);d.bladder=0;d.clean=clamp(d.clean-4);love(d,3);pets(s).walked=s.day;return true;}
export function served(s,d,what){if(what==='check'){d.ill='';d.joy=clamp(d.joy+4);}if(what==='bath')d.clean=100;if(what==='trim'){d.coat=0;d.brushed=nowOf(s);d.clean=clamp(d.clean+15);}if(what==='nails')d.nails=0;pets(s).vet=nowOf(s);return true;}
// What the clinic is wanted for, most pressing first; '' when there is nothing.
export function needsVet(d){return d.ill?'check':d.clean<28?'bath':longCoat(d)>=.95?'trim':d.nails>16?'nails':'';}
export const vetOpen=s=>s.minute>=480&&s.minute<1260;
// ---- coming and going
export const freeName=(s,random=Math.random)=>{const used=new Set([...pets(s).dogs,...pets(s).gone].map(d=>d.name)),left=NAMES.filter(n=>!used.has(n)),list=left.length?left:NAMES;return list[Math.floor(random()*list.length)];};
export function adopt(s,kind,name){const p=pets(s);if(p.dogs.length>=MOST||!kindOf(kind))return null;for(const id of BASIC)if(!p.own.includes(id))p.own.push(id);
 const d=restoreDog({id:++p.serial,kind,name:cleanName(name)||freeName(s),age:0,food:62,joy:80,energy:85,clean:96,coat:0,nails:0,bladder:.2,love:12});p.dogs.push(d);p.bowl=Math.max(p.bowl,1);p.seen=nowOf(s);return d;}
export const hasGood=(s,id)=>pets(s).own.includes(id);
export function takeGood(s,id){const p=pets(s);if(!has(id)||p.own.includes(id))return false;p.own.push(id);p.shopped=s.day;const kind=kindOfGood(id);
 if(kind==='bed')p.bed=id;if(kind==='kennel')p.kennel=id;if(kind==='feeder')p.hopper=HOPPER;if(kind==='collar'||kind==='scarf'){const bare=p.dogs.find(d=>!d[kind]);if(bare)bare[kind]=id;}return true;}
// Only of old age, only while she is with it, and not before it has been said a day ahead.
export const failing=d=>d.age>=spanOf(d)-3;
export const parting=(s,d)=>d.age>=spanOf(d)&&d.told>0&&nowOf(s)-d.told>=1;
export function goodbye(s,d){const p=pets(s);p.dogs=p.dogs.filter(o=>o!==d);if(p.inKennel===d.id)p.inKennel=0;p.gone.push({name:d.name,kind:d.kind,day:s.day,days:Math.round(d.age)});if(p.gone.length>8)p.gone.shift();return true;}
// ---- what she sets about by herself; `kind` names it and `dog` is whom it is for
const light=s=>s.minute>=390&&s.minute<1290;
export function wantsPet(s,{rain=false,random=Math.random}={}){
 const p=pets(s),now=nowOf(s);
 if(!p.dogs.length){if(p.gone.length||s.minute<600||s.minute>1080||s.day<2||s.energy<40)return null;
  // She goes to look at the puppies; if nobody helps her choose, two days later she chooses one herself.
  if(!p.wished)return random()<.3?{kind:'look'}:null;return s.day-p.wished>=2&&random()<.5?{kind:'choose'}:null;}
 const bye=p.dogs.find(d=>parting(s,d));if(bye&&light(s))return {kind:'bye',dog:bye};
 const tell=p.dogs.find(d=>failing(d)&&!d.told);if(tell)return {kind:'tell',dog:tell};
 if(!light(s))return null;
 if(p.bowl<1&&p.dogs.some(d=>d.food<62))return {kind:'feed'};
 if(p.own.includes('feeder')&&p.hopper<2)return {kind:'fill'};
 if(p.pad>=.8)return {kind:'pad'};
 if(vetOpen(s)&&s.minute<1140&&!rain&&s.energy>30){const ill=p.dogs.find(d=>d.ill);if(ill)return {kind:'vet',dog:ill,what:'check'};const d=p.dogs.find(needsVet);if(d&&now-p.vet>1.5&&s.minute>=600)return {kind:'vet',dog:d,what:needsVet(d)};}
 const h=s.minute/60,fit=[...p.dogs].filter(d=>!d.ill).sort((a,b)=>a.joy-b.joy)[0];if(!fit||s.energy<35)return null;
 if(!rain&&p.walked!==s.day&&(h>=7&&h<9.5||h>=16&&h<18.4))return {kind:'walk',dog:fit};
 if(fit.joy<45)return !rain&&h>=8&&h<18.4&&fit.age<OLDER+40&&random()<.6?{kind:'ball',dog:fit}:{kind:'love',dog:fit};
 // And now and then for no reason at all.
 if(fit.joy<88&&random()<.10)return !rain&&h>=8&&h<18.4&&fit.age<OLDER+40&&random()<.4?{kind:'ball',dog:fit}:{kind:'love',dog:fit};
 const shaggy=p.dogs.find(d=>now-d.brushed>2.5&&kindOf(d.kind).style!=='smooth');if(shaggy&&h>=18.4&&h<21&&random()<.5)return {kind:'brush',dog:shaggy};
 if(!rain&&s.day-p.shopped>=6&&h>=13&&h<17&&random()<.25){const left=GOODS.filter(g=>!p.own.includes(g.id));if(left.length)return {kind:'shop',good:left[Math.floor(random()*left.length)].id};}
 return null;}
export {KINDS,kindOf,kindName,BREEDS,ease as smooth};
