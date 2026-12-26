import {remember} from './living-state.js?v=look39';
// The picture house in town: another film every day, and what each of them does to her face. None of these films exists.
export const HOURS=[660,1350],FILMS=[
 {id:'duck',name:'เป็ดน้อยยอดเชฟ',kind:'ตลก',emoji:'🦆',ink:'#ffe08a',feel:[[0,'Happy','ไฟดับแล้ว หนังจะเริ่มแล้ว'],[7,'Laugh','เป็ดทำแป้งหกใส่หัวตัวเอง'],[15,'Perk','เอ๊ะ ในหม้อนั่นอะไร'],[21,'Laugh','หม้อเดินได้! ขำจนป๊อปคอร์นหก'],[32,'Cheer','เป็ดทำสำเร็จแล้ว เย้!']],after:['laugh','หนังเป็ดยอดเชฟตลกมาก ขำจนปวดท้อง']},
 {id:'moon',name:'แมวจรตะลุยดวงจันทร์',kind:'ผจญภัย',emoji:'🚀',ink:'#a9d3ff',feel:[[0,'Happy','ไฟดับแล้ว หนังจะเริ่มแล้ว'],[7,'Wide','จรวดกำลังขึ้นแล้ว'],[15,'Fascinated','ดาวเต็มจอเลย'],[23,'Wide','อุกกาบาตมา! หลบเร็ว'],[32,'Cheer','ถึงดวงจันทร์แล้ว!']],after:['fascinated','หนังแมวไปดวงจันทร์สนุกมาก อยากไปบ้างจัง']},
 {id:'ghost',name:'ผีน้อยขี้อาย',kind:'น่ากลัวนิดหน่อย',emoji:'👻',ink:'#d9c8ff',feel:[[0,'Perk','ทำไมมืดจัง'],[7,'Wide','มีอะไรอยู่หลังประตู'],[14,'Wide','แฮ่! ตกใจหมดเลย'],[21,'Shy','ที่แท้ผีน้อยก็แค่ขี้อาย'],[31,'Love','ผีน้อยมีเพื่อนแล้ว']],after:['love','ผีน้อยในหนังน่ารักจัง ไม่น่ากลัวเลยสักนิด']},
 {id:'snow',name:'จดหมายถึงตุ๊กตาหิมะ',kind:'ซึ้ง',emoji:'⛄',ink:'#e3f1ff',feel:[[0,'Happy','ไฟดับแล้ว หนังจะเริ่มแล้ว'],[8,'Love','เขาเป็นเพื่อนรักกันเลย'],[17,'Sad','แดดออกแล้ว ตุ๊กตาหิมะจะละลาย'],[25,'Cry','ฮือ อย่าเพิ่งไปนะ'],[35,'Love','ปีหน้าเขากลับมาหากันด้วย']],after:['sad','ตอนจบหนังซึ้งมาก น้ำตายังไม่แห้งเลย']},
 {id:'bunny',name:'รักแรกที่สวนแครอท',kind:'รัก',emoji:'💕',ink:'#ffc9d6',feel:[[0,'Happy','ไฟดับแล้ว หนังจะเริ่มแล้ว'],[8,'Shy','เขาแอบมองกันด้วย'],[17,'Perk','จะบอกรักไหมนะ'],[25,'Love','บอกแล้ว! เขินแทนเลย'],[35,'Love','จบแบบนี้แหละดีที่สุด']],after:['love','หนังรักเรื่องนี้หวานจนต้องอมยิ้ม']}];
export const TICKET=6.5,SHOW=46;
export const playing=day=>FILMS[((day-1)%FILMS.length+FILMS.length)%FILMS.length];
export const showing=s=>s.minute>=HOURS[0]&&s.minute<HOURS[1];
export const feelAt=(film,t)=>film.feel.findLast(([from])=>t>=from)??film.feel[0];
export function seenFilm(s,film,friend=''){s.food=Math.min(100,s.food+10);remember(s,'cinema',`ดูหนังเรื่อง${film.name}${friend?'กับ'+friend:''}`,'cinema');return true;}
// In the evening, or when it rains and there is nothing to do out of doors; never two days running.
export function wantsCinema(s,wet,random=Math.random){if(!showing(s)||s.minute>1270||s.energy<35||s.food<35||s.home.health?.ill||s.living.memories.some(e=>e.kind==='cinema'&&s.day-e.day<3))return false;const evening=s.minute>1020;return random()<(wet?.4:evening?.3:.05);}
