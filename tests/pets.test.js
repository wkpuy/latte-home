import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,restore} from '../room-state.js';
import {initialPets,restorePets,adopt,advancePets,pets,GOODS,takeGood,hasGood,fillBowl,eats,hungry,relieved,missChance,newPad,grownOf,oldOf,ageText,stageOf,GROWN,OLDER,SPAN,spanOf,failing,parting,goodbye,wantsPet,needsVet,served,longCoat,MOST,HOPPER,KINDS,kindName,cleanName} from '../pet-state.js';
import {buildOf,BREED_IDS} from '../dog-breeds.js';
const game=()=>{const s=initial(0);s.day=10;s.minute=600;return s;};
const pass=(s,days,opts)=>{for(let i=0;i<Math.round(days*48);i++){s.minute+=30;if(s.minute>=1440){s.minute-=1440;s.day++;}advancePets(s,opts?.asleep,opts?.random??(()=>1));opts?.each?.();}};
test('there are five breeds to choose from, each in several looks, and every one has a name',()=>{
 assert.deepEqual(BREED_IDS,['dachshund','corgi','golden','pom','maltese']);assert.ok(KINDS.length>=25);assert.equal(new Set(KINDS.map(kindName)).size,KINDS.length);
 for(const b of BREED_IDS){const puppy=buildOf(b,0),grown=buildOf(b,1);assert.ok(puppy.H<grown.H*.62,b);assert.ok(puppy.skull[0]/puppy.H>grown.skull[0]/grown.H,'a puppy has a big head');}});
test('a puppy comes home with a bed, and there is room for three',()=>{
 const s=game();const d=adopt(s,KINDS[0],' โมจิ ');assert.equal(d.name,'โมจิ');assert.ok(hasGood(s,'bed-oat'));adopt(s,KINDS[5],'');adopt(s,KINDS[9],'ก');assert.ok(pets(s).dogs[1].name);assert.equal(adopt(s,KINDS[2],'ข'),null);assert.equal(pets(s).dogs.length,MOST);
 assert.equal(adopt(game(),'cat-red-long','x'),null);});
test('it grows from a puppy to a dog, and gets old, in that order',()=>{
 assert.ok(grownOf(0)<.2);assert.equal(grownOf(GROWN),1);assert.ok(grownOf(10)>.4&&grownOf(10)<1);assert.equal(oldOf(OLDER),0);assert.equal(oldOf(SPAN),1);
 assert.deepEqual([1,20,100,200].map(stageOf),['ลูกหมา','วัยซน','โตเต็มวัย','หมาแก่']);assert.equal(ageText(0),'2 เดือน');assert.equal(ageText(GROWN),'1 ขวบ');assert.match(ageText(SPAN),/^13 ขวบ/);});
test('it gets hungry, eats what is in the bowl, and has to go afterwards',()=>{
 const s=game(),d=adopt(s,KINDS[0],'ก');pass(s,.4);assert.ok(hungry(d));pets(s).bowl=0;assert.equal(eats(s,d),false);fillBowl(s);d.bladder=.3;const before=d.bladder;assert.ok(eats(s,d));assert.ok(!hungry(d));assert.ok(d.bladder>before);
 relieved(s,d,true);assert.equal(d.bladder,0);assert.ok(pets(s).pad>0);const clean=missChance(s,{age:0});pets(s).pad=1;assert.ok(missChance(s,{age:0})>clean);newPad(s);assert.equal(pets(s).pad,0);assert.ok(missChance(s,{age:20})<.06);});
test('the machine fills the bowl morning and evening until it is empty',()=>{
 const s=game();adopt(s,KINDS[0],'ก');takeGood(s,'feeder');assert.equal(pets(s).hopper,HOPPER);let filled=0;pass(s,3,{each(){if(pets(s).bowl>0){filled++;pets(s).bowl=0;}}});assert.ok(filled>=6&&filled<=8,String(filled));assert.ok(pets(s).hopper<HOPPER-4);});
