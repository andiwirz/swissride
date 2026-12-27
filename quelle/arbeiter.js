/* Läuft im Worker: Kacheln holen, entpacken und fertig für die Grafikkarte aufbereiten */
const A_ = 6378137, E2 = .00669437999014;
let draco = null;
function holeDraco() {
  return draco || (draco = (async () => { importScripts(DRACO + "draco_wasm_wrapper.js"); const wasmBinary = await (await fetch(DRACO + "draco_decoder.wasm")).arrayBuffer(); return await new Promise(ok => { const m = DracoDecoderModule({ wasmBinary, onModuleLoaded: d => ok({ d }) }); if (m && m.then) m.then(d => ok({ d })); }); })());
}
const hole = async (u, kopf) => { const a = await fetch(u, kopf ? { headers: kopf } : undefined); if (!a.ok) { const e = new Error("HTTP " + a.status); e.status = a.status; throw e; } return a; };

/* ---- Luftbild: Kachel samt drei Verkleinerungen ---- */
let lw = null;
async function bild({ url }) {
  const b = await createImageBitmap(await (await hole(url)).blob()); if (!lw) lw = new OffscreenCanvas(256, 256).getContext("2d", { willReadFrequently: true });
  lw.drawImage(b, 0, 0, 256, 256); b.close(); let q = new Uint8Array(lw.getImageData(0, 0, 256, 256).data.buffer), n = 256; const m = [q];
  while (n > 32) { const k = n >> 1, z = new Uint8Array(k*k*4); for (let y = 0, o = 0; y < k; y++) for (let x = 0; x < k; x++) { const i = (y*2*n+x*2)*4, j = i+n*4; for (let c = 0; c < 4; c++, o++) z[o] = (q[i+c]+q[i+4+c]+q[j+c]+q[j+4+c]+2) >> 2; } m.push(z); q = z; n = k; }
  return [{ m }, m.map(x => x.buffer)];
}

