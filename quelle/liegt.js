  /* ---------- Umgefahrenes bleibt liegen ----------
     Pfosten, Tafeln, Lampen, Ampeln, Schranken und verschobene geparkte Autos entstehen jedes Mal neu, wenn ihre Kartenkachel geladen wird oder der Nullpunkt springt. Was dort umgefahren wurde, steht darum hier, bis die Seite geschlossen wird:
     art und ursprünglicher Ort als Schlüssel, dazu die neue Lage. Orte in Grad, denn Meter gelten nur bis zum nächsten Nullpunkt. Die Breite einer Strasse wird jedes Mal neu gemessen, der ursprüngliche Ort darf darum etwas abweichen (weit) */
  const LIEGT = { hoechst: 900, zelle: 2e-4 }, lgK = new Map(), lgAlle = []; // lgK: Zelle von rund 20 m -> Einträge
  const lgZelle = (la, lo) => Math.floor(la/LIEGT.zelle)+"/"+Math.floor(lo/LIEGT.zelle);
  function lgSuche(art, x, y, weit = 1.6) { const [la, lo] = zuGrad(x, y), Z = LIEGT.zelle; let best = null, bd = weit; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const r of lgK.get(lgZelle(la+i*Z, lo+j*Z)) || []) { if (r.art !== art) continue; const [a, b] = zuXY(r.la0, r.lo0), d = Math.hypot(a-x, b-y); if (d < bd) { bd = d; best = r; } } return best; }
  function lgWeg(r) { const k = lgZelle(r.la0, r.lo0), L = lgK.get(k), i = L ? L.indexOf(r) : -1; if (i >= 0) L.splice(i, 1); if (L && !L.length) lgK.delete(k); const j = lgAlle.indexOf(r); if (j >= 0) lgAlle.splice(j, 1); }
  function lgMerke(art, x0, y0, x, y, daten) { const alt = lgSuche(art, x0, y0, .4); if (alt) lgWeg(alt); const [la0, lo0] = zuGrad(x0, y0), [la, lo] = zuGrad(x, y), r = { art, la0, lo0, la, lo, ...daten }, k = lgZelle(la0, lo0); (lgK.get(k) || lgK.set(k, []).get(k)).push(r); lgAlle.push(r); if (lgAlle.length > LIEGT.hoechst) lgWeg(lgAlle[0]); }
  /* Tafeln, Lampen, Ampeln und Teile der Bahnübergänge (e.form, siehe schilder.js). An einem Ort können zwei Tafeln stehen, je Fahrtrichtung eine: Darum gehört die Richtung zur Art */
  const lgArt = e => "z"+e.form+(e.wwA || "")+(e.form < 2 ? "" : "/"+Math.round(((e.w ?? e.kurs)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)*4)%25);
  const lgSchild = e => lgMerke(lgArt(e), e.x0, e.y0, e.x, e.y, { z: e.z, U: e.um.U, N: e.um.N, knick: e.um.knick, dunkel: e.form > 2 ? !!e.aus : e.form < 2 && e.bild[0] === 1 });
  function lgSchildHin(e) { if (!lgAlle.length || e.um || e.bew) return; const r = lgSuche(lgArt(e), e.x0, e.y0); if (!r) return; [e.x, e.y] = zuXY(r.la, r.lo); e.z = r.z; e.um = { U: r.U, N: r.N, knick: r.knick }; e.q = sbLage(e, r.U, r.N); if (r.dunkel) sbDunkel(e); }
  const lgPfosten = p => lgMerke("p", p.x0, p.y0, p.x, p.y, { z: p.z, U: p.um.U, N: p.um.N, knick: p.um.knick });
  function lgPfostenHin(p) { if (!lgAlle.length) return p; const r = lgSuche("p", p.x0, p.y0); if (r) { [p.x, p.y] = zuXY(r.la, r.lo); if (!r.knick) { p.rx = p.x; p.ry = p.y; } p.z = r.z; p.um = { U: r.U, N: r.N, knick: r.knick }; p.geo = null; } return p; }
  /* Geparkte Autos, die jemand verschoben hat: gemerkt, bevor ihre Kachel verschwindet, denn bis dahin können sie nochmals angestossen werden */
  const lgAuto = a => { if (a.weg === false) lgMerke("a", a.x0, a.y0, a.x, a.y, { z: a.z, kurs: a.kurs, schad: a.schad }); };
  function lgAutoHin(a) { if (!lgAlle.length) return a; const r = lgSuche("a", a.x0, a.y0, 1); if (r) { [a.x, a.y] = zuXY(r.la, r.lo); a.kurs = r.kurs; a.z = r.z; a.schad = r.schad; a.fort = true; } return a; }
