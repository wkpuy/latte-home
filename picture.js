import * as T from 'three';
// What is painted on a canvas, as a texture that keeps its own copy of the pixels. An iPhone may empty a canvas it is
// short of room for, without a word; and a texture is only read when it is first looked at. Her sleepy eyes were painted
// at the start and wanted an hour later, and by then there was nothing on the canvas: she had no eyes (2026-12-24).
// Paint with `getContext('2d',{willReadFrequently:true})`, so that reading it back costs nothing.
export function upright(data,w,h){const rows=new Uint8Array(data.length),n=w*4;for(let y=0;y<h;y++)rows.set(data.subarray(y*n,y*n+n),(h-1-y)*n);return rows;}
export function pictureOf(canvas){
 const w=canvas.width,h=canvas.height,t=new T.DataTexture(upright(canvas.getContext('2d').getImageData(0,0,w,h).data,w,h),w,h);
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}
// The same for a canvas nobody needs again: its room is given back at once. A phone counts it for as long as the browser
// has not got round to clearing up, and three hundred of them at the start is a great deal (2026-12-27).
export function pictureOnce(canvas){const t=pictureOf(canvas);canvas.width=canvas.height=0;return t;}
// Words with their middle at x. An iPad starts them at x instead when asked to centre them, and a shop called
// "Le Latte Bistro" in Thai lost the end of its name over the edge of the sign (2026-12-25). So they are measured.
export function middled(c,text,x,y){c.textAlign='left';c.fillText(text,x-c.measureText(text).width/2,y);}