/* ---- Gelände (Quantized Mesh) ---- */
async function gelaende(a) {
  const r = await (await hole(a.url, { Accept: "application/vnd.quantized-mesh;extensions=octvertexnormals,application/octet-stream;q=0.9,*/*;q=0.01" })).arrayBuffer(), dv = new DataView(r);
  const hmin = dv.getFloat32(24, true), hmax = dv.getFloat32(28, true); let o = 88; const n = dv.getUint32(o, true); o += 4;
  const lies = () => { const q = new Uint16Array(r, o, n), z = new Float32Array(n); let s = 0; for (let i = 0; i < n; i++) { const v = q[i]; s += (v >> 1) ^ -(v & 1); z[i] = s; } o += n*2; return z; };
  const u = lies(), v = lies(), h = lies(), gross = n > 65536, B = gross ? 4 : 2, T = gross ? Uint32Array : Uint16Array; if (o % B) o += B-o%B;
  const nt = dv.getUint32(o, true); o += 4; const co = new T(r, o, nt*3), idx = new Uint32Array(nt*3); o += nt*3*B; let hw = 0; for (let i = 0; i < co.length; i++) { idx[i] = hw-co[i]; if (co[i] === 0) hw++; }
  for (let k = 0; k < 4; k++) { const m = dv.getUint32(o, true); o += 4+m*B; }
  let nor = null;
  while (o+5 <= r.byteLength) { const id = dv.getUint8(o), len = dv.getUint32(o+1, true); o += 5; if (id === 1 && len >= n*2) { const q = new Uint8Array(r, o, n*2), R = a.enu; nor = new Float32Array(n*3);
      for (let i = 0; i < n; i++) { let x = q[i*2]/255*2-1, y = q[i*2+1]/255*2-1; const z = 1-Math.abs(x)-Math.abs(y); if (z < 0) { const t = x; x = (1-Math.abs(y))*(x < 0 ? -1 : 1); y = (1-Math.abs(t))*(y < 0 ? -1 : 1); } const l = 1/Math.hypot(x, y, z);
        for (let k = 0; k < 3; k++) nor[i*3+k] = (x*R[k*3]+y*R[k*3+1]+z*R[k*3+2])*l; } } o += len; }
  return netzGelaende(u, v, h, idx, nor, hmin, hmax, a);
}
function netzGelaende(u, v, h, idx, nor, hmin, hmax, a) { // a: bx, by Kachelgrösse in m, rand Schürzentiefe
  const n = u.length, f = 1/32767, dh = (hmax-hmin)*f;
  if (!nor) { nor = new Float32Array(n*3); for (let i = 0; i < idx.length; i += 3) { const [p, q, r] = [idx[i], idx[i+1], idx[i+2]], ax = (u[q]-u[p])*f*a.bx, ay = (v[q]-v[p])*f*a.by, az = (h[q]-h[p])*dh, bx = (u[r]-u[p])*f*a.bx, by = (v[r]-v[p])*f*a.by, bz = (h[r]-h[p])*dh, x = ay*bz-az*by, y = az*bx-ax*bz, z = ax*by-ay*bx; for (const k of [p, q, r]) { nor[k*3] += x; nor[k*3+1] += y; nor[k*3+2] += z; } }
    for (let i = 0; i < n; i++) { const l = 1/(Math.hypot(nor[i*3], nor[i*3+1], nor[i*3+2]) || 1); nor[i*3] *= l; nor[i*3+1] *= l; nor[i*3+2] *= l; } }
  const rand = [[], [], [], []]; for (let i = 0; i < n; i++) { if (u[i] <= 0) rand[0].push(i); if (v[i] <= 0) rand[1].push(i); if (u[i] >= 32767) rand[2].push(i); if (v[i] >= 32767) rand[3].push(i); }
  let zus = 0; rand.forEach((r, k) => { r.sort(k % 2 ? (p, q) => u[p]-u[q] : (p, q) => v[p]-v[q]); zus += r.length; });
  const vb = new ArrayBuffer((n+zus)*16), F = new Float32Array(vb), I8 = new Int8Array(vb), setz = (j, i, t) => { F[j*4] = (u[i]*f-.5)*a.bx; F[j*4+1] = (v[i]*f-.5)*a.by; F[j*4+2] = h[i]*dh-t; I8[j*16+12] = nor[i*3]*127; I8[j*16+13] = nor[i*3+1]*127; I8[j*16+14] = nor[i*3+2]*127; };
  for (let i = 0; i < n; i++) setz(i, i, 0);
  const ib = new (n+zus < 65535 ? Uint16Array : Uint32Array)(idx.length+rand.reduce((s, r) => s+Math.max(0, r.length-1)*6, 0)); ib.set(idx); let o = idx.length, j = n;
  for (const r of rand) for (let k = 0; k < r.length; k++) { setz(j, r[k], a.rand); if (k) { ib[o++] = r[k-1]; ib[o++] = r[k]; ib[o++] = j; ib[o++] = r[k-1]; ib[o++] = j; ib[o++] = j-1; } j++; }
  // Raster für die Höhenabfrage
  const G = 16, zellen = Array.from({ length: G*G }, () => []); for (let i = 0; i < idx.length; i += 3) { const p = idx[i], q = idx[i+1], r = idx[i+2], g = x => Math.max(0, Math.min(G-1, Math.floor(x*f*G))), x1 = g(Math.max(u[p], u[q], u[r])), y0 = g(Math.min(v[p], v[q], v[r])), y1 = g(Math.max(v[p], v[q], v[r])); for (let x = g(Math.min(u[p], u[q], u[r])); x <= x1; x++) for (let y = y0; y <= y1; y++) zellen[y*G+x].push(i/3); }
  const start = new Uint32Array(G*G+1); zellen.forEach((z, i) => start[i+1] = start[i]+z.length); const liste = new Uint32Array(start[G*G]); zellen.forEach((z, i) => liste.set(z, start[i]));
  const e = { vb, ib, n: ib.length, hmin, hmax, u, v, h, idx, nor, start, liste };
  return [e, [vb, ib.buffer, u.buffer, v.buffer, h.buffer, idx.buffer, nor.buffer, start.buffer, liste.buffer]];
}
function viertel(a) { // fehlende Kachel aus der übergeordneten ausschneiden
  const { u, v, h, idx, nor, qx, qy } = a, U = [], W = [], H = [], N = [], I = [], gab = new Map(), M = 16383.5;
  const neu = p => { const x = Math.max(0, Math.min(32767, Math.round((p[0]-qx*M)*2))), y = Math.max(0, Math.min(32767, Math.round((p[1]-qy*M)*2))), k = x*32768+y; let i = gab.get(k); if (i === undefined) { i = U.length; gab.set(k, i); U.push(x); W.push(y); H.push(p[2]); N.push(p[3], p[4], p[5]); } return i; };
  const schneide = (P, c, s) => { const E = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i+1)%P.length], dp = (p[c]-M)*s, dq = (q[c]-M)*s; if (dp >= 0) E.push(p); if (dp*dq < 0) { const t = dp/(dp-dq); E.push(p.map((w, k) => w+(q[k]-w)*t)); } } return E; };
  for (let i = 0; i < idx.length; i += 3) { let P = [0, 1, 2].map(k => { const j = idx[i+k]; return [u[j], v[j], h[j], nor[j*3], nor[j*3+1], nor[j*3+2]]; }); P = schneide(P, 0, qx ? 1 : -1); if (P.length > 2) P = schneide(P, 1, qy ? 1 : -1); if (P.length < 3) continue; const k = P.map(neu); for (let j = 2; j < k.length; j++) if (k[0] !== k[j-1] && k[j] !== k[j-1] && k[0] !== k[j]) I.push(k[0], k[j-1], k[j]); }
  return netzGelaende(Float32Array.from(U), Float32Array.from(W), Float32Array.from(H), Uint32Array.from(I), Float32Array.from(N), a.hmin, a.hmax, a);
}

