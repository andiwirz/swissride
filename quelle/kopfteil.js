Uint8Array.fromBase64 ??= t => { const r = atob(t), o = new Uint8Array(r.length); for (let i = 0; i < o.length; i++) o[i] = r.charCodeAt(i); return o; }; // für ältere Browser. Zeichen für Zeichen durch eine Funktion (Uint8Array.from) brauchte beim Start 0,3 s
const $ = id => document.getElementById(id);
const TILES = "https://3d.geo.admin.ch/", WMTS = "https://wmts.geo.admin.ch/1.0.0/", API = "https://api3.geo.admin.ch/rest/services/";
const ORTE = [
  // Name, lat, lon, Blickrichtung (Grad)
  ["Dorfzentrum", 47.204206, 9.443315, 261],
  ["Bei der Kirche", 47.20343, 9.43991, 60],
  ["Gasenzen", 47.21040, 9.44870, 205],
  ["Sportplatz", 47.20690, 9.45165, 200],
  ["Simmi", 47.19962, 9.44868, 80],
  ["Bergstrasse oberhalb Gams", 47.20210, 9.43197, 70],
  ["Brücke über den Dorfbach", 47.202929, 9.443790, 45],
  ["Simmibrücke Richtung Haag", 47.207129, 9.468126, 80],
  ["Rheindamm", 47.206437, 9.495234, 24]
];

/* ---------- Abrufe: mit Frist und Prüfung der Antwort ---------- */
const holeJson = async (u, frist = 20000) => { const a = await fetch(u, { signal: AbortSignal.timeout(frist) }); if (!a.ok) throw Object.assign(new Error("HTTP "+a.status), { status: a.status }); return a.json(); };
const endgueltig = f => f.status >= 400 && f.status < 500 && f.status !== 408 && f.status !== 429; // die Datei gibt es nicht; alles andere (Netz weg, Dienst überlastet) kann wieder gehen
function nochmal(o, f, tun) { // nach einem Fehler mit wachsendem Abstand wiederholen; false: aufgeben
  if (endgueltig(f)) return false; if (++o.mal > 8) return false; setTimeout(tun, Math.min(30000, 700*2**o.mal)*(.75+Math.random()*.5)); return true;
}
const spaeter = (f, tun) => { if (!endgueltig(f)) setTimeout(tun, 45000+Math.random()*20000); }; // aufgegeben, aber nicht für immer: Nach einer Störung von einigen Minuten blieb sonst alles leer, was in dieser Zeit gefehlt hat
// Ein gemerkter Ort kann beschädigt sein: nur mit gültigen Koordinaten in der Schweiz und nahe der Grenze verwenden
function pruefeOrt(o) {
  if (!Array.isArray(o) || typeof o[0] !== "string") return null; const [la, lo, k] = [o[1], o[2], o[3]].map(v => typeof v === "number" ? v : NaN); if (!(la > 45.7 && la < 47.95 && lo > 5.8 && lo < 10.65)) return null;
  return [o[0].slice(0, 90), la, lo, isFinite(k) ? k : 0, typeof o[4] === "string" ? o[4].slice(0, 40) : undefined];
}
const merke = (k, w) => { try { localStorage.setItem("swissride."+k, JSON.stringify(w)); } catch (_) {} }, gemerkt = k => { try { return JSON.parse(localStorage.getItem("swissride."+k)); } catch (_) { return null; } };

/* ---------- Ladeanzeige ---------- */
const statusZeilen = {};
function status(name, text) {
  if (!statusZeilen[name]) {
    const li = document.createElement("li"), a = document.createElement("span"), b = document.createElement("span");
    a.textContent = name; li.append(a, b); $("status").append(li); statusZeilen[name] = b;
  }
  statusZeilen[name].textContent = text; if (!window.gams) ladezeile();
}
const ladezeile = () => { const w = Object.entries(statusZeilen).filter(([, z]) => z.textContent !== "bereit").map(([n]) => n); $("ladezeile").textContent = w.length && $("fehler").hidden ? `Lädt ${w.join(", ")} …` : ""; };
// Beim ersten Mal übersetzt der Browser die Grafik-Programme. Dauert das lange, soll man wissen, woran es liegt.
setTimeout(() => { if (!window.gams && $("fehler").hidden) { $("ladezeile").textContent = "Die Grafikkarte braucht ungewöhnlich lange. Schliesse andere Fenster mit 3D oder Video, oder lade die Seite neu."; $("neuladen").hidden = false; } }, 12000);
function fatal(text) { $("fehler").hidden = $("neuladen").hidden = false; $("fehler").textContent = text; $("los").hidden = true; $("laden").classList.remove("weg"); document.body.classList.add("menue"); }
$("neuladen").onclick = () => location.reload();
let meldTimer;
function melde(t) { $("meldung").textContent = t; $("meldung").classList.add("an"); clearTimeout(meldTimer); meldTimer = setTimeout(() => $("meldung").classList.remove("an"), 1900); }
