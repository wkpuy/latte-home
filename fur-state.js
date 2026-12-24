// Her coat from day to day: how many days since it was brushed, and since it was cut.
export const TANGLES={from:2,to:4},GROWS={from:7,to:14},TRIM_AT=.8;
const ramp=(v,{from,to})=>Math.max(0,Math.min(1,(v-from)/(to-from)));
export const nowOf=s=>s.day+s.minute/1440;
export const initialFur=()=>({brushed:0,cut:0});
export const restoreFur=v=>{const f=initialFur();for(const k of ['brushed','cut'])if(Number.isFinite(v?.[k]))f[k]=Math.max(0,Math.min(1e6,v[k]));return f;};
// A coat nobody has kept count of starts out freshly cut, so an old save does not wake up shaggy.
const since=(s,k)=>{const f=s.home.fur,now=nowOf(s);if(!f[k]||f[k]>now)f[k]=now;return now-f[k];};
export const daysUnbrushed=s=>since(s,'brushed'),daysUncut=s=>since(s,'cut');
export function furLook(s){const long=ramp(daysUncut(s),GROWS);return {long,tangle:ramp(daysUnbrushed(s),TANGLES)};}
export function brushed(s){s.home.fur.brushed=nowOf(s);}
export function trimmed(s){s.home.fur.cut=s.home.fur.brushed=nowOf(s);}
// Two evenings a week she cannot be bothered, unless somebody asks her to.
export const lazyEvening=day=>[3,4].includes(((day%7)+7)%7);
export const wantsTrim=s=>furLook(s).long>=TRIM_AT;