/* ---- Erdmittelpunkt-Koordinaten in flache Ortskoordinaten (x Ost, y Nord, z Höhe) ---- */
function geodaetisch(x, y, z) { const lon = Math.atan2(y, x), p = Math.hypot(x, y); let la = Math.atan2(z, p*(1-E2)), N; for (let i = 0; i < 6; i++) { N = A_/Math.sqrt(1-E2*Math.sin(la)**2); la = Math.atan2(z+E2*N*Math.sin(la), p); } return [lon, la, p*Math.cos(la)+(z+E2*N*Math.sin(la))*Math.sin(la)-N]; }
function flach(c, ort) { // liefert Umrechner für Punkte relativ zum Zentrum c
  const [lo, la, hc] = geodaetisch(...c), sl = Math.sin(lo), cl = Math.cos(lo), sp = Math.sin(la), cp = Math.cos(la), W = Math.sqrt(1-E2*sp*sp), N = A_/W+hc, M = A_*(1-E2)/(W*W*W)+hc, fx = ort.kx/cp, fy = ort.ky, t = sp/cp/N, ox = (lo-ort.lon)*ort.kx, oy = (la-ort.lat)*ort.ky;
  return { ox, oy, oz: hc, um(x, y, z, o, i) { const e = -sl*x+cl*y, n = -sp*cl*x-sp*sl*y+cp*z, w = cp*cl*x+cp*sl*y+sp*z; o[i] = ox+e*(1+n*t)*fx/(N+w); o[i+1] = oy+(n-e*e*t/2)*fy/(M+w); o[i+2] = hc+w+(e*e+n*n)/(2*N); } };
}

