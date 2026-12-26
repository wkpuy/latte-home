// What one hears when nothing much is going on, which is most of the time: nothing. Now and then a bird, a crow further off,
// somebody talking a few gardens away, a breath of wind; crickets and a gecko after dark. Each has its own clock and none of them
// keeps time (the owner, 2026-12-26: "mostly just the sound of the place, and often silence").
const CALM=['home','town','park','sea','fair','camp','ski','orchard'];
// For each: how long it lasts, and the seconds between one and the next, or 0 where it is not heard now.
export const HEARD={
 bird:{lasts:.8,every:w=>w.light<=.35||w.rain>.2?0:(w.hour<8?15:30)*({park:.5,camp:.55,orchard:.45,ski:4,town:1.2}[w.place]??1)*(w.outside?.8:1.1)},
 crow:{lasts:1.4,every:w=>w.light<=.3||w.rain>.2||w.place==='sea'?0:w.place==='camp'?210:w.place==='ski'?420:130},
 people:{lasts:3,every:w=>w.hour<7||w.hour>(w.place==='fair'?24:21.5)||w.rain>.4?0:{fair:11,town:32,park:75,sea:120,camp:420,orchard:260,ski:70}[w.place]??170},
 dog:{lasts:.9,every:w=>['sea','fair','camp','ski','orchard'].includes(w.place)?0:290},
 rooster:{lasts:1.6,every:w=>w.hour>=5&&w.hour<7.2&&w.place==='home'?65:0},
 breeze:{lasts:5,every:w=>w.place==='sea'?0:['camp','ski','orchard'].includes(w.place)?34:w.outside?55:150},
 cricket:{lasts:6,every:w=>w.light>=.15||w.rain>.2?0:w.outside?24:38},
 gecko:{lasts:3.4,every:w=>w.light>=.15||w.hour<19&&w.hour>5||w.place!=='home'?0:240}};
export function createAmbience(random=Math.random){
 const due={};let was='';
 const wait=n=>n*(.45+random()*1.1);
 // Those whose moment has come. Two never begin together: the second waits until the first has been heard out.
 return {step(t,where){
  const w={place:'home',hour:12,light:1,rain:0,outside:false,...where};if(!CALM.includes(w.place))w.place='home';let busy=was&&due[was+'!']>t?1:0;
  for(const k of Object.keys(HEARD)){const n=HEARD[k].every(w);if(!n){delete due[k];continue;}due[k]??=t+wait(n)*.8;
   if(t<due[k]||busy)continue;due[k]=t+wait(n);was=k;due[k+'!']=t+HEARD[k].lasts;busy=1;return k;}
  return '';}};
}
