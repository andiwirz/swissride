// Wandelt das Laubbaum-Paket (k4_treepack1, TurboSquid) für Swissride um: node modelle/baeume.mjs <entpackter Ordner>
// Ergebnis: modelle/privat/baeume.json. Der Ordner privat/ bleibt aus Git draussen: die Lizenz erlaubt kein Weitergeben der Modelle.
import fs from "node:fs"; import path from "node:path"; import zlib from "node:zlib"; import { fileURLToPath } from "node:url"; import { chromium } from "playwright-core";
const M = path.dirname(fileURLToPath(import.meta.url)), QUELLE = process.argv[2], ZIEL = path.join(M, "privat"); if (!QUELLE || !fs.existsSync(QUELLE)) { console.error("Aufruf: node modelle/baeume.mjs <entpackter Ordner mit «tree 1a - 1b» usw.>"); process.exit(1); }
const S = 1024, ARTEN = [1, 2, 3, 4].flatMap(k => [[k, "a"], [k, "b"]]), ordner = k => path.join(QUELLE, `tree ${k}a - ${k}b`), t0 = Date.now();
const lin = Float32Array.from({ length: 256 }, (_, i) => { const c = i/255; return c <= .04045 ? c/12.92 : ((c+.055)/1.055)**2.4; }), srgb = x => { x = Math.min(1, Math.max(0, x)); return 255*(x <= .0031308 ? x*12.92 : 1.055*x**(1/2.4)-.055); };

/* ---------- Bilder ---------- */
function tga(f) { // unkomprimiert oder lauflängenkodiert, Ergebnis RGBA von oben nach unten
  const b = fs.readFileSync(f), typ = b[2], w = b.readUInt16LE(12), h = b.readUInt16LE(14), n = b[16]/8, oben = !!(b[17] & 32), d = new Uint8Array(w*h*4); let p = 18+b[0]; if (typ !== 2 && typ !== 10) throw new Error(f+": TGA-Typ "+typ);
  const setz = (i, q) => { const y = Math.floor(i/w), z = ((oben ? y : h-1-y)*w+i%w)*4; d[z] = b[q+2]; d[z+1] = b[q+1]; d[z+2] = b[q]; d[z+3] = n === 4 ? b[q+3] : 255; };
  for (let i = 0; i < w*h;) { let c = 1, gleich = false; if (typ === 10) { const k = b[p++]; c = (k & 127)+1; gleich = !!(k & 128); } for (let j = 0; j < c; j++) { setz(i++, p); if (!gleich) p += n; } if (gleich) p += n; } return { w, h, d };
}
function auffuellen({ w, h, d }) { // Farbe in die durchsichtigen Stellen ziehen, sonst bekommen Blätter dunkle Säume
  const st = [{ w, h, f: Float32Array.from({ length: w*h*4 }, (_, i) => { const a = d[i | 3]/255; return (i & 3) === 3 ? a : d[i]*a; }) }]; while (st.at(-1).w > 1 && st.at(-1).h > 1) { const o = st.at(-1), W = o.w >> 1, H = o.h >> 1, f = new Float32Array(W*H*4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 4; c++) f[(y*W+x)*4+c] = (o.f[(y*2*o.w+x*2)*4+c]+o.f[(y*2*o.w+x*2+1)*4+c]+o.f[((y*2+1)*o.w+x*2)*4+c]+o.f[((y*2+1)*o.w+x*2+1)*4+c])/4; st.push({ w: W, h: H, f }); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y*w+x)*4; if (d[i+3] > 200) continue; for (let m = 0; m < st.length; m++) { const o = st[m], k = (Math.min(o.h-1, y >> m)*o.w+Math.min(o.w-1, x >> m))*4, a = o.f[k+3]; if (a > .02) { for (let c = 0; c < 3; c++) d[i+c] = o.f[k+c]/a; break; } } }
}
function angleichen(b, ziel, saett) { // mittlere Helligkeit wie bei den bisherigen Bäumen, damit Licht und Luftbildton weiter passen
  let s = 0, n = 0; for (let i = 0; i < b.d.length; i += 4) if (b.d[i+3] > 128) { s += .3*lin[b.d[i]]+.59*lin[b.d[i+1]]+.11*lin[b.d[i+2]]; n++; } const f = ziel/(s/n);
  for (let i = 0; i < b.d.length; i += 4) { const r = lin[b.d[i]]*f, g = lin[b.d[i+1]]*f, u = lin[b.d[i+2]]*f, l = .3*r+.59*g+.11*u, hell = l > ziel*2.2 ? (ziel*2.2+(l-ziel*2.2)*.45)/l : 1; b.d[i] = srgb((l+(r-l)*saett)*hell); b.d[i+1] = srgb((l+(g-l)*saett)*hell); b.d[i+2] = srgb((l+(u-l)*saett)*hell); } return f;
}
const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320^(n >>> 1) : n >>> 1; return n >>> 0; });
function png(w, h, rgb) { // rgb(i) liefert drei Werte je Bildpunkt
  const teil = (t, b) => { const l = Buffer.alloc(4), k = Buffer.concat([Buffer.from(t), b]), c = Buffer.alloc(4); let q = ~0; for (const x of k) q = crcT[(q^x) & 255]^(q >>> 8); l.writeUInt32BE(b.length); c.writeUInt32BE(~q >>> 0); return Buffer.concat([l, k, c]); }, ih = Buffer.alloc(13), r = Buffer.alloc(h*(w*3+1)); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = rgb(y*w+x), z = y*(w*3+1)+1+x*3; r[z] = q[0]; r[z+1] = q[1]; r[z+2] = q[2]; } return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), teil("IHDR", ih), teil("IDAT", zlib.deflateSync(r, { level: 1 })), teil("IEND", Buffer.alloc(0))]);
}
const mitAlpha = b => png(b.w, b.h*2, i => { const n = b.w*b.h, k = (i%n)*4; return i < n ? [b.d[k], b.d[k+1], b.d[k+2]] : [b.d[k+3], b.d[k+3], b.d[k+3]]; }); // oben Farbe, unten Deckung