/* ---- 3D Tiles: gemeinsamer Kopf, Stapeltabelle, glTF ---- */
const TD = new TextDecoder(), KT = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array, BYTE: Int8Array, UNSIGNED_BYTE: Uint8Array, SHORT: Int16Array, UNSIGNED_SHORT: Uint16Array, INT: Int32Array, UNSIGNED_INT: Uint32Array, FLOAT: Float32Array, DOUBLE: Float64Array };
function kopf(r, l) { const d = new DataView(r), q = [0, 1, 2, 3].map(i => d.getUint32(12+i*4, true)); let o = l; const js = n => { const s = TD.decode(new Uint8Array(r, o, n)).replace(/\0+$/, "").trim(); o += n; return s ? JSON.parse(s) : {}; }; const ft = js(q[0]), fb = o; o += q[1]; const bt = js(q[2]), bb = o; o += q[3]; return { ft, fb, bt, bb, o, d }; }
// Sammelbehälter (cmpt) in seine Kacheln zerlegen
function zerlege(r) { const d = new DataView(r), art = o => String.fromCharCode(d.getUint8(o), d.getUint8(o+1), d.getUint8(o+2), d.getUint8(o+3)), aus = [], geh = o => { const l = d.getUint32(o+8, true); if (art(o) === "cmpt") { let p = o+16; for (let i = d.getUint32(o+12, true); i > 0 && p+12 < o+l; i--) p += geh(p); } else aus.push([art(o), o || l < r.byteLength ? r.slice(o, o+l) : r]); return l; }; geh(0); return aus; }
function spalte(r, k, name, n) { const s = k.bt[name]; if (!s) return null; if (Array.isArray(s)) return s; const T = KT[s.componentType]; if (!T || s.type !== "SCALAR") return null; const b = k.bb+s.byteOffset; return new T(r.slice(b, b+n*T.BYTES_PER_ELEMENT)); }
const mal4 = (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c*4+r] += a[k*4+r]*b[c*4+k]; return o; };
function knotenM(n) { if (n.matrix) return n.matrix; const [x, y, z, w] = n.rotation || [0,0,0,1], s = n.scale || [1,1,1], t = n.translation || [0,0,0]; return [(1-2*(y*y+z*z))*s[0], 2*(x*y+z*w)*s[0], 2*(x*z-y*w)*s[0], 0, 2*(x*y-z*w)*s[1], (1-2*(x*x+z*z))*s[1], 2*(y*z+x*w)*s[1], 0, 2*(x*z+y*w)*s[2], 2*(y*z-x*w)*s[2], (1-2*(x*x+y*y))*s[2], 0, ...t, 1]; }
async function glbLesen(r, o) { // liefert Dreiecke: [{ pos (y oben), idx, bid, M }]
  const d = new DataView(r, o); if (d.getUint32(0, true) !== 0x46546C67) throw new Error("kein glTF"); const jl = d.getUint32(12, true), j = JSON.parse(TD.decode(new Uint8Array(r, o+20, jl))), bin = o+20+jl+8, aus = [];
  const KN = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
  const lies = i => { const a = j.accessors[i], bv = j.bufferViews[a.bufferView], T = KT[a.componentType], k = KN[a.type], S = bv.byteStride || k*T.BYTES_PER_ELEMENT, b = bin+(bv.byteOffset || 0)+(a.byteOffset || 0), z = new Float64Array(a.count*k), D = new DataView(r), g = { 5120: "getInt8", 5121: "getUint8", 5122: "getInt16", 5123: "getUint16", 5125: "getUint32", 5126: "getFloat32" }[a.componentType]; for (let v = 0; v < a.count; v++) for (let c = 0; c < k; c++) z[v*k+c] = D[g](b+v*S+c*T.BYTES_PER_ELEMENT, true); return norm(z, a); };
  const norm = (z, a) => { if (a.normalized) { const q = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 }[a.componentType]; if (q) for (let i = 0; i < z.length; i++) z[i] = Math.max(-1, z[i]/q); } return z; };
  const besuch = async (ni, P) => { const n = j.nodes[ni], M = mal4(P, knotenM(n));
    if (n.mesh !== undefined) for (const p of j.meshes[n.mesh].primitives) { if (p.mode !== undefined && p.mode !== 4) continue; const dc = p.extensions && p.extensions.KHR_draco_mesh_compression, B = Object.keys(p.attributes).find(k => /^_(BATCHID|FEATURE_ID_0)$/.test(k));
      if (!dc) { const pos = lies(p.attributes.POSITION); aus.push({ pos, idx: p.indices !== undefined ? lies(p.indices) : Float64Array.from({ length: pos.length/3 }, (_, i) => i), bid: B ? lies(p.attributes[B]) : null, M }); continue; }
      const { d: D } = await holeDraco(), bv = j.bufferViews[dc.bufferView], dec = new D.Decoder(), buf = new D.DecoderBuffer(), mesh = new D.Mesh(); buf.Init(new Int8Array(r, bin+(bv.byteOffset || 0), bv.byteLength), bv.byteLength);
      const st = dec.DecodeBufferToMesh(buf, mesh); if (!st.ok()) throw new Error("Draco: " + st.error_msg());
      const np = mesh.num_points(), nf = mesh.num_faces(), ip = D._malloc(nf*12); dec.GetTrianglesUInt32Array(mesh, nf*12, ip); const idx = new Uint32Array(D.HEAPU32.buffer, ip, nf*3).slice(); D._free(ip);
      const attr = (id, k, acc) => { const a = dec.GetAttributeByUniqueId(mesh, id), q = D._malloc(np*k*4); dec.GetAttributeDataArrayForAllPoints(mesh, a, D.DT_FLOAT32, np*k*4, q); const f = new Float32Array(D.HEAPF32.buffer, q, np*k).slice(); D._free(q); return norm(f, j.accessors[acc]); };
      aus.push({ pos: attr(dc.attributes.POSITION, 3, p.attributes.POSITION), idx, bid: B && dc.attributes[B] !== undefined ? attr(dc.attributes[B], 1, p.attributes[B]) : null, M }); D.destroy(mesh); D.destroy(buf); D.destroy(dec); }
    for (const k of n.children || []) await besuch(k, M); };
  for (const n of j.scenes[j.scene || 0].nodes) await besuch(n, [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
  return { teile: aus, rtc: j.extensions && j.extensions.CESIUM_RTC && j.extensions.CESIUM_RTC.center };
}
const FELDER = ["EGID", "GELAENDEPUNKT", "DACH_MIN", "DACH_MAX", "GESAMTHOEHE", "Longitude", "Latitude", "NAME_KOMPLETT"];
async function b3dm(a) { // Häuser und Bauwerke
  const l = []; for (const [t, r] of zerlege(await (await hole(a.url)).arrayBuffer())) if (t === "b3dm") { const [e] = await b3dmTeil(a, r); if (!e.leer) l.push(e); } return [{ liste: l, leer: !l.length }, []];
}
async function b3dmTeil(a, r) { // einzelne Dreiecke mit Flächennormale und Gebäudenummer
  const k = kopf(r, 28), { teile, rtc } = await glbLesen(r, k.o), n = k.ft.BATCH_LENGTH || 0; let c = k.ft.RTC_CENTER || rtc; if (c && !Array.isArray(c)) c = [...new Float32Array(r.slice(k.fb+c.byteOffset, k.fb+c.byteOffset+12))];
  let nt = 0, mitte = c; for (const t of teile) nt += t.idx.length/3;
  if (!mitte) { const t = teile.find(t => t.pos.length); if (!t) return [{ leer: true }, []]; const M = t.M, [x, y, z] = t.pos; mitte = [M[0]*x+M[4]*y+M[8]*z+M[12], -(M[2]*x+M[6]*y+M[10]*z+M[14]), M[1]*x+M[5]*y+M[9]*z+M[13]]; }
  const w = flach(mitte, a.ort), P = new Float64Array(nt*9), B = new Uint32Array(nt); let o = 0;
  for (const t of teile) { const M = t.M, v = new Float64Array(t.pos.length); for (let i = 0; i < v.length; i += 3) { const x = t.pos[i], y = t.pos[i+1], z = t.pos[i+2], X = M[0]*x+M[4]*y+M[8]*z+M[12], Y = M[1]*x+M[5]*y+M[9]*z+M[13], Z = M[2]*x+M[6]*y+M[10]*z+M[14]; w.um(X-(c ? 0 : mitte[0]), -Z-(c ? 0 : mitte[1]), Y-(c ? 0 : mitte[2]), v, i); }
    for (let i = 0; i+2 < t.idx.length; i += 3) { for (let q = 0; q < 3; q++) { const s = t.idx[i+q]*3; P[o*9+q*3] = v[s]; P[o*9+q*3+1] = v[s+1]; P[o*9+q*3+2] = v[s+2]; } B[o++] = t.bid ? Math.round(t.bid[t.idx[i]]) : 0; } }
  const vb = new ArrayBuffer(nt*3*24), F = new Float32Array(vb), S = new Int16Array(vb), U = new Uint32Array(vb), cpu = new Float32Array(nt*9), box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; let m = 0;
  for (let t = 0; t < nt; t++) { const q = t*9, ax = P[q+3]-P[q], ay = P[q+4]-P[q+1], az = P[q+5]-P[q+2], bx = P[q+6]-P[q], by = P[q+7]-P[q+1], bz = P[q+8]-P[q+2], nx = ay*bz-az*by, ny = az*bx-ax*bz, nz = ax*by-ay*bx, l = Math.hypot(nx, ny, nz); if (!(l > 1e-5)) continue;
    for (let e = 0; e < 3; e++) { const g = (m*3+e), x = P[q+e*3], y = P[q+e*3+1], z = P[q+e*3+2]; F[g*6] = x-w.ox; F[g*6+1] = y-w.oy; F[g*6+2] = z-w.oz; S[g*12+6] = nx/l*32767; S[g*12+7] = ny/l*32767; S[g*12+8] = nz/l*32767; U[g*6+5] = B[t]; cpu[m*9+e*3] = x; cpu[m*9+e*3+1] = y; cpu[m*9+e*3+2] = z; box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.min(box[2], z); box[3] = Math.max(box[3], x); box[4] = Math.max(box[4], y); box[5] = Math.max(box[5], z); } m++; }
  if (!m) return [{ leer: true }, []];
  // Raster für Kollision, Kamera und Fahrbahn
  const Z = 12, gx = Math.floor(box[0]/Z), gy = Math.floor(box[1]/Z), nx = Math.floor(box[3]/Z)-gx+1, ny = Math.floor(box[4]/Z)-gy+1, zell = new Map(); for (let t = 0; t < m; t++) { const q = t*9, f = v => Math.floor(v/Z), x1 = f(Math.max(cpu[q], cpu[q+3], cpu[q+6])), y0 = f(Math.min(cpu[q+1], cpu[q+4], cpu[q+7])), y1 = f(Math.max(cpu[q+1], cpu[q+4], cpu[q+7])); for (let x = f(Math.min(cpu[q], cpu[q+3], cpu[q+6])); x <= x1; x++) for (let y = y0; y <= y1; y++) { const s = (y-gy)*nx+x-gx; let l = zell.get(s); if (!l) zell.set(s, l = []); l.push(t); } }
  for (const [s, l] of zell) zell.set(s, Uint32Array.from(l));
  const kanten = a.kanten ? brueckenKanten(cpu, m, { Z, gx, gy, nx, zell }) : null;
  const tab = {}; if (a.tab) for (const f of FELDER) { const s = spalte(r, k, f, n); if (s) tab[f] = Array.from(s); }
  return [{ vb: vb.slice(0, m*72), n: m*3, off: [w.ox, w.oy, w.oz], cpu: cpu.slice(0, m*9), box, zell, Z, gx, gy, nx, ny, anz: n, tab, kanten }, []];
}
async function i3dm(a) { // Bäume: Ort, Bodenhöhe und Baumhöhe
  const teile = zerlege(await (await hole(a.url)).arrayBuffer()).filter(t => t[0] === "i3dm"), alle = [];
  for (const [, r] of teile) {
    const k = kopf(r, 32), F = k.ft, n = F.INSTANCES_LENGTH || 0, aus = new Float32Array(n*4), D = k.d, t = new Float64Array(3); if (!n) continue;
    const q = F.POSITION_QUANTIZED, vo = F.QUANTIZED_VOLUME_OFFSET, vs = F.QUANTIZED_VOLUME_SCALE, f32 = o => D.getFloat32(k.fb+o, true), P = i => q ? [0, 1, 2].map(c => D.getUint16(k.fb+q.byteOffset+i*6+c*2, true)/65535*vs[c]+vo[c]) : [0, 1, 2].map(c => f32(F.POSITION.byteOffset+i*12+c*4));
    const c = F.RTC_CENTER || P(0), w = flach(c, a.ort), rel = F.RTC_CENTER ? [0, 0, 0] : c, boden = spalte(r, k, "Height", n);
    for (let i = 0; i < n; i++) { const p = P(i); w.um(p[0]-rel[0], p[1]-rel[1], p[2]-rel[2], t, 0); aus[i*4] = t[0]; aus[i*4+1] = t[1]; aus[i*4+2] = boden && Math.abs(boden[i]-t[2]) < 3 ? boden[i] : t[2]; aus[i*4+3] = F.SCALE ? f32(F.SCALE.byteOffset+i*4) : F.SCALE_NON_UNIFORM ? f32(F.SCALE_NON_UNIFORM.byteOffset+i*12+4) : 10; }
    alle.push(aus);
  }
  const b = new Float32Array(alle.reduce((s, x) => s+x.length, 0)); let o = 0; for (const x of alle) { b.set(x, o); o += x.length; } return [{ b, leer: !b.length }, [b.buffer]];
}
/* Freie Kanten der Brückenplatten: dort kommt später ein Geländer hin */
function brueckenKanten(q, m, g) {
  const flach = new Uint8Array(m); for (let t = 0; t < m; t++) { const o = t*9, bx = q[o+3]-q[o], by = q[o+4]-q[o+1], bz = q[o+5]-q[o+2], cx = q[o+6]-q[o], cy = q[o+7]-q[o+1], cz = q[o+8]-q[o+2], nz = bx*cy-by*cx, l = Math.hypot(by*cz-bz*cy, bz*cx-bx*cz, nz); flach[t] = Math.abs(nz) > .8*l && Math.abs(nz) > .02 ? 1 : 0; }
  const ueber = (x, y, von, bis) => { const l = g.zell.get((Math.floor(y/g.Z)-g.gy)*g.nx+Math.floor(x/g.Z)-g.gx); if (l) for (const t of l) { if (!flach[t]) continue; const o = t*9, bx = q[o+3]-q[o], by = q[o+4]-q[o+1], cx = q[o+6]-q[o], cy = q[o+7]-q[o+1], nz = bx*cy-by*cx, px = x-q[o], py = y-q[o+1], u = (px*cy-py*cx)/nz, w = (py*bx-px*by)/nz; if (u < -.001 || w < -.001 || u+w > 1.001) continue; const z = q[o+2]+u*(q[o+5]-q[o+2])+w*(q[o+8]-q[o+2]); if (z > von && z < bis) return true; } return false; };
  const aus = [];
  for (let t = 0; t < m; t++) { if (!flach[t]) continue; const o = t*9, mx = (q[o]+q[o+3]+q[o+6])/3, my = (q[o+1]+q[o+4]+q[o+7])/3, mz = (q[o+2]+q[o+5]+q[o+8])/3; if (ueber(mx, my, mz+.3, mz+3.5)) continue; // nur Oberseiten
    for (let e = 0; e < 3; e++) { const a = o+e*3, b = o+(e+1)%3*3, dx = q[b]-q[a], dy = q[b+1]-q[a+1], l = Math.hypot(dx, dy); if (l < .25) continue; let nx = dy/l, ny = -dx/l; const ex = (q[a]+q[b])/2, ey = (q[a+1]+q[b+1])/2, ez = (q[a+2]+q[b+2])/2; if ((mx-ex)*nx+(my-ey)*ny > 0) { nx = -nx; ny = -ny; } if (ueber(ex+nx*.2, ey+ny*.2, ez-.5, ez+.5)) continue; aus.push(q[a], q[a+1], q[a+2], q[b], q[b+1], q[b+2], nx, ny); } }
  return Float32Array.from(aus);
}

/* ---- Kartenkacheln (Mapbox Vector Tiles): Strassen, Wege, Bäche, Flüsse ---- */
function mvt(b) {
  const u = new Uint8Array(b), D = new DataView(b), text = q => TD.decode(u.subarray(q[0], q[1])); let p = 0;
  const v = () => { let r = 0, s = 1, x; do { x = u[p++]; r += (x & 127)*s; s *= 128; } while (x > 127); return r; };
  const lies = (e, f) => { while (p < e) { const t = v(), n = Math.floor(t/8), w = t & 7; if (w === 0) f(n, v()); else if (w === 2) { const l = v(), q = p+l; f(n, [p, q]); p = q; } else if (w === 5) { f(n, D.getFloat32(p, true)); p += 4; } else { f(n, D.getFloat64(p, true)); p += 8; } } };
  const L = {};
  lies(u.length, (n, r) => { if (n !== 3) return; p = r[0]; const l = { k: [], w: [], f: [], e: 4096, n: "" };
    lies(r[1], (n, r) => { if (n === 1) l.n = text(r); else if (n === 3) l.k.push(text(r)); else if (n === 5) l.e = r; else if (n === 2) l.f.push(r); else if (n === 4) { p = r[0]; let o; lies(r[1], (_, r) => o = Array.isArray(r) ? text(r) : r); l.w.push(o); } });
    if (!/^(transportation|waterway|water|building)$/.test(l.n)) return;
    L[l.n] = l.f.map(r => { p = r[0]; const f = { a: {}, t: 0, g: [], e: l.e }; let tg, ge; lies(r[1], (n, r) => { if (n === 2) tg = r; else if (n === 3) f.t = r; else if (n === 4) ge = r; }); if (tg) { p = tg[0]; while (p < tg[1]) { const k = v(), w = v(); f.a[l.k[k]] = l.w[w]; } } if (!ge) return f; p = ge[0]; let x = 0, y = 0, c; while (p < ge[1]) { const h = v(), id = h & 7; for (let i = Math.floor(h/8); i > 0; i--) { if (id === 7) break; const a = v(), b = v(); x += (a >>> 1) ^ -(a & 1); y += (b >>> 1) ^ -(b & 1); if (id === 1) f.g.push(c = []); c.push(x, y); } } return f; }); });
  return L;
}
// Art: [halbe Breite mindestens, üblich, höchstens]
const WEGE = { motorway: [4.5, 5.5, 7], haupt: [2.6, 3.1, 4.8], minor: [1.3, 2.1, 3.3], track: [.9, 1.35, 1.9], footway: [.6, .95, 1.7], path: [.25, .4, .7], rail: [1.6, 1.8, 2] };
async function karte({ url, z, x, y, ort }) {
  const L = mvt(await (await hole(url)).arrayBuffer()), n = 2**z, um = (g, e) => { const o = new Float64Array(g.length); for (let i = 0; i < g.length; i += 2) { o[i] = (((x+g[i]/e)/n-.5)*2*Math.PI-ort.lon)*ort.kx; o[i+1] = (Math.atan(Math.sinh(Math.PI*(1-2*(y+g[i+1]/e)/n)))-ort.lat)*ort.ky; } return o; };
  const teile = (g, max) => { const o = []; for (let i = 0; i+3 < g.length; i += 2) { const k = Math.max(1, Math.ceil(Math.hypot(g[i+2]-g[i], g[i+3]-g[i+1])/max)); for (let j = 0; j < k; j++) o.push(g[i]+(g[i+2]-g[i])*j/k, g[i+1]+(g[i+3]-g[i+1])*j/k); } o.push(g[g.length-2], g[g.length-1]); return Float64Array.from(o); };
  const zell = new Map(); for (const f of L.building || []) if (f.t === 3 && f.g[0]) { const q = um(f.g[0].slice(0, 2), f.e), k = Math.floor(q[0]/40)+"/"+Math.floor(q[1]/40); zell.set(k, (zell.get(k) || 0)+1); }
  const innen = (px, py) => { let n = 0; const a = Math.floor(px/40), b = Math.floor(py/40); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) n += zell.get((a+i)+"/"+(b+j)) || 0; return n >= 5; }; // innerorts: mehrere Häuser rundum
  const laenger = (o, w) => { if (w) for (const [a, b] of [[0, 2], [o.length-2, o.length-4]]) { const dx = o[a]-o[b], dy = o[a+1]-o[b+1], l = Math.hypot(dx, dy) || 1; o[a] += dx/l*w; o[a+1] += dy/l*w; } return o; };
  const linien = [], baeche = [], flaechen = [];
  for (const f of L.transportation || []) { if (f.t !== 2 || f.a.brunnel === "tunnel") continue; const c = f.a.class, art = c === "motorway" ? c : /^(trunk|primary|secondary|tertiary)$/.test(c) ? "haupt" : /^(minor|service|residential|raceway)$/.test(c) ? "minor" : c === "track" ? c : /^(footway|pedestrian|cycleway)$/.test(c) ? "footway" : c === "path" ? c : /rail/.test(c) ? "rail" : null; if (!art) continue;
    for (const g of f.g) { if (g.length < 4) continue; const p = teile(laenger(um(g, f.e), f.a.brunnel === "bridge" ? 7 : 0), 6), m = p.length/2, w = WEGE[art], ortsteil = new Uint8Array(m); for (let i = 0; i < m; i++) ortsteil[i] = innen(p[i*2], p[i*2+1]) ? 1 : 0; for (let q = 0; q < 2; q++) { const c = ortsteil.slice(); for (let i = 0; i < m; i++) { let a = 0, b = 0; for (let j = Math.max(0, i-7); j <= Math.min(m-1, i+7); j++) { a += c[j]; b++; } ortsteil[i] = a*2 > b ? 1 : 0; } } linien.push({ art, p, w, fest: f.a.surface !== "unpaved" && art !== "rail" ? 1 : 0, bruecke: f.a.brunnel === "bridge" ? 1 : 0, ortsteil }); } }
  for (const f of L.waterway || []) { if (f.t !== 2 || !/^(river|stream|canal|ditch|drain)$/.test(f.a.class) || f.a.brunnel === "tunnel") continue; for (const g of f.g) if (g.length >= 4) baeche.push({ p: teile(um(g, f.e), 5), w: +f.a.width || 1, fluss: f.a.class === "river" ? 1 : 0 }); }
  for (const f of L.water || []) if (f.t === 3) flaechen.push({ art: f.a.class, r: f.g.map(g => Float32Array.from(um(g, f.e))) });
  return [{ linien, baeche, flaechen }, []];
}
/* Strassenrand im Luftbild suchen: quer zur Fahrbahn, bis sich der Farbton ändert */
const farbK = new Map();
function farbKachel(x, y) { const k = x+"/"+y; let b = farbK.get(k); if (!b) { b = (async () => { const q = await createImageBitmap(await (await hole(`${WMTS}ch.swisstopo.swissimage/default/current/3857/19/${x}/${y}.jpeg`)).blob()), c = new OffscreenCanvas(256, 256).getContext("2d", { willReadFrequently: true }); c.drawImage(q, 0, 0); q.close(); return c.getImageData(0, 0, 256, 256).data; })().catch(() => null); farbK.set(k, b); if (farbK.size > 90) farbK.delete(farbK.keys().next().value); } return b; }
async function breite({ p, w, ort }) {
  const n = 2**19, m = p.length/2, px = (x, y) => [((ort.lon+x/ort.kx)/(2*Math.PI)+.5)*n*256, (1-Math.asinh(Math.tan(ort.lat+y/ort.ky))/Math.PI)/2*n*256], K = new Map(), noetig = new Set(), max = w[2]+.8;
  for (let i = 0; i < m; i++) { const [a, b] = px(p[i*2], p[i*2+1]); for (const dx of [-26, 26]) for (const dy of [-26, 26]) noetig.add(Math.floor((a+dx)/256)+"/"+Math.floor((b+dy)/256)); }
  await Promise.all([...noetig].map(async k => K.set(k, await farbKachel(...k.split("/").map(Number)))));
  const ton = (x, y) => { const [a, b] = px(x, y), k = K.get(Math.floor(a/256)+"/"+Math.floor(b/256)); if (!k) return null; let r = 0, g = 0, h = 0; const i = Math.floor(a) & 255, j = Math.floor(b) & 255, o = (j*256+i)*4; r = k[o]; g = k[o+1]; h = k[o+2]; const s = r+g+h; return s < 95 ? null : [(r-g)/s, (h-g)/s, s/3]; };
  const med = l => { l.sort((a, b) => a-b); return l[l.length >> 1]; }, quer = [], kern = [];
  for (let i = 0; i < m; i++) { const a = Math.max(0, i-1)*2, b = Math.min(m-1, i+1)*2, dx = p[b]-p[a], dy = p[b+1]-p[a+1], l = Math.hypot(dx, dy) || 1; quer.push([-dy/l, dx/l]); const t = []; for (let q = -w[0]*.7; q <= w[0]*.7; q += .2) { const c = ton(p[i*2]-dy/l*q, p[i*2+1]+dx/l*q); if (c) t.push(c); } kern.push(t.length > 1 ? [med(t.map(c => c[0])), med(t.map(c => c[1]))] : null); }
  const roh = [new Array(m).fill(null), new Array(m).fill(null)];
  for (let i = 0; i < m; i++) { const um = []; for (let j = Math.max(0, i-4); j <= Math.min(m-1, i+4); j++) if (kern[j]) um.push(kern[j]); if (!um.length || !kern[i]) continue; const c0 = [med(um.map(c => c[0])), med(um.map(c => c[1]))]; if (c0[0]+c0[1] < -.075) continue; // Kronendach über der Strasse
    if (Math.abs(kern[i][0]-c0[0])+Math.abs(kern[i][1]-c0[1]) > .035) continue;
    for (const [k, v] of [[0, 1], [1, -1]]) { let f = 0; for (let q = .3; q <= max; q += .15) { const c = ton(p[i*2]+quer[i][0]*q*v, p[i*2+1]+quer[i][1]*q*v); if (c && Math.abs(c[0]-c0[0])+Math.abs(c[1]-c0[1])*.8 > .034) { if (++f === 3) { const d = q-.33; if (d > w[0]*.6) roh[k][i] = d; break; } } else if (c) f = 0; } } }
  const aus = new Float32Array(m*2); let treffer = 0; for (const k of [0, 1]) { const g = new Array(m); for (let i = 0; i < m; i++) { const l = []; for (let j = Math.max(0, i-6); j <= Math.min(m-1, i+6); j++) if (roh[k][j] !== null) l.push(roh[k][j]); if (roh[k][i] !== null) treffer++; g[i] = Math.max(w[0], Math.min(w[2], l.length > 2 ? med(l) : w[1])); } for (let i = 0; i < m; i++) { let s = 0, n = 0; for (let j = Math.max(0, i-3); j <= Math.min(m-1, i+3); j++) { s += g[j]; n++; } aus[i*2+k] = s/n; } }
  return [{ b: aus, treffer: treffer/(2*m) }, [aus.buffer]];
}
const ARBEIT = { karte, breite, bild, gelaende, viertel: async a => viertel(a), b3dm, i3dm };
onmessage = async ({ data: a }) => { try { const [e, t] = await ARBEIT[a.art](a); postMessage({ nr: a.nr, e }, t); } catch (f) { postMessage({ nr: a.nr, fehler: String(f && f.message || f), status: f && f.status || 0 }); } };
