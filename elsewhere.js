import * as T from 'three';
// Which place is drawn: the one that is looked at. The others are taken out of the picture altogether; what has a lamp in it
// stays, for taking a lamp away makes every surface be worked out anew.
export function createElsewhere(house){
 const away=new T.Group(),far=new Map(),stay=new Set();away.name='Elsewhere';let there='',held=-1;
 const lit=o=>{let l=false;o.traverse(q=>l||=q.isLight);return l;};
 // What is still on its way when the game opens, the meadow first of all, is put aside too when it comes.
 const aside=()=>{if(house.world.children.length===held)return;for(const o of [...house.world.children])if(!stay.has(o)&&!lit(o))away.add(o);held=house.world.children.length;};
 return {stay,get there(){return there;},away,
  add(id,group){far.set(id,group);stay.add(group);group.removeFromParent();},
  // `id` of a far-off place, or '' for the village.
  show(id){if(id===there){if(there)aside();return false;}for(const g of far.values())g.removeFromParent();held=-1;there=far.has(id)?id:'';
   if(there){house.world.add(far.get(there));aside();}else for(const o of [...away.children])house.world.add(o);return true;}};
}
