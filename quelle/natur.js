/* ---------- Fahrzeug-Geometrie (glTF im Speicher, x vorn / y links / z oben) ---------- */
const V = {
  sub: (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]], add: (a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]],
  mul: (a, s) => [a[0]*s, a[1]*s, a[2]*s], dot: (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross: (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]],
  len: a => Math.hypot(...a), norm: a => { const l = Math.hypot(...a) || 1; return [a[0]/l, a[1]/l, a[2]/l]; }
};
function zufall(s) { let a = s>>>0 || 1; return () => { a = a+0x6D2B79F5|0; let t = Math.imul(a^a>>>15, 1|a); t = t+Math.imul(t^t>>>7, 61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

/* ---------- Gebäudestile ---------- */
const PUTZ = ["#efe9dc","#f2f0ea","#e9dcc0","#ecd9a9","#e6c9a4","#dfe0dc","#d9c7b2","#e8d3c6","#cfd6cf","#e3c98d","#d7cbb9","#f0e3cc","#c9b79c","#dcc3b5","#b9c4c2","#e2ddd1"];
const MODERN = ["#f3f3f0","#e4e4e1","#c9cac8","#8f9291","#5b5e60","#efece4","#d8d2c6","#a7a29a","#a88272","#e9e6dd"], HOLZ = ["#6b4326","#4d2f1c","#83562f","#5b3a24","#9a6a3c","#3f2a1d","#74503a","#8d8072"];
const LADEN = ["#2f5a3c","#7a2a22","#5b3b25","#3d5872","#6c6f6b","#1f4032","#8f3b2a","#47331f","#a9a79f"], BLECH = ["#b9bfc2","#8d979c","#d7d8d4","#5d6b73","#93655a","#6f8571","#c9c2b0"];
const SCHLICHT = ["#c9cbcb","#b7b6b0","#d9d9d5","#a9adaf"], PERIODE = { 8011: 1890, 8012: 1932, 8013: 1953, 8014: 1966, 8015: 1976, 8016: 1983, 8017: 1988, 8018: 1993, 8019: 1998, 8020: 2003, 8021: 2008, 8022: 2013, 8023: 2019 };
function hausstil(h) {
  if (h.mutter) { const m = hausstil(h.mutter), e = Math.max(h.traufe, 2); if (m.typ !== 8) return { ...m, st: Math.min(24, Math.max(1, Math.round(e/(m.typ === 3 ? 4 : m.typ === 2 || m.typ === 7 ? 2.85 : 2.65)))) }; }
  const r = zufall((+h.egid || h.saat || h.nr)*7919+13); r(); const e = Math.max(h.traufe, 2), a = r(), b = r(), aus = l => l[Math.floor(r()*l.length)], g = h.reg || {};
  const jahr = +g.gbauj || PERIODE[g.gbaup] || 0, k = +g.gklas || 0, berg = h.grund > 1000; let typ;
  if (/flugdach|lagertank|hochkamin|kuehlturm|mauer|treibhaus/i.test(h.objekt || "")) typ = 8; // schlicht, ohne Fenster und Türen
  else if (/kirche|kapelle/i.test(h.name || "") || /^(kapelle|sakral)/i.test(h.objekt || "") || k === 1272) typ = 6;
  else if (k === 1242) typ = 5; else if ([1251,1252,1230].includes(k)) typ = 3; else if (k === 1271) typ = 4;
  else if (k === 1122 && e > 7.5) typ = jahr && jahr < 1946 ? 0 : 7; // Altstadt: Putz und Läden statt Bandfenster
  else if (k) typ = jahr >= 1988 ? (berg && a < .5 ? 1 : 2) : jahr && jahr < 1935 ? (a < .6 && (berg || k < 1122) ? 1 : 0) : (a < (berg ? .5 : .16) ? 1 : 0);
  else if (h.geo) { const F = h.flaeche; typ = F < 48 && h.hoehe < 6 ? berg || a < .4 ? 4 : 5 : F > 900 && h.hoehe < 13 ? a < .7 ? 3 : 2 : berg ? e > 15 ? a < .35 ? 7 : a < .7 ? 1 : 0 : a < .62 ? 1 : a < .86 ? 0 : 2 : e > 9 ? a < .45 ? 7 : a < .52 ? 1 : 0 : a < .5 ? 0 : a < .68 ? 1 : 2; } // nur Form und Lage bekannt: In den Bergen viel Holz, im Tal Putz
  else if (h.hoehe < 4.4) typ = 5; else if (h.hoehe < 6 && a < .45) typ = 4; else if (e > 9 && a < .5) typ = 7; else typ = a < .4 ? 0 : a < .72 ? 1 : 2;
  if (typ === 1 && (e > (berg ? 13.5 : 9) || h.hoehe > (berg ? 18 : 13))) typ = 0; // so hohe Häuser sind verputzt
  const st = Math.min(24, Math.max(1, Math.round(e/(typ === 3 ? 4 : typ === 2 || typ === 7 ? 2.85 : 2.65))));
  const wand = typ === 1 || typ === 4 ? aus(HOLZ) : typ === 2 || typ === 7 ? aus(MODERN) : typ === 3 ? aus(BLECH) : typ === 6 ? "#f4f1e8" : typ === 8 ? aus(SCHLICHT) : aus(PUTZ);
  return { typ, st, wand, laden: typ === 2 || typ === 7 ? (b < .5 ? "#3a3d40" : b < .8 ? "#e9e9e6" : "#7d5a3c") : aus(LADEN), saat: Math.floor(r()*256) };
}
// a: max. Beschleunigung, p: Leistung je kg, cw: Luftwiderstand, L: Radstand
const FAHRZEUGE = [
  { name: "Velo", zweirad: true, tritt: 1, licht: 1, bug: .86, heck: -.78, hoch: 1.69, L: 1.01, vorn: .555, hinten: -.455, breite: .5, lenk: .62, cam: [4.6,1.75,1.1], auge: [-.06,1.50], blick: [74,-.30], rumpfWeg: .45, vmax: 25, rueck: 1.5 },
  { name: "Töff", zweirad: true, licht: 1, bug: 1.04, heck: -1.01, hoch: 1.73, L: 1.425, vorn: .735, hinten: -.69, breite: .75, lenk: .55, cam: [5.6,2.0,1.05], auge: [.02,1.46], blick: [74,-.27], rumpfWeg: .45, vmax: 70, rueck: 1.2 },
  { name: "Auto", licht: 1, bug: 2.50, heck: -2.05, hoch: 1.24, L: 2.93, vorn: 1.559, hinten: -1.376, breite: 1.98, spur: .90, lenk: .58, cam: [7.6,2.5,.85], auge: [.47,1.04], vmax: 69, rueck: 9 },
  { name: "Traktor", licht: 1, bug: 2.25, heck: -1.95, hoch: 2.87, L: 2.28, vorn: 1.42, hinten: -.86, breite: 2.2, spur: .87, lenk: .80, cam: [10,3.9,1.7], auge: [-.52,2.30], vmax: 14, rueck: 6 },
  { name: "Drohne", flug: true, vmax: 28, L: 1, vorn: .3, hinten: -.3, breite: .7, cam: [2.9,1.0,.15], auge: [.28,.07] },
  { name: "E-Bike", zweirad: true, tritt: 1, motor: 1, licht: 1, bug: .86, heck: -.78, hoch: 1.75, L: 1.01, vorn: .555, hinten: -.455, breite: .6, lenk: .62, cam: [4.7,1.9,1.15], auge: [-.20,1.55], blick: [74,-.30], rumpfWeg: .45, vmax: 25, rueck: 1.5 } // am Schluss, damit Tasten und gemerkte Auswahl der anderen gleich bleiben
  , { name: "Zu Fuss", fuss: true, bug: .2, heck: -.2, hoch: 1.78, L: .4, vorn: .2, hinten: -.2, breite: .44, cam: [4.0,1.75,1.22], auge: [.12,1.66], vmax: 6, rueck: 3 } // kein Knopf: Dahin kommt man nur durch Aussteigen (zufuss.js)
];
