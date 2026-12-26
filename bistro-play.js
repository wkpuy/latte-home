import {BISTRO} from './house-layout.js?v=look40';
import {NEIGHBORS} from './town-data.js?v=look40';
import {serving,tonight,fancies,eatOut} from './bistro-state.js?v=look40';
import {together} from './eatery-state.js?v=look40';
import {company,withWhom,someone} from './eatery-play.js?v=look40';
import {createBistro} from './bistro-scene.js?v=look40';
export function setupBistro(s,d,house,actor,{start,say,followTrip,menu}){
 const scene=createBistro(d,house,actor),{table:at}=BISTRO,beside={x:at.x+1.5,z:at.z};
 function dine({friend='',manual=true,reason=''}={}){if(!serving(s)){if(manual)say('บิสโทรยังไม่เปิด เปิดสิบเอ็ดโมงถึงสามทุ่มครึ่งนะ');return false;}
  const {main,sweet}=tonight(s.day),who=NEIGHBORS.find(n=>n.id===friend)?.name;return start({id:'eat-out',name:BISTRO.name,action:'ไปกินที่บิสโทร'+(who?'กับ'+who:''),anchor:{...BISTRO.anchor},look:{...BISTRO.look},mode:'Idle',emotion:'',duration:40,meal:main.id,sweet:sweet.id,reason,
   company:company(friend,beside,{x:at.x+.90,y:.31,z:at.z+.02,yaw:-Math.PI/2},'bistro'),validate:()=>serving(s)||s.minute<1320,complete(){eatOut(s,main.id);together(s,friend,main.name,BISTRO.name);return true;},message:'อิ่มมากเลย เชฟทำอร่อยที่สุด ♡'},manual);}
 const go=(friend='')=>{if(dine({friend})!==false)followTrip?.();};
 return {...scene,dine,go,ask:()=>withWhom(menu,BISTRO.name,go),auto(){if(!fancies(s))return false;const friend=someone(s),who=NEIGHBORS.find(n=>n.id===friend)?.name;return dine({friend,manual:false,reason:`วันนี้อยากกิน${tonight(s.day).main.name} ${who?'ชวน'+who:''}ไปบิสโทรดีกว่า`});}};
}
