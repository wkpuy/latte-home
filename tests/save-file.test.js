import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {packSave,openSave,bothAlbums,fileName} from '../save-file.js';
import {initial,restore} from '../room-state.js';
const picture=(ref,day,date,c='AAAA')=>({image:'data:image/jpeg;base64,'+c,text:'รูป',ref,day,date});
test('what is put in a file comes out of it as it was',()=>{
 const s=initial(1e12);s.day=s.clockDay=41;s.owned=['clothes:sage'];s.home.fair.dolls=['bear'];s.produce.carrot=7;
 const got=openSave(packSave(s,JSON.stringify([picture('swim',3,'2026-12-01')]),1e12));
 assert.equal(got.error,undefined);assert.equal(got.day,41);assert.equal(got.pictures,1);assert.equal(got.saved,1e12);
 const back=restore(JSON.stringify(got.state),1e12);assert.equal(back.produce.carrot,7);assert.deepEqual(back.home.fair.dolls,['bear']);assert.equal(back.day,41);
});
test('anything else is refused, and says so',()=>{
 for(const t of ['','{','[]','null','{"version":4}',JSON.stringify({kind:'latte-little-home',format:1,state:[]}),JSON.stringify({kind:'latte-little-home',format:1,state:{version:'4'}})])assert.match(openSave(t).error,/ไม่ใช่เซฟ/);
 assert.match(openSave(JSON.stringify({kind:'latte-little-home',format:2,state:{version:4}})).error,/ใหม่กว่า/);
});
test('a picture that is no picture stays outside',()=>{
 const s=initial(1e12),bad={...picture('swim',3,'2026-12-01'),image:'javascript:alert(1)'};
 assert.equal(openSave(JSON.stringify({kind:'latte-little-home',format:1,saved:1,state:s,album:[bad]})).pictures,0);
});
test('the pictures of both are kept, the newest when there are too many',()=>{
 const a=Array.from({length:30},(_,i)=>picture('swim',i,'2026-12-'+String(i%28+1).padStart(2,'0'),'A'+String.fromCharCode(65+i%26)+i)),b=[a[0],picture('bike',2,'2027-01-01','ZZ')];
 const all=bothAlbums(a,b);assert.equal(all.length,31);assert.equal(all.at(-1).ref,'bike');assert.equal(bothAlbums(a,a.map(p=>({...p,image:p.image+'Q'}))).length,36);
});
test('the name of the file says when, and the page is in the house, not on the screen',()=>{
 assert.equal(fileName(new Date(2026,11,5)),'latte-home-2026-12-05.json');const html=readFileSync('index.html','utf8');
 assert.ok(html.indexOf('id="go-save"')>html.indexOf('id="home-page"'));
 // nothing is written after another life has been put in this one's place
 assert.match(readFileSync('home-game.js','utf8'),/function save\(\)\{if\(moving\)return;/);
});
