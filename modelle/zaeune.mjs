// Alle Zäune der Schweiz aus OpenStreetMap holen und klein verpacken: node modelle/zaeune.mjs [gespeicherte Antwort.json]
// Ergebnis: modelle/zaeune.json. Daten: © OpenStreetMap-Mitwirkende, Open Database License (ODbL) 1.0. Die Nennung in der Fusszeile muss bleiben.
// Eine einzige Abfrage für alles, das Spiel selbst fragt OpenStreetMap nie. Bekannt ist der Verlauf; bei vier von fünf fehlt die Bauart, die rät quelle/zaun.js aus der Umgebung.
import fs from "node:fs"; import path from "node:path"; import zlib from "node:zlib"; import { fileURLToPath } from "node:url";
const HIER = path.dirname(fileURLToPath(import.meta.url)), GRAD = .02, PLAT = 556000, PLON = 380000; // Kacheln von 0.02 Grad, Punkte auf rund 20 cm genau
async function hole() {
  const q = '[out:json][timeout:170][maxsize:1073741824];area["ISO3166-1"="CH"][admin_level=2]->.a;way["barrier"="fence"](area.a);out tags geom qt;', a = await fetch("https://overpass-api.de/api/interpreter", { method: "POST", body: "data="+encodeURIComponent(q), headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "swissride-zaeune/1.0" }, signal: AbortSignal.timeout(180000) });
  if (!a.ok) throw new Error("OpenStreetMap antwortet mit "+a.status+", später nochmals versuchen"); return a.json();
}
const D = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], "utf8")) : await hole(); if (!D.elements?.length || D.remark) throw new Error("Unvollständige Antwort: "+(D.remark || "keine Zäune"));
// Bauart: 0 unbekannt, 1 Maschendraht, 2 Metall mit Stäben, 3 Bretter, 4 Rundholz, 5 Draht an Holzpfosten. Umgebung: 0 unbekannt, 1 Garten, 2 Sportplatz, 3 Gewerbe, 4 Weide
const BAU = { chain_link: 1, wire_mesh: 1, net: 1, panel: 1, railing: 2, metal: 2, bars: 2, metal_bars: 2, steel: 2, ornate: 2, wood: 3, wooden: 3, paling: 3, slatted: 3, split_rail: 4, pole: 4, post_and_rail: 4, knee_rail: 4, wire: 5, barbed_wire: 5, electric: 5 };
const UM = t => t.leisure === "garden" || t.landuse === "allotments" ? 1 : /^(pitch|playground|track|sports_centre)$/.test(t.leisure || "") ? 2 : t.landuse && /industrial|commercial|military|construction|railway/.test(t.landuse) || /recycling|parking|school|kindergarten/.test(t.amenity || "") || t.power ? 3 : /meadow|farmland|orchard|vineyard/.test(t.landuse || "") ? 4 : 0;
const WEG = /hedge|concrete|stone|glass|avalan|temporary|chain$/; // keine Zäune im Sinn des Spiels
const dezi = (t, bis) => { const v = parseFloat(String(t ?? "").replace(",", ".")); return v > 0 && v <= bis ? Math.round(v*10) : 0; }; // Meter in Dezimeter, 0 = unbekannt
const aus = [], roh = n => { while (n > 127) { aus.push(n & 127 | 128); n = Math.floor(n/128); } aus.push(n); }, mitVz = n => roh(n < 0 ? -n*2-1 : n*2), Z = new Map(); let zahl = 0, punkte = 0;
for (const e of D.elements) {
  const g = (e.geometry || []).filter(Boolean), t = e.tags || {}; if (g.length < 2 || WEG.test(t.fence_type || "") || t.tunnel === "yes") continue; const z = [Math.floor(g[0].lat/GRAD), Math.floor(g[0].lon/GRAD)], P = []; for (const p of g) { const v = [Math.round((p.lat-z[0]*GRAD)*PLAT), Math.round((p.lon-z[1]*GRAD)*PLON)], a = P.at(-1); if (!a || a[0] !== v[0] || a[1] !== v[1]) P.push(v); }
  if (P.length < 2) continue; const k = z[0]*10000+z[1]; if (!Z.has(k)) Z.set(k, []); Z.get(k).push([(BAU[t.fence_type] || 0)+UM(t)*8+dezi(t.height, 6)*64, P]); zahl++; punkte += P.length;
}
// Aufbau: je Kachel Nummer (Unterschied zur vorigen), Länge in Bytes, dann je Zaun Bauart/Umgebung/Höhe, Punktzahl und die Unterschiede von Punkt zu Punkt
let vor = 0; const ganz = []; for (const k of [...Z.keys()].sort((a, b) => a-b)) { aus.length = 0; let x = 0, y = 0; for (const [art, P] of Z.get(k)) { roh(art); roh(P.length); for (const [u, v] of P) { mitVz(u-x); mitVz(v-y); x = u; y = v; } } const inhalt = aus.slice(); aus.length = 0; roh(k-vor); roh(inhalt.length); vor = k; for (const b of aus) ganz.push(b); for (const b of inhalt) ganz.push(b); }
const ziel = path.join(HIER, "zaeune.json"); fs.writeFileSync(ziel, JSON.stringify({ quelle: "© OpenStreetMap-Mitwirkende, ODbL 1.0, openstreetmap.org/copyright", stand: String(D.osm3s?.timestamp_osm_base || "").slice(0, 10), grad: GRAD, plat: PLAT, plon: PLON, zahl, daten: zlib.deflateRawSync(Buffer.from(ganz), { level: 9 }).toString("base64") })+"\n");
console.log(`${zahl} Zäune, ${punkte} Punkte, ${Z.size} Kacheln, ${(fs.statSync(ziel).size/1e6).toFixed(2)} MB`);
