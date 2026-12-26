// Takes the small pictures her wardrobe page shows. Run in the browser, on studio.html:
//   const blob=await (await import('./scripts/dress-pictures.mjs')).take();
// and save what it gives as assets/dress-pictures.webp whenever clothes or things to wear are added.
import * as T from 'three';
import {PICTURES,SHEET} from '../outfits.js?v=look41';
export async function take(side=168){
 const d=window.latteDemo,{renderer,scene,root}=d,hidden=[],kept=scene.background,ratio=renderer.getPixelRatio(),size=renderer.getSize(new T.Vector2());d.front();
 scene.traverse(o=>{if(o.isMesh&&o.visible){let mine=false;for(let p=o;p;p=p.parent)if(p===root)mine=true;if(!mine){o.visible=false;hidden.push(o);}}});
 scene.background=new T.Color('#f1e7d3');renderer.setPixelRatio(1);renderer.setSize(side*2,side*2,false);
 const out=document.createElement('canvas'),rows=Math.ceil(PICTURES.length/SHEET.cols);out.width=SHEET.cols*side;out.height=rows*side;const x=out.getContext('2d');x.imageSmoothingQuality='high';const cam=new T.PerspectiveCamera(24,1,.05,50);
 // [height looked at, how far, how much from the side, and how far aside she stands]
 const VIEW={clothes:[.42,2.15,.28],hat:[1.08,2.8,.3],ears:[1.0,2.9,.3],neck:[.55,1.8,.22],face:[.83,2.5,.3],bag:[.47,1.8,-.3],back:[.47,2.0,2.75],feet:[.10,1.42,.42],hands:[.43,1.25,.35,.27]};
 PICTURES.forEach((key,i)=>{const [slot,id]=key.includes(':')?key.split(':'):['clothes',key];d.setClothes(slot==='clothes'?id:'tee');d.setAccessories(slot==='clothes'?{}:{[slot]:id});if(slot==='feet')d.setClothes('tank');root.updateWorldMatrix(true,true);
  const [up,far,turn,aside=0]=VIEW[id==='backpack'?'back':slot];cam.position.set(aside+Math.sin(turn)*far,up+far*.1,Math.cos(turn)*far);cam.lookAt(aside,up,0);cam.updateMatrixWorld();renderer.render(scene,cam);x.drawImage(renderer.domElement,(i%SHEET.cols)*side,Math.floor(i/SHEET.cols)*side,side,side);});
 for(const o of hidden)o.visible=true;scene.background=kept;renderer.setPixelRatio(ratio);renderer.setSize(size.x,size.y);d.setClothes('wonder');d.setAccessories({});
 return new Promise(done=>out.toBlob(done,'image/webp',.86));
}
