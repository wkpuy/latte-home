// A tablet that cannot keep up gets fewer pixels, never fewer frames of her. It steps down and stays down: a picture
// that keeps changing its mind about how sharp it is, is worse than a soft one. When a step buys no speed (a tablet
// saving its battery holds every page at 30 frames), pixels were not the trouble, so it gives them back and stops.
export const STEPS=[1.5,1.25,1,.8];
export const stepsFrom=screen=>{const first=Math.min(screen||1,STEPS[0]);return [first,...STEPS.filter(s=>s<first)];};
export function createGovernor(steps=STEPS,{slow=28,frames=120,worth=.93}={}){
 let level=0,last=NaN,times=[],before=NaN,settled=false;
 return {get ratio(){return steps[level];},
  // Give it the time of every frame, in ms; it answers with a new ratio on the frame it decides, and otherwise null.
  feed(now){const took=now-last;last=now;if(settled)return null;if(!(took>0&&took<250)){times=[];return null;}times.push(took);if(times.length<frames)return null;
   times.sort((a,b)=>a-b);const usual=times[times.length>>1];times=[];
   if(usual>before*worth){settled=true;return steps[--level];}
   before=NaN;if(usual<=slow||level===steps.length-1)return null;before=usual;return steps[++level];}};
}
