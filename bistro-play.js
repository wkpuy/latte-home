import {BISTRO} from './house-layout.js?v=look32';
import {serving,tonight,fancies,eatOut} from './bistro-state.js?v=look32';
import {createBistro} from './bistro-scene.js?v=look32';
export function setupBistro(s,d,house,actor,{start,say,followTrip}){
 const scene=createBistro(d,house,actor);
 function dine(manual=true,reason=''){if(!serving(s)){if(manual)say('บิสโทรยังไม่เปิด เปิดสิบเอ็ดโมงถึงสามทุ่มครึ่งนะ');return false;}
  const {main,sweet}=tonight(s.day);return start({id:'eat-out',name:BISTRO.name,action:'ไปกินที่บิสโทร',anchor:{...BISTRO.anchor},look:{...BISTRO.look},mode:'Idle',emotion:'',duration:40,meal:main.id,sweet:sweet.id,reason,validate:()=>serving(s)||s.minute<1320,complete:()=>eatOut(s,main.id),message:'อิ่มมากเลย เชฟทำอร่อยที่สุด ♡'},manual);}
 return {...scene,dine,go(){if(dine()!==false)followTrip?.();},auto:()=>fancies(s)&&dine(false,`วันนี้อยากกิน${tonight(s.day).main.name} ไปบิสโทรดีกว่า`)};
}
