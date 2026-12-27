// Gemeinsame Bildhelfer für baeume.mjs und gras.mjs
import zlib from "node:zlib";
export const lin = Float32Array.from({ length: 256 }, (_, i) => { const c = i/255; return c <= .04045 ? c/12.92 : ((c+.055)/1.055)**2.4; }), srgb = x => { x = Math.min(1, Math.max(0, x)); return 255*(x <= .0031308 ? x*12.92 : 1.055*x**(1/2.4)-.055); };
const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320^(n >>> 1) : n >>> 1; return n >>> 0; });
export function png(w, h, rgb) { // rgb(i) liefert drei Werte je Bildpunkt
  const teil = (t, b) => { const l = Buffer.alloc(4), k = Buffer.concat([Buffer.from(t), b]), c = Buffer.alloc(4); let q = ~0; for (const x of k) q = crcT[(q^x) & 255]^(q >>> 8); l.writeUInt32BE(b.length); c.writeUInt32BE(~q >>> 0); return Buffer.concat([l, k, c]); }, ih = Buffer.alloc(13), r = Buffer.alloc(h*(w*3+1)); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = rgb(y*w+x), z = y*(w*3+1)+1+x*3; r[z] = q[0]; r[z+1] = q[1]; r[z+2] = q[2]; } return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), teil("IHDR", ih), teil("IDAT", zlib.deflateSync(r, { level: 1 })), teil("IEND", Buffer.alloc(0))]);
}
export const webp = (seite, bild, guete) => seite.evaluate(async ([q, g]) => { const i = new Image(); i.src = q; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; c.getContext("2d", { alpha: false }).drawImage(i, 0, 0); return c.toDataURL("image/webp", g); }, ["data:image/png;base64,"+bild.toString("base64"), guete]);
