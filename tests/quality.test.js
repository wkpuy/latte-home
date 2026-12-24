import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGovernor,stepsFrom,STEPS} from '../quality.js';
// `cost` says how long a frame takes at a given sharpness.
const run=(g,cost,frames)=>{const got=[];let t=0;for(let i=0;i<frames;i++){t+=cost(g.ratio);const r=g.feed(t);if(r!==null)got.push(r);}return got;};
test('a screen that keeps up is never made softer',()=>{const g=createGovernor();assert.deepEqual(run(g,()=>16.7,2000),[]);assert.equal(g.ratio,STEPS[0]);});
test('a slow one steps down until it keeps up, and stays there',()=>{const g=createGovernor();assert.deepEqual(run(g,r=>22*r,2000),[1.25]);assert.deepEqual(run(g,()=>9,2000),[]);assert.equal(g.ratio,1.25);});
test('a very slow one stops at the last step',()=>{const g=createGovernor();assert.deepEqual(run(g,r=>60*r,4000),STEPS.slice(1));assert.equal(g.ratio,STEPS.at(-1));});
test('a tablet held at thirty frames gets its sharpness back, because losing it bought nothing',()=>{const g=createGovernor();assert.deepEqual(run(g,()=>33.3,4000),[1.25,1.5]);assert.equal(g.ratio,1.5);});
test('one long pause, as when the tab was away, says nothing about speed',()=>{const g=createGovernor();let t=0;for(let i=0;i<3000;i++){t+=i%100?16.7:4000;assert.equal(g.feed(t),null);}});
test('it starts from what the screen really has, so no step is spent on nothing',()=>{assert.deepEqual(stepsFrom(2),STEPS);assert.deepEqual(stepsFrom(1),[1,.8]);assert.deepEqual(stepsFrom(undefined),[1,.8]);});
