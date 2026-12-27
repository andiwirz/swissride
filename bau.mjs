// Setzt alle Quellen zu einer einzigen HTML-Datei zusammen: node bau.mjs
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import vm from "node:vm";
const W = path.dirname(fileURLToPath(import.meta.url)), lies = p => fs.readFileSync(path.join(W, p), "utf8"), q = n => lies("quelle/"+n), E = JSON.parse(lies("einstellungen.json"));
const html = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fuelle = (s, o) => Object.entries(o).reduce((t, [k, v]) => { const n = t.split(k).length-1; if (!n) throw new Error("Platzhalter fehlt: "+k); return t.split(k).join(v); }, s);
const rahmen = fuelle(q("rahmen.html"), { "{{NAME}}": html(E.name), "{{UNTERTITEL}}": html(E.untertitel), "{{HEIMAT}}": html(E.heimat) });
const haupt = fuelle(q("haupt.js"), { "/*PHYSIK*/": q("physik.js"), "/*FAHRZEUG*/": q("fahrzeug.js"), "/*NETZ*/": q("netz.js"), "/*SUCHE*/": q("suche.js") });
const vorspann = `const HEIMAT = ${JSON.stringify(E.heimat)};\nconst VEKTOR = "https://vectortiles.geo.admin.ch/tiles/ch.swisstopo.base.vt/v1.0.0/{z}/{x}/{y}.pbf";\nconst DRACO = "https://cdn.jsdelivr.net/npm/three@0.188.0/examples/jsm/libs/draco/gltf/";\n`;
const js = vorspann+q("kopfteil.js")+"\n"+q("natur.js")+"\n"+haupt;
for (const [n, t] of [["Hauptprogramm", js], ["arbeiter.js", q("arbeiter.js")], ["klang.js", q("klang.js")]]) new vm.Script(t, { filename: n }); // Schreibfehler sofort melden
const text = (id, t, art = "text/plain") => `<script type="${art}" id="${id}">\n${t}</script>\n`;
const seite = (zusatz = "") => rahmen+zusatz+text("fahrzeugkopf", lies("modelle/fahrzeuge.json"), "application/json")+text("fahrzeugdaten", lies("modelle/fahrzeuge.b64"))+text("shader", q("shader.wgsl"))+text("rechnen", q("rechnen.wgsl"))+text("wege", q("wege.wgsl"))+text("klang", q("klang.js"))+text("arbeiter", q("arbeiter.js"))+`<script>\n${js}</script>\n</body>\n</html>\n`;
const schreibe = (datei, aus) => { fs.writeFileSync(path.join(W, "dist", datei), aus); console.log(`dist/${datei}: ${(aus.length/1e6).toFixed(2)} MB`); };
fs.mkdirSync(path.join(W, "dist"), { recursive: true }); schreibe(E.datei, seite());
// Baum- und Graspaket (nur lokal vorhanden, Lizenz erlaubt kein Veröffentlichen): eigene Datei, die Git ignoriert
const pakete = [["baumdaten", "baeume"], ["grasdaten", "gras"]].filter(([, n]) => fs.existsSync(path.join(W, `modelle/privat/${n}.json`))); if (pakete.length) schreibe(E.datei.replace(/\.html$/, "-baeume.html"), seite(pakete.map(([id, n]) => text(id, lies(`modelle/privat/${n}.json`), "application/json")).join("")));
