import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initial,restore,syncClock,CLOCK_RATE} from '../room-state.js';
test('her clock runs four times faster than ours',()=>{const s=initial();const start=Date.UTC(2026,0,1,0,0,0);syncClock(s,start);const from=s.minute;syncClock(s,start+15*60000);assert.equal(CLOCK_RATE,4);assert.equal(Math.round(s.minute-from),60);});
// She wakes at 08:00, so her first midnight is the remaining 960 of her minutes away — four real hours, not six.
test('a day turns over on her midnight and clears the order board',()=>{const s=initial();const start=Date.UTC(2026,0,1,0,0,0);syncClock(s,start);const day=s.day;assert.equal(s.minute,480);s.ordersDone=['1-0'];syncClock(s,start+3.9*3600000);assert.equal(s.day,day);assert.deepEqual(s.ordersDone,['1-0']);syncClock(s,start+4.1*3600000);assert.equal(s.day,day+1);assert.deepEqual(s.ordersDone,[]);assert(s.minute<1440);});
test('a device clock that jumps backwards re-anchors instead of losing days',()=>{const s=initial();const start=Date.UTC(2026,0,1,12,0,0);syncClock(s,start);syncClock(s,start+7*3600000);const day=s.day,minute=s.minute;syncClock(s,start-86400000);assert.equal(s.day,day);assert.equal(s.minute,minute);assert(Number.isFinite(s.clockEpoch));});
test('the anchor survives a reload so her days pass while the tab is closed',()=>{const s=initial();const start=Date.UTC(2026,0,1,0,0,0);syncClock(s,start);const saved=JSON.stringify(s);const later=start+12*3600000;const back=restore(saved,later,{realTime:true});assert.equal(back.day,s.day+2);});
test('stopping time stops the clock, and closing the tab meanwhile does not let it slip',()=>{
 const at=1_700_000_000_000,s=initial(at);syncClock(s,at);syncClock(s,at+60000);const was=s.minute;assert(was>480);
 s.timeScale=0;for(let i=1;i<=30;i++)syncClock(s,at+60000+i*1000);assert(Math.abs(s.minute-was)<1e-6);
 const back=restore(JSON.stringify({...s,last:at+90000}),at+90000+3600000,{realTime:true});assert.equal(back.timeScale,0);assert(Math.abs(back.minute-was)<1e-6,String(back.minute));assert.equal(back.day,s.day);
 back.timeScale=1;syncClock(back,at+90000+3600000+60000);assert(Math.abs(back.minute-was-4)<1e-6);
});
