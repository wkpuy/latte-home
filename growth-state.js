import {remember,FRIEND_PREFS} from './living-state.js?v=look43';
import {MEALS,FISH,feel,learnt} from './daily-life-state.js?v=look43';
// How she grows up: by doing things over and over, not by being set tasks. Nothing here is a goal to reach.
export const SKILLS=[
 {id:'cook',name:'ทำอาหาร',icon:'🍳'},{id:'bake',name:'อบขนม',icon:'🧁'},{id:'garden',name:'ปลูกต้นไม้',icon:'🌱'},{id:'fish',name:'ตกปลา',icon:'🎣'},{id:'pet',name:'เลี้ยงน้องหมา',icon:'🐶'},
 {id:'read',name:'อ่านหนังสือ',icon:'📖'},{id:'draw',name:'วาดรูป',icon:'🎨'},{id:'exercise',name:'ออกกำลังกาย',icon:'🤸'},{id:'rope',name:'กระโดดเชือก',icon:'🪢'},{id:'ball',name:'เดาะบอล',icon:'⚽'},{id:'hula',name:'ฮูลาฮูป',icon:'⭕'},{id:'swim',name:'ว่ายน้ำ',icon:'🏊'},{id:'bike',name:'ปั่นจักรยาน',icon:'🚲'},{id:'tennis',name:'ตีเทนนิส',icon:'🎾'},{id:'badminton',name:'ตีแบด',icon:'🏸'},{id:'football',name:'เตะบอล',icon:'🥅'},{id:'drums',name:'ตีกลอง',icon:'🥁'},{id:'guitar',name:'เล่นกีตาร์',icon:'🎸'},{id:'violin',name:'สีไวโอลิน',icon:'🎻'},{id:'piano',name:'เล่นเปียโน',icon:'🎹'},{id:'sing',name:'ร้องเพลง',icon:'🎤'}
];
export const STAGES=[{at:1,name:'เพิ่งหัด'},{at:4,name:'เริ่มทำได้'},{at:10,name:'คล่องแล้ว'},{at:25,name:'เก่งมาก'},{at:60,name:'ชำนาญ'}];
// Cooking, baking and fishing were counted before there was a list, and still are where they were.
export function practised(s,id){const counted=s.living.practice[id]??0;return id==='cook'?Math.round(s.daily.cookingXP/3):id==='fish'?s.daily.fishingXP:id==='bake'?Math.round(s.bakedTotal/2):counted;}
export const stageFor=n=>STAGES.filter(g=>n>=g.at).length;   // 0: has never tried
export const skills=s=>SKILLS.map(k=>({...k,times:practised(s,k.id),stage:stageFor(practised(s,k.id))})).filter(k=>k.stage).sort((a,b)=>b.times-a.times);
// Which skill a thing she did belongs to
export function skillOf(task){const id=task.id;if(id==='counter')return task.recipe?'bake':'cook';if(id==='fishing')return 'fish';if(id==='swim'||id==='sea-swim')return 'swim';if(id==='bike')return 'bike';if(/^pet-(feed|love|brush|ball|walk|pad|vet)$/.test(id))return 'pet';if(id==='karaoke-sing')return 'sing';if(task.play)return task.play;if(id==='park-running')return 'exercise';if(['plant','harvest','water','weed','yard-mow'].includes(id)||id==='hobby-waterplants')return 'garden';if(/^move-(run|yoga|lift|bounce|rings|legs|waist|arms)$/.test(id))return 'exercise';return SKILLS.find(k=>id==='hobby-'+k.id||id==='move-'+k.id||id==='park-'+k.id)?.id??'';}
export function first(s,id,text){if(s.living.firsts.some(e=>e.id===id))return false;s.living.firsts.push({day:s.day,id,text});if(s.living.firsts.length>60)s.living.firsts.shift();return true;}
// Called once for every thing she finishes. Says what is new about it, if anything is.
export function grow(s,task){
 const id=skillOf(task),skill=SKILLS.find(k=>k.id===id),news=[];
 if(skill){
  if(!['cook','fish','bake'].includes(id))s.living.practice[id]=Math.min(100000,(s.living.practice[id]??0)+1);
  const n=practised(s,id),stage=stageFor(n),dishes=id==='cook'?learnt(n):[];
  if(dishes.length&&first(s,'menu-'+n,`ทำเมนูใหม่ได้อีก ${dishes.length} อย่าง`))news.push(`ทำอาหารเก่งขึ้นแล้ว! มีเมนูใหม่ ${dishes.slice(0,3).map(m=>m.name).join(' · ')}`);
  if(n===1&&first(s,'try-'+id,`ลอง${skill.name}ครั้งแรก`))news.push(`ลอง${skill.name}ครั้งแรกเลยนะเนี่ย`);
  else if(stage>=3&&first(s,`stage-${id}-${stage}`,`${skill.name}${STAGES[stage-1].name}`)){news.push(`ทำบ่อยจน${skill.name}${STAGES[stage-1].name}`);feel(s,'happy',`ภูมิใจที่${skill.name}${STAGES[stage-1].name}`);remember(s,'grow',`${skill.name}${STAGES[stage-1].name}`,id);}
 }
 const meal=task.id==='counter'&&!task.recipe&&MEALS.find(m=>m.id===task.meal);if(meal)first(s,'meal-'+meal.id,`ทำ${meal.name}เป็น`);
 const fish=task.id==='catch-celebrate'&&FISH.find(f=>f.id===task.fish?.id);if(fish)first(s,'fish-'+fish.id,`ตก${fish.name}ได้`);
 const friend=FRIEND_PREFS[task.neighborId];if(friend)first(s,'friend-'+task.neighborId,`รู้จักกับ${friend.name}`);
 return news[0]??'';
}
// Things go wrong while one is learning, and hardly ever afterwards.
export const slips=(s,id,random=Math.random)=>random()<.5*Math.exp(-practised(s,id)/7);