/* ---------- Modelle ---------- */
function obj(f) { const v = [], vt = [], vn = [], G = new Map(); let g; for (const z of fs.readFileSync(f, "utf8").split(/\r?\n/)) { const q = z.trim().split(/\s+/); if (q[0] === "v") v.push(q.slice(1, 4).map(Number)); else if (q[0] === "vt") vt.push(q.slice(1, 3).map(Number)); else if (q[0] === "vn") vn.push(q.slice(1, 4).map(Number)); else if (q[0] === "g") { g = q.slice(1).join(" "); } else if (q[0] === "f") { if (!G.has(g)) G.set(g, []); const e = q.slice(1).map(s => s.split("/").map(n => +n-1)); for (let i = 1; i+1 < e.length; i++) G.get(g).push([e[0], e[i], e[i+1]]); } } return { v, vt, vn, teile: [...G.values()] }; }
const norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x/l); };
const RICHT = []; for (let i = 0; i < 40; i++) { const z = 1-1.45*(i+.5)/40, q = Math.sqrt(1-z*z), f = i*2.39996; RICHT.push([Math.cos(f)*q, Math.sin(f)*q, z, .35+.65*Math.max(0, z)]); }
function baum(k, s) {
  const st = [0, 1, 2].map(l => obj(path.join(ordner(k), `tree${k}${s}_lod${l}.obj`))), fuss = st[0].v.filter(p => p[1] < .4 && Math.hypot(p[0], p[2]) < 2), mx = fuss.reduce((a, p) => a+p[0], 0)/fuss.length, mz = fuss.reduce((a, p) => a+p[2], 0)/fuss.length, H = Math.max(...st[0].v.map(p => p[1])), um = p => [(p[0]-mx)/H, -(p[2]-mz)/H, p[1]/H];
  const istLaub = (o, t) => t.every(d => d.every(e => { const [u, w] = o.vt[e[1]]; return u > -.01 && u < 1.01 && w > -.01 && w < 1.01; }));
  // Blattdichte in einem Raster: daraus folgt, wie viel Himmel jede Ecke noch sieht
  const Z = 1/36, N = 60, dichte = new Float32Array(N*N*N), zelle = (x, y, z) => { const i = Math.floor(x/Z+N/2), j = Math.floor(y/Z+N/2), l = Math.floor(z/Z+6); return i >= 0 && j >= 0 && l >= 0 && i < N && j < N && l < N ? (l*N+j)*N+i : -1; }, laub0 = st[0].teile.find(t => istLaub(st[0], t)), box = [9, -9, 9, -9, 9, -9];
  for (const d of laub0) { const [a, b, c] = d.map(e => um(st[0].v[e[0]])), u = b.map((x, i) => x-a[i]), w = c.map((x, i) => x-a[i]), F = Math.hypot(u[1]*w[2]-u[2]*w[1], u[2]*w[0]-u[0]*w[2], u[0]*w[1]-u[1]*w[0])/2; for (const p of [a, b, c]) for (let i = 0; i < 3; i++) { box[i*2] = Math.min(box[i*2], p[i]); box[i*2+1] = Math.max(box[i*2+1], p[i]); } for (let i = 0; i < 24; i++) { let p = (i*.7549+.1)%1, q = (i*.5698+.3)%1; if (p+q > 1) { p = 1-p; q = 1-q; } const n = zelle(a[0]+u[0]*p+w[0]*q, a[1]+u[1]*p+w[1]*q, a[2]+u[2]*p+w[2]*q); if (n >= 0) dichte[n] += F*.42/24/Z**3; } }
  const himmel = p => { let s = 0, g = 0; for (const [x, y, z, w] of RICHT) { let t = 0; for (let i = 1; i < 26; i++) { const n = zelle(p[0]+x*Z*i, p[1]+y*Z*i, p[2]+z*Z*i); if (n < 0) break; t += dichte[n]; } s += w*Math.exp(-t*Z*.5); g += w; } return s/g; };
  const mitte = [(box[0]+box[1])/2, (box[2]+box[3])/2, (box[4]+box[5])/2], halb = [(box[1]-box[0])/2, (box[3]-box[2])/2, (box[5]-box[4])/2];
  return st.map(o => { const E = [], I = [], schon = new Map(); for (const t of o.teile) { const laub = istLaub(o, t); for (const d of t) for (const [a, b, c] of d) { const key = laub+"/"+a+"/"+b+"/"+(laub ? 0 : c); let n = schon.get(key); if (n === undefined) { n = E.length; schon.set(key, n); const p = um(o.v[a]), h = himmel(p), kugel = norm([0, 1, 2].map(i => (p[i]-mitte[i])/halb[i]**1.5+(i === 2 ? .35 : 0))), nn = o.vn[c], q = laub ? kugel : [nn[0], -nn[2], nn[1]]; if (!laub && p[2] < .008) p[2] -= .045; // Stammfuss in den Boden ziehen, sonst schwebt er am Hang
        E.push({ p, n: q, w: laub ? Math.min(1.27, .30+1.02*h**.85) : .35+.75*h, u: o.vt[b][0], v: 1-o.vt[b][1], e: laub ? 0 : 1 }); } I.push(n); } } return { E, I }; });
}

