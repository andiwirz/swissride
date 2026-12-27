// Läuft in der Seite (window.gams). Prüft Fahrverhalten ohne zu zeichnen: gams.schritt(dt) rechnet nur die Physik.
window.pruefung = (() => {
  const g = () => window.gams, warte = ms => new Promise(r => setTimeout(r, ms));
  // An lokale Koordinaten springen (x Ost, y Nord, Meter ab Dorfzentrum) und warten, bis der Boden da ist
  async function ort(x, y, kurs, fz, ms = 3500) { const G = g(); G.halt = false; G.waehle(fz); const [la, lo] = G.zuGrad(x, y); G.springe(["Test", la, lo, kurs, "Test"]); await warte(ms); for (let i = 0; i < 80 && !G.s.bereit; i++) await warte(150); }
  // Sekunden fahren mit gedrückten Tasten; nach() bekommt nach jedem Schritt den Zustand
  function lauf(sek, tasten, nach, dt = 1/60) { const G = g(); G.halt = true; G.tasten.clear(); tasten.forEach(t => G.tasten.add(t)); for (let i = 0; i < sek/dt; i++) { G.schritt(dt); if (nach) nach(G.s, i*dt); } G.tasten.clear(); weiter(); }
  function weiter() { const G = g(); G.halt = false; requestAnimationFrame(function r(t) { if (G.halt) return; G.bild(t); requestAnimationFrame(r); }); }
  const quer = (s, b) => { const G = g(), h = l => G.boden(s.x-Math.cos(s.kurs)*l, s.y+Math.sin(s.kurs)*l); return Math.atan((h(b)-h(-b))/2/b); };
  async function hang(x, y, kurs, fz) { await ort(x, y, kurs, fz); lauf(2, []); const s = g().s; return { gelaende: quer(s, g().FAHRZEUGE[fz].spur)*57.3, fahrzeug: s.roll*57.3 }; }
  async function tempo(x, y, kurs, fz) { await ort(x, y, kurs, fz); const t = {}; lauf(9, ["KeyW", "ShiftLeft"], (s, z) => { for (const k of [30, 50, 80, 100]) if (s.v*3.6 > k && !t[k]) t[k] = +z.toFixed(1); }); const v = g().s.v*3.6, w = g().s.km; lauf(8, ["Space"]); return { v: Math.round(v), bis: t, bremsweg: Math.round(g().s.km-w) }; }
  async function bruecken(anzahl, kmh, fz) { const G = g(), B = []; for (const e of G.netzK.values()) if (e.st === 2) for (const l of e.linien) if (l.bruecke && l.art < 3) B.push([l, Math.hypot(l.p[0], l.p[1])]); B.sort((a, b) => a[1]-b[1]); const aus = [];
    for (const [l, d] of B.slice(0, anzahl)) { const p = l.p, n = p.length, ax = p[0], ay = p[1], L = Math.hypot(p[n-2]-ax, p[n-1]-ay) || 1, ux = (p[n-2]-ax)/L, uy = (p[n-1]-ay)/L, k = Math.atan2(ux, uy); await ort(ax-ux*14, ay-uy*14, k*57.2958, fz); lauf(.4, []); let vz = 0, nick = 0; lauf(20, [], s => { if ((s.x-ax)*ux+(s.y-ay)*uy > L+10) return; s.v = kmh/3.6; s.kurs = k; s.vq = s.gier = 0; vz = Math.max(vz, Math.abs(s.vz)); nick = Math.max(nick, Math.abs(s.nick)*57.3); }); aus.push({ entfernung: Math.round(d), vertikal: +vz.toFixed(2), neigung: +nick.toFixed(1) }); } return aus; }
  async function klang() { const oc = new OfflineAudioContext(2, 24000, 48000); const k = await g().klangKnoten(oc), weg = k instanceof AudioWorkletNode ? "Worklet" : "Hauptspur"; k.port.postMessage({ z: { art: 2, u: .5, last: .7, v: 16, bo: 0, qu: 0, ein: 0, tk: 0, innen: 0, luft: 0, brems: 0, an: 1 } }); k.connect(oc.destination); await warte(100); const d = (await oc.startRendering()).getChannelData(0); let q = 0; for (const x of d) q += x*x; return [Math.sqrt(q/d.length), weg]; }
  return { ort, lauf, weiter, hang, tempo, bruecken, klang };
})();
