import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SHOTS,shotAt,swing,turn,garden,stepBack} from '../show-mode.js';
test('the show goes through every shot and starts again',()=>{const all=SHOTS.reduce((n,s)=>n+s.seconds,0),seen=new Set();for(let t=0;t<all;t+=1)seen.add(shotAt(t));assert.equal(seen.size,SHOTS.length);assert.equal(shotAt(all+1),shotAt(1));assert(SHOTS.some(s=>s.face)&&SHOTS.some(s=>s.wide),'มีทั้งใกล้และไกล');});
test('the camera turns to her face the short way round',()=>{assert(Math.abs(turn(3.1,-3.1)-(2*Math.PI-6.2))<1e-9);assert(Math.abs(turn(0,1)-1)<1e-9);for(let a=-9;a<9;a+=.7)for(let b=-9;b<9;b+=.7)assert(Math.abs(turn(a,b))<=Math.PI+1e-9);});
test('up close the camera stays on the side her face is on',()=>{for(const shot of SHOTS.filter(s=>s.distance<8)){assert(shot.front,shot.id);for(let t=0;t<200;t+=.5)assert(Math.abs(swing(t,shot))<Math.PI/2);}assert(SHOTS.some(s=>!s.front),'ช็อตไกลยังหมุนรอบเต็มวง');});
test('the shot of the sky is taken from the garden, never from behind the back wall',()=>{const sky=SHOTS.find(s=>s.id==='sky');assert(sky.open);for(let t=0;t<600;t++)assert(Math.cos(garden(t))>.8);});
test('her face is seen large, on a tablet and on a phone held upright, for a good part of the show',()=>{const faces=SHOTS.filter(s=>s.face),all=SHOTS.reduce((n,s)=>n+s.seconds,0);for(const s of faces)for(const aspect of [1.44,.56])assert(s.distance*stepBack(s,aspect)<=4,s.id);assert(faces.reduce((n,s)=>n+s.seconds,0)/all>.25);assert(stepBack(SHOTS.find(s=>s.wide),.56)>1.5);});
