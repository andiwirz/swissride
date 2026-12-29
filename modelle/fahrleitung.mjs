// Gleise ohne Fahrleitung aus OpenStreetMap holen und klein verpacken: node modelle/fahrleitung.mjs [gespeicherte Antwort.json]
// Fast alle Bahnen der Schweiz fahren mit Strom. Gespeichert sind darum nur die Ausnahmen: Gleise mit electrified=no oder Stromschiene und Nebengleise ohne Angabe. Überall sonst hängt ein Draht.
// Ergebnis: modelle/fahrleitung.json. Daten: © OpenStreetMap-Mitwirkende, Open Database License (ODbL) 1.0. Die Nennung in der Fusszeile muss bleiben.
import fs from "node:fs"; import path from "node:path"; import zlib from "node:zlib"; import { fileURLToPath } from "node:url";
const HIER = path.dirname(fileURLToPath(import.meta.url)), GRAD = .02, PLAT = 556000, PLON = 380000; // Kacheln von 0.02 Grad, Punkte auf rund 20 cm genau
async function hole() {
  const q = '[out:json][timeout:170][maxsize:1073741824];area["ISO3166-1"="CH"][admin_level=2]->.a;way["railway"~"^(rail|narrow_gauge|light_rail)$"]["electrified"!~"contact_line"](area.a);out tags geom qt;', a = await fetch("https://overpass-api.de/api/interpreter", { method: "POST", body: "data="+encodeURIComponent(q), headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "swissride-fahrleitung/1.0" }, signal: AbortSignal.timeout(180000) });
  if (!a.ok) throw new Error("OpenStreetMap antwortet mit "+a.status+", später nochmals versuchen"); return a.json();
}
const D = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], "utf8")) : await hole(); if (!D.elements?.length || D.remark) throw new Error("Unvollständige Antwort: "+(D.remark || "keine Gleise"));
const duenn = P => { if (P.length < 3) return P; const [a, b] = [P[0], P.at(-1)], dx = b[0]-a[0], dy = b[1]-a[1], n = Math.hypot(dx, dy) || 1; let k = -1, w = 4; for (let i = 1; i < P.length-1; i++) { const d = Math.hypot(dx, dy) ? Math.abs((P[i][0]-a[0])*dy-(P[i][1]-a[1])*dx)/n : Math.hypot(P[i][0]-a[0], P[i][1]-a[1]); if (d > w) { w = d; k = i; } } return k < 0 ? [a, b] : [...duenn(P.slice(0, k+1)).slice(0, -1), ...duenn(P.slice(k))]; }; // höchstens 80 cm daneben
const aus = [], roh = n => { while (n > 127) { aus.push(n & 127 | 128); n = Math.floor(n/128); } aus.push(n); }, mitVz = n => roh(n < 0 ? -n*2-1 : n*2), Z = new Map(); let zahl = 0, punkte = 0;
for (const e of D.elements) {
  const g = (e.geometry || []).filter(Boolean), t = e.tags || {}; if (e.type !== "way" || g.length < 2 || t.railway === "tram" || !/^(no|rail)$/.test(t.electrified || "") && !(!t.electrified && t.service)) continue;
  const z = [Math.floor(g[0].lat/GRAD), Math.floor(g[0].lon/GRAD)], P = []; for (const p of g) { const v = [Math.round((p.lat-z[0]*GRAD)*PLAT), Math.round((p.lon-z[1]*GRAD)*PLON)], a = P.at(-1); if (!a || a[0] !== v[0] || a[1] !== v[1]) P.push(v); } if (P.length < 2) continue;
  const k = z[0]*10000+z[1], Q = duenn(P); if (!Z.has(k)) Z.set(k, []); Z.get(k).push(Q); zahl++; punkte += Q.length;
}
// Aufbau: je Kachel Nummer (Unterschied zur vorigen), Länge in Bytes, dann je Gleis Punktzahl und die Unterschiede von Punkt zu Punkt
let vor = 0; const ganz = []; for (const k of [...Z.keys()].sort((a, b) => a-b)) { aus.length = 0; let x = 0, y = 0; for (const P of Z.get(k)) { roh(P.length); for (const [u, v] of P) { mitVz(u-x); mitVz(v-y); x = u; y = v; } } const inhalt = aus.slice(); aus.length = 0; roh(k-vor); roh(inhalt.length); vor = k; for (const b of aus) ganz.push(b); for (const b of inhalt) ganz.push(b); }
const ziel = path.join(HIER, "fahrleitung.json"); fs.writeFileSync(ziel, JSON.stringify({ quelle: "© OpenStreetMap-Mitwirkende, ODbL 1.0, openstreetmap.org/copyright", stand: String(D.osm3s?.timestamp_osm_base || "").slice(0, 10), grad: GRAD, plat: PLAT, plon: PLON, zahl, daten: zlib.deflateRawSync(Buffer.from(ganz), { level: 9 }).toString("base64") })+"\n");
console.log(`${zahl} Gleise ohne Fahrleitung, ${punkte} Punkte, ${Z.size} Kacheln, ${(fs.statSync(ziel).size/1e6).toFixed(2)} MB`);