test('a month with nobody looking makes it a day older and leaves it fed',()=>{
 const s=game(),d=adopt(s,KINDS[0],'ก');s.day+=120;advancePets(s,undefined,()=>1);assert.ok(d.age<=4.01);assert.ok(d.food>=55&&d.joy>=55);assert.equal(pets(s).dogs.length,1);});
test('nobody dies of being forgotten: only of old age, and it is said beforehand',()=>{
 const s=game(),d=adopt(s,KINDS[0],'ก');pass(s,20);assert.equal(d.food,0);assert.ok(!parting(s,d));d.age=spanOf(d)-2;assert.ok(failing(d));assert.equal(wantsPet(s).kind,'tell');d.told=s.day+s.minute/1440;d.age=spanOf(d)+1;assert.ok(!parting(s,d));s.day+=1;assert.ok(parting(s,d));s.minute=700;assert.equal(wantsPet(s).kind,'bye');
 goodbye(s,d);assert.equal(pets(s).dogs.length,0);assert.equal(pets(s).gone[0].name,'ก');assert.equal(wantsPet(s,{random:()=>0}),null);});
test('the clinic is asked for when there is something the matter, and puts it right',()=>{
 const s=game(),d=adopt(s,'golden-gold-long','ก');assert.equal(needsVet(d),'');d.nails=20;assert.equal(needsVet(d),'nails');d.coat=30;assert.equal(needsVet(d),'trim');d.clean=10;assert.equal(needsVet(d),'bath');d.ill='cough';assert.equal(needsVet(d),'check');
 for(const w of ['check','bath','trim','nails'])served(s,d,w);assert.equal(needsVet(d),'');assert.equal(longCoat({kind:'dachshund-red-smooth',coat:99}),0);});
test('she looks after them by herself: food first, then the pad, a walk once a day',()=>{
 const s=game(),d=adopt(s,KINDS[0],'ก');Object.assign(pets(s),{bowl:0,pad:1});d.food=20;assert.equal(wantsPet(s).kind,'feed');pets(s).bowl=1;assert.equal(wantsPet(s).kind,'pad');pets(s).pad=0;s.minute=480;assert.equal(wantsPet(s).kind,'walk');assert.notEqual(wantsPet(s,{rain:true})?.kind,'walk');pets(s).walked=s.day;assert.equal(wantsPet(s,{random:()=>.99}),null);assert.equal(wantsPet(s,{random:()=>0}).kind,'ball');s.minute=60;assert.equal(wantsPet(s),null);});
test('with no dog she goes to look first, and chooses for herself only when nobody helps',()=>{
 const s=game();assert.equal(wantsPet(s,{random:()=>0}).kind,'look');pets(s).wished=s.day;assert.equal(wantsPet(s,{random:()=>0}),null);s.day+=2;assert.equal(wantsPet(s,{random:()=>0}).kind,'choose');});
test('a save keeps the dogs, and nonsense in it does no harm',()=>{
 const s=initial(0),d=adopt(s,KINDS[3],'บราวนี่');takeGood(s,'collar-bell');assert.equal(d.collar,'collar-bell');takeGood(s,'kennel-mint');pets(s).inKennel=d.id;const t=restore(JSON.stringify(s),1000);assert.equal(pets(t).dogs[0].name,'บราวนี่');assert.equal(pets(t).inKennel,d.id);assert.ok(hasGood(t,'kennel-mint'));
 const bad=restorePets({dogs:[{id:1,kind:'x'},{id:'a',kind:KINDS[0]},{id:2,kind:KINDS[0],name:'<b>',food:'x',collar:'bed-oat'},{id:2,kind:KINDS[0]}],own:['nothing','feeder','feeder'],kennel:'kennel-mint',pad:9,gone:[{},{kind:KINDS[1],day:3}]});
 assert.equal(bad.dogs.length,1);assert.equal(bad.dogs[0].name,'b');assert.equal(bad.dogs[0].collar,'');assert.deepEqual(bad.own,['feeder']);assert.equal(bad.kennel,'');assert.equal(bad.pad,1);assert.equal(bad.gone.length,1);assert.deepEqual(restorePets(null),initialPets());assert.equal(cleanName('  ก\n'),'ก');assert.equal(new Set(GOODS.map(g=>g.id)).size,GOODS.length);});
