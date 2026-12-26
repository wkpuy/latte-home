import * as T from 'three';
// An iPhone closes a page that wants too much memory ("a problem repeatedly occurred", the owner, 2026-12-27). What the
// game held most of was corners: shapes were taken apart into loose triangles before they were joined, so every corner
// was kept five or six times over: 404 MB of 457. Here a corner is kept once, and the triangles say which ones they use.
const bitsOf=a=>{if(a.isInterleavedBufferAttribute||a.normalized||!(a.array instanceof Float32Array)){const n=a.count,s=a.itemSize,f=new Float32Array(n*s);for(let i=0;i<n;i++)for(let k=0;k<s;k++)f[i*s+k]=a.getComponent(i,k);return f;}return a.array;};
// The same shape with every corner once. The triangles stay in their order, so groups and draw ranges still hold.
export function weld(g){
 if(g.index||Object.keys(g.morphAttributes).length||g.isInstancedBufferGeometry||!g.attributes.position)return g;
 const names=Object.keys(g.attributes),n=g.attributes.position.count;if(n<4||names.some(k=>g.attributes[k].count!==n))return g;
 const parts=names.map(k=>{const f=bitsOf(g.attributes[k]);return {f,b:new Int32Array(f.buffer,f.byteOffset,n*g.attributes[k].itemSize),s:g.attributes[k].itemSize};});
 let size=16;while(size<n*2)size*=2;const table=new Int32Array(size).fill(-1),first=new Uint32Array(n),index=n>65535?new Uint32Array(n):new Uint16Array(n);let kept=0;
 for(let i=0;i<n;i++){let h=17;for(const {b,s}of parts)for(let k=0,j=i*s;k<s;k++,j++)h=Math.imul(h^b[j],0x5bd1e995)^(h>>>13);let at=(h^(h>>>15))&(size-1);
  for(;;){const id=table[at];if(id<0){table[at]=kept;first[kept]=i;index[i]=kept++;break;}const o=first[id];let same=true;for(const {b,s}of parts){for(let k=0;k<s;k++)if(b[i*s+k]!==b[o*s+k]){same=false;break;}if(!same)break;}if(same){index[i]=id;break;}at=(at+1)&(size-1);}}
 if(kept>n*.8)return g;
 const out=new T.BufferGeometry();out.name=g.name;names.forEach((k,p)=>{const {f,s}=parts[p],a=new Float32Array(kept*s);for(let i=0;i<kept;i++)for(let q=0;q<s;q++)a[i*s+q]=f[first[i]*s+q];out.setAttribute(k,new T.BufferAttribute(a,s));});
 out.setIndex(new T.BufferAttribute(kept>65535?index:index instanceof Uint16Array?index:Uint16Array.from(index),1));for(const {start,count,materialIndex}of g.groups)out.addGroup(start,count,materialIndex);out.drawRange={...g.drawRange};return out;
}
// Worked out once for each shape, and again when somebody has changed it since.
const looks=g=>Object.keys(g.attributes).map(k=>k+g.attributes[k].id+'.'+g.attributes[k].version).join();
export const remembered=make=>{const known=new WeakMap();return g=>{const now=looks(g),was=known.get(g);if(was?.now===now)return was.made;const made=make(g);known.set(g,{now,made});return made;};};
const once=remembered(g=>g.index?g:weld(g));
// Several shapes, each with its own place, as one. Null when they do not carry the same things (one has a pattern, another has none).
export function joined(parts,names){
 const list=parts.map(p=>({...p,g:once(p.g)}));let corners=0,ends=0;for(const {g}of list){if(names.some(k=>!g.attributes[k]))return null;corners+=g.attributes.position.count;ends+=g.index?g.index.count:g.attributes.position.count;}
 const out=new T.BufferGeometry(),index=corners>65535?new Uint32Array(ends):new Uint16Array(ends),v=new T.Vector3(),turn=new T.Matrix3();
 for(const k of names){const s=list[0].g.attributes[k].itemSize,a=new Float32Array(corners*s);let at=0;for(const {g,m}of list){const q=g.attributes[k];if(q.itemSize!==s)return null;if(k==='normal')turn.getNormalMatrix(m);
  if(k==='position'||k==='normal')for(let i=0;i<q.count;i++,at+=3){v.fromBufferAttribute(q,i);k==='position'?v.applyMatrix4(m):v.applyMatrix3(turn).normalize();v.toArray(a,at);}
  else for(let i=0;i<q.count;i++)for(let c=0;c<s;c++)a[at++]=q.getComponent(i,c);}
  out.setAttribute(k,new T.BufferAttribute(a,s));}
 let from=0,at=0;for(const {g}of list){const n=g.attributes.position.count;if(g.index){const x=g.index;for(let i=0;i<x.count;i++)index[at++]=x.getX(i)+from;}else for(let i=0;i<n;i++)index[at++]=i+from;from+=n;}
 out.setIndex(new T.BufferAttribute(index,1));return out;
}