/* ---------- Fernbild: der Baum von der Seite, 256 x 512 ---------- */
const HB = .58; // halbe Breite des Fernbilds in Baumhöhen, gleich im Shader (karteO)
function fernbild(m, blatt, rinde, ziel, X, Y) {
  const Q = 4, w = 256*Q, h = 512*Q, tiefe = new Float32Array(w*h).fill(1e9), farbe = new Uint8Array(w*h*4), { E, I } = m;
  for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [E[I[i]], E[I[i+1]], E[I[i+2]]], P = [a, b, c].map(e => [(e.p[0]/HB*.5+.5)*w, (1-e.p[2]*.99-.004)*h, e.p[1]]), n = (P[1][0]-P[0][0])*(P[2][1]-P[0][1])-(P[1][1]-P[0][1])*(P[2][0]-P[0][0]); if (Math.abs(n) < 1e-6) continue; const T = a.e ? rinde : blatt;
    const x0 = Math.max(0, Math.floor(Math.min(P[0][0], P[1][0], P[2][0]))), x1 = Math.min(w-1, Math.ceil(Math.max(P[0][0], P[1][0], P[2][0]))), y0 = Math.max(0, Math.floor(Math.min(P[0][1], P[1][1], P[2][1]))), y1 = Math.min(h-1, Math.ceil(Math.max(P[0][1], P[1][1], P[2][1])));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const dx = x+.5-P[0][0], dy = y+.5-P[0][1], s = (dx*(P[2][1]-P[0][1])-dy*(P[2][0]-P[0][0]))/n, t = ((P[1][0]-P[0][0])*dy-(P[1][1]-P[0][1])*dx)/n; if (s < 0 || t < 0 || s+t > 1) continue; const r = 1-s-t, z = P[0][2]*r+P[1][2]*s+P[2][2]*t, k = y*w+x; if (z >= tiefe[k]) continue;
      const u = a.u*r+b.u*s+c.u*t, v = a.v*r+b.v*s+c.v*t, q = (Math.floor((v-Math.floor(v))*T.h)%T.h*T.w+Math.floor((u-Math.floor(u))*T.w)%T.w)*4; if (T.d[q+3] < 107) continue; tiefe[k] = z; const l = a.w*r+b.w*s+c.w*t; for (let j = 0; j < 3; j++) farbe[k*4+j] = srgb(lin[T.d[q+j]]*l); farbe[k*4+3] = 255; } }
  for (let y = 0; y < 512; y++) for (let x = 0; x < 256; x++) { const f = [0, 0, 0]; let n = 0; for (let j = 0; j < Q; j++) for (let i = 0; i < Q; i++) { const k = ((y*Q+j)*w+x*Q+i)*4; if (farbe[k+3]) { n++; for (let c = 0; c < 3; c++) f[c] += lin[farbe[k+c]]; } } const z = ((Y+y)*S+X+x)*4; if (n) for (let c = 0; c < 3; c++) ziel.d[z+c] = srgb(f[c]/n); ziel.d[z+3] = n/Q/Q*255; }
}

