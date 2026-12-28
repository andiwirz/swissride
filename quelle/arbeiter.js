/* Läuft im Worker: Kacheln holen, entpacken und fertig für die Grafikkarte aufbereiten */
const A_ = 6378137, E2 = .00669437999014;
let draco = null;
function holeDraco() {
  // Fremder Code: läuft nur, wenn seine Prüfsumme stimmt. Nach einem Fehler beim nächsten Mal neu versuchen.
  return draco || (draco = (async () => { const [js, wasmBinary] = await Promise.all([holeGeprueft("draco_wasm_wrapper.js").then(a => a.text()), holeGeprueft("draco_decoder.wasm").then(a => a.arrayBuffer())]), u = URL.createObjectURL(new Blob([js], { type: "text/javascript" })); importScripts(u); URL.revokeObjectURL(u); return await new Promise((ok, nein) => { const m = DracoDecoderModule({ wasmBinary, onModuleLoaded: d => ok({ d }) }); if (m && m.then) m.then(d => ok({ d }), nein); }); })().catch(f => { draco = null; throw f; }));
}
const holeGeprueft = n => fetch(DRACO.adresse+n, { integrity: DRACO.summe[n], signal: AbortSignal.timeout(FRIST) }).then(a => { if (!a.ok) throw new Error("Draco: HTTP "+a.status); return a; }), FRIST = 60000; // eine hängende Verbindung darf den Nachschub nicht aufhalten
const hole = async (u, kopf) => { const a = await fetch(u, { headers: kopf || {}, signal: AbortSignal.timeout(FRIST) }); if (!a.ok) { const e = new Error("HTTP " + a.status); e.status = a.status; throw e; } return a; };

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
const FELDER = ["EGID", "GELAENDEPUNKT", "DACH_MIN", "DACH_MAX", "GESAMTHOEHE", "Longitude", "Latitude", "NAME_KOMPLETT", "OBJEKTART"];
async function b3dm(a) { // Häuser und Bauwerke
  const l = []; for (const [t, r] of zerlege(await (await hole(a.url)).arrayBuffer())) if (t === "b3dm") { const [e] = await b3dmTeil(a, r); if (!e.leer) l.push(e); } return [{ liste: l, leer: !l.length }, l.flatMap(e => [e.vb, e.cpu.buffer, e.zs.buffer, e.zl.buffer])]; // übergeben statt kopieren
}
const seilbahnen = R => { const S = new Set(); if (R) for (let i = 0; i < R.length; i++) if (R[i] > 0) S.add(i); return S.size ? S : null; }; // In der Ebene der Brücken stecken auch Sessellifte, Seilbahnen und Skilifte, das Seil als Schlauch von 1 bis 2 m Dicke. Nur sie haben einen BufferRadius
async function b3dmTeil(a, r) { // einzelne Dreiecke mit Flächennormale und Gebäudenummer
  const k = kopf(r, 28), { teile, rtc } = await glbLesen(r, k.o), n = k.ft.BATCH_LENGTH || 0; let c = k.ft.RTC_CENTER || rtc; if (c && !Array.isArray(c)) c = [...new Float32Array(r.slice(k.fb+c.byteOffset, k.fb+c.byteOffset+12))];
  let nt = 0, mitte = c; for (const t of teile) nt += t.idx.length/3;
  if (!mitte) { const t = teile.find(t => t.pos.length); if (!t) return [{ leer: true }, []]; const M = t.M, [x, y, z] = t.pos; mitte = [M[0]*x+M[4]*y+M[8]*z+M[12], -(M[2]*x+M[6]*y+M[10]*z+M[14]), M[1]*x+M[5]*y+M[9]*z+M[13]]; }
  const w = flach(mitte, a.ort), P = new Float64Array(nt*9), B = new Uint32Array(nt), seil = a.kanten ? seilbahnen(spalte(r, k, "BufferRadius", n)) : null; let o = 0;
  for (const t of teile) { const M = t.M, v = new Float64Array(t.pos.length); for (let i = 0; i < v.length; i += 3) { const x = t.pos[i], y = t.pos[i+1], z = t.pos[i+2], X = M[0]*x+M[4]*y+M[8]*z+M[12], Y = M[1]*x+M[5]*y+M[9]*z+M[13], Z = M[2]*x+M[6]*y+M[10]*z+M[14]; w.um(X-(c ? 0 : mitte[0]), -Z-(c ? 0 : mitte[1]), Y-(c ? 0 : mitte[2]), v, i); }
    for (let i = 0; i+2 < t.idx.length; i += 3) { if (seil && t.bid && seil.has(Math.round(t.bid[t.idx[i]]))) continue; for (let q = 0; q < 3; q++) { const s = t.idx[i+q]*3; P[o*9+q*3] = v[s]; P[o*9+q*3+1] = v[s+1]; P[o*9+q*3+2] = v[s+2]; } B[o++] = t.bid ? Math.round(t.bid[t.idx[i]]) : 0; } }
  const tab = {}; if (a.tab) for (const f of FELDER) { const s = spalte(r, k, f, n); if (s) tab[f] = Array.from(s); }
  return koerper(P, B, o, w, a, n, tab);
}
function koerper(P, B, nt, w, a, n, tab) { // Dreiecke für die Grafikkarte, Raster für Kollision und Fahrbahn
  const vb = new ArrayBuffer(nt*3*24), F = new Float32Array(vb), S = new Int16Array(vb), U = new Uint32Array(vb), cpu = new Float32Array(nt*9), box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; let m = 0;
  for (let t = 0; t < nt; t++) { const q = t*9, ax = P[q+3]-P[q], ay = P[q+4]-P[q+1], az = P[q+5]-P[q+2], bx = P[q+6]-P[q], by = P[q+7]-P[q+1], bz = P[q+8]-P[q+2], nx = ay*bz-az*by, ny = az*bx-ax*bz, nz = ax*by-ay*bx, l = Math.hypot(nx, ny, nz); if (!(l > 1e-5)) continue;
    for (let e = 0; e < 3; e++) { const g = (m*3+e), x = P[q+e*3], y = P[q+e*3+1], z = P[q+e*3+2]; F[g*6] = x-w.ox; F[g*6+1] = y-w.oy; F[g*6+2] = z-w.oz; S[g*12+6] = nx/l*32767; S[g*12+7] = ny/l*32767; S[g*12+8] = nz/l*32767; U[g*6+5] = B[t]; cpu[m*9+e*3] = x; cpu[m*9+e*3+1] = y; cpu[m*9+e*3+2] = z; box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.min(box[2], z); box[3] = Math.max(box[3], x); box[4] = Math.max(box[4], y); box[5] = Math.max(box[5], z); } m++; }
  if (!m) return [{ leer: true }, []];
  // Raster für Kollision, Kamera und Fahrbahn
  const Z = 12, gx = Math.floor(box[0]/Z), gy = Math.floor(box[1]/Z), nx = Math.floor(box[3]/Z)-gx+1, ny = Math.floor(box[4]/Z)-gy+1, zell = new Map(); for (let t = 0; t < m; t++) { const q = t*9, f = v => Math.floor(v/Z), x1 = f(Math.max(cpu[q], cpu[q+3], cpu[q+6])), y0 = f(Math.min(cpu[q+1], cpu[q+4], cpu[q+7])), y1 = f(Math.max(cpu[q+1], cpu[q+4], cpu[q+7])); for (let x = f(Math.min(cpu[q], cpu[q+3], cpu[q+6])); x <= x1; x++) for (let y = y0; y <= y1; y++) { const s = (y-gy)*nx+x-gx; let l = zell.get(s); if (!l) zell.set(s, l = []); l.push(t); } }
  for (const [s, l] of zell) zell.set(s, Uint32Array.from(l));
  const stuetzen = a.tab ? vordaecher(cpu, Uint32Array.from({ length: m }, (_, t) => U[t*18+5]), m, S) : null, kanten = a.kanten ? brueckenKanten(cpu, m, { Z, gx, gy, nx, zell }) : null;
  const zs = new Uint32Array(nx*ny+1), zl = new Uint32Array([...zell.values()].reduce((s, l) => s+l.length, 0)); for (let i = 0, o = 0; i < nx*ny; i++) { const l = zell.get(i); if (l) { zl.set(l, o); o += l.length; } zs[i+1] = o; } // Zelle i: Dreiecke zl[zs[i]] bis zl[zs[i+1]]
  return [{ vb: vb.slice(0, m*72), n: m*3, off: [w.ox, w.oy, w.oz], cpu: cpu.slice(0, m*9), box, zs, zl, Z, gx, gy, nx, ny, anz: n, tab, kanten, stuetzen }, []];
}
/* Eigene Brückenplatte, wo swisstopo keine liefert. p: je Punkt x, y, Höhe links und rechts, halbe Breite links und rechts. Stücke am Ufer (ufer) zeichnen die Strasse, die am Boden darunter liegt. stoff: siehe betonF im Shader */
function platte({ p, dick, ufer, stoff = 0 }) {
  const m = p.length/6, T = [], L = [], R = [], ab = v => [v[0], v[1], v[2]-dick], quad = (a, b, c, d) => T.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < m; i++) { const a = Math.max(0, i-1)*6, b = Math.min(m-1, i+1)*6, dx = p[b]-p[a], dy = p[b+1]-p[a+1], l = Math.hypot(dx, dy) || 1, o = i*6; L.push([p[o]-dy/l*p[o+4], p[o+1]+dx/l*p[o+4], p[o+2]]); R.push([p[o]+dy/l*p[o+5], p[o+1]-dx/l*p[o+5], p[o+3]]); }
  for (let i = 0; i+1 < m; i++) { const a = L[i], b = L[i+1], c = R[i+1], d = R[i]; quad(d, c, b, a); quad(ab(a), ab(b), ab(c), ab(d)); quad(a, b, ab(b), ab(a)); quad(c, d, ab(d), ab(c)); } quad(L[0], ab(L[0]), ab(R[0]), R[0]); quad(R[m-1], ab(R[m-1]), ab(L[m-1]), L[m-1]);
  return koerper(Float64Array.from(T), new Uint32Array(T.length/9).fill(ufer ? 4 : stoff), T.length/9, { ox: p[0], oy: p[1], oz: p[2] }, { kanten: true }, 0, {});
}
/* Freistehende Dächer: swisstopo liefert Dachplatte und Wände meist als getrennte Körper. Ragt eine Platte weit über die Wände hinaus, fehlt dort die Stütze.
   Bei manchen Häusern hängen Dach und Wände zusammen: Dort gehören nur Unterseite und Dachkante zur Platte, sonst stünde das ganze Haus weiss und ohne Fenster da.
   Markiert solche Platten in der vierten Zahl der Normale und schlägt Standorte für Stützen vor: x, y, Höhe der Unterseite, 1 = Träger zur vorherigen Stütze */
