  /* ---------- Brücken ----------
     Die Bauwerke kommen von swisstopo. Rund jede zwölfte Brücke der Karte fehlt dort, meist Stege: Diese bekommen eine eigene Platte zwischen den beiden Ufern (Arbeiter: platte).
     Alle langen, hohen Brücken bekommen Pfeiler, swisstopo liefert nur die Fahrbahnplatte. Linien von Brücken sind an beiden Enden um UEBER Meter verlängert (karte im Arbeiter). */
  const UEBER = 7, PFEILER = { feld: 26, hoch: 3.2, dick: .95 }; let platteLaeuft = false;
  const aufLinie = (l, d) => { const L = l.len, p = l.p; let a = 0, b = L.length-1; while (b-a > 1) { const m = (a+b)>>1; if (L[m] <= d) a = m; else b = m; } const e = L[b]-L[a] || 1, t = klemm((d-L[a])/e, 0, 1), dx = p[b*2]-p[a*2], dy = p[b*2+1]-p[a*2+1]; return { x: p[a*2]+dx*t, y: p[a*2+1]+dy*t, tx: dx/e, ty: dy/e, l: l.b[a*2]+(l.b[b*2]-l.b[a*2])*t, r: l.b[a*2+1]+(l.b[b*2+1]-l.b[a*2+1])*t }; }; // Ort, Richtung und halbe Breiten nach d Metern
  const laenge = l => l.len[l.len.length-1];
  const lotAuf = (l, x, y) => { const p = l.p; let best = null; for (let i = 0; i+3 < p.length; i += 2) { const dx = p[i+2]-p[i], dy = p[i+3]-p[i+1], n = Math.hypot(dx, dy) || 1e-6, t = klemm(((x-p[i])*dx+(y-p[i+1])*dy)/(n*n), 0, 1), d = Math.hypot(x-p[i]-dx*t, y-p[i+1]-dy*t); if (!best || d < best.d) best = { d, s: l.len[i/2]+n*t, tx: dx/n, ty: dy/n }; } return best; };
  function brueckenEnde(l, hinten, tiefe = 0) { // Höhe des Ufers und wie weit es noch ist: Am Rand einer Kartenkachel geht die Brücke in der nächsten weiter. null: Gelände noch nicht da
    const E = aufLinie(l, hinten ? laenge(l)-UEBER : UEBER), v = hinten ? 1 : -1, ax = E.tx*v, ay = E.ty*v;
    if (tiefe < 8) for (const e of netzK.values()) if (e.st === 2 && e.br) for (const m of e.linien) { if (m === l || !m.bruecke || m.art !== l.art || boxAbst(m.box, E.x, E.y) > 3) continue; const q = lotAuf(m, E.x, E.y), c = q.tx*ax+q.ty*ay; if (q.d > 1.6 || Math.abs(c) < .85) continue; const rest = c > 0 ? laenge(m)-UEBER-q.s : q.s-UEBER; if (rest > 2) { const r = brueckenEnde(m, c > 0, tiefe+1); return r && { w: rest+r.w, h: r.h }; } }
    const g = [0, 2.5].map(d => boden(E.x+ax*d, E.y+ay*d)); return g.includes(undefined) || !(bodT.z >= 15 || bodT.kunst) ? null : { w: 0, h: Math.max(...g) };
  }
  const RUNDUM = [[0,0],[1,0],[-1,0],[0,1],[0,-1]];
  function eigenePlatte(l) { // Punkte x, y, z, halbe Breite links und rechts. 0: nicht nötig, null: später nochmals fragen
    const T = laenge(l), orte = []; for (let d = UEBER+1.5; d < T-UEBER-1.5; d += 1.5) orte.push([d, aufLinie(l, d)]); if (!orte.length) orte.push([T/2, aufLinie(l, T/2)]);
    if (orte.filter(([, p]) => RUNDUM.some(([a, b]) => deckHoehe(p.x+a, p.y+b, 1e9) !== undefined)).length > orte.length*.7) return 0;
    const A = brueckenEnde(l, false), B = brueckenEnde(l, true); if (!A || !B) return null; const Z = d => A.h+(B.h-A.h)*(d-UEBER+A.w)/(A.w+T-2*UEBER+B.w || 1); let tief = 0, hoch = 0, haus = 0;
    for (const [d, p] of orte) { const g = boden(p.x, p.y), z = Z(d); if (g === undefined) return null; tief = Math.max(tief, z-g); hoch = Math.max(hoch, g-z); if (strahl(p.x, p.y, z-1, p.x+.01, p.y+.01, z+8) <= 1) haus++; } if (tief < .7 || hoch > 1.2 || haus > orte.length*.3) return 0; // ebenerdig, unter dem Boden oder überdacht (die gedeckten Brücken sind bei swisstopo Häuser)
    const aus = [], n = Math.max(1, Math.ceil((T-2*UEBER+3)/4)); for (let i = 0; i <= n; i++) { const d = UEBER-1.5+(T-2*UEBER+3)*i/n, p = aufLinie(l, d); aus.push(p.x, p.y, Z(d)+.02, Math.max(p.l, .9)+.35, Math.max(p.r, .9)+.35); } return aus;
  }
  function pfeilerBei(e, l) { // Pfeiler unter hohen Platten, neben den Strassen und Gleisen darunter
    const T = laenge(l)-2*UEBER, n = Math.round(T/PFEILER.feld); let neu = false; for (let i = 1; i < n; i++) for (const v of [0, 3, -3, 6, -6, 9, -9]) { const p = aufLinie(l, UEBER+T*i/n+v), z = deckHoehe(p.x, p.y, 1e9), g = boden(p.x, p.y); if (z === undefined || g === undefined || z-g < PFEILER.hoch) break; const q = klemm((p.l+p.r)*.3, .5, 2.6);
      if ([...netzK.values()].some(k => k.pfeiler && k.pfeiler.orte.some(o => Math.hypot(o[0]-p.x, o[1]-p.y) < 9)) || e.po && e.po.some(o => Math.hypot(o[0]-p.x, o[1]-p.y) < 9)) break;
      if (strahl(p.x, p.y, z-2.4, p.x+.01, p.y+.01, g+.3) <= 1) continue; const im = [...netzK.values()].some(k => k.st === 2 && k.linien.some(m => !m.bruecke && boxAbst(m.box, p.x, p.y) < 12 && [-q, 0, q].some(w => linieAbst(m, p.x-p.ty*w, p.y+p.tx*w) < Math.max(...m.b)+(m.art === 3 ? .8 : 1.5)))); if (im) continue;
      if (!e.pv) { e.pv = []; e.po = []; e.pnull = [p.x, p.y, g]; } pfeiler(e.pv, e.pnull, p, g-.6, z-.3, PFEILER.dick/2, q); e.po.push([p.x, p.y, z, g-.6, q]); neu = true; break; }
    return neu;
  }
  function pfeiler(v, O, p, u, o, a, b) { const E = [[-a,-b],[a,-b],[a,b],[-a,b]].map(([w, q]) => [p.x+p.tx*w-p.ty*q-O[0], p.y+p.ty*w+p.tx*q-O[1]]); for (let i = 0; i < 4; i++) { const A = E[i], B = E[(i+1)%4], L = Math.hypot(B[0]-A[0], B[1]-A[1]), n = [(B[1]-A[1])/L, -(B[0]-A[0])/L, 0], U = u-O[2], H = o-O[2]; for (const [P, h] of [[A,U],[B,U],[B,H],[A,U],[B,H],[A,H]]) v.push(P[0], P[1], h, ...n, 1); } }
  function brueckenSchritt() {
    if (platteLaeuft || saetze[2].offen || [...netzK.values()].some(e => e.st === 1)) return; let frei = 5;
    for (const e of netzK.values()) { if (e.st !== 2 || !e.br) continue; let neu = false;
      for (const l of e.linien) { if (!l.bruecke || l.fertig || l.st < 2 || l.warte > jetztB() || boxAbst(l.box, s.x, s.y) > 450) continue; if (frei-- <= 0) break; const m = aufLinie(l, laenge(l)/2); if (boden(m.x, m.y) === undefined || !(bodT.z >= 15 || bodT.kunst)) { l.warte = jetztB()+700; continue; }
        if (!l.geprueft) { const p = eigenePlatte(l); if (p === null) { l.warte = jetztB()+1500; continue; } l.geprueft = 1; if (p) { platteLaeuft = true; const ep = epoche; auftrag({ art: "platte", p, dick: klemm(laenge(l)*.018, .3, .9) }).then(d => { platteLaeuft = false; if (ep !== epoche || e.st !== 2) return; bauDazu(d); (e.platten = e.platten || []).push(d); }, f => { platteLaeuft = false; console.warn("Brücke", f.message); }); break; } }
        l.fertig = 1; if (l.art !== 3 || laenge(l) > 50) neu = pfeilerBei(e, l) || neu; }
      if (neu) { if (e.pfeiler) { stuetzK.delete(e.pfeiler); e.pfeiler.gpu.destroy(); } e.pfeiler = netzAus(e.pv, e.pnull); e.pfeiler.orte = e.po; stuetzK.add(e.pfeiler); } if (frei <= 0 || platteLaeuft) return; }
  }
  const jetztB = () => performance.now();
  function brueckenWeg(e) { for (const d of e.platten || []) bauWeg(d); if (e.pfeiler) { stuetzK.delete(e.pfeiler); e.pfeiler.gpu.destroy(); } e.platten = e.pfeiler = null; }