/* ---------- Zusammensetzen ---------- */
const blatt = [1, 2, 3, 4].map(k => tga(path.join(ordner(k), `leafs${k}.tga`))), rinde = [1, 2, 3, 4].map(k => tga(path.join(ordner(k), `bark${k}.tga`))), fern = { w: S, h: S, d: new Uint8Array(S*S*4) };
blatt.forEach((b, i) => { auffuellen(b); console.log(`Blatt ${i+1}: Helligkeit x ${angleichen(b, .098, .92).toFixed(2)}`); }); rinde.forEach(b => angleichen(b, .085, .8));
const alle = ARTEN.map(([k, s]) => baum(k, s)); alle.forEach((st, i) => { const k = ARTEN[i][0]-1; fernbild(st[0], blatt[k], rinde[k], fern, i%4*256, Math.floor(i/4)*512); }); auffuellen(fern);
// Ecke: 3 x int16 Ort (x 2), 3 x int8 Normale, 1 x int8 Helligkeit (/1.27), 2 x int16 Bildort (/8), 1 x uint8 Bildebene, 1 leer = 16 Byte. Danach die Nummern als uint32.
const E = [], I = [], bereich = []; for (const [i, st] of alle.entries()) bereich.push(st.map(m => { const von = I.length, o = E.length; for (const n of m.I) I.push(n+o); for (const e of m.E) E.push({ ...e, e: e.e ? 5+ARTEN[i][0]-1 : 1+ARTEN[i][0]-1 }); return [von, m.I.length]; }));
const eb = Buffer.alloc(E.length*16), ib = Buffer.from(new Uint32Array(I).buffer), i8 = x => Math.max(-127, Math.min(127, Math.round(x*127))); E.forEach((e, i) => { const o = i*16; for (let c = 0; c < 3; c++) { eb.writeInt16LE(Math.round(Math.max(-1, Math.min(1, e.p[c]/2))*32767), o+c*2); eb.writeInt8(i8(e.n[c]), o+6+c); } eb.writeInt8(i8(e.w/1.27), o+9); eb.writeInt16LE(Math.round(Math.max(-1, Math.min(1, e.u/8))*32767), o+10); eb.writeInt16LE(Math.round(Math.max(-1, Math.min(1, e.v/8))*32767), o+12); eb[o+14] = e.e; });
const b = await chromium.launch({ channel: "chrome", headless: true }), p = await b.newPage(), webp = async (bild, guete) => p.evaluate(async ([q, g]) => { const i = new Image(); i.src = q; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; c.getContext("2d", { alpha: false }).drawImage(i, 0, 0); return c.toDataURL("image/webp", g); }, ["data:image/png;base64,"+bild.toString("base64"), guete]);
const bilder = []; for (const x of blatt) bilder.push({ a: 1, q: await webp(mitAlpha(x), .82) }); for (const x of rinde) bilder.push({ a: 0, q: await webp(png(x.w, x.h, i => [x.d[i*4], x.d[i*4+1], x.d[i*4+2]]), .75) }); bilder.push({ a: 1, q: await webp(mitAlpha(fern), .88) }); await b.close();
const aus = { arten: ARTEN.length, ecken: E.length, nummern: I.length, bereich, bilder, daten: zlib.gzipSync(Buffer.concat([eb, ib]), { level: 9 }).toString("base64") }; fs.mkdirSync(ZIEL, { recursive: true }); fs.writeFileSync(path.join(ZIEL, "baeume.json"), JSON.stringify(aus)); if (process.argv[3]) fs.writeFileSync(process.argv[3], png(S, S, i => { const a = fern.d[i*4+3]/255; return [0, 1, 2].map(c => fern.d[i*4+c]*a+[150, 180, 205][c]*(1-a)); }));
console.log(`${ARTEN.length} Bäume, Dreiecke je Stufe ${[0, 1, 2].map(l => bereich.map(x => Math.round(x[l][1]/3)).join("/")).join("  ")}\nBilder ${bilder.map(x => Math.round(x.q.length/1e3)).join(" + ")} kB, Modelle ${Math.round(aus.daten.length/1e3)} kB, ${((Date.now()-t0)/1000).toFixed(1)} s`);
