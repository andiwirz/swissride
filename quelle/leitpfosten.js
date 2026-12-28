  /* ---------- Leitpfosten: an Hauptstrassen ausserorts und an Autobahnen ----------
     Hauptstrassen sind bei swisstopo «primary» und «secondary», das sind die Strassen mit Nummer. Rampen und Nebenstrassen bekommen keine. An Autobahnen stehen sie nur am äusseren Rand.
     Masse und Abstände nach dem Normal 241.402 des Kantons Thurgau (1 m hoch, 50 cm neben der Fahrbahn, 50 m auf der Geraden, in Kurven dichter),
     Aussehen nach SSV 6.30 und 6.31: vorn ein stehendes Rechteck, hinten zwei runde Punkte. Der Abstand nach Radius ist eine eigene Näherung. */
  const PFOSTEN = { rand: [.5, .3, .8, 1.2], eng: [.5, .35, .22], weit: 440, abstand: r => klemm(1.6*Math.sqrt(r), 8, 50) }, pfK = new Set(); let pfNah = [], pfNr = 0, pfRunde = 0;
  const wende = (a, m, b) => { const x = m[0]-a[0], y = m[1]-a[1], u = b[0]-m[0], v = b[1]-m[1]; return Math.abs(Math.atan2(x*v-y*u, x*u+y*v)); }; // Richtungsänderung im Punkt m
  function pfostenPlan(e) { // Strassenstücke verketten und Standorte nach Kurvenradius verteilen
    const H = e.linien.filter(l => l.hauptstrasse && !l.bruecke && l.p.length >= 4), enden = new Map(), weg = new Set(), plan = [];
    const ort = (l, z) => { const p = l.p, o = z ? p.length-2 : 0; return Math.round(p[o]*2)+"/"+Math.round(p[o+1]*2); }, raus = (l, z) => { const p = l.p, n = p.length, a = z ? n-2 : 0, b = z ? n-4 : 2, d = Math.hypot(p[a]-p[b], p[a+1]-p[b+1]) || 1; return [(p[a]-p[b])/d, (p[a+1]-p[b+1])/d]; };
    for (const l of H) for (const z of [0, 1]) { const k = ort(l, z); if (enden.has(k)) enden.get(k).push([l, z]); else enden.set(k, [[l, z]]); }
    const weiter = (l, z) => { const r = raus(l, z); let best = null, bc = .8; for (const [m, y] of enden.get(ort(l, z))) { if (weg.has(m) || m.hauptstrasse !== l.hauptstrasse) continue; const t = raus(m, y), c = -r[0]*t[0]-r[1]*t[1]; if (c > bc) { bc = c; best = [m, y]; } } if (best) weg.add(best[0]); return best; };
    for (const start of H) { if (weg.has(start)) continue; weg.add(start); const kette = [[start, false]]; let m;
      for (let l = start, z = 1; (m = weiter(l, z)); l = m[0], z = 1-m[1]) kette.push([m[0], m[1] === 1]); for (let l = start, z = 0; (m = weiter(l, z)); l = m[0], z = 1-m[1]) kette.unshift([m[0], m[1] === 0]);
      const S = [], P = []; let ganz = 0; for (const [l, um] of kette) for (let j = 0, n = l.p.length/2-1; j < n; j++) { const i = um ? n-1-j : j, a = um ? i+1 : i, b = um ? i : i+1, d = Math.hypot(l.p[b*2]-l.p[a*2], l.p[b*2+1]-l.p[a*2+1]); if (!P.length) P.push([l.p[a*2], l.p[a*2+1]]); P.push([l.p[b*2], l.p[b*2+1]]); S.push({ l, i, um, d }); ganz += d; }
      const n = S.length; if (ganz < 18 || ganz < 260 && Math.hypot(P[0][0]-P[n][0], P[0][1]-P[n][1]) < 1) continue; // Stummel und Kreisel
      const eng = (j, L) => { let a = j, b = j, da = 0, db = 0; while (a > 0 && da < L) da += S[--a].d; while (b < n && db < L) db += S[b++].d; if (da < L*.6 || db < L*.6) return [0, 1e9]; const w = wende(P[a], P[j], P[b]); return [w, (da+db)/2/Math.max(w, 1e-4)]; };
      const A = S.map((_, j) => { const [, r] = eng(j, 25), [w, q] = eng(j, 10); return PFOSTEN.abstand(w > .25 ? Math.min(r, q) : r); }); for (let j = 1; j < n; j++) A[j] = Math.min(A[j], A[j-1]+S[j-1].d*.5); for (let j = n-2; j >= 0; j--) A[j] = Math.min(A[j], A[j+1]+S[j+1].d*.5); // Übergang vor der Kurve
      const summe = S.reduce((a, x, j) => a+x.d/A[j], 0), zahl = Math.max(summe > .35 ? 1 : 0, Math.round(summe)); let bis = 0, k = 0;
      for (let j = 0; j < n; j++) { const dazu = S[j].d/A[j]; for (let z; k < zahl && (z = (k+.5)*summe/zahl) <= bis+dazu; k++) { const { l, i, um } = S[j], u = klemm((z-bis)/(dazu || 1), 0, 1), t = um ? 1-u : u; if (l.hauptstrasse === 2 || !l.ortsteil[i]) plan.push({ l, i, t, abstand: A[j], x: l.p[i*2]+(l.p[i*2+2]-l.p[i*2])*t, y: l.p[i*2+1]+(l.p[i*2+3]-l.p[i*2+1])*t, fertig: false }); } bis += dazu; } }
    return plan;
  }
  function pfostenFrei(x, y, tx, ty, eng) { // nicht auf einer Fahrbahn, einem Weg, in einem Bach oder unter einer Brücke. eng: auch im schmalen Streifen zwischen Strasse und Veloweg oder am Bachbord
    if (deckHoehe(x, y, 1e9) !== undefined || inEcke(x, y, .5)) return false;
    for (const e of netzK.values()) if (e.st === 2) for (const L of eng ? [e.linien] : [e.linien, e.baeche]) for (const l of L) { if (l.box && boxAbst(l.box, x, y) > 9) continue; const p = l.p, b = l.b; for (let i = 0; i+3 < p.length; i += 2) { const dx = p[i+2]-p[i], dy = p[i+3]-p[i+1], laengs = Math.abs(dx*tx+dy*ty) > .94*Math.hypot(dx, dy), luft = eng && laengs ? .07 : l.art === 1 && !laengs ? .6 : .2, t = klemm(((x-p[i])*dx+(y-p[i+1])*dy)/(dx*dx+dy*dy || 1), 0, 1), qx = x-p[i]-dx*t, qy = y-p[i+1]-dy*t, links = dx*qy-dy*qx > 0 ? 0 : 1; if (Math.hypot(qx, qy) < b[i+links]+(b[i+2+links]-b[i+links])*t+luft) return false; } }
    return true;
  }
  const linieAbst = (l, x, y) => { let m = 1e9; if (boxAbst(l.box, x, y) > 30) return m; const p = l.p; for (let i = 0; i+3 < p.length; i += 2) { const dx = p[i+2]-p[i], dy = p[i+3]-p[i+1], t = klemm(((x-p[i])*dx+(y-p[i+1])*dy)/(dx*dx+dy*dy || 1), 0, 1); m = Math.min(m, Math.hypot(x-p[i]-dx*t, y-p[i+1]-dy*t)); } return m; };
  function pfostenHoehe(p) { const g = boden(p.x, p.y), z = bodT ? bodT.z : 0, r = boden(p.rx, p.ry); if (g === undefined || r === undefined) return false; p.zoll = z; const h = klemm(r, g-.15, g+.15), neu = p.z === undefined || Math.abs(h-p.z) > .03; if (neu) { p.z = h; p.geo = null; } return neu; }
  function pfostenSetzen(q, v) { // v: 1 links, -1 rechts der Linie
    const { l, i, t } = q, p = l.p, dx = p[i*2+2]-p[i*2], dy = p[i*2+3]-p[i*2+1], L = Math.hypot(dx, dy) || 1, tx = dx/L, ty = dy/L, o = v > 0 ? 0 : 1, b = l.b[i*2+o]+(l.b[i*2+2+o]-l.b[i*2+o])*t, aus = r => [q.x-ty*v*(b+r), q.y+tx*v*(b+r)];
    if (l.hauptstrasse === 2) { const [x, y] = aus(6); for (const e of netzK.values()) if (e.st === 2) for (const m of e.linien) if (m.hauptstrasse === 2 && m !== l && linieAbst(m, x, y) < 9 && linieAbst(m, q.x, q.y) > 4) return null; } // dort liegt die Gegenfahrbahn
    for (const [r, eng] of [...PFOSTEN.rand.map(r => [r, false]), ...PFOSTEN.eng.map(r => [r, true])]) { const [x, y] = aus(r); if (!pfostenFrei(x, y, tx, ty, eng)) continue; const n = [tx*v, ty*v]; for (const e of netzK.values()) if (e.pf) for (const a of e.pf.da) { const d = Math.hypot(a.x-x, a.y-y); if (d < 2.5 || d < q.abstand*.55 && a.n[0]*n[0]+a.n[1]*n[1] > .5) return null; } const [rx, ry] = aus(-.1), neu = { x, y, rx, ry, n, nr: pfNr++, um: null, geo: null }; return pfostenHoehe(neu) ? neu : null; } return null;
  }
  function pfostenForm(p) { // je Ecke: Ort ab Fusspunkt, Normale, Höhe am Pfosten, Material (1 weiss, 2 schwarz, 3 Rückstrahler, 4 liegender Rückstrahler)
    const v = []; let U = [0,0,1], N = [p.n[0], p.n[1], 0]; if (p.um) { const [x, y] = p.um, g = boden(p.x+x, p.y+y) ?? p.z; U = V.norm([x, y, klemm(g-p.z, -.6, .6)+.05]); N = V.cross(V.norm(V.cross(U, [0,0,1])), U); N = V.mul(N, -1); } const Q = V.cross(U, N), fuss = p.um ? 0 : -.3, K = 10;
    const ecke = (n, q, z, a, b, c, mat) => { const P = V.add(V.add(V.mul(N, n), V.mul(Q, q)), V.mul(U, z)), O = V.norm(V.add(V.add(V.mul(N, a), V.mul(Q, b)), V.mul(U, c))); v.push(P[0], P[1], P[2]+(p.um ? .05 : 0), ...O, klemm(z, 0, 1), mat); };
    const ring = (z, r, c, w) => { const x = Math.cos(w), y = Math.sin(w), l = Math.hypot(x/.045, y/.06), k = Math.sqrt(1-c*c); return [.045*r*x, .06*r*y, z, x/.045/l*k, y/.06/l*k, c]; };
    const mantel = (z0, r0, c0, z1, r1, c1, mat) => { for (let i = 0; i < K; i++) { const w0 = i/K*2*Math.PI, w1 = (i+1)/K*2*Math.PI, A = ring(z0, r0, c0, w0), B = ring(z0, r0, c0, w1), C = ring(z1, r1, c1, w1), D = ring(z1, r1, c1, w0); for (const e of r1 > 0 ? [A, B, C, A, C, D] : [A, B, C]) ecke(...e, mat); } };
    mantel(fuss, 1, 0, .55, 1, 0, 1); mantel(.55, 1, 0, .80, 1, 0, 2); mantel(.80, 1, 0, .94, 1, 0, 1); const G = [0, 35, 65, 90].map(rad); for (let i = 0; i < 3; i++) mantel(.94+.06*Math.sin(G[i]), Math.cos(G[i]), Math.sin(G[i]), .94+.06*Math.sin(G[i+1]), i === 2 ? 0 : Math.cos(G[i+1]), Math.min(Math.sin(G[i+1]), 1), 1);
    const glas = (seite, mitte, liste) => { for (const [q, z] of liste) ecke(.0475*seite, q, mitte+z, seite, 0, 0, p.um ? 4 : (3 | Math.round(q*seite*1e4)+2048 << 8 | Math.round(z*1e4)+2048 << 20) >>> 0); };
    glas(1, .675, [[-.02,-.09],[.02,-.09],[.02,.09],[-.02,-.09],[.02,.09],[-.02,.09]]); for (const z of [.585, .765]) for (let i = 1; i < 7; i++) glas(-1, z, [0, i, i+1].map(j => [.03*Math.cos(j*Math.PI/4), .03*Math.sin(j*Math.PI/4)])); return v;
  }
  function pfostenNetz(e) {
    const D = e.pf, off = [Math.round(D.da[0].x), Math.round(D.da[0].y), Math.round(D.da[0].z)]; let n = 0; for (const p of D.da) n += (p.geo ??= pfostenForm(p)).length/8; const b = new ArrayBuffer(n*24), F = new Float32Array(b), S = new Int16Array(b), U = new Uint32Array(b), box = [1e9,1e9,1e9,-1e9,-1e9,-1e9]; let q = 0;
    for (const p of D.da) { const O = [p.x-off[0], p.y-off[1], p.z-off[2]], v = p.geo; for (let j = 0; j < v.length; j += 8, q++) { for (let c = 0; c < 3; c++) { F[q*6+c] = v[j+c]+O[c]; S[q*12+6+c] = v[j+3+c]*32767; } S[q*12+9] = v[j+6]*32767; U[q*6+5] = v[j+7]; } [p.x, p.y, p.z].forEach((w, c) => { box[c] = Math.min(box[c], w-1.2); box[c+3] = Math.max(box[c+3], w+1.2); }); }
    pfostenWeg(e); D.netz = { gpu: puffer(b, VB), n, off, box }; pfK.add(D.netz);
  }
  function pfostenWeg(e) { if (e.pf && e.pf.netz) { pfK.delete(e.pf.netz); e.pf.netz.gpu.destroy(); e.pf.netz = null; } }
  function pfostenSchritt() {
    if (!netzK.size || [...netzK.values()].some(e => e.st === 1)) return; let frei = 30; pfNah = []; pfRunde++;
    for (const e of netzK.values()) { if (e.st !== 2) continue; e.pf ??= { plan: pfostenPlan(e), da: [], netz: null }; let neu = false;
      for (const q of e.pf.plan) { if (frei <= 0) break; if (q.fertig || q.l.st !== 2 || Math.hypot(q.x-s.x, q.y-s.y) > PFOSTEN.weit || zgD && !q.l.vt || boden(q.x, q.y) === undefined || !(bodT.z >= 16 || bodT.kunst)) continue; frei--; q.fertig = true; if (q.l.hauptstrasse === 1 && q.l.vt && q.l.vt[q.i] > 0 && q.l.vt[q.i] <= 50) continue; // höchstens 50 erlaubt: innerorts
        for (const v of [1, -1]) { const p = pfostenSetzen(q, v); if (p) { e.pf.da.push(p); neu = true; } } }
      for (const p of e.pf.da) { const d = Math.hypot(p.x-s.x, p.y-s.y); if (d < 40) pfNah.push([e, p]); if ((d < 60 || (p.nr+pfRunde)%6 === 0) && boden(p.x, p.y) !== undefined && bodT.z !== p.zoll && pfostenHoehe(p)) neu = true; } // dort gilt jetzt anderes Gelände: nachsetzen
      if (neu) pfostenNetz(e); }
  }
  function pfostenStoss(dt) { // angefahrene Pfosten kippen in Fahrtrichtung um
    const f = FAHRZEUGE[fz]; if (f.flug || Math.abs(s.v) < .3 || !pfNah.length) return; const vx = Math.sin(s.kurs), vy = Math.cos(s.kurs), lauf = Math.abs(s.v)*dt; let neu = null;
    for (const [e, p] of pfNah) { if (p.um || e.st !== 2 || s.h > p.z+1 || s.h < p.z-1.5) continue; const x = p.x-s.x, y = p.y-s.y, vor = x*vx+y*vy, quer = x*vy-y*vx; if (vor > f.vorn+.05+(s.v < 0 ? lauf : 0) || vor < f.hinten-.05-(s.v > 0 ? lauf : 0) || Math.abs(quer) > f.breite/2+.06) continue; const r = V.norm([vx*Math.sign(s.v)+vy*quer*.4, vy*Math.sign(s.v)-vx*quer*.4, 0]); p.um = [r[0], r[1]]; p.geo = null; s.schlag = Math.max(s.schlag, .2); (neu ??= new Set()).add(e); }
    if (neu) for (const e of neu) pfostenNetz(e);
  }
