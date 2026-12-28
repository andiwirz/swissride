/* ---------- Fahrzeug-Geometrie (glTF im Speicher, x vorn / y links / z oben) ---------- */
const V = {
  sub: (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]], add: (a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]],
  mul: (a, s) => [a[0]*s, a[1]*s, a[2]*s], dot: (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross: (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]],
  len: a => Math.hypot(...a), norm: a => { const l = Math.hypot(...a) || 1; return [a[0]/l, a[1]/l, a[2]/l]; }
};
function zufall(s) { let a = s>>>0 || 1; return () => { a = a+0x6D2B79F5|0; let t = Math.imul(a^a>>>15, 1|a); t = t+Math.imul(t^t>>>7, 61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

/* Laub- und Nadelzweige werden gezeichnet; ein Baum besteht aus rund 60 solcher Büschel. Drei Formen stecken im selben Modell, der Shader wählt pro Baum eine. */
async function baueBaum() {
  const S = 512, cv = document.createElement("canvas"); cv.width = 2*S; cv.height = S; const x = cv.getContext("2d"), r = zufall(7);
  const blatt = (cx, cy, l, w, a, f) => { x.save(); x.translate(cx, cy); x.rotate(a); x.fillStyle = f; x.beginPath(); x.moveTo(-l/2, 0); x.quadraticCurveTo(0, -w, l/2, 0); x.quadraticCurveTo(0, w, -l/2, 0); x.fill(); x.restore(); };
  const gruen = (h, s, l) => `hsl(${h+r()*16-8},${s+r()*12-6}%,${l+r()*12-6}%)`;
  // oben links/rechts: Laubbüschel
  for (let k = 0; k < 2; k++) { const X = k*256+128, Y = 128;
    x.strokeStyle = "#4a3b28"; for (let i = 0; i < 9; i++) { const a = r()*6.28; x.lineWidth = 2.5; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X+Math.cos(a)*50, Y+Math.sin(a)*40, X+Math.cos(a+.3)*100, Y+Math.sin(a+.3)*100); x.stroke(); }
    for (let i = 0; i < 640; i++) { const t = i/640, a = r()*6.283, d = Math.sqrt(r())*112*(.82+.18*Math.sin(a*5+k*2)); blatt(X+Math.cos(a)*d, Y+Math.sin(a)*d, 17+r()*9, 5+r()*4, r()*6.28, gruen(88, 42, 17+t*22)); } }
  // unten links: Fichtenast (Stamm links, Spitze rechts)
  const Y = 384; x.strokeStyle = "#3b2c1e"; x.lineWidth = 5; x.beginPath(); x.moveTo(4, Y); x.lineTo(244, Y); x.stroke();
  for (let q = 0; q < 17; q++) { const px = 10+q*14, L = (96*(1-q/18)+14)*(.75+.35*r()); for (const s of [-1, 1]) { const ex = px+L*.55, ey = Y+s*L; x.lineWidth = 2; x.strokeStyle = "#3b2c1e"; x.beginPath(); x.moveTo(px, Y); x.lineTo(ex, ey); x.stroke();
    for (let i = 0; i < L/5; i++) { const t = i/(L/5), cx = px+(ex-px)*t, cy = Y+(ey-Y)*t; for (const n of [-1, 1]) blatt(cx+3, cy+n*3, 19, 2.1, Math.atan2(ey-Y, ex-px)+n*.75, gruen(118, 30, 13+t*13)); } } }
  // unten rechts: Rinde
  const b = x.createLinearGradient(256, 0, 512, 0); b.addColorStop(0, "#3a3026"); b.addColorStop(.5, "#75675a"); b.addColorStop(1, "#3a3026"); x.fillStyle = b; x.fillRect(260, 260, 252, 252);
  for (let i = 0; i < 260; i++) { x.fillStyle = r() < .5 ? "rgba(20,14,8,.35)" : "rgba(170,155,135,.22)"; x.fillRect(260+r()*248, 260+r()*220, 2+r()*5, 14+r()*46); }
  // rechte Hälfte: ganze Bäume als Silhouette für die Ferne (Laubbaum, Fichte)
  x.fillStyle = "#4a3b2c"; x.fillRect(634, 330, 12, 182); x.fillRect(891, 440, 10, 72);
  for (let i = 0; i < 2600; i++) { const a = r()*6.283, q = Math.sqrt(r()), px = 640+Math.cos(a)*q*108*(.9+.1*Math.sin(a*7)), py = 205+Math.sin(a)*q*175*(.92+.08*Math.cos(a*6)), hell = 14+i/2600*13-(py-205)/175*7-(px-640)/108*2; blatt(px, py, 16+r()*12, 7+r()*5, r()*6.28, gruen(88, 42, hell)); }
  for (let i = 0; i < 2300; i++) { const t = Math.sqrt(r()), py = 14+t*460, b = (8+t*96)*(.72+.28*((t*13)%1)), px = 896+(r()*2-1)*b; blatt(px, py, 20, 3.4, (px > 896 ? 1 : -1)*(.45+r()*.35)+(px > 896 ? 0 : 3.14), gruen(118, 30, 11+r()*11-(px-896)/104*2)); }
  // Ränder einfärben, damit entfernte Bäume keine dunklen Säume bekommen
  const d = x.getImageData(0, 0, 2*S, S); for (let i = 0; i < d.data.length; i += 4) if (d.data[i+3] < 60) { const sp = i/4%(2*S), nadel = sp < S ? i/4/(2*S) >= 256 : sp >= 768; d.data[i] = nadel?34:62; d.data[i+1] = nadel?52:86; d.data[i+2] = nadel?28:32; d.data[i+3] = 60; } x.putImageData(d, 0, 0);
  const leer = () => ({ POSITION: [], NORMAL: [], TEXCOORD_0: [], COLOR_0: [], _VARIANTE: [], _LOKAL: [] }), grob = leer(), fein = leer(), fern = leer(); let A = grob;
  const v = (p, n, u, c, vr) => { A.POSITION.push(...p); A._LOKAL.push(...p); A.NORMAL.push(...n); A.TEXCOORD_0.push(u[0]*.5, u[1]); A.COLOR_0.push(c, c, c); A._VARIANTE.push(vr); };
  const karte = (m, U, W, uv, n, c, vr) => { const P = (a, b) => V.add(m, V.add(V.mul(U, a), V.mul(W, b))), [u0, v0, u1, v1] = uv, e = [[-1,-1,u0,v1],[1,-1,u1,v1],[1,1,u1,v0],[-1,1,u0,v0]]; for (const i of [0,1,2,0,2,3]) { const q = e[i]; v(P(q[0], q[1]), n(P(q[0], q[1])), [q[2], q[3]], c, vr); } };
  const stamm = (h, r0, vr) => { for (let i = 0; i < 6; i++) { const a = i/6*6.283, b = (i+1)/6*6.283, p = (t, y, q) => [Math.cos(t)*q, y, Math.sin(t)*q], nn = t => [Math.cos(t), 0, Math.sin(t)]; const u = t => .52+.46*Math.abs(1-t/3.1416);
    for (const [t, y, q] of [[a,-.02,r0],[b,h,r0*.35],[b,-.02,r0],[a,-.02,r0],[a,h,r0*.35],[b,h,r0*.35]]) v(p(t,y,q), nn(t), [u(t), y > 0 ? .52 : .98], .85, vr); } };
  const laub = (vr, cy, rx, ry, anz, gr) => { stamm(cy, .022, vr);
    for (let i = 0; i < anz; i++) { const z = 1-2*(i+.5)/anz, f = i*2.39996+r()*.5, q = Math.sqrt(1-z*z), t = .62+.36*r(), d = [Math.cos(f)*q, z, Math.sin(f)*q], m = [d[0]*rx*t, cy+d[1]*ry*t, d[2]*rx*t];
      const zuf = V.norm([r()-.5, r()-.5, r()-.5]), U = V.norm(V.cross(V.norm(V.add(d, V.mul(zuf, .9))), [zuf[2], zuf[0], zuf[1]])), W = V.norm(V.cross(U, V.norm(V.add(d, V.mul(zuf, .6))))), g = gr*(.85+r()*.4)*(i%5 < 2 ? 1.32 : .95), k = r() < .5 ? 0 : .5; A = i%5 < 2 ? grob : fein;
      karte(m, V.mul(U, g), V.mul(W, g), [k+.01, .01, k+.49, .49], P => V.norm([P[0]/rx, (P[1]-cy)/ry+.25, P[2]/rx]), .62+.42*Math.min(1, t*.5+.3+d[1]*.28), vr); } A = grob; };
  laub(0, .6, .30, .33, 50, .128); laub(1, .57, .20, .38, 45, .108);
  stamm(.96, .02, 2);
  for (let k = 0; k < 13; k++) { const t = k/12, y = .1+t*.82, L = .235*(1-t)+.03, n = k > 9 ? 4 : 6; for (let i = 0; i < n; i++) { A = i%2 && k < 11 ? fein : grob; const a = i/n*6.283+k*1.1+r()*.4, D = [Math.cos(a), -.32+t*.35, Math.sin(a)], q = [-Math.sin(a), 0, Math.cos(a)];
    karte([D[0]*L*.5, y+D[1]*L*.5, D[2]*L*.5], V.mul(D, L*.5), V.mul(q, L*.46), [.0, .52, .49, .98], P => V.norm([P[0]*3.2, .65, P[2]*3.2]), .55+.45*t*.6+.12*r(), 2); } }
  A = grob;
  for (let i = 0; i < 2; i++) { const a = i*1.57; karte([0,.93,0], [0,.07,0], [Math.cos(a)*.03,0,Math.sin(a)*.03], [.1,.6,.49,.9], P => [Math.cos(a+1.57)*.5,.8,Math.sin(a+1.57)*.5], .9, 2); }
  A = fern; for (const [vr, u0, b, h, m] of [[.5, 1, .36, 1.0, .5], [2, 1.5, .27, .98, .49]]) for (let i = 0; i < 3; i++) { const a = i/3*3.1416; karte([0, m, 0], [Math.cos(a)*b, 0, Math.sin(a)*b], [0, h/2, 0], [u0+.004, .004, u0+.496, .996], P => V.norm([P[0]*2, .9, P[2]*2]), 1, vr); }
  return { grob, fein, bild: d };
}

/* ---------- Gebäudestile ---------- */
const PUTZ = ["#efe9dc","#f2f0ea","#e9dcc0","#ecd9a9","#e6c9a4","#dfe0dc","#d9c7b2","#e8d3c6","#cfd6cf","#e3c98d","#d7cbb9","#f0e3cc","#c9b79c","#dcc3b5","#b9c4c2","#e2ddd1"];
const MODERN = ["#f3f3f0","#e4e4e1","#c9cac8","#8f9291","#5b5e60","#efece4","#d8d2c6","#a7a29a","#a88272","#e9e6dd"], HOLZ = ["#6b4326","#4d2f1c","#83562f","#5b3a24","#9a6a3c","#3f2a1d","#74503a","#8d8072"];
const LADEN = ["#2f5a3c","#7a2a22","#5b3b25","#3d5872","#6c6f6b","#1f4032","#8f3b2a","#47331f","#a9a79f"], BLECH = ["#b9bfc2","#8d979c","#d7d8d4","#5d6b73","#93655a","#6f8571","#c9c2b0"];
const SCHLICHT = ["#c9cbcb","#b7b6b0","#d9d9d5","#a9adaf"], PERIODE = { 8011: 1890, 8012: 1932, 8013: 1953, 8014: 1966, 8015: 1976, 8016: 1983, 8017: 1988, 8018: 1993, 8019: 1998, 8020: 2003, 8021: 2008, 8022: 2013, 8023: 2019 };
function hausstil(h) {
  const r = zufall((+h.egid || h.nr)*7919+13); r(); const e = Math.max(h.traufe, 2), a = r(), b = r(), aus = l => l[Math.floor(r()*l.length)], g = h.reg || {};
  const jahr = +g.gbauj || PERIODE[g.gbaup] || 0, k = +g.gklas || 0; let typ;
  if (/flugdach|lagertank|hochkamin|kuehlturm|mauer/i.test(h.objekt || "")) typ = 8; // schlicht, ohne Fenster und Türen
  else if (/kirche|kapelle/i.test(h.name || "") || /^(kapelle|sakral)/i.test(h.objekt || "") || k === 1272) typ = 6;
  else if (k === 1242) typ = 5; else if ([1251,1252,1230].includes(k)) typ = 3; else if (k === 1271) typ = 4;
  else if (k === 1122 && e > 7.5) typ = 7;
  else if (k) typ = jahr >= 1988 ? 2 : jahr && jahr < 1935 ? (a < .6 ? 1 : 0) : (a < .16 ? 1 : 0);
  else if (h.hoehe < 4.4) typ = 5; else if (h.hoehe < 6 && a < .45) typ = 4; else if (e > 9 && a < .5) typ = 7; else typ = a < .4 ? 0 : a < .72 ? 1 : 2;
  const st = Math.min(24, Math.max(1, Math.round(e/(typ === 3 ? 4 : typ === 2 || typ === 7 ? 2.85 : 2.65))));
  const wand = typ === 1 || typ === 4 ? aus(HOLZ) : typ === 2 || typ === 7 ? aus(MODERN) : typ === 3 ? aus(BLECH) : typ === 6 ? "#f4f1e8" : typ === 8 ? aus(SCHLICHT) : aus(PUTZ);
  return { typ, st, wand, laden: typ === 2 || typ === 7 ? (b < .5 ? "#3a3d40" : b < .8 ? "#e9e9e6" : "#7d5a3c") : aus(LADEN), saat: Math.floor(r()*256) };
}
// a: max. Beschleunigung, p: Leistung je kg, cw: Luftwiderstand, L: Radstand
const FAHRZEUGE = [
  { name: "Velo", zweirad: true, tritt: 1, licht: 1, L: 1.01, vorn: .555, hinten: -.455, breite: .5, lenk: .62, cam: [4.6,1.75,1.1], auge: [.36,1.55], vmax: 25, rueck: 1.5 },
  { name: "Töff", zweirad: true, licht: 1, L: 1.425, vorn: .735, hinten: -.69, breite: .75, lenk: .55, cam: [5.6,2.0,1.05], auge: [.12,1.58], vmax: 56, rueck: 1.2 },
  { name: "Auto", licht: 1, L: 2.93, vorn: 1.559, hinten: -1.376, breite: 1.98, spur: .90, lenk: .58, cam: [7.6,2.5,.85], auge: [.47,1.04], vmax: 69, rueck: 9 },
  { name: "Traktor", licht: 1, L: 2.28, vorn: 1.42, hinten: -.86, breite: 2.2, spur: .87, lenk: .80, cam: [10,3.9,1.7], auge: [-.52,2.30], vmax: 14, rueck: 6 },
  { name: "Drohne", flug: true, vmax: 28, L: 1, vorn: .3, hinten: -.3, breite: .7, cam: [2.9,1.0,.15], auge: [.28,.07] },
  { name: "E-Bike", zweirad: true, tritt: 1, motor: 1, licht: 1, L: 1.01, vorn: .555, hinten: -.455, breite: .6, lenk: .62, cam: [4.7,1.9,1.15], auge: [.16,1.66], vmax: 25, rueck: 1.5 } // am Schluss, damit Tasten und gemerkte Auswahl der anderen gleich bleiben
];
