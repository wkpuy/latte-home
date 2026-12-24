import {test} from 'node:test';
import assert from 'node:assert/strict';
import {weatherFor,skyMood,sunPhase} from '../weather-state.js';
test('weather cycles predictably by day and keeps the three visual states',()=>{assert.equal(weatherFor(1).id,'clear');assert.equal(weatherFor(3).id,'cloudy');assert.equal(weatherFor(5).id,'rain');assert(weatherFor(5).rain&&weatherFor(3).cloud);});
test('sun and moon phases follow the day clock',()=>{assert(sunPhase(12*60).daylight>0.9);assert(sunPhase(2*60).daylight===0);assert.notEqual(sunPhase(12*60).angle,sunPhase(0).angle);});
test('the sky changes by degrees: rain comes and goes, and the ground takes the morning to dry',()=>{
 const days=Array.from({length:200},(_,i)=>i+2),id=d=>weatherFor(d).id,rainy=days.find(d=>id(d)==='rain'&&id(d-1)!=='rain'),after=days.find(d=>id(d)==='clear'&&id(d-1)==='rain');
 for(const d of days)for(let m=0;m<1440;m+=10){const a=skyMood(m,d),b=skyMood(m+10,d);for(const k of ['cover','rain','wet']){assert(a[k]>=0&&a[k]<=1,`${k} ${d} ${m}`);assert(Math.abs(a[k]-b[k])<.45,`${k} jumps on day ${d} at ${m}`);}if(id(d)!=='rain'&&m>60)assert.equal(a.rain,0);}
 for(const d of days){const a=skyMood(1440,d),b=skyMood(0,d+1);for(const k of ['cover','rain','wet'])assert(Math.abs(a[k]-b[k])<.3,`${k} jumps at midnight after day ${d}: ${a[k]} to ${b[k]}`);}
 const through=[];for(let m=120;m<1440;m+=10)through.push(skyMood(m,rainy).rain);assert(Math.min(...through)>0&&Math.max(...through)-Math.min(...through)>.2);
 assert(skyMood(90,after).wet>.8);assert(skyMood(900,after).wet===0);
});