const DACH = { frei: 1.8, stuetze: 3.2, feld: 7.5, ein: .4 };
function vordaecher(q, B, m, S) {
  const je = new Map(), aus = []; for (let t = 0; t < m; t++) { let l = je.get(B[t]); if (!l) je.set(B[t], l = []); l.push(t); }
  const K = (x, y, z) => Math.round(x*20)+"/"+Math.round(y*20)+"/"+Math.round(z*20);
  for (const T of je.values()) { const n = T.length; if (n < 6) continue; const el = new Int32Array(n).map((_, i) => i), f = i => { while (el[i] !== i) i = el[i] = el[el[i]]; return i; }, ecke = new Map(), art = new Uint8Array(n), key = new Array(n*3), wand = [], hochkant = new Uint8Array(n);
    for (let i = 0; i < n; i++) { const o = T[i]*9, ax = q[o+3]-q[o], ay = q[o+4]-q[o+1], az = q[o+5]-q[o+2], bx = q[o+6]-q[o], by = q[o+7]-q[o+1], bz = q[o+8]-q[o+2], nz = ax*by-ay*bx, l = Math.hypot(ay*bz-az*by, az*bx-ax*bz, nz) || 1; art[i] = nz/l > .3 ? 1 : nz/l < -.3 ? 2 : 0;
      for (let c = 0; c < 3; c++) { const k = key[i*3+c] = K(q[o+c*3], q[o+c*3+1], q[o+c*3+2]), j = ecke.get(k); if (j === undefined) ecke.set(k, i); else el[f(i)] = f(j); }
      if (!art[i]) { let L = 0, p = 0, r = 3; for (const [u, v] of [[0, 3], [3, 6], [6, 0]]) { const d = Math.hypot(q[o+u]-q[o+v], q[o+u+1]-q[o+v+1]); if (d > L) { L = d; p = u; r = v; } } if (Math.max(q[o+2], q[o+5], q[o+8])-Math.min(q[o+2], q[o+5], q[o+8]) > 1.2) hochkant[i] = 1; if (L > .05 && l/L > 1) wand.push([q[o+p], q[o+p+1], q[o+r], q[o+r+1], Math.max(q[o+2], q[o+5], q[o+8])]); } } // l/L: wie hoch die Wand ist; die Dachkante ist nur dünn
    const platten = new Map(); for (let i = 0; i < n; i++) if (art[i] === 2) { const r = f(i); let p = platten.get(r); if (!p) platten.set(r, p = []); p.push(i); }
    for (const [r, P] of platten) { let fl = 0; const rand = new Map(); for (const i of P) { const o = T[i]*9; fl += Math.abs((q[o+3]-q[o])*(q[o+7]-q[o+1])-(q[o+4]-q[o+1])*(q[o+6]-q[o]))/2; for (let c = 0; c < 3; c++) { const a = key[i*3+c], b = key[i*3+(c+1)%3]; if (rand.has(b+">"+a)) rand.delete(b+">"+a); else rand.set(a+">"+b, [a, b, o+c*3, o+(c+1)%3*3]); } } if (fl < 9) continue;
      const weit = (x, y, z) => { let d = 1e9; for (const w of wand) { if (w[4] < z-1.3) continue; const ex = w[2]-w[0], ey = w[3]-w[1], t = Math.max(0, Math.min(1, ((x-w[0])*ex+(y-w[1])*ey)/(ex*ex+ey*ey))), k = Math.hypot(x-w[0]-ex*t, y-w[1]-ey*t); if (k < d) d = k; } return d; };
      let max = 0; for (const [, , a, b] of rand.values()) for (const t of [0, .5]) max = Math.max(max, weit(q[a]+(q[b]-q[a])*t, q[a+1]+(q[b+1]-q[a+1])*t, q[a+2]+(q[b+2]-q[a+2])*t)); if (max < DACH.frei) continue;
      let haus = false; for (let i = 0; i < n && !haus; i++) haus = hochkant[i] === 1 && f(i) === r;
      for (let i = 0; i < n; i++) if (f(i) === r && !hochkant[i] && !(haus && art[i] === 1)) for (let c = 0; c < 3; c++) S[(T[i]*3+c)*12+9] = 32767; if (max < DACH.stuetze) continue;
      // Umriss ablaufen: Ecken, dazwischen alle paar Meter eine Stütze, etwas nach innen gerückt
      const von = new Map(); for (const v of rand.values()) von.set(v[0], v); const hoch = (x, y) => { for (const i of P) { const o = T[i]*9, bx = q[o+3]-q[o], by = q[o+4]-q[o+1], cx = q[o+6]-q[o], cy = q[o+7]-q[o+1], nz = bx*cy-by*cx, u = ((x-q[o])*cy-(y-q[o+1])*cx)/nz, w = ((y-q[o+1])*bx-(x-q[o])*by)/nz; if (u > -.01 && w > -.01 && u+w < 1.01) return q[o+2]+u*(q[o+5]-q[o+2])+w*(q[o+8]-q[o+2]); } return null; };
      while (von.size) { let [k, v] = von.entries().next().value; const R = []; while (v) { von.delete(k); R.push([q[v[2]], q[v[2]+1]]); k = v[1]; v = von.get(k); } const E = R.filter((p, i) => { const a = R[(i+R.length-1)%R.length], b = R[(i+1)%R.length], ux = p[0]-a[0], uy = p[1]-a[1], vx = b[0]-p[0], vy = b[1]-p[1]; return Math.abs(Math.atan2(ux*vy-uy*vx, ux*vx+uy*vy)) > .16; }); if (E.length < 3) continue; let vor = false;
        for (let i = 0; i < E.length; i++) { const a = E[(i+E.length-1)%E.length], p = E[i], b = E[(i+1)%E.length], l0 = Math.hypot(p[0]-a[0], p[1]-a[1]) || 1, l1 = Math.hypot(b[0]-p[0], b[1]-p[1]) || 1, n0 = [(p[1]-a[1])/l0, -(p[0]-a[0])/l0], n1 = [(b[1]-p[1])/l1, -(b[0]-p[0])/l1], ein = DACH.ein, s2 = 1+n0[0]*n1[0]+n0[1]*n1[1]; // Unterseite: das Innere liegt rechts der Laufrichtung
          const orte = [[p[0]+(n0[0]+n1[0])/Math.max(s2, .4)*ein, p[1]+(n0[1]+n1[1])/Math.max(s2, .4)*ein]]; for (let j = 1, z = Math.ceil(l1/DACH.feld); j < z; j++) orte.push([p[0]+(b[0]-p[0])*j/z+n1[0]*ein, p[1]+(b[1]-p[1])*j/z+n1[1]*ein]);
          for (const [x, y] of orte) { const z = hoch(x, y); if (z === null || weit(x, y, z) < DACH.stuetze-ein) { vor = false; continue; } aus.push(x, y, z, vor ? 1 : 0); vor = true; } } } } }
  return Float32Array.from(aus);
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
    if (!/^(transportation|waterway|water|building|landuse|poi)$/.test(l.n)) return;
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
  const linien = [], tram = [], tunnel = [], roehren = [], baeche = [], flaechen = [];
  for (const f of L.transportation || []) { if (f.t !== 2) continue; if (f.a.brunnel === "tunnel") { if (f.a.class === "rail" && f.a.subclass !== "funicular") for (const g of f.g) if (g.length >= 4) tunnel.push({ p: teile(um(g, f.e), 12), spur: f.a.subclass === "narrow_gauge" ? .71 : 1, neben: f.a.service ? 1 : 0, tunnel: 1 }); if (f.a.class === "rail" || f.a.subclass === "steps") continue; } const c = f.a.class, imBerg = f.a.brunnel === "tunnel" ? 1 : 0, art = c === "motorway" ? c : /^(trunk|primary|secondary|tertiary)$/.test(c) ? "haupt" : /^(minor|service|residential|raceway)$/.test(c) ? "minor" : c === "track" ? c : /^(footway|pedestrian|cycleway)$/.test(c) ? "footway" : c === "path" ? c : c === "rail" ? c : null, spur = /narrow|funicular|tram/.test(f.a.subclass) ? .71 : 1; // Meterspur
    if (c === "transit" && !imBerg && f.a.subclass === "tram") for (const g of f.g) if (g.length >= 4) tram.push({ p: teile(laenger(um(g, f.e), f.a.brunnel === "bridge" ? 7 : 0), 6), bruecke: f.a.brunnel === "bridge" ? 1 : 0, spur, tram: 1 }); if (!art) continue;
    for (const g of f.g) { if (g.length < 4) continue; const p = teile(laenger(um(g, f.e), f.a.brunnel === "bridge" ? 7 : 0), 6), m = p.length/2, w = WEGE[art], ortsteil = new Uint8Array(m); for (let i = 0; i < m; i++) ortsteil[i] = innen(p[i*2], p[i*2+1]) ? 1 : 0; for (let q = 0; q < 2; q++) { const c = ortsteil.slice(); for (let i = 0; i < m; i++) { let a = 0, b = 0; for (let j = Math.max(0, i-7); j <= Math.min(m-1, i+7); j++) { a += c[j]; b++; } ortsteil[i] = a*2 > b ? 1 : 0; } } (imBerg ? roehren : linien).push({ art, p, w, tunnel: imBerg, fest: f.a.surface !== "unpaved" && art !== "rail" ? 1 : 0, bruecke: f.a.brunnel === "bridge" ? 1 : 0, hauptstrasse: +f.a.ramp === 1 ? 0 : /^(primary|secondary)$/.test(c) ? 1 : /^(motorway|trunk)$/.test(c) ? 2 : 0, ein: Math.sign(+f.a.oneway || 0), rampe: +f.a.ramp === 1 ? 1 : 0, klasse: c, neben: f.a.service ? 1 : 0, spur, seil: f.a.subclass === "funicular" ? 1 : 0, ortsteil }); } }
  for (const f of L.waterway || []) { if (f.t !== 2 || !/^(river|stream|canal|ditch|drain)$/.test(f.a.class) || f.a.brunnel === "tunnel") continue; for (const g of f.g) if (g.length >= 4) baeche.push({ p: teile(um(g, f.e), 5), w: +f.a.width || 1, fluss: f.a.class === "river" ? 1 : 0 }); }
  for (const f of L.water || []) if (f.t === 3) flaechen.push({ art: f.a.class, r: f.g.map(g => Float32Array.from(um(g, f.e))) });
  // Parkplätze: jede Aussenfläche für sich, Löcher (andere Drehrichtung) gehören dazu
  const parkplaetze = [], inhalt = g => { let a = 0; for (let i = 0, j = g.length-2; i < g.length; j = i, i += 2) a += g[j]*g[i+1]-g[i]*g[j+1]; return a/2; }; for (const f of L.landuse || []) if (f.t === 3 && f.a.class === "parking") { let da = null; for (const g of f.g) { const r = Float32Array.from(um(g, f.e)), a = inhalt(r); if (a < 0) { da = a < -60 ? [r] : null; if (da) parkplaetze.push(da); } else if (da) da.push(r); } }
  // Kirchen: [x, y, was (0 Gebäude, 1 Kirchturm, 2 Gebetsort), Höhe, Fläche, Name]
  const kirchen = []; for (const f of L.building || []) if (f.t === 3 && f.a.class === "place_of_worship" && f.g[0]) { const g = um(f.g[0], f.e); let sx = 0, sy = 0; for (let i = 0; i < g.length; i += 2) { sx += g[i]; sy += g[i+1]; } kirchen.push([sx*2/g.length, sy*2/g.length, 0, +f.a.render_height || 0, Math.abs(inhalt(g)), ""]); }
  for (const f of L.poi || []) { const was = f.a.subclass === "church_tower" ? 1 : f.a.class === "place_of_worship" ? 2 : 0; if (was && f.g[0]) { const [px, py] = um(f.g[0], f.e); kirchen.push([px, py, was, 0, 0, String(f.a.name || "")]); } }
  const bahnhoefe = []; for (const f of L.poi || []) if (f.a.class === "railway" && /station|halt/.test(f.a.subclass) && f.g[0]) { const [px, py] = um(f.g[0], f.e); bahnhoefe.push([px, py, String(f.a.name || "")]); }
  const [kx0, ky0, kx1, ky1] = um([0, 1, 1, 0], 1);
  return [{ linien, tram, tunnel, roehren, baeche, flaechen, parkplaetze, kirchen, bahnhoefe, kachel: [kx0, ky0, kx1, ky1] }, []];
}
/* ---- Strassenbreite ----
   Die Vektorkacheln kennen nur die Mittellinie. Die Breite kommt aus drei Quellen:
   1. swissTLM3D teilt jede Strasse einer Breitenklasse zu (Fahrbahn ohne Trottoir). Sie steckt in der Zeichnung der Kartenkachel: jede Klasse hat ihre eigene Füllung und Randstärke.
   2. Die amtliche Vermessung zeigt die Strassenfläche grau; Trottoirs, Inseln und Grundstücke sind mit Linien abgetrennt. Welche Linie der Fahrbahnrand ist, entscheidet die Klasse.
   3. Wo keine graue Fläche ist, wird im Luftbild gesucht, bis sich der Farbton ändert. */
