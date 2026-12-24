import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {upright} from '../picture.js';
const root=new URL('../',import.meta.url),files=readdirSync(root).filter(f=>f.endsWith('.js'));

test('a painted picture is turned the way a texture is read, row by row',()=>{
 const px=(...n)=>n.flatMap(v=>[v,v,v,255]);assert.deepEqual([...upright(new Uint8ClampedArray(px(1,2,3,4,5,6)),2,3)],px(5,6,3,4,1,2));});

test('no texture is left lying on a canvas, where a phone may wipe it before it is first shown',()=>{
 for(const f of files)assert.ok(!/new T\.CanvasTexture\(/.test(readFileSync(new URL(f,root),'utf8')),f);});

test('the light from all round is worked out again when a phone gives the graphics card back',()=>{
 assert.match(readFileSync(new URL('main.js',root),'utf8'),/addEventListener\('webglcontextrestored',lightFromAllRound\)/);});
