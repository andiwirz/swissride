  /* ---------- Blut ----------
     Nur mit dem Schalter «Blut beim Anfahren» (o_blut), ab Werk aus. Wer angefahren wird, verliert beim Aufprall Tropfen, die nach Schwung und Richtung des Stosses fliegen; wo sie landen, bleibt ein Fleck. Dazu Streifen, wo jemand über den Boden schlittert, und eine Lache unter Toten.
     Alle Namen beginnen mit «blu». Tropfen und Flecken sind Vierecke, die blutV und blutF zeichnen: Mitte, zwei Achsen, dazu Muster, Deckkraft und wie trocken. Die Orte sind Meter vom Nullpunkt aus, bluLeer räumt darum beim Springen auf */
  const BLUT = { ab: 3, tropfen: 260, flecken: 460, sicht: 260, trocken: 90 }; // ab: Aufprall in m/s. tropfen, flecken: höchstens so viele, das Älteste weicht. trocken: Sekunden, bis ein Fleck dunkel ist
  const bluT = [], bluF = [], bluD = new Float32Array((BLUT.tropfen+BLUT.flecken)*12), bluGpu = dev.createBuffer({ size: bluD.byteLength, usage: VB|GPUBufferUsage.COPY_DST }), bluWuerfel = (a, b) => a+Math.random()*(b-a); let bluZahl = 0;
  const bluAn = () => $("o_blut").checked, bluLeer = () => { bluT.length = bluF.length = bluZahl = 0; };
  function bluFleck(x, y, h, r, rx = 0, ry = 0, streck = 1, ziel = 0) { // ein Fleck, der dem Boden folgt. rx, ry: Richtung, in die er gezogen ist, ziel: so gross wächst er
    const g = strasse3(x, y, h+.6, h); if (g === undefined || Math.abs(g-h) > 1.5) return null; const q = .2, hang = (dx, dy) => { const k = strasse3(x+dx, y+dy, g+.5, g); return k === undefined || Math.abs(k-g) > .16 ? 0 : (k-g)/q; }, sx = hang(q, 0), sy = hang(0, q); let l = Math.hypot(rx, ry); if (l < 1e-3) { const w = Math.random()*6.283; rx = Math.cos(w); ry = Math.sin(w); } else { rx /= l; ry /= l; }
    const f = { x, y, z: g+.012, r, ziel: Math.max(r, ziel), streck, a: [rx, ry, rx*sx+ry*sy], b: [-ry, rx, rx*sy-ry*sx], muster: Math.random()*50, alt: 0 }; if (bluF.length >= BLUT.flecken) bluF.shift(); bluF.push(f); return f; }
  function bluSpritz(x, y, z, vx, vy, n, wucht) { // n Tropfen: die meisten fliegen mit dem Stoss, ein Teil nach oben und zur Seite
    for (let i = 0; i < n; i++) { const k = Math.random(), breit = .6+wucht*.16, t = { p: [x+bluWuerfel(-.14, .14), y+bluWuerfel(-.14, .14), z+bluWuerfel(-.25, .25)], v: [vx*(.25+.85*k)+bluWuerfel(-breit, breit), vy*(.25+.85*k)+bluWuerfel(-breit, breit), bluWuerfel(-.3, 1.4+wucht*.16)], r: .006+.020*Math.random()**2.2, h: z-.9, l: 4 }; if (bluT.length >= BLUT.tropfen) bluT.shift(); bluT.push(t); } }
  function bluTreff(z, vn, nx, ny) { // jemand wird mit vn m/s in Richtung nx, ny getroffen (loWirf)
    if (!bluAn() || z === ichF || vn < BLUT.ab) return; z.sturz.blut = Math.min(1, vn/14); z.sturz.bluX = z.x; z.sturz.bluY = z.y; bluSpritz(z.x, z.y, z.h+.95, nx*vn, ny*vn, Math.round(Math.min(110, 14+vn*5)), vn); }
  function bluLiegt(z, D, tempo) { // je Takt, solange der Körper in Bewegung ist (loTakt): Streifen am Boden
    if (!D.blut || !bluAn()) return; const dx = z.x-D.bluX, dy = z.y-D.bluY, l = Math.hypot(dx, dy); if (l > 4) { D.bluX = z.x; D.bluY = z.y; return; } if (l < .24) return; D.bluX = z.x; D.bluY = z.y; if (!z.boden || D.oben > .9) return;
    bluFleck(z.x-dx/2+bluWuerfel(-.1, .1), z.y-dy/2+bluWuerfel(-.1, .1), z.h, bluWuerfel(.05, .11)*(.5+D.blut), dx, dy, 2.2+Math.min(2, tempo*.2)); D.blut *= .965; if (D.blut < .12) D.blut = z.tot ? .12 : 0; }
  function bluRuht(z, D) { // liegt still: unter Toten wächst eine Lache
    if (!D.blut || !bluAn() || D.lache) return; D.lache = true; if (!z.tot) return; const P = D.P, oben = Math.random() < .5 ? 4 : 2; bluFleck((P[6]+P[oben*3])/2, (P[7]+P[oben*3+1])/2, z.h, .07, 0, 0, bluWuerfel(1, 1.35), bluWuerfel(.34, .56)); }
  function bluAuf(z, D, v) { if (D.blut > .15 && bluAn()) bluSpritz(z.x, z.y, z.h+.12, z.vx*.4, z.vy*.4, Math.round(5+v*2), v*.5); } // schlägt am Boden auf
  function bluSchritt(dt) { // Tropfen fliegen und landen, Lachen wachsen, alles trocknet
    if (!bluT.length && !bluF.length) return; if (!bluAn()) { bluLeer(); return; }
    for (let i = bluT.length-1; i >= 0; i--) { const t = bluT[i], k = Math.exp(-.7*dt); t.l -= dt; t.v[0] *= k; t.v[1] *= k; t.v[2] = t.v[2]*k-G*dt; for (let c = 0; c < 3; c++) t.p[c] += t.v[c]*dt; if (t.v[2] < 0 && t.p[2] < t.h+.45) { const g = strasse3(t.p[0], t.p[1], t.p[2]+.6, t.p[2]); if (g !== undefined) t.h = g; if (t.p[2] <= t.h+.01) { const q = Math.hypot(t.v[0], t.v[1]); bluFleck(t.p[0], t.p[1], t.h, t.r*bluWuerfel(2, 3.4), t.v[0], t.v[1], 1+Math.min(1.8, q/(1+Math.abs(t.v[2]))*.5)); t.l = 0; } } if (t.l <= 0) bluT.splice(i, 1); }
    for (const f of bluF) { f.alt += dt; if (f.r < f.ziel) f.r += (f.ziel-f.r)*Math.min(1, dt*.16); } }
  function bluBild() { // für die Grafikkarte, relativ zur Kamera
    let n = 0; const weit = BLUT.sicht**2, leg = (x, y, z, m, a, ka, d, b, kb, tr) => { bluD.set([x, y, z, m, a[0]*ka, a[1]*ka, a[2]*ka, d, b[0]*kb, b[1]*kb, b[2]*kb, tr], n++*12); };
    for (const f of bluF) { const x = f.x-kam[0], y = f.y-kam[1], z = f.z-kam[2]; if (x*x+y*y+z*z < weit) leg(x, y, z, f.muster, f.a, f.r*f.streck, 1, f.b, f.r, Math.min(1, f.alt/BLUT.trocken)); }
    for (const t of bluT) { const p = [t.p[0]-kam[0], t.p[1]-kam[1], t.p[2]-kam[2]], v = V.len(t.v), a = v > .1 ? V.mul(t.v, 1/v) : [0, 0, 1], b = V.norm(V.cross(a, p)); if (isFinite(b[0]) && V.dot(p, p) < weit) leg(...p, -1, a, t.r+v*.006, 1, b, t.r, 0); } // Tropfen ziehen sich in Flugrichtung
    bluZahl = n; if (n) Q.writeBuffer(bluGpu, 0, bluD, 0, n*12); }