const lager = (ebene, z, endung, wieviele, raster = 3857) => { const M = new Map(); return (x, y) => { const k = x+"/"+y; let b = M.get(k); if (!b) { b = (async () => { const q = await createImageBitmap(await (await hole(`${WMTS}${ebene}/default/current/${raster}/${z}/${x}/${y}.${endung}`)).blob()), c = new OffscreenCanvas(256, 256).getContext("2d", { willReadFrequently: true }); c.drawImage(q, 0, 0); q.close(); return c.getImageData(0, 0, 256, 256).data; })().catch(() => { M.delete(k); return null; }); M.set(k, b); if (M.size > wieviele) M.delete(M.keys().next().value); } return b; }; };
const farbKachel = lager("ch.swisstopo.swissimage", 19, "jpeg", 90), avKachel = lager("ch.kantone.cadastralwebmap-farbe", 27, "png", 90, 2056), klassenKachel = lager("ch.swisstopo.swisstlm3d-strassen", 17, "png", 40);
const median = l => { l.sort((a, b) => a-b); return l[l.length >> 1]; };
/* Alle Kacheln entlang einer Linie holen; danach liefert die Funktion den Bildpunkt an einer Stelle in lokalen Metern: Feld, Anfang */
async function bildEntlang(p, um, rand, kachel) { const K = new Map(), noetig = new Set(); for (let i = 0; i < p.length; i += 2) { const [a, b] = um(p[i], p[i+1]); for (const dx of [-rand, rand]) for (const dy of [-rand, rand]) noetig.add(Math.floor((a+dx)/256)+"/"+Math.floor((b+dy)/256)); } await Promise.all([...noetig].map(async k => K.set(k, await kachel(...k.split("/").map(Number))))); const aus = { D: null, o: 0 }; return (x, y) => { const [a, b] = um(x, y), D = K.get(Math.floor(a/256)+"/"+Math.floor(b/256)); if (!D) return null; aus.D = D; aus.o = ((Math.floor(b) & 255)*256+(Math.floor(a) & 255))*4; return aus; }; }
/* Breitenklassen nach Objektkatalog swissTLM3D 2.4, ganze Breite in Metern: von, bis, üblich. fu und sw: Füllung und schwarzer Rand quer zur Linie in Bildpunkten */
const breitenKlasse = (fu, sw) => fu < .5 ? sw > .7 && sw < 1.5 ? [1.8, 2.8, 2.5] : null : fu < 1.5 ? [2.8, 4.2, 3.6] : fu < 2.25 ? [6.2, 8.2, 7.2] : fu < 2.75 ? [4.2, 6.2, 5.2] : fu < 3.5 ? sw > 1.75 ? [10.2, 14, 11] : [8.2, 10.2, 9.2] : null;
async function klassen(p, quer, ort, neben) { const u19 = pixel19(ort), um = (x, y) => { const [a, b] = u19(x, y); return [a/4, b/4]; }, m = quer.length, bild = await bildEntlang(p, um, 8, klassenKachel), [ax] = um(0, 0), [bx] = um(100, 0), q0 = 100/(bx-ax)/4, roh = []; // q0: ein Viertel Bildpunkt in Metern
  for (let i = 0; i < m; i++) { const zug = []; let z = null; for (let k = -24; k <= 24; k++) { const b = bild(p[i*2]+quer[i][0]*k*q0, p[i*2+1]+quer[i][1]*k*q0); if (!b) continue; const { D, o } = b, a = D[o+3]/255, bunt = D[o+1] > 180 && D[o+1] < 225 && D[o+2] < 130; if (a < .06) { z = null; continue; } if (!z) zug.push(z = { fu: 0, sw: 0, d: 99, bunt: 0 }); z.fu += a*D[o]/1020; z.sw += a*(255-D[o])/1020; z.d = Math.min(z.d, Math.abs(k)); if (bunt) z.bunt++; } zug.sort((a, b) => a.d-b.d); roh.push(zug.length && zug[0].d < 16 && !zug[0].bunt ? zug[0] : null); } // die nächste Linie zählt, Autobahnen (orange) haben keine Breitenklasse
  // An den Enden liegt oft schon die andere Strasse der Kreuzung: nur wo es sonst nichts gibt, zählen sie mit, bei Nebenstrassen gar nicht
  const len = [0]; for (let i = 1; i < m; i++) len.push(len[i-1]+Math.hypot(p[i*2]-p[i*2-2], p[i*2+1]-p[i*2-1])); const innen = roh.map((z, i) => len[i] > 7 && len[m-1]-len[i] > 7 ? z : null); if (neben || innen.filter(Boolean).length > 1) for (let i = 0; i < m; i++) roh[i] = innen[i];
  return roh.map((_, i) => { const l = []; for (let j = Math.max(0, i-5); j <= Math.min(m-1, i+5); j++) if (roh[j]) l.push(roh[j]); return l.length < 2 ? null : breitenKlasse(median(l.map(z => z.fu)), median(l.map(z => z.sw))); });
}
/* Breite und Länge (Radiant, WGS84) zu Landeskoordinaten LV95: Datumswechsel und schiefachsiger Zylinder nach den Formeln von swisstopo, auf wenige Zentimeter genau */
function lv95(lat, lon) {
  const N = A_/Math.sqrt(1-E2*Math.sin(lat)**2), h = 500, x = (N+h)*Math.cos(lat)*Math.cos(lon)-674.374, y = (N+h)*Math.cos(lat)*Math.sin(lon)-15.056, z = (N*(1-E2)+h)*Math.sin(lat)-405.346, a = 6377397.155, q = .006674372230614, e = Math.sqrt(q), r = Math.hypot(x, y), l = Math.atan2(y, x); let p = Math.atan2(z, r*(1-q)); for (let i = 0; i < 4; i++) p = Math.atan2(z+q*a/Math.sqrt(1-q*Math.sin(p)**2)*Math.sin(p), r);
  const p0 = 46.952405555555556*Math.PI/180, l0 = 7.439583333333333*Math.PI/180, R = a*Math.sqrt(1-q)/(1-q*Math.sin(p0)**2), al = Math.sqrt(1+q/(1-q)*Math.cos(p0)**4), b0 = Math.asin(Math.sin(p0)/al), iso = v => al*Math.log(Math.tan(Math.PI/4+v/2))-al*e/2*Math.log((1+e*Math.sin(v))/(1-e*Math.sin(v))), S = iso(p)-iso(p0)+Math.log(Math.tan(Math.PI/4+b0/2)), b = 2*Math.atan(Math.exp(S))-Math.PI/2, I = al*(l-l0);
  const lq = Math.atan2(Math.sin(I), Math.sin(b0)*Math.tan(b)+Math.cos(b0)*Math.cos(I)), bq = Math.asin(Math.cos(b0)*Math.sin(b)-Math.sin(b0)*Math.cos(b)*Math.cos(I)); return [2600000+R*lq, 1200000+R*Math.atanh(Math.sin(bq))];
}
/* Lokale Meter zu Bildpunkten der amtlichen Vermessung, Schweizer Raster mit 25 cm je Punkt. In der Web-Projektion ist diese Ebene verzerrt und bis über einen Meter verschoben. Je 200 m genügt eine Ebene statt der ganzen Formel */
const pixelAV = ort => { const M = new Map(), f = (x, y) => lv95(ort.lat+y/ort.ky, ort.lon+x/ort.kx); let m = null; return (x, y) => { const X = Math.round(x/200)*200, Y = Math.round(y/200)*200; if (!m || m[6] !== X || m[7] !== Y) { const k = X+"/"+Y; m = M.get(k); if (!m) { const [e, n] = f(X, Y), [a, b] = f(X+50, Y), [c, d] = f(X, Y+50); M.set(k, m = [e, n, (a-e)/50, (b-n)/50, (c-e)/50, (d-n)/50, X, Y]); } } const u = x-X, v = y-Y; return [(m[0]+m[2]*u+m[4]*v-2420000)*4, (1350000-m[1]-m[3]*u-m[5]*v)*4]; }; };
/* Mögliche Fahrbahnränder in der amtlichen Vermessung: jede Linie in der grauen Fläche und ihr Ende. Je Punkt und Seite eine Liste von Abständen */
async function avRaender(p, quer, max, ort) { const bild = await bildEntlang(p, pixelAV(ort), 48, avKachel), Q = .1; return [1, -1].map(v => quer.map((n, i) => { const L = []; let grau = 0, leer = 0, letzt = 0, dunkel = null; for (let q = 0; q <= max; q += Q) { const b = bild(p[i*2]+n[0]*q*v, p[i*2+1]+n[1]*q*v); if (!b) return []; const { D, o } = b, r = D[o], h = (r+D[o+1]+D[o+2])/3, eben = Math.abs(r-D[o+2]) < 9 && D[o+3] > 200;
    if (eben && h > 212 && h < 229) { if (dunkel !== null) { if (grau) L.push((dunkel+q)/2); dunkel = null; } grau++; leer = 0; letzt = q; } else { if (eben && h < 150 && dunkel === null) dunkel = q; if (!grau && q > 1.6) return []; if (++leer > 7) { if (grau < 5) return []; const ende = dunkel !== null ? dunkel+.1 : letzt; if (!L.length || ende-L[L.length-1] > .25) L.push(ende); return L; } } }
  return L; })); }
