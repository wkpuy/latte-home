// Her coat from day to day: how many days since it was brushed, and since it was cut, and what has ruffled it since the brush.
export const TANGLES={from:.4,to:2.6},GROWS={from:3,to:9},TRIM_AT=.8;
// A night on the pillow does most of it; games, wind and water do the rest.
const RUFFLES=[[/^(bed|camp-sleep|ski-sleep)$/,.45],[/^(home-nap|stay-pillow|swim|sea-swim)$/,.35],[/^(bike|camp-rest|spa-(ice|massage)|ski-(ski|board|mobile|sled|tube|tray|angel)|fair-(carousel|wheel|bumper))$/,.2],[/^(move-|park-(tennis|badminton|football|running)|pet-(ball|walk|love)|orchard-(fall|pigs))/,.1]];
const ramp=(v,{from,to})=>Math.max(0,Math.min(1,(v-from)/(to-from)));
export const nowOf=s=>s.day+s.minute/1440;
export const initialFur=()=>({brushed:0,cut:0,rough:0});
export const restoreFur=v=>{const f=initialFur();for(const k of ['brushed','cut'])if(Number.isFinite(v?.[k]))f[k]=Math.max(0,Math.min(1e6,v[k]));if(Number.isFinite(v?.rough))f.rough=Math.max(0,Math.min(1,v.rough));return f;};
// A coat nobody has kept count of starts out freshly cut, so an old save does not wake up shaggy.
const since=(s,k)=>{const f=s.home.fur,now=nowOf(s);if(!f[k]||f[k]>now)f[k]=now;return now-f[k];};
export const daysUnbrushed=s=>since(s,'brushed'),daysUncut=s=>since(s,'cut');
export function furLook(s){const long=ramp(daysUncut(s),GROWS);return {long,tangle:Math.min(1,ramp(daysUnbrushed(s),TANGLES)+(s.home.fur.rough||0))};}
export function ruffled(s,id){const by=RUFFLES.find(([which])=>which.test(id))?.[1]??0;if(by)s.home.fur.rough=Math.min(1,(s.home.fur.rough||0)+by);return by;}
// In words, for whoever would like to know.
export function coatSays(s){const {long,tangle}=furLook(s),d=Math.floor(daysUncut(s)),cut=d<1?'เพิ่งตัดวันนี้':`ตัดล่าสุด ${d} วันก่อน`;return `${tangle>.65?'ยุ่งฟูไปหมดเลย':tangle>.3?'เริ่มยุ่ง':'เรียบสวย'} · ${long>=TRIM_AT?'ยาวแล้ว ไปตัดได้เลย':long>.25?'เริ่มยาว':'ความยาวกำลังดี'} (${cut})`;}
export function brushed(s){s.home.fur.brushed=nowOf(s);s.home.fur.rough=0;}
export function trimmed(s){s.home.fur.rough=0;s.home.fur.cut=s.home.fur.brushed=nowOf(s);}
// Every other morning she sees to it soon after getting up; on the others she goes about as she got out of bed.
export const neatMorning=day=>day%2===0;
// Two evenings a week she cannot be bothered, unless somebody asks her to.
export const lazyEvening=day=>[3,4].includes(((day%7)+7)%7);
export const wantsTrim=s=>furLook(s).long>=TRIM_AT;
