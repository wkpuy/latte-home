import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initial,restore} from '../room-state.js';
import {prefer,favorite,advanceHome} from '../home-life-state.js';
import {remember,recentCount,pickFresh} from '../living-state.js';
test('a new liking takes hold faster than an established one grows',()=>{const s=initial();prefer(s,'hobby','read');assert.equal(s.home.preferences.hobby.read,2);for(let i=0;i<3;i++)prefer(s,'hobby','read');assert.equal(s.home.preferences.hobby.read,7,'2 → 4 → 6 แล้วค่อยทีละ 1');});
test('a taste she stops indulging fades, and nothing stays her favourite forever',()=>{const s=initial();for(let i=0;i<3;i++)prefer(s,'meal','toast');prefer(s,'meal','porridge');assert.equal(favorite(s,'meal'),'toast');
 advanceHome(s,1440);assert(s.home.preferences.meal.toast<6&&s.home.preferences.meal.toast>1,'ขนมปังจางลงแต่ยังอยู่');assert.equal(s.home.preferences.meal.porridge,undefined,'ความชอบที่เหลือน้อยกว่า 1 ถูกลบทิ้ง');
 const r=restore(JSON.stringify(s),s.last);assert.equal(r.home.preferences.meal.toast,s.home.preferences.meal.toast,'เศษทศนิยมรอดการ reload');
 for(let i=0;i<4;i++)prefer(s,'meal','porridge');assert.equal(favorite(s,'meal'),'porridge','ของใหม่แซงของเก่าที่ไม่ได้ทำแล้วได้');
 advanceHome(s,5000);assert.deepEqual(s.home.preferences.meal,{});});
test('what she just did a lot of gets picked less often',()=>{const s=initial();s.day=4;for(let i=0;i<3;i++){s.minute=100+i*200;remember(s,'hobby','ได้อ่านหนังสือ','read');}
 assert.equal(recentCount(s,'read'),3);assert.equal(recentCount(s,'draw'),0);
 const options=[{id:'read'},{id:'draw'}];
 assert.equal(pickFresh(s,options,.01).id,'read','ยังมีโอกาสเลือกของเดิมอยู่บ้าง');
 for(const roll of [.3,.5,.99])assert.equal(pickFresh(s,options,roll).id,'draw','แต่ส่วนใหญ่ไปทางที่ไม่ได้ทำมานาน');
 assert.equal(pickFresh(s,[],.5),null);});