async function breite({ p, w, ort, klasse }) {
  const m = p.length/2, quer = []; for (let i = 0; i < m; i++) { const a = Math.max(0, i-1)*2, b = Math.min(m-1, i+1)*2, dx = p[b]-p[a], dy = p[b+1]-p[a+1], l = Math.hypot(dx, dy) || 1; quer.push([-dy/l, dx/l]); }
  const strasse = !/^(motorway|rail|path)$/.test(klasse), K = strasse ? await klassen(p, quer, ort, !/^(trunk|primary|secondary|tertiary)$/.test(klasse)) : new Array(m).fill(null), S = K.map(k => k || [w[0]*2, w[2]*2, w[1]*2]), max = Math.max(...S.map(s => s[1]))*.75+1, R = strasse ? await avRaender(p, quer, max, ort) : null, b0 = new Array(m).fill(null); let treffer = 0;
  if (R) for (let i = 0; i < m; i++) { // Über 24 m vor und zurück abstimmen: Der Fahrbahnrand läuft mit, Quergrenzen und Beschriftung nicht
    const [von, bis] = S[i], wahl = R.map(r => { const l = []; let ges = 0; for (let j = Math.max(0, i-4); j <= Math.min(m-1, i+4); j++) { const g = 1/(1+Math.abs(j-i)*.35); ges += g; for (const d of r[j]) l.push([d, g]); } return l.map(([d]) => { let s = 0, a = 0; for (const [e, g] of l) { const u = Math.max(0, 1-Math.abs(e-d)/.35)*g; s += u; a += u*e; } return [a/s, s/ges]; }).filter(c => c[1] > .22 && c[0] > von*.25); });
    let best = null, bw = 0; for (const [l, gl] of wahl[0]) for (const [r, gr] of wahl[1]) { const t = l+r; if (t < von-.25 || t > bis+(bis < 4.5 ? .6 : .25)) continue; const g = Math.min(gl, 1)+Math.min(gr, 1)-Math.abs(l-r)/t*.6; if (g > bw) { bw = g; best = [l, r]; } }
    if (!best && K[i]) { let g1 = .45; for (const k of [0, 1]) for (const [d, g] of wahl[k]) if (g-Math.abs(d*2-S[i][2])*.15 > g1 && d < bis*.6) { g1 = g-Math.abs(d*2-S[i][2])*.15; const e = Math.max(von*.4, S[i][2]-d); best = k ? [e, d] : [d, e]; } } // nur eine Seite deutlich: die andere nach der Klasse
    if (best) { b0[i] = best; treffer += 2; } }
  if (treffer < m*1.6) { const L = await randImLuftbild(p, w, S, quer, ort); for (let i = 0; i < m; i++) if (!b0[i]) { let l = L[0][i], r = L[1][i]; if (l !== null) treffer++; if (r !== null) treffer++; const [von, bis, mitte] = S[i]; if (l === null && r === null) l = r = mitte/2; else if (l === null) l = Math.max(von*.4, mitte-r); else if (r === null) r = Math.max(von*.4, mitte-l); const f = Math.max(von, Math.min(bis, l+r))/(l+r); b0[i] = [l*f, r*f]; } }
  const aus = new Float32Array(m*2); for (const k of [0, 1]) { const g = new Array(m); for (let i = 0; i < m; i++) { const l = []; for (let j = Math.max(0, i-2); j <= Math.min(m-1, i+2); j++) if (b0[j]) l.push(b0[j][k]); g[i] = l.length ? median(l) : S[i][2]/2; } for (let i = 0; i < m; i++) { let s = 0, n = 0; for (let j = Math.max(0, i-2); j <= Math.min(m-1, i+2); j++) { s += g[j]; n++; } aus[i*2+k] = s/n; } }
  const kl = K.filter(Boolean).map(k => k[1]); return [{ b: aus, treffer: treffer/(2*m), kl: kl.length ? median(kl) : 0 }, [aus.buffer]]; // kl: grösste Breite der amtlichen Klasse, 0 = unbekannt
}
/* Strassenrand im Luftbild: quer zur Fahrbahn, bis sich der Farbton ändert. Zwei Listen (links, rechts) mit Abständen, null = kein Rand gefunden */
async function randImLuftbild(p, w, S, quer, ort) {
  const m = p.length/2, bild = await bildEntlang(p, pixel19(ort), 44, farbKachel), ton = (x, y) => { const b = bild(x, y); if (!b) return null; const { D, o } = b, r = D[o], g = D[o+1], h = D[o+2], s = r+g+h; return s < 95 ? null : [(r-g)/s, (h-g)/s, s/3]; }, kern = [];
  for (let i = 0; i < m; i++) { const t = [], [nx, ny] = quer[i]; for (let q = -w[0]*.7; q <= w[0]*.7; q += .2) { const c = ton(p[i*2]+nx*q, p[i*2+1]+ny*q); if (c) t.push(c); } kern.push(t.length > 1 ? [median(t.map(c => c[0])), median(t.map(c => c[1]))] : null); }
  const roh = [new Array(m).fill(null), new Array(m).fill(null)];
  for (let i = 0; i < m; i++) { const um = []; for (let j = Math.max(0, i-4); j <= Math.min(m-1, i+4); j++) if (kern[j]) um.push(kern[j]); if (!um.length || !kern[i]) continue; const c0 = [median(um.map(c => c[0])), median(um.map(c => c[1]))]; if (c0[0]+c0[1] < -.075) continue; // Kronendach über der Strasse
    if (Math.abs(kern[i][0]-c0[0])+Math.abs(kern[i][1]-c0[1]) > .035) continue; const max = S[i][1]*.6+.8;
    for (const [k, v] of [[0, 1], [1, -1]]) { let f = 0; for (let q = .3; q <= max; q += .15) { const c = ton(p[i*2]+quer[i][0]*q*v, p[i*2+1]+quer[i][1]*q*v); if (c && Math.abs(c[0]-c0[0])+Math.abs(c[1]-c0[1])*.8 > .034) { if (++f === 3) { const d = q-.33; if (d > S[i][0]*.3) roh[k][i] = d; break; } } else if (c) f = 0; } } }
  return roh.map(r => r.map((_, i) => { const l = []; for (let j = Math.max(0, i-6); j <= Math.min(m-1, i+6); j++) if (r[j] !== null) l.push(r[j]); return l.length > 2 ? median(l) : null; }));
}
const pixel19 = ort => { const n = 2**19; return (x, y) => [((ort.lon+x/ort.kx)/(2*Math.PI)+.5)*n*256, (1-Math.asinh(Math.tan(ort.lat+y/ort.ky))/Math.PI)/2*n*256]; }; // lokale Meter zu Bildpunkten des Luftbilds in Stufe 19
/* ---- Parkplätze: im Luftbild suchen, wo Autos stehen ---- */
// Liefert je Auto x, y, Kurs, Farbe (r, g, b von 0 bis 1, null = frei erfunden) und Güte. r: Ringe der Fläche in Metern, kachel: Rand der Kartenkachel, damit an der Grenze nichts doppelt steht
const zufallA = s => { let a = s>>>0 || 1; return () => { a = a+0x6D2B79F5|0; let t = Math.imul(a^a>>>15, 1|a); t = t+Math.imul(t^t>>>7, 61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; };
const summenbild = (X, nu, nv) => { const S = new Float64Array((nu+1)*(nv+1)); for (let j = 0; j < nv; j++) { let z = 0; for (let i = 0; i < nu; i++) { z += X[j*nu+i]; S[(j+1)*(nu+1)+i+1] = S[j*(nu+1)+i+1]+z; } } return (a, b, c, d) => { a = Math.max(0, a); b = Math.max(0, b); c = Math.min(nu, c); d = Math.min(nv, d); return a >= c || b >= d ? 0 : S[d*(nu+1)+c]-S[b*(nu+1)+c]-S[d*(nu+1)+a]+S[b*(nu+1)+a]; }; };
async function parkplatz({ r, ort, kachel }) {
  const Q = .2, um = pixel19(ort), P = r[0], K = new Map(), noetig = new Set(), leer = [{ autos: [] }, []]; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < P.length; i += 2) { x0 = Math.min(x0, P[i]); x1 = Math.max(x1, P[i]); y0 = Math.min(y0, P[i+1]); y1 = Math.max(y1, P[i+1]); }
  x0 = Math.max(x0, kachel[0]-4)-3; y0 = Math.max(y0, kachel[1]-4)-3; x1 = Math.min(x1, kachel[2]+4)+3; y1 = Math.min(y1, kachel[3]+4)+3; if (!(x1-x0 > 10 && y1-y0 > 10)) return leer;
  { const [a, b] = um(x0, y1), [c, d] = um(x1, y0); for (let i = Math.floor(a/256); i <= Math.floor(c/256); i++) for (let j = Math.floor(b/256); j <= Math.floor(d/256); j++) noetig.add(i+"/"+j); } if (noetig.size > 90) return leer;
  await Promise.all([...noetig].map(async k => K.set(k, await farbKachel(...k.split("/").map(Number)))));
  const [ax, ay] = um(x0, y0), [bx] = um(x0+100, y0), [, cy] = um(x0, y0+100), fx = (bx-ax)/100, fy = (cy-ay)/100, farbe = (x, y) => { const a = ax+(x-x0)*fx, b = ay+(y-y0)*fy, k = K.get(Math.floor(a/256)+"/"+Math.floor(b/256)); if (!k) return null; const o = ((Math.floor(b) & 255)*256+(Math.floor(a) & 255))*4; return [k[o], k[o+1], k[o+2]]; };
  // 2: Parkplatz (mit 1 m Spielraum), 1: Umfeld bis 3 m, 0: weiter weg
  const lage = (x, y) => { let d = false, e = 9; for (const p of r) for (let i = 0, j = p.length-2; i < p.length; j = i, i += 2) { if ((p[i+1] > y) !== (p[j+1] > y) && x < (p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i]) d = !d; const ex = p[i]-p[j], ey = p[i+1]-p[j+1], t = Math.max(0, Math.min(1, ((x-p[j])*ex+(y-p[j+1])*ey)/(ex*ex+ey*ey || 1))), qx = x-p[j]-ex*t, qy = y-p[j+1]-ey*t, w = qx*qx+qy*qy; if (w < e) e = w; } return d || e < 1 ? 2 : e < 9 ? 1 : 0; };
  // Hauptrichtungen: Autos und Parkfeldlinien stehen rechtwinklig zueinander, also zählt der Winkel der Kanten im Bild modulo 90 Grad. Schräge Felder geben eine zweite Richtung
  const H = new Float64Array(90), nx = Math.ceil((x1-x0)/.25), ny = Math.ceil((y1-y0)/.25), G = new Float32Array(nx*ny).fill(-1); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = x0+i*.25, y = y0+j*.25; if (lage(x, y) < 2) continue; const c = farbe(x, y); if (c) G[j*nx+i] = (c[0]+c[1]+c[2])/3; }
  for (let j = 1; j < ny-1; j++) for (let i = 1; i < nx-1; i++) { const q = j*nx+i, a = G[q-1], b = G[q+1], c = G[q-nx], d = G[q+nx]; if (a < 0 || b < 0 || c < 0 || d < 0) continue; const gx = b-a, gy = d-c, m = Math.hypot(gx, gy); if (m >= 18) H[((Math.round(Math.atan2(gy, gx)*57.2958)%90)+90)%90] += Math.min(m, 90); }
  const glatt = Array.from(H, (_, i) => { let s = 0; for (let k = -3; k <= 3; k++) s += H[(i+k+90)%90]*(4-Math.abs(k)); return s; }), mittel = glatt.reduce((a, b) => a+b)/90, abst = (a, b) => { const d = Math.abs(a-b)%90; return Math.min(d, 90-d); }, genau = i => { let s = 0, w = 0; for (let k = -3; k <= 3; k++) { s += H[(i+k+90)%90]*k; w += H[(i+k+90)%90]; } return (i+(w ? s/w : 0))/57.2958; };
  const eins = glatt.indexOf(Math.max(...glatt)); wahl = [eins]; for (let n = 0; n < 2; n++) { let b = -1; for (let i = 0; i < 90; i++) if (wahl.every(w => abst(i, w) > 11) && glatt[i] >= glatt[(i+1)%90] && glatt[i] >= glatt[(i+89)%90] && (b < 0 || glatt[i] > glatt[b])) b = i; if (b >= 0 && glatt[b] > mittel*1.02 && glatt[b] > glatt[eins]*.25) wahl.push(b); else break; } const winkel = wahl.map(genau);
  let roh = [], rand = null, flaeche = 0; for (const th of winkel) { // je Richtung ein gedrehtes Raster, 20 cm je Punkt
    const c = Math.cos(th), s = Math.sin(th); let u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9; for (const [x, y] of [[x0,y0],[x1,y0],[x0,y1],[x1,y1]]) { const u = x*c+y*s, v = -x*s+y*c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    const nu = Math.ceil((u1-u0)/Q), nv = Math.ceil((v1-v0)/Q), N = nu*nv; if (N > 6e6) return leer; const R = new Uint8Array(N*3), M = new Uint8Array(N), I = new Uint8Array(N), L1 = new Float32Array(N), hist = new Uint32Array(64);
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const u = u0+(i+.5)*Q, v = v0+(j+.5)*Q, x = u*c-v*s, y = u*s+v*c; if (x < x0 || x > x1 || y < y0 || y > y1) continue; const l = lage(x, y), f = l && farbe(x, y); if (!f) continue; const q = j*nu+i; M[q] = 1; R[q*3] = f[0]; R[q*3+1] = f[1]; R[q*3+2] = f[2]; L1[q] = (f[0]+f[1]+f[2])/3; if (l === 2) { I[q] = 1; hist[L1[q]/4|0]++; } }
    // Belag: häufigste Helligkeit in der Umgebung (Felder zu 12 m), dazu sein Farbstich
    const F = 60, fu = Math.ceil(nu/F), fv = Math.ceil(nv/F), haeufig = h => { let b = 0, w = -1; for (let i = 1; i < 63; i++) { const z = h[i-1]+h[i]*2+h[i+1]; if (z > w) { w = z; b = i; } } return b*4+2; }, ganz = haeufig(hist), bel = new Float32Array(fu*fv);
    for (let b = 0; b < fv; b++) for (let a = 0; a < fu; a++) { const h = new Uint32Array(64); let n = 0; for (let j = Math.max(0, b*F-F/2); j < Math.min(nv, b*F+F*1.5); j++) for (let i = Math.max(0, a*F-F/2); i < Math.min(nu, a*F+F*1.5); i++) if (I[j*nu+i]) { h[L1[j*nu+i]/4|0]++; n++; } const w = haeufig(h); bel[b*fu+a] = n > 900 && Math.abs(w-ganz) < 45 ? w : ganz; }
    let ra = 0, ga = 0, na = 0, ni = 0; for (let q = 0; q < N; q++) if (I[q]) { ni++; if (Math.abs(L1[q]-ganz) < 14) { const z = L1[q]*3 || 1; ra += R[q*3]/z; ga += R[q*3+1]/z; na++; } } ra /= na || 1; ga /= na || 1; if (ga > .365 || !ni) return leer; // Wiese
    // D: wie fremd ist der Punkt auf dem Belag. GR: Grünes. DU: Schatten
    const D = new Float32Array(N), GR = new Uint8Array(N), DU = new Uint8Array(N), GS = new Uint8Array(N), E = new Float32Array(N), L2 = new Float32Array(N), FR = new Uint8Array(N), med = (a, b, c) => Math.max(Math.min(a, b), Math.min(Math.max(a, b), c));
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j*nu+i; if (!M[q]) continue; const o = q*3, l = L1[q], z = l*3 || 1, b = bel[Math.floor(j/F)*fu+Math.floor(i/F)], bunt = Math.abs(R[o]/z-ra)+Math.abs(R[o+1]/z-ga); D[q] = Math.min(1, Math.max(0, Math.abs(l-b)-12)/46+Math.max(0, bunt-.025)*7); L2[q] = l*l; if ((2*R[o+1]-R[o]-R[o+2])/z > .05 && l < 175) GR[q] = 1; if (l < b*.56) DU[q] = 1; }
    { const SD = summenbild(DU, nu, nv); for (let j = 6; j < nv-7; j++) for (let i = 6; i < nu-7; i++) if (DU[j*nu+i] && SD(i-6, j-6, i+7, j+7) > 169*.86) for (let b = -7; b <= 7; b++) for (let a = -7; a <= 7; a++) { const q = (j+b)*nu+i+a; if (q >= 0 && q < N) GS[q] = 1; } } // breite Schatten: wo ein Quadrat von 2,6 m hineinpasst
    for (let j = 1; j < nv-1; j++) for (let i = 1; i < nu-1; i++) { const q = j*nu+i; if (M[q]) { E[q] = Math.min(med(D[q-1], D[q], D[q+1]), med(D[q-nu], D[q], D[q+nu])); FR[q] = E[q] > .25 ? 1 : 0; } } // Linien und Pfeile verschwinden
    const b_ = X => summenbild(X, nu, nv), SE = b_(E), SI = b_(I), SM = b_(M), SG = b_(GR), SS = b_(GS), S1 = b_(L1), S2 = b_(L2), SF = b_(FR), teil = (a, b, c, d) => { const n = SM(a, b, c, d); return n < 3 ? .4 : SE(a, b, c, d)/n; }, unruhe = (a, b, c, d) => { const n = SM(a, b, c, d) || 1, m = S1(a, b, c, d)/n; return Math.sqrt(Math.max(0, S2(a, b, c, d)/n-m*m)); }, da = [];
    for (const quer of [0, 1]) { const hl = quer ? 4 : 11, hw = quer ? 11 : 4, fl = (2*hl+1)*(2*hw+1); for (let j = hw; j < nv-hw; j++) for (let i = hl; i < nu-hl; i++) { if (!I[j*nu+i]) continue; const a = i-hl, b = j-hw, c = i+hl+1, d = j+hw+1, innen = SE(a, b, c, d)/fl; if (innen < .30 || SI(a, b, c, d) < fl*.72 || SG(a, b, c, d) > fl*.3 || SS(a, b, c, d) > fl*.4) continue;
      if (unruhe(a, b, c, d) < (SF(i-9, j-9, i+10, j+10) > 361*.8 ? 17 : 7.5)) continue; const seite = quer ? [teil(a-3, b+2, a-1, d-2), teil(c+1, b+2, c+3, d-2)] : [teil(a+2, b-3, c-2, b-1), teil(a+2, d+1, c-2, d+3)], ende = quer ? [teil(a, b-3, c, b-1), teil(a, d+1, c, d+3)] : [teil(a-3, b, a-1, d), teil(c+1, b, c+3, d)], h1 = quer ? teil(a, b, c, j) : teil(a, b, i, d), h2 = quer ? teil(a, j, c, d) : teil(i, b, c, d); // beide Hälften müssen etwas zeigen
      const g = innen-.42*(seite[0]+seite[1])/2-.22*Math.max(seite[0], seite[1])-.18*(ende[0]+ende[1])+.35*Math.min(h1, h2); if (g > .30) da.push([g, i, j, quer]); } }
    da.sort((a, b) => b[0]-a[0]); const ok = []; for (const [g, i, j, quer] of da) { const hl = quer ? 5 : 11.5, hw = quer ? 11.5 : 5; if (!ok.some(o => Math.abs(o.i-i) < hl+o.hl-.5 && Math.abs(o.j-j) < hw+o.hw-.5)) ok.push({ g, i, j, quer, hl, hw }); }
    for (const o of ok) { const T = []; for (let b = -Math.round(o.hw*.6); b <= o.hw*.6; b++) for (let a = -Math.round(o.hl*.6); a <= o.hl*.6; a++) { const q = ((o.j+b)*nu+o.i+a)*3; T.push([R[q], R[q+1], R[q+2]]); } T.sort((a, b) => a[0]+a[1]+a[2]-b[0]-b[1]-b[2]); const m = T[Math.floor(T.length*.6)], u = u0+(o.i+.5)*Q, v = v0+(o.j+.5)*Q; roh.push({ x: u*c-v*s, y: u*s+v*c, kurs: (o.quer ? 0 : Math.PI/2)-th, f: m.map(w => w/255), g: o.g }); }
    if (!rand) { flaeche = ni*Q*Q; const voll = SF(0, 0, nu, nv)/(SM(0, 0, nu, nv) || 1); rand = { voll, frei: (x, y, k) => { const s2 = Math.sin(k), c2 = Math.cos(k); for (const v of [-2.3, -1.2, 0, 1.2, 2.3]) for (const w of [-.95, 0, .95]) { const X = x+s2*v-c2*w, Y = y+c2*v+s2*w, i = Math.floor((X*c+Y*s-u0)/Q), j = Math.floor((-X*s+Y*c-v0)/Q), q = j*nu+i; if (i < 0 || j < 0 || i >= nu || j >= nv || !I[q] || GR[q] || E[q] > .45 && !GS[q]) return false; } return true; } }; } }
  // Beide Richtungen zusammenlegen: das deutlichere Auto gewinnt. Dann Reihen: wer Nachbarn hat, ist glaubwürdig, ein Einzelner muss sehr deutlich sein
  const neben = (a, b) => { const dx = b.x-a.x, dy = b.y-a.y, s = Math.sin(a.kurs), c = Math.cos(a.kurs); return [Math.abs(dx*s+dy*c), Math.abs(-dx*c+dy*s), Math.abs(Math.sin(a.kurs-b.kurs))]; }; roh.sort((a, b) => b.g-a.g); let autos = []; for (const a of roh) if (!autos.some(b => { const [l, q, w] = neben(b, a); return l < 2.3+(w > .5 ? .9 : 2.2) && q < .95+(w > .5 ? 2.2 : .95) && Math.hypot(l, q) < 4.5; })) autos.push(a);
  for (const a of autos) a.n = autos.filter(b => { if (a === b) return false; const [l, q, w] = neben(a, b); return w < .14 && (l < 1.3 && q > 2 && q < 3.5 || l < 1.3 && q > 4.4 && q < 6.2 || l > 4.4 && l < 6.8 && q < .7); }).length; const vorher = autos.length, streng = (a, d) => a.g > (a.n > 1 ? .30 : a.n ? .36 : .47)+d, wirr = vorher > 9 && autos.filter(a => a.n && streng(a, 0)).length < vorher*.4; autos = autos.filter(a => streng(a, wirr ? .13 : 0));
  // Fast leere Plätze: entlang der langen Ränder auffüllen, wo im Bild freier Belag ist
  const soll = Math.min(120, flaeche/62), ein = zufallA(Math.round(x0*7+y0*13)), kanten = [], neu = []; for (let i = 0, j = P.length-2; i < P.length; j = i, i += 2) { const dx = P[i]-P[j], dy = P[i+1]-P[j+1], l = Math.hypot(dx, dy); if (l > 9) kanten.push([l, P[j], P[j+1], dx/l, dy/l]); } kanten.sort((a, b) => b[0]-a[0]);
  if (!wirr && autos.length < soll*.7 && rand.voll < .30) for (const [l, px, py, ex, ey] of kanten) { let ix = -ey, iy = ex; if (lage(px+ex*l/2+ix*3, py+ey*l/2+iy*3) < 2) { ix = -ix; iy = -iy; } for (let d = 2; d < l-1.5; d += 2.5) { if (autos.length+neu.length >= soll) break; const x = px+ex*d+ix*2.7, y = py+ey*d+iy*2.7, k = Math.atan2(ix, iy)+(ein() < .7 ? Math.PI : 0), a = { x, y, kurs: k, f: null, g: 0, neu: 1 }; if (ein() > .5 || !rand.frei(x, y, k) || [...neu, ...autos].some(b => { const [l, q] = neben(b, a); return l < 5 && q < 2.3 || Math.hypot(b.x-x, b.y-y) < 4.6 && neben(b, a)[2] > .3; })) continue; neu.push(a); } }
  return [{ autos: [...autos, ...neu].filter(a => a.x >= kachel[0] && a.x < kachel[2] && a.y >= kachel[1] && a.y < kachel[3]) }, []];
}
const ARBEIT = { karte, breite, parkplatz, bild, gelaende, viertel: async a => viertel(a), b3dm, i3dm, platte: async a => platte(a), eigenhaus: async a => koerper(a.P, a.B, a.B.length, a.w, {}, 0, {}) };
onmessage = async ({ data: a }) => { try { const [e, t] = await ARBEIT[a.art](a); postMessage({ nr: a.nr, e }, t); } catch (f) { postMessage({ nr: a.nr, fehler: String(f && f.message || f), status: f && f.status || 0 }); } };
