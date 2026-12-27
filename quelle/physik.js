  /* ---------- Untergrund: Strasse, Kies, Wiese, Wasser ---------- */
  const BODEN = { asphalt: { nr: 0, mu: 1, roll: .011, rau: .0022 }, kies: { nr: 1, mu: .62, roll: .026, rau: .013 }, wiese: { nr: 2, mu: .56, roll: .058, rau: .020 }, wasser: { nr: 3, mu: .48, roll: .20, rau: .030 } };
  const wegNah = { x: 1e9, y: 1e9, stand: -1, l: [], w: [], f: [] }; let grund = BODEN.asphalt, grundZeit = 0;
  function sammleWege() {
    wegNah.x = s.x; wegNah.y = s.y; wegNah.stand = netzStand; wegNah.l = []; wegNah.w = []; wegNah.f = []; const R = 40;
    for (const e of netzK.values()) if (e.st === 2) {
      for (const [liste, ziel] of [[e.linien, wegNah.l], [e.baeche, wegNah.w]]) for (const l of liste) { if (l.box && boxAbst(l.box, s.x, s.y) > R) continue; const p = l.p, b = l.b; for (let i = 0; i+3 < p.length; i += 2) { if (Math.min(Math.abs(p[i]-s.x), Math.abs(p[i+2]-s.x)) > R || Math.min(Math.abs(p[i+1]-s.y), Math.abs(p[i+3]-s.y)) > R) continue; ziel.push([p[i], p[i+1], p[i+2]-p[i], p[i+3]-p[i+1], b[i], b[i+1], b[i+2], b[i+3], l.fest]); } }
      for (const f of e.fl || []) if (f.r && boxAbst(f.box, s.x, s.y) < R) wegNah.f.push(f.r);
    }
  }
  const imStreifen = (L, x, y) => { for (const [ax, ay, dx, dy, l0, r0, l1, r1, fest] of L) { const n = dx*dx+dy*dy || 1, t = klemm(((x-ax)*dx+(y-ay)*dy)/n, 0, 1), qx = x-ax-dx*t, qy = y-ay-dy*t, li = dx*qy-dy*qx > 0, b = li ? l0+(l1-l0)*t : r0+(r1-r0)*t; if (qx*qx+qy*qy < b*b) return fest ? 2 : 1; } return 0; };
  const inFlaeche = (R, x, y) => { let d = false; for (const p of R) for (let i = 0, j = p.length-2; i < p.length; j = i, i += 2) if ((p[i+1] > y) !== (p[j+1] > y) && x < (p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i]) d = !d; return d; };
  const bildK = new Map(); // Luftbild: wo keine Strasse eingezeichnet ist, entscheidet die Farbe zwischen Wiese und Platz
  function wieGruen(x, y) { const [la, lo] = zuGrad(x, y), n = 2**19*256, X = (lo/360+.5)*n, Y = (.5-Math.asinh(Math.tan(rad(la)))/(2*Math.PI))*n, i = Math.floor(X/256), j = Math.floor(Y/256), k = i+"/"+j; let b = bildK.get(k);
    if (b === undefined) { bildK.set(k, null); if (bildK.size > 40) bildK.delete(bildK.keys().next().value); fetch(`${WMTS}ch.swisstopo.swissimage/default/current/3857/19/${i}/${j}.jpeg`).then(a => a.ok ? a.blob() : Promise.reject()).then(createImageBitmap).then(q => { const c = new OffscreenCanvas(256, 256).getContext("2d", { willReadFrequently: true }); c.drawImage(q, 0, 0); q.close(); bildK.set(k, c.getImageData(0, 0, 256, 256).data); }).catch(() => {}); return null; } if (!b) return null;
    let r = 0, g = 0, h = 0; for (const [u, v] of [[0,0],[2,1],[-2,-1],[1,-2],[-1,2]]) { const o = ((klemm(Math.floor(Y)-j*256+v, 0, 255))*256+klemm(Math.floor(X)-i*256+u, 0, 255))*4; r += b[o]; g += b[o+1]; h += b[o+2]; } if (r+g+h < 5*3*34) return null; return g > r*1.03 && g > h*1.10 || r > h*1.32 && g > h*1.12; }
  function untergrund(x, y) {
    if (Math.hypot(x-wegNah.x, y-wegNah.y) > 14 || wegNah.stand !== netzStand) sammleWege();
    if (decks.size && deckHoehe(x, y, s.h+.6) !== undefined) { const w = imStreifen(wegNah.l, x, y); return w === 1 ? BODEN.kies : BODEN.asphalt; }
    const w = imStreifen(wegNah.l, x, y); if (w) return w === 2 ? BODEN.asphalt : BODEN.kies; if (imStreifen(wegNah.w, x, y) || wegNah.f.some(r => inFlaeche(r, x, y))) return BODEN.wasser; const g = wieGruen(x, y); return g === null ? grund === BODEN.wasser ? BODEN.wiese : grund : g ? BODEN.wiese : BODEN.asphalt;
  }

  /* ---------- Fahrwerk und Antrieb je Fahrzeug ---------- */
  // w: Federfrequenz (rad/s), zd: Dämpfung, hs: Schwerpunkthöhe, kx/ky: Trägheitsradien im Quadrat, cg: Schwerpunkt vor der Mitte, gang: Höchsttempo je Gang (m/s), a: Anfahrbeschleunigung, p: Leistung je kg
  const FW = {
    "Velo": { w: 21, zd: .55, hs: 1.02, kx: .46, cg: -.02, haft: [.92, .95, .95, 1], roll: [.6, 1.1, .75, 1], rau: .8, a: 2.6, p: 4.0, boost: 2.4, cw: .0030, brems: 5.0, neig: .66, wn: 6.0 },
    "Töff": { w: 10.5, zd: .50, hs: .62, kx: .56, cg: .02, haft: [1.08, .85, .75, 1], roll: [1.2, 1.1, 1, 1], rau: 1, a: 7.2, p: 185, boost: 1, cw: .00105, brems: 9.2, neig: .82, wn: 4.4, gang: [22, 31, 39.5, 47, 53, 58], leer: .125, schalt: .10, motorbr: 1.5 },
    "Auto": { w: 9.2, zd: .50, hs: .50, kx: 1.85, ky: .52, kz: 2.05, cg: .05, haft: [1.0, .95, .85, 1], roll: [1, 1, 1, 1], rau: .9, a: 6.8, p: 165, boost: 1, cw: .00042, brems: 10, gang: [16.5, 27, 38, 49, 60, 71], leer: .125, schalt: .14, motorbr: 1.0, C: 9 },
    "Traktor": { w: 12.5, zd: .22, hs: 1.12, kx: 1.65, ky: .78, kz: 1.5, cg: -.02, haft: [.82, 1.25, 1.45, 1.5], roll: [1.6, .9, .50, .5], rau: .75, a: 8.0, p: 24, boost: 1, teil: .92, ruck: 2.6, cw: .0012, brems: 5.2, gang: [2.8, 4.6, 6.8, 9.4, 12.0, 14.4], leer: .36, schalt: .26, motorbr: .7, C: 6 }
  };
  const uneben = (x, y) => { const h = (a, b) => { const q = Math.sin(a*127.1+b*311.7)*43758.5453; return q-Math.floor(q); }, i = Math.floor(x), j = Math.floor(y); let u = x-i, v = y-j; u = u*u*(3-2*u); v = v*v*(3-2*v); return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v-.5; };
  Object.assign(s, { vq: 0, gier: 0, P: 0, Pv: 0, W: 0, Wv: 0, neigV: 0, gAlt: null, gang: 0, dreh: 0, last: 0, schalt: 0, seitSch: 9, luft: 0, quietsch: 0, schlag: 0, aL: 0, aQ: 0, tk: 0, ein: 0 }); // P: Längsneigung, W: Querneigung (Tangens)
  function fahrNeu() { Object.assign(s, { vq: 0, gier: 0, Pv: 0, Wv: 0, neig: 0, phi: 0, neigV: 0, gAlt: null, gang: 0, dreh: 0, last: 0, schalt: 0, luft: 0, Ns: 9.81, quietsch: 0, ein: 0, roll: 0, bremst: 0, hub: [0,0,0,0] }); }
  const raeder = f => { const w = FW[f.name], v = (w.cg-f.hinten)/(f.vorn-f.hinten); return f.spur ? [[f.vorn, f.spur, v/2], [f.vorn, -f.spur, v/2], [f.hinten, f.spur, (1-v)/2], [f.hinten, -f.spur, (1-v)/2]] : [[f.vorn, 0, v], [f.hinten, 0, 1-v]]; };
  function antrieb(f, w, gas, boost, v, dt) { // Beschleunigung aus Motor und Getriebe
    s.last = naeher(s.last, gas*(boost ? 1 : w.teil || .68), gas > s.last ? w.ruck || 9 : 14, dt); if (!w.gang) return Math.min(w.a*(1+.35*boost), w.p*(boost ? w.boost : 1)/Math.max(v, .8))*gas;
    const G = w.gang; s.schalt = Math.max(0, s.schalt-dt); s.seitSch += dt; let r = v/G[s.gang]; const hoch = .50+.47*s.last, runter = Math.min(.23+.40*s.last*(boost ? 1.15 : 1), hoch*(G[Math.max(0, s.gang-1)]/G[s.gang])*.90);
    if (s.seitSch > .38) { let g = s.gang; if (r > hoch && g < G.length-1 && !s.luft) g++; else if (r < runter && g > 0) g--; if (g !== s.gang) { s.gang = g; s.schalt = w.schalt; s.seitSch = 0; r = v/G[g]; } }
    const kupp = s.gang === 0 ? w.leer+gas*.24 : 0, x = klemm(Math.max(r, w.leer, kupp), 0, 1.04); s.dreh = naeher(s.dreh, s.luft && gas ? .95 : x, s.schalt ? 22 : 13, dt); if (s.schalt > 0) return 0; const u = Math.sqrt(G[0]/G[s.gang]);
    return gas > 0 ? r > 1 ? 0 : Math.min(w.a*(G[0]/G[s.gang])*(.72+.75*x-.55*x*x), w.p*(.35+.65*Math.min(1, x*1.25))/Math.max(v, 1))*s.last : -w.motorbr*(.25+.9*r)*u*Math.min(1, v);
  }
  /* ---------- Bewegen mit Kollision ---------- */
  function bewege(m, q, kursAlt) { // m vorwärts, q nach links; an Wänden entlanggleiten oder stehen bleiben
    const f = FAHRZEUGE[fz], [x, y] = versetzt(m, q); wand = false; if (!$("o_kollision").checked || !stoesst(x, y, s.h, s.kurs, f)) { s.x = x; s.y = y; return; }
    const n = tref; if (stoesst(s.x, s.y, s.h, kursAlt, f)) { s.x = x; s.y = y; return; } // steckt schon im Haus: Ausfahrt erlauben
    wand = true; const dx = x-s.x, dy = y-s.y, k = dx*n[0]+dy*n[1], gx = s.x+dx-k*n[0], gy = s.y+dy-k*n[1], l = Math.hypot(dx, dy) || 1, schraeg = Math.hypot(dx-k*n[0], dy-k*n[1])/l;
    if (schraeg > .75 && !stoesst(gx, gy, s.h, s.kurs, f)) { s.x = gx; s.y = gy; s.v *= .97; s.vq *= .8; s.schlag = Math.max(s.schlag, Math.abs(s.v)*.01); return; } if (Math.abs(s.v) > 4) melde("Hoppla, da steht etwas."); s.schlag = Math.max(s.schlag, Math.abs(s.v)*.09); s.kurs = kursAlt; s.v *= -.12; s.vq = s.gier = 0; if (Math.abs(s.v) < .3) s.v = 0; }

  /* ---------- Fahrphysik ---------- */
  function schritt(dt) {
    const f = FAHRZEUGE[fz], g0 = boden(s.x, s.y); if (!s.bereit) { if (g0 === undefined || !(bodenFein() || performance.now()-seitSprung > 9000)) return; s.h = strasse3(s.x, s.y, g0+8)+(f.flug ? 2 : 0); s.bereit = true; camH = null; fahrNeu(); eicheHoehe(); }
    const e = eingabe(), ka = s.kurs, G = 9.81;
    if (f.flug) { const vmax = 15, aSoll = klemm((e.gas*vmax-s.v)*1.5, -7, 6); s.lenk = naeher(s.lenk, e.lenk, 5, dt); s.gier = naeher(s.gier, s.lenk*1.6, 5, dt); s.kurs -= s.gier*dt; s.v += (aSoll-s.vq*0)*dt; s.vq += (-s.gier*s.v*.55-1.6*s.vq)*dt; s.vz = naeher(s.vz, (e.brems-e.boost)*6, 2.6, dt); const t = performance.now()/1000, wi = .012; s.nick = naeher(s.nick, -Math.atan((aSoll+.30*s.v)/G)*.85+wi*Math.sin(t*2.3), 7, dt); s.roll = naeher(s.roll, -Math.atan(s.gier*s.v*.75/G)-s.vq*.02+wi*Math.sin(t*1.7+1), 6, dt); bewege(s.v*dt, s.vq*dt, ka); const g = strasse3(s.x, s.y, s.h+.4); s.h = Math.max(s.h+(s.vz+.05*Math.sin(t*1.1))*dt, (g ?? s.h-1)+.10); s.rad += dt*(82+s.vz*4); s.last = naeher(s.last, .45+.09*s.vz+.05*Math.abs(aSoll), 6, dt); s.dreh = s.last; s.km += Math.abs(s.v)*dt; return; }
    const w = FW[f.name], R = raeder(f), jetzt = performance.now(); if (jetzt-grundZeit > 90 || s.gAlt === null) { grundZeit = jetzt; grund = untergrund(s.x, s.y); } const bo = grund, vb = Math.abs(s.v);
    // Höhe unter jedem Rad, mit feinen Unebenheiten je nach Belag
    const g = R.map(([x, y]) => { const p = versetzt(x, y), h = strasse3(p[0], p[1]); return h === undefined ? undefined : h+uneben(p[0]*1.45, p[1]*1.45)*bo.rau*w.rau+uneben(p[0]*5+9, p[1]*5)*bo.rau*w.rau*.45; }); if (g.some(h => h === undefined)) return;
    const eben = () => { const n = R.reduce((a, r) => a+r[2], 0), xm = R.reduce((a, r) => a+r[0]*r[2], 0)/n, hm = R.reduce((a, r, i) => a+g[i]*r[2], 0)/n; let sx = 0, sxx = 0, sy = 0, syy = 0; R.forEach((r, i) => { sx += r[2]*(r[0]-xm)*(g[i]-hm); sxx += r[2]*(r[0]-xm)**2; sy += r[2]*r[1]*(g[i]-hm); syy += r[2]*r[1]**2; }); const P = sx/sxx, W = syy ? sy/syy : 0; return [hm-xm*P, P, W]; }, [hE, PE, WE] = eben();
    if (s.gAlt === null || Math.abs(hE-s.h) > 5) { s.h = hE; s.P = PE; s.W = WE; s.vz = s.Pv = s.Wv = 0; s.gAlt = g.slice(); }
    // Reifen: Antrieb, Bremse, Haftung
    const mu = bo.mu*w.haft[bo.nr], fest = s.luft < .12, N = fest ? klemm(s.Ns, 0, 1.35*G) : 0, muN = mu*N, hang = G*Math.sin(Math.atan(PE)), quer = G*Math.sin(Math.atan(WE)); let aM = 0, aB = 0; const rueck = e.gas < 0 && s.v < .3;
    if (rueck) { aM = s.v < -f.rueck ? 0 : -Math.min(w.a, 2.2)*-e.gas; s.gang = 0; s.last = naeher(s.last, .4, 6, dt); s.dreh = naeher(s.dreh, w.gang ? Math.max(w.leer, vb/w.gang[0]*1.3) : 0, 10, dt); }
    else { const m = antrieb(f, w, Math.max(0, e.gas), e.boost, Math.max(0, s.v), dt); if (m >= 0) aM = m; else aB = -m; } if (e.gas < 0 && !rueck) aB += w.brems*.78*-e.gas; if (e.brems) { aB += w.brems*e.brems; aM = 0; }
    s.bremst = e.brems || e.gas < 0 && s.v > .5 ? 1 : 0; aB = Math.min(aB, vb/dt+Math.abs(hang)); const sinn = Math.sign(s.v) || 1; let aT = aM-aB*sinn; const spitze = Math.abs(aT) > muN ? 1 : 0; aT = klemm(aT, -muN, muN);
    const vAlt = s.v, halten = vb < .4 && !e.gas && Math.abs(hang) < muN*.95; if (halten) { s.v = 0; aT = hang; } else { const w0 = bo.roll*w.roll[bo.nr]*G*(bo.nr === 3 ? 1+.25*vb : 1)+w.cw*s.v*s.v; s.v += (aT-hang)*dt; const v1 = s.v; s.v -= Math.sign(s.v)*Math.min(w0*dt, Math.abs(s.v)); if (aB > 0 && v1*sinn < 0 && !e.gas) s.v = 0; if (e.gas > 0 && s.v < 0 && vAlt >= -.05 && hang < Math.max(muN, G*.75)) s.v = 0; }
    if (!fest) aT = 0; s.aL = naeher(s.aL, aT, 12, dt); let aQ = 0; const v = s.v;
    if (f.zweirad) { // Kurven fahren heisst hier: sich hineinlegen
      const gr = Math.min(muN*.86, G*Math.tan(w.neig)), kin = v*Math.tan(e.lenk*f.lenk)/f.L, wunsch = Math.sign(kin)*Math.min(Math.abs(kin), gr/Math.max(vb, .5)), ziel = Math.atan(v*wunsch/G), D = .86; s.phi = s.phi ?? 0; s.neigV += (w.wn*w.wn*(ziel-s.phi)-2*D*w.wn*s.neigV)*dt; s.phi = klemm(s.phi+s.neigV*dt, -.95, .95); const b = sst(1.6, 4.5, vb); s.gier = (1-b)*wunsch+b*(vb > .5 ? G*Math.tan(s.phi)/v : 0); if (!fest) s.gier *= .5; s.neig = -s.phi*(b*.85+.15); aQ = v*s.gier; s.vq = 0;
      const L0 = Math.atan(f.L*s.gier/Math.max(vb, 1.2)*sinn)+e.lenk*f.lenk*.85*(1-sst(.6, 3, vb))-s.neigV*.075*b; s.lenk = naeher(s.lenk, klemm(L0, -f.lenk, f.lenk), 14, dt); s.quietsch = naeher(s.quietsch, bo.nr === 0 && f.name === "Töff" && s.bremst && spitze && vb > 4 ? .5 : 0, 12, dt); }
    else { const lv = f.vorn-w.cg, lh = w.cg-f.hinten, dm = Math.min(f.lenk, Math.atan(f.L*Math.max(mu, .3)*G*1.05/Math.max(v*v, 1))+.035); const zl = e.lenk*dm, rate = (Math.abs(zl) > Math.abs(s.lenk) ? 1.5 : 2.6)*dt; s.lenk += klemm(naeher(s.lenk, zl, 9, dt)-s.lenk, -rate, rate); const kin = v*Math.tan(s.lenk)/f.L;
      if (v > 3.2 && fest) { const af = s.lenk-Math.atan2(s.vq+lv*s.gier, v), ar = -Math.atan2(s.vq-lh*s.gier, v), rest = Math.sqrt(Math.max(.06, 1-(aT/Math.max(muN, .1))**2)), K = x => { const t = x*w.C; return t/Math.sqrt(1+t*t); }, Ff = muN*lh/f.L*rest*K(af), Fr = muN*lv/f.L*rest*K(ar)*1.06; aQ = Ff+Fr; s.vq += (aQ-v*s.gier-quer)*dt; const be = Math.atan2(s.vq, v); s.gier += ((lv*Ff-lh*Fr)/w.kz+(Math.abs(be) > .10 ? be*5 : 0)-(s.gier-kin)*.35)*dt; s.v += s.vq*s.gier*dt*.5; s.quietsch = naeher(s.quietsch, bo.nr === 0 ? klemm(Math.max(Math.abs(af), Math.abs(ar))*w.C*.85-.72, 0, 1)*sst(4, 9, v)+(spitze && s.bremst && v > 5 ? .45 : 0)+(spitze && aM > 0 && v < 14 ? .35 : 0) : 0, 14, dt); }
      else { s.gier = fest ? naeher(s.gier, kin, 18, dt) : s.gier; const frei = Math.abs(quer)-muN*.96; if (frei > 0) s.vq -= Math.sign(quer)*frei*dt; else s.vq = naeher(s.vq, s.gier*lh, 9, dt); aQ = v*s.gier+quer; s.quietsch = naeher(s.quietsch, bo.nr === 0 && spitze && aM > 0 ? .4 : 0, 12, dt); } }
    s.aQ = naeher(s.aQ, fest ? aQ : 0, 12, dt); s.kurs -= s.gier*dt; bewege(s.v*dt, s.vq*dt, ka); s.km += Math.abs(s.v)*dt;
    // Federung: jedes Rad stützt den Aufbau, daraus folgen Höhe, Nicken und Wanken
    const ns = Math.max(1, Math.ceil(dt/.005)), h = dt/ns, hAlt = s.h; let Nm = 0, zc = s.h+w.cg*s.P; for (let k = 1; k <= ns; k++) { let F = 0, MP = 0, MW = 0; R.forEach(([x, y, ge], i) => { const gi = s.gAlt[i]+(g[i]-s.gAlt[i])*k/ns, gv = klemm((g[i]-s.gAlt[i])/dt, -5, 5), z = s.h+x*s.P+y*s.W, d = gi-z, dv = gv-(s.vz+(x-w.cg)*s.Pv+y*s.Wv); const fe = w.w*w.w*(d+(d > .10 ? 4*(d-.10) : 0)); const n = klemm(G+fe+2*w.zd*w.w*dv, 0, 4.2*G)*ge; F += n; MP += n*(x-w.cg); MW += n*y; }); Nm += F/ns;
      const wb = Math.exp(-1.4*h); s.vz += (F-G)*h; s.Pv = s.Pv*wb+ (MP+s.aL*w.hs*(F > 1 ? 1 : 0))/w.kx*h; s.P += s.Pv*h; if (f.spur) { s.Wv = s.Wv*wb+(MW+s.aQ*w.hs*(F > 1 ? 1 : 0))/w.ky*h; s.W += s.Wv*h; } zc += s.vz*h; s.h = zc-w.cg*s.P; }
    let tief = 0; R.forEach(([x, y], i) => { tief = Math.max(tief, g[i]-(s.h+x*s.P+y*s.W)); }); if (tief > .28) { s.h += tief-.28; if (s.vz < 0) s.vz *= .3; s.schlag = Math.max(s.schlag, .25); } s.Ns = naeher(s.Ns ?? G, Nm, 9, dt); const warLuft = s.luft; s.luft = Nm < 1 ? s.luft+dt : 0; if (warLuft > .16 && !s.luft) s.schlag = Math.max(s.schlag, klemm(-s.vz*.16+.12, 0, 1));
    s.P = klemm(s.P, -1.2, 1.2); s.W = klemm(s.W, -1, 1); s.hub = [0,1,2,3].map(i => R[i] ? klemm(g[i]-(s.h+R[i][0]*s.P+R[i][1]*s.W), -.09, f.zweirad ? .05 : .11) : 0); s.gAlt = g; s.nick = Math.atan(s.P); s.roll = f.spur ? Math.atan(s.W) : 0; if (s.h > hAlt && s.h-hAlt < 1) s.auf += s.h-hAlt;
    // Räder, Kurbel
    const dreh = s.v*dt; s.rad += dreh; const durch = spitze && aM > 0 ? dt*4 : 0, block = spitze && s.bremst && vb > 1 ? .25 : 1; s.dreh4 = s.dreh4.map((x, i) => x+dreh*(i > 1 ? block : 1)+(i > 1 ? durch : 0));
    if (f.name === "Velo") { const tritt = e.gas > 0 && s.v < 15 ? 1 : 0; s.ein = naeher(s.ein, tritt, 6, dt); const takt = klemm(5.6+2.6*e.boost-Math.max(0, PE)*16, 3.6, 10), ueb = Math.max(1.4, vb); s.tk = naeher(s.tk, tritt ? Math.min(takt*(vb < 2 ? .35+.33*vb : 1), ueb*3.4) : 0, 5, dt); s.tritt += s.tk*dt; }
  }
