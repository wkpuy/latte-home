export const WEATHER={clear:{id:'clear',name:'ท้องฟ้าแจ่มใส',icon:'☀️',sky:'#ece6d7',rain:0,cloud:0},cloudy:{id:'cloudy',name:'เมฆครึ้ม',icon:'☁️',sky:'#c8d0cc',rain:0,cloud:1},rain:{id:'rain',name:'ฝนตกเบา ๆ',icon:'🌧️',sky:'#aebcc2',rain:1,cloud:1},snow:{id:'snow',name:'หิมะตก',icon:'🌨️',sky:'#cdd9e3',rain:0,cloud:1,snow:1}};
// In the cold week whatever falls is snow, and it falls on most days.
export function weatherFor(day){if(seasonIndex(day)===3)return day%3===0||day%5===0||day%7===2?WEATHER.snow:WEATHER.clear;return day%5===0?WEATHER.rain:day%3===0?WEATHER.cloudy:WEATHER.clear;}
let asked=-1;export const showSeason=i=>{asked=i;};   // ?season=winter: to see one without waiting for it
export const seasonIndex=day=>asked>=0?asked:Math.floor((Math.max(1,day)-1)/7)%4;
// Her year shows itself before anything announces it: how long the light lasts, what the garden wears, what drifts past the window.
export const SEASON_LOOK=[
 {icon:'🌸',rise:5.7,set:18.7,sky:'#ecdfe2',ground:'#a9c096',leaf:'#90a97e',tip:'#bcc98f',bud:'#f3c3d1',crown:1,drift:'#f7d6df',fall:.42},
 {icon:'☀️',rise:4.9,set:19.7,sky:'#e7eccd',ground:'#9db98a',leaf:'#6f9463',tip:'#93b574',bud:null,crown:1.08,drift:null,fall:0},
 {icon:'🍂',rise:6.3,set:17.9,sky:'#f0dfc0',ground:'#b9b184',leaf:'#c08a4e',tip:'#d9ab5e',bud:null,crown:.94,drift:'#d99b55',fall:.75},
 {icon:'❄️',rise:7.1,set:17.1,sky:'#dde7ee',ground:'#c3cbc6',leaf:'#8d9a94',tip:'#cfd9d5',bud:'#f4f8fb',crown:.66,drift:'#f4f8fb',fall:.3}
];
export const seasonLook=day=>SEASON_LOOK[seasonIndex(day)];
const RAMP=1.7;
export const clockText=h=>`${String(Math.floor(h)).padStart(2,'0')}:${String(Math.round(h%1*60)).padStart(2,'0')}`;
// The sun walks from its own sunrise to its own sunset, so a winter noon never climbs as high as a summer one and dusk arrives while she is still outside.
export function sunPhase(minute,day=1){const h=(minute/60)%24,{rise,set}=seasonLook(day),span=set-rise;
 const daylight=Math.max(0,Math.min(1,(h-rise)/RAMP))*Math.max(0,Math.min(1,(set-h)/RAMP));
 const angle=h>=rise&&h<=set?((h-rise)/span-.5)*Math.PI:Math.PI/2+(((h<rise?h+24:h)-set)/(24-span))*Math.PI;
 return {hour:h,rise,set,span,daylight,angle};}

// What the sky is doing at this minute, all of it between 0 and 1. The day's weather is decided whole, but it does not arrive
// at midnight like a slide being changed: cloud thickens over an hour, rain comes in waves, and the ground dries slowly after.
const SKY={clear:{cover:.36,rain:0},cloudy:{cover:.8,rain:0},rain:{cover:1,rain:1},snow:{cover:.82,rain:0,snow:1}};
// How white the ground is, 0 to 1. The first night of the cold week brings it, and the first warm morning takes it away.
export function snowLies(minute,day=1){const m=Math.max(0,Math.min(1440,minute)),now=seasonIndex(day)===3,soft=(a,b)=>{const k=Math.max(0,Math.min(1,(m-a)/(b-a)));return k*k*(3-2*k);};if(asked>=0)return now?1:0;const was=day>1&&seasonIndex(day-1)===3;return now?was?1:.25+.75*soft(0,480):was?1-soft(200,760):0;}
export function skyMood(minute,day=1){
 const now=SKY[weatherFor(day).id],before=SKY[weatherFor(Math.max(1,day-1)).id],m=Math.max(0,Math.min(1440,minute)),k=Math.min(1,m/60),turn=k*k*(3-2*k);
 const at=day*1440+m,wave=.5+.3*Math.sin(at/47)+.2*Math.sin(at/19);
 const mix=(a,b)=>a+(b-a)*turn,cover=Math.max(0,Math.min(1,mix(before.cover,now.cover)+(wave-.5)*(now.rain?0:.16)));
 const rain=mix(before.rain,now.rain)*(.4+.6*wave);
 const wet=now.rain?Math.max(before.rain,Math.min(1,m/45)):before.rain?Math.max(0,1-Math.max(0,m-60)/600):0;
 const snow=mix(before.snow??0,now.snow??0)*(.45+.55*wave);return {cover,rain,wet,snow,lie:snowLies(m,day)};
}
