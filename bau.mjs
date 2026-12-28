// Setzt alle Quellen zu einer einzigen HTML-Datei zusammen: node bau.mjs
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import vm from "node:vm"; import crypto from "node:crypto";
const W = path.dirname(fileURLToPath(import.meta.url)), lies = p => fs.readFileSync(path.join(W, p), "utf8").replace(/\r\n/g, "\n"), q = n => lies("quelle/"+n), E = JSON.parse(lies("einstellungen.json"));
// Entpacker für die Häuser. Prüfsummen: openssl dgst -sha384 -binary <Datei> | openssl base64 -A   (bei jedem Wechsel der Fassung neu rechnen)
const DRACO = { adresse: "https://cdn.jsdelivr.net/npm/three@0.188.0/examples/jsm/libs/draco/gltf/", summe: { "draco_wasm_wrapper.js": "sha384-mpx8Y6zmHZEVxr3r2cZhLFOKjJscyKOeHFqkK/LrOh8wC3HGDgGcy6fB37yQntEz", "draco_decoder.wasm": "sha384-gJ9GFHPLIX0iGgdYbwba9tNN3lQhBPDtvr64s9owC5NUXLC9oXiSxHT3JqpqgqEY" } };
const html = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fuelle = (s, o) => Object.entries(o).reduce((t, [k, v]) => { const n = t.split(k).length-1; if (!n) throw new Error("Platzhalter fehlt: "+k); return t.split(k).join(v); }, s);
const rahmen = fuelle(q("rahmen.html"), { "{{NAME}}": html(E.name), "{{UNTERTITEL}}": html(E.untertitel), "{{HEIMAT}}": html(E.heimat) });
const haupt = fuelle(q("haupt.js"), { "/*PHYSIK*/": q("physik.js"), "/*FAHRZEUG*/": q("fahrzeug.js"), "/*EBIKE*/": q("ebike.js"), "/*NETZ*/": q("netz.js"), "/*PFOSTEN*/": q("leitpfosten.js"), "/*BRUECKEN*/": q("bruecken.js"), "/*GLEISE*/": q("gleise.js"), "/*PARK*/": q("parkplatz.js"), "/*VERKEHR*/": q("verkehr.js"), "/*SUCHE*/": q("suche.js") });
const vorspann = `const HEIMAT = ${JSON.stringify(E.heimat)};\nconst VEKTOR = "https://vectortiles.geo.admin.ch/tiles/ch.swisstopo.base.vt/v1.0.0/{z}/{x}/{y}.pbf";\nconst DRACO = ${JSON.stringify(DRACO)};\n`;
const js = vorspann+q("kopfteil.js")+"\n"+q("natur.js")+"\n"+haupt;
for (const [n, t] of [["Hauptprogramm", js], ["arbeiter.js", q("arbeiter.js")], ["klang.js", q("klang.js")]]) new vm.Script(t, { filename: n }); // Schreibfehler sofort melden
// Schutzregeln (CSP): ausgeführt wird nur genau dieses Programm, Verbindungen gehen nur zu swisstopo und zum Entpacker. blob: und data: brauchen Arbeiter und AudioWorklet.
const summe = t => "'sha256-"+crypto.createHash("sha256").update(t, "utf8").digest("base64")+"'", programm = `\n${js}`;
const regeln = ["default-src 'none'", `script-src ${summe(programm)} blob: data: 'wasm-unsafe-eval'`, "worker-src blob:", `style-src ${summe(rahmen.match(/<style>([\s\S]*?)<\/style>/)[1])}`, `connect-src https://3d.geo.admin.ch https://wmts.geo.admin.ch https://vectortiles.geo.admin.ch https://api3.geo.admin.ch ${DRACO.adresse} data: blob:`, "img-src https://wmts.geo.admin.ch data: blob:", "base-uri 'none'", "form-action 'none'"].join("; ");
const kopf = fuelle(rahmen, { "{{REGELN}}": regeln }); if (/<\/script/i.test(js)) throw new Error("«</script» im Hauptprogramm würde die Seite zerschneiden");
const text = (id, t, art = "text/plain") => { if (/<\/script/i.test(t)) throw new Error("«</script» in "+id); return `<script type="${art}" id="${id}">\n${t}</script>\n`; };
const seite = (zusatz = "") => kopf+zusatz+text("fahrzeugkopf", lies("modelle/fahrzeuge.json"), "application/json")+text("fahrzeugdaten", lies("modelle/fahrzeuge.b64"))+text("parkdaten", lies("modelle/parkautos.json"), "application/json")+text("shader", q("shader.wgsl"))+text("rechnen", q("rechnen.wgsl"))+text("wege", q("wege.wgsl"))+text("klang", q("klang.js"))+text("arbeiter", q("arbeiter.js"))+`<script>${programm}</script>\n</body>\n</html>\n`;
const schreibe = (datei, aus) => { fs.writeFileSync(path.join(W, "dist", datei), aus); console.log(`dist/${datei}: ${(aus.length/1e6).toFixed(2)} MB`); };
fs.mkdirSync(path.join(W, "dist"), { recursive: true }); schreibe(E.datei, seite());
// Baum-, Gras- und Autopaket (nur lokal vorhanden, Lizenz erlaubt kein Veröffentlichen): eigene Datei, die Git ignoriert
const PRIVAT = path.join(W, "modelle/privat"), autos = fs.existsSync(PRIVAT) ? ["mini", "porsche", "bmw", "r34", "r35", "supra", "ford", "a7", "rs6", "aston"].map(n => `auto_${n}.json`).filter(n => fs.existsSync(path.join(PRIVAT, n))) : [];
const pakete = [["baumdaten", "baeume"], ["grasdaten", "gras"], ["parkdatenplus", "parkautos"]].filter(([, n]) => fs.existsSync(path.join(PRIVAT, n+".json"))).map(([id, n]) => [id, lies(`modelle/privat/${n}.json`)]); if (autos.length) pakete.push(["autodaten", `[${autos.map(n => lies("modelle/privat/"+n)).join(",\n")}]`]);
 if (pakete.length) schreibe(E.datei.replace(/\.html$/, "-baeume.html"), seite(pakete.map(([id, t]) => text(id, t, "application/json")).join("")));
