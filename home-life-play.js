import {needsToilet,HOME_ACTIONS,THEMES,homeBlock,doHome,favorite,prefer} from './home-life-state.js?v=look42';
import {furLook,lazyEvening,neatMorning,ruffled} from './fur-state.js?v=look42';
import {FIXTURES,SPOTS,roomOf} from './house-layout.js?v=look42';
import {TOWN_PLACES} from './town-data.js?v=look42';
const market=TOWN_PLACES.find(p=>p.id==='market');
import {remember,HOBBIES} from './living-state.js?v=look42';
import {createHomeLifeScene} from './home-life-scene.js?v=look42';
export function setupHomeLife(s,d,house,actor,{start,say,save,bathe,relieve}){
 const scene=createHomeLifeScene(d,house,actor),$=id=>document.getElementById(id);
 $('decor-page').innerHTML='<label>ธีม <select id="home-theme"></select></label><label>รูปภาพ <select id="home-art-style"><option value="flower">ดอกไม้</option><option value="sun">ดวงอาทิตย์</option><option value="mountains">ภูเขา</option></select></label><div id="decor-colors"></div>';
 for(const [id,t]of Object.entries(THEMES))$('home-theme').add(new Option(t.name,id));$('home-theme').value=s.home.decor.theme;
 $('home-art-style').value=s.home.decor.artStyle;$('home-art-style').onchange=e=>{s.home.decor.artStyle=e.target.value;scene.applyDecor(s);save();};
 const names={wall:'ผนัง',floor:'พื้น',curtain:'ผ้าม่าน',bed:'ผ้าปูเตียง',rug:'พรม',art:'รูปภาพ'};
 for(const [id,name]of Object.entries(names)){const l=document.createElement('label');l.textContent=name;const input=document.createElement('input');input.type='color';input.id='decor-'+id;input.value=s.home.decor[id];input.oninput=()=>{s.home.decor[id]=input.value;scene.applyDecor(s);save();};l.append(input);$('decor-colors').append(l);}
 $('home-theme').onchange=e=>{const theme=e.target.value;s.home.decor={theme,artStyle:{warm:'sun',garden:'flower',bakery:'mountains'}[theme],...THEMES[theme]};$('home-art-style').value=s.home.decor.artStyle;for(const id of Object.keys(names))$('decor-'+id).value=s.home.decor[id];scene.applyDecor(s);save();};
 function act(id,manual=true){const a=HOME_ACTIONS.find(a=>a.id===id);if(!a)return false;const reason=homeBlock(s,id);if(reason){if(manual)say(reason);return false;}
  const f=FIXTURES.find(f=>f.id===a.where)??SPOTS[a.where],anchor=f?.anchor??(a.where==='garden'?{x:-1.3,z:4.5}:a.where==='market'?market.anchor:{x:-2.1,z:-3.25}),look=f?.look??(a.where==='garden'?{x:-1.3,z:5.1}:a.where==='market'?market:{x:-2.1,z:-4});
  return start({id:'home-'+id,fixtureId:f?.id,anchor:{...anchor},look:{...look},name:a.name,action:a.name,mode:'Idle',duration:a.duration,emotion:id==='nap'?'':'Happy',validate:()=>!homeBlock(s,id),effects:a.effect,reason:id==='blowdry'?'ขนยังเปียกอยู่เลย ไปเป่าให้แห้งดีกว่า':'',next:id==='blowdry'&&(manual||!lazyEvening(s.day))?()=>act('brush',manual):undefined,complete:()=>{const ok=doHome(s,id);if(ok){remember(s,'home',a.name+'เรียบร้อย',id);if(id==='mail')say(s.home.mailText);}return ok;}},manual);
 }
 function completed(task){const h=s.home,was=furLook(s).tangle;if(ruffled(s,task.id)&&was<.6&&furLook(s).tangle>=.6)queueMicrotask(()=>say('ขนหนูยุ่งฟูหมดแล้ว แปรงให้หน่อยได้ไหม'));if(task.id==='toilet')h.wc=s.day*1440+s.minute;if(task.id==='bed'){h.bedMess=1;h.laundry=Math.min(6,h.laundry+1);}if(task.id==='swim'||task.id==='sea-swim')h.wetFur=1;if(task.id==='sea-lie')h.wetFur=0;if(task.id==='shower'){h.wet=h.wetFur=1;h.laundry=Math.min(6,h.laundry+1);}if(task.neighborId)prefer(s,'friend',task.neighborId);if(task.id.startsWith('hobby-'))prefer(s,'hobby',task.id.slice(6));if(['sofa','bed','home-nap','home-mail','home-brush'].includes(task.id)||task.id.startsWith('hobby-'))prefer(s,'place',task.anchor.z>3?'garden':roomOf(task.anchor)?.id??'living');}
 function auto(){const h=s.minute/60;if(needsToilet(s)&&relieve?.())return true;if(s.energy<35)return false;if(s.home.wetFur>.3&&!s.home.mess.water)return act('blowdry',false);if(s.food<45&&s.home.provisions===0&&!homeBlock(s,'restock'))return act('restock',false);if(s.energy>45&&s.food>50&&s.social>25&&s.hygiene>40){const id=s.home.dryClothes?'collect':s.home.laundry>=2?'laundry':s.home.bedMess?'makebed':null;if(id&&!homeBlock(s,id))return act(id,false);
  // The post comes in the morning; in the evening she does her coat, as one brushes one's teeth.
  if(h>=9&&h<12&&!homeBlock(s,'mail'))return act('mail',false);if(h>=9.5&&h<12&&neatMorning(s.day)&&furLook(s).tangle>.4)return act('brush',false);if(h>=19.5&&h<21.5){if(!s.living.memories.some(e=>e.ref==='shower'&&e.day===s.day))return bathe('อาบน้ำก่อนนอนกัน');const care=['brush','ears'].filter(id=>id!=='brush'||!lazyEvening(s.day)).find(id=>!s.living.memories.some(e=>e.ref===id&&e.day===s.day));if(care)return act(care,false);}}return false;}
 scene.update(s,null,0,0);return {...scene,act,completed,auto};
}
