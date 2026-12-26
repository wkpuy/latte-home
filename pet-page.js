import {BREEDS,BREED_IDS,KINDS,kindOf,kindName} from './dog-breeds.js?v=look39';
import {el} from './dressing.js?v=look39';
import {pets,MOST,GOODS,GOOD_KIND,SERVICES,hasGood,takeGood,cleanName,freeName,ageText,stageOf,needsVet,hungry,longCoat,failing,ILLS} from './pet-state.js?v=look39';
import {PUPPIES,PETSHOP} from './pet-data.js?v=look39';
// The three pages about dogs: choosing a puppy, choosing things for it, and the dog itself.
export const PET_SHEET={cols:8,keys:[...KINDS,...GOODS.map(g=>g.id)]};
function picture(key){const i=PET_SHEET.keys.indexOf(key),o=el('i','pet'),rows=Math.ceil(PET_SHEET.keys.length/PET_SHEET.cols);o.style.backgroundSize=`${PET_SHEET.cols*100}% ${rows*100}%`;o.style.backgroundPosition=`${i%PET_SHEET.cols/(PET_SHEET.cols-1)*100}% ${Math.floor(i/PET_SHEET.cols)/(rows-1)*100}%`;return o;}
const nameField=(value,set)=>{const l=el('label','pet-name'),i=el('input');i.type='text';i.maxLength=16;i.value=value;i.autocomplete='off';i.enterKeyHint='done';i.oninput=()=>set(i.value);i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')i.blur();};l.append(el('span','','ชื่อ'),i);return l;};
// How it is, in words: only what one would notice.
export function howItIs(s,o){const out=[];if(o.ill)out.push(`${ILLS[o.ill].name} ${ILLS[o.ill].say}`);if(hungry(o))out.push('หิวแล้ว');if(o.energy<30)out.push('ง่วงนอน');if(o.joy<40)out.push('อยากเล่นด้วย');if(o.clean<35)out.push('ตัวเริ่มมีกลิ่น น่าอาบน้ำ');if(longCoat(o)>=.95)out.push('ขนยาวแล้ว น่าตัด');if(o.nails>16)out.push('เล็บยาวแล้ว');if(failing(o))out.push('แก่มากแล้ว อยากอยู่ใกล้ ๆ');return out.length?out:['สบายดี ร่าเริง'];}
export function setupPetPage(s,root,{show,took,taken,vet,changed}){
 let mode='',kind='',name='',own=null,held='';
 const title=()=>mode==='puppies'?PUPPIES.name:mode==='petshop'?PETSHOP.name:own?own.name:'น้องหมา';
 const button=(key,label,on,run,mine=false)=>{const b=el('button');b.append(picture(key),el('span','',label));b.setAttribute('aria-pressed',String(on));if(mine)b.classList.add('mine');b.onclick=run;return b;};
 function keep(draw){const at=root.parentElement?.scrollTop??0;draw();if(root.parentElement)root.parentElement.scrollTop=at;}
 function puppies(){const full=pets(s).dogs.length>=MOST,grid=el('div','dress-grid'),take=el('button','shop-take');
  for(const id of BREED_IDS){grid.append(el('h3','',BREEDS[id].name),el('p','pet-about',BREEDS[id].about));for(const k of KINDS.filter(k=>kindOf(k).breed===id))grid.append(button(k,kindName(k).replace(BREEDS[id].name,'').trim()||BREEDS[id].name,k===kind,()=>{if(!name)name=freeName(s);kind=k;show(k);keep(puppies);}));}
  take.disabled=full||!kind;take.textContent=full?`บ้านเราเลี้ยงได้ ${MOST} ตัวนะ`:kind?'🏡 พากลับบ้านด้วยกัน':'แตะเลือกน้องหมาที่ถูกใจ';take.onclick=()=>{if(kind&&!full)took(kind,cleanName(name));};
  const foot=el('div','pet-foot');if(kind&&!full)foot.append(nameField(name,v=>{name=v;}));foot.append(take);root.replaceChildren(grid,foot);}
 function goods(){const grid=el('div','dress-grid'),take=el('button','shop-take');let k='';for(const g of GOODS){if(g.kind!==k){k=g.kind;grid.append(el('h3','',GOOD_KIND[k]));}grid.append(button(g.id,g.name,held===g.id,()=>{held=held===g.id?'':g.id;keep(goods);},hasGood(s,g.id)));}
  const has=held&&hasGood(s,held);take.disabled=!held||has;take.textContent=!held?'แตะเลือกของให้น้องหมา':has?'✓ ที่บ้านมีแล้ว':'🛍️ ซื้อชิ้นนี้';take.onclick=()=>{if(takeGood(s,held)){taken(held);keep(goods);}};root.replaceChildren(grid,take);}
 function dog(){const o=own,p=pets(s);if(!p.dogs.includes(o)){root.replaceChildren();return;}const head=el('div','pet-head'),about=el('div');head.append(picture(o.kind),about);
  about.append(nameField(o.name,v=>{o.name=cleanName(v)||o.name;changed();}),el('p','',`${kindName(o.kind)} · ${stageOf(o.age)} ${ageText(o.age)}`),el('p','note',howItIs(s,o).join(' · ')));const parts=[head];
  const wears=['collar','scarf'].flatMap(k=>GOODS.filter(g=>g.kind===k&&hasGood(s,g.id)));const grid=el('div','dress-grid');if(wears.length){grid.append(el('h3','','แต่งตัว'));for(const g of wears)grid.append(button(g.id,g.name,o[g.kind]===g.id,()=>{o[g.kind]=o[g.kind]===g.id?'':g.id;changed();keep(dog);}));}
  for(const [k,label]of [['bed','ที่นอนข้างเตียง'],['kennel','บ้านในสวน']]){const have=GOODS.filter(g=>g.kind===k&&hasGood(s,g.id));if(have.length<(k==='bed'?p.kennel?1:2:1))continue;grid.append(el('h3','',label));for(const g of have){const out=p.inKennel===o.id;grid.append(button(g.id,g.name,k==='bed'?!out&&p.bed===g.id:out&&p.kennel===g.id,()=>{p[k]=g.id;p.inKennel=k==='kennel'?o.id:p.inKennel===o.id?0:p.inKennel;changed();keep(dog);}));}}
  if(grid.children.length)parts.push(grid);else parts.push(el('p','note','ปลอกคอ ผ้าพันคอ และบ้านหมา ไปเลือกได้ที่ตูบช็อปในเมือง'));
  const row=el('div','pet-care'),want=needsVet(o);for(const [id,v]of Object.entries(SERVICES)){const b=el('button','',`${v.icon} ${v.name}`);if(id===want)b.classList.add('wanted');b.onclick=()=>vet(o,id);row.append(b);}parts.push(el('h3','','พาไปคลินิก'),row);root.replaceChildren(...parts);}
 return {title,get mode(){return mode;},get kind(){return kind;},open(m,o=null){mode=m;own=o;kind='';name='';held='';({puppies,petshop:goods,dog})[m]();},close(){mode='';own=null;root.replaceChildren();}};
}
