// The music of the house: a small music box over soft chords. Nobody wrote these tunes down; each one is made up as it
// begins, from chords that sit well together, and after a minute or so it stops and leaves the birds to it.
const CHORDS={I:[0,4,7,11],ii:[2,5,9,12],iii:[4,7,11,14],IV:[5,9,12,16],V:[7,12,14,17],vi:[9,12,16,19]};
export const ROADS=[['I','vi','ii','V'],['IV','iii','ii','I'],['I','iii','IV','V'],['vi','IV','I','V'],['IV','V','iii','vi']];
const FIVE=[0,2,4,7,9,12,14,16,19,21];                       // the five notes that never quarrel with any of the chords
export const BARS=16;
// By day it is lively, in the evening it slows down, and at night it is a lullaby.
export function moodOf(hour,wet=0){const night=hour>=20.5||hour<6,evening=hour>=17;return {beat:60/((night?56:evening?70:84)-wet*8),notes:night?.45:evening?.62:.8,low:night?-5:evening?-2:0,soft:night?.7:1};}
export function newTune(random=Math.random){
 const pick=l=>l[Math.floor(random()*l.length)],a=pick(ROADS),b=pick(ROADS.filter(r=>r!==a)),shape=()=>Array.from({length:8},(_,i)=>({on:i===0||random()<(i%2?.42:.74),step:Math.floor(random()*5)-2}));
 return {key:pick([-3,-1,0,2,4]),road:[...a,...b,...a,...b],figures:[shape(),shape()],start:3+Math.floor(random()*3)};}
// One bar: notes as {at (beats), semi, len (beats), vol, kind}. The same figure comes back in every other bar, as a tune should.
export function bar(tune,n,mood){
 const last=n%BARS===BARS-1,chord=CHORDS[last?'I':tune.road[n%tune.road.length]],out=[{at:0,semi:chord[0]-24,len:3.6,vol:.34,kind:'bass'}];
 for(const c of chord)out.push({at:0,semi:c-12,len:4,vol:.085,kind:'pad'});
 if(last){out.push({at:0,semi:12,len:4,vol:.3,kind:'bell'},{at:.5,semi:16,len:4,vol:.2,kind:'bell'});return out;}
 for(let i=0;i<4;i++)if(i!==0||n%2)out.push({at:i+.5,semi:chord[(i+n)%4],len:1.2,vol:.10,kind:'bell'});
 if(n%8<1&&n)return out;                                      // a breath between the two halves
 const figure=tune.figures[n%4===3?1:0];let k=tune.start+(n%4===2?1:0);
 for(let i=0;i<8;i++){const f=figure[i];k=Math.max(1,Math.min(FIVE.length-1,k+f.step));if(!f.on||i&&i%2&&mood.notes<.6)continue;out.push({at:i/2,semi:FIVE[k]+(i?0:0),len:1.6,vol:i?.24:.30,kind:'bell'});}
 return out;}
export function createSoftMusic(ctx,out){
 const room=ctx.createDelay(1),again=ctx.createGain(),wet=ctx.createGain(),dull=ctx.createBiquadFilter();room.delayTime.value=.31;again.gain.value=.34;wet.gain.value=.3;dull.type='lowpass';dull.frequency.value=2200;room.connect(dull).connect(again).connect(room);dull.connect(wet).connect(out);
 let tune=null,n=0,next=0,quiet=1.5;
 function voice(hz,at,len,vol,kind){
  const g=ctx.createGain();g.connect(out);if(kind==='bell')g.connect(room);const end=at+len;g.gain.setValueAtTime(.0001,at);
  if(kind==='pad'){g.gain.linearRampToValueAtTime(vol,at+len*.35);g.gain.linearRampToValueAtTime(.0001,end+.5);}else{g.gain.exponentialRampToValueAtTime(vol,at+.008+(kind==='bass'?.03:0));g.gain.exponentialRampToValueAtTime(.0001,end);}
  const parts=kind==='bell'?[[1,1,'sine'],[3.01,.16,'sine'],[5.4,.05,'sine']]:kind==='bass'?[[1,1,'sine'],[2,.18,'sine']]:[[1,1,'triangle'],[1.004,.6,'sine']];
  let left=parts.length;for(const [m,v,type]of parts){const o=ctx.createOscillator(),k=ctx.createGain();o.type=type;o.frequency.value=hz*m;k.gain.setValueAtTime(v,at);if(m>2)k.gain.exponentialRampToValueAtTime(.001,at+len*.35);o.connect(k).connect(g);o.start(at);o.stop(end+.6);o.onended=()=>{k.disconnect();if(!--left)g.disconnect();};}}
 // Called often; writes a bar down a little before it is due.
 function play(hour,rain=0){const now=ctx.currentTime;if(next<now-1){next=now+quiet;tune=null;}if(next>now+.35)return;
  if(!tune){tune=newTune();n=0;}const mood=moodOf(hour,rain);for(const v of bar(tune,n,mood))voice(261.63*2**((v.semi+tune.key+mood.low)/12),Math.max(now,next+v.at*mood.beat),v.len*mood.beat,v.vol*mood.soft,v.kind);
  next+=4*mood.beat;if(++n>=BARS){tune=null;next+=9+Math.random()*16;}}
 return {play,get resting(){return !tune;}};}
