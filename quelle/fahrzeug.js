  /* ---------- Fahrzeuge: fertige Modelle auspacken ---------- */
  const FD = JSON.parse($("fahrzeugkopf").textContent), wagen = await (async () => {
    const z = atob($("fahrzeugdaten").textContent.trim()), gz = new Uint8Array(z.length); for (let i = 0; i < z.length; i++) gz[i] = z.charCodeAt(i);
    const R = new Uint8Array(await new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()), { nv, ni, PS } = FD; let p = 0;
    const spalte = (st, k) => { const n = nv*st, a = new Int32Array(n); for (let c = 0; c < st; c++) for (let i = 0, w = 0; i < nv; i++) { const o = p+c*nv+i, z = k > 1 ? R[o]|R[n+o]<<8 : R[o]; w += (z>>>1)^-(z&1); a[i*st+c] = w; } p += n*k; return a; };
    const P = spalte(3, 2), O = spalte(2, 2), B = spalte(7, 2), I = new Uint32Array(ni); for (let i = 0, h = 0; i < ni; i++) { const z = R[p+i]|R[p+ni+i]<<8|R[p+2*ni+i]<<16, d = (z>>>1)^-(z&1), w = h-d; if (w >= h) h = w+1; I[i] = w; }
    const b = new ArrayBuffer(nv*28), F = new Float32Array(b), S = new Int16Array(b), U = new Uint8Array(b); for (let i = 0; i < nv; i++) { const m = FD.mat[B[i*7+4]].w; for (let c = 0; c < 3; c++) F[i*7+c] = P[i*3+c]/PS; let x = O[i*2]/1023, y = O[i*2+1]/1023, z = 1-Math.abs(x)-Math.abs(y); if (z < 0) { const t = -z; x += x >= 0 ? -t : t; y += y >= 0 ? -t : t; } const l = Math.hypot(x, y, z)*1.0001; S[i*14+6] = x/l*32767; S[i*14+7] = y/l*32767; S[i*14+8] = z/l*32767; S[i*14+9] = B[i*7+5];
      for (let c = 0; c < 3; c++) U[i*28+20+c] = Math.sqrt(klemm(m[c]*B[i*7+c]/127, 0, 1))*255; U[i*28+23] = B[i*7+3]; U[i*28+24] = m[3]*255; U[i*28+25] = m[4]*255; U[i*28+26] = m[5]; U[i*28+27] = B[i*7+6]; }
    const gpu = puffer(b, VB), ib = puffer(I, IB); return FAHRZEUGE.map(f => ({ gpu, ib, info: FD.info[f.name], teile: FD.teile.filter(t => t.fz === f.name) }));
  })();
  FAHRZEUGE.forEach((f, i) => { const b = document.createElement("button"); b.innerHTML = `<kbd>${i+1}</kbd>${f.name}`; b.onclick = () => { waehle(i); b.blur(); }; $("wahl").append(b); });
  function waehle(i) { const alt = FAHRZEUGE[fz], neu = FAHRZEUGE[i]; fz = i; if (neu.flug && !alt.flug) s.h += 1.5; if (typeof fahrNeu === "function") fahrNeu(); if (!neu.flug) { s.vz = 0; s.v = Math.min(s.v, neu.vmax); } [...$("wahl").children].forEach((b, j) => b.setAttribute("aria-pressed", j === i)); }
  const drehA = (a, w) => { const [x, y, z] = a, c = Math.cos(w), s_ = Math.sin(w), t = 1-c; return [t*x*x+c, t*x*y+s_*z, t*x*z-s_*y, 0, t*x*y-s_*z, t*y*y+c, t*y*z+s_*x, 0, t*x*z+s_*y, t*y*z-s_*x, t*z*z+c, 0, 0,0,0,1]; };
  const rahmenA = (a, b) => { a = V.norm(a); b = V.norm(V.sub(b, V.mul(a, V.dot(a, b)))); return [a, b, V.cross(a, b)]; };
  // Matrix, die ein Körperteil von der Ruhelage (Gelenk p0, Achsen A0) in die neue Lage (p1, A1) bringt
  const vonNach = (p0, A0, p1, A1) => { const R = new Array(16).fill(0); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) R[c*4+r] = A1[0][r]*A0[0][c]+A1[1][r]*A0[1][c]+A1[2][r]*A0[2][c]; R[15] = 1; return mal(T(...p1), R, T(-p0[0], -p0[1], -p0[2])); };
  const EINS = T(0, 0, 0);
  function haltung(f, I) { const K = {}, um = (p, a, w) => mal(T(...p), drehA(a, w), T(-p[0], -p[1], -p[2]));
    if (f.flug) I.rotor.forEach((p, i) => { const l = []; for (let k = 0; k < 6; k++) l.push(mal(T(...p), Rz((i%3 ? 1 : -1)*(s.rad+k*.55)))); K["rotor"+i] = l; });
    else if (f.zweirad) { const S = um(I.kopfP, I.achse, s.lenk); K.gabel = [S]; K.radV = [mal(S, T(...V.add(I.radV, V.mul(I.achse, s.hub[0]))), Ry(s.rad/I.rv))]; K.radH = [mal(T(I.radH[0], 0, I.radH[2]+s.hub[1]), Ry(s.rad/I.rh))];
      if (I.bb) { const k = I.kurbel, w0 = s.tritt; K.kurbel = [mal(T(...I.bb), Ry(w0))]; K.pedal = []; const M = [EINS];
        for (const [sg, w, J] of [[1, w0, I.beinL], [-1, w0+Math.PI, I.beinR]]) { const [H0, K0, A0] = [J.slice(0,3), J.slice(3,6), J.slice(6,9)], ped = [I.bb[0]+Math.sin(w)*k, I.bb[1]+sg*I.py, I.bb[2]+Math.cos(w)*k], fi = .12-.13*Math.cos(w+.5), d = I.fd, A1 = [ped[0]+Math.cos(fi)*d[0]+Math.sin(fi)*d[2], ped[1], ped[2]-Math.sin(fi)*d[0]+Math.cos(fi)*d[2]]; K.pedal.push(mal(T(...ped), Ry(fi)));
          const l1 = V.len(V.sub(K0, H0)), l2 = V.len(V.sub(A0, K0)), D = V.sub(A1, H0), L = Math.min(V.len(D), (l1+l2)*.9985), u = V.norm(D), a = (l1*l1-l2*l2+L*L)/(2*L), h = Math.sqrt(Math.max(l1*l1-a*a, 0)), hin = [1, -.02*sg, .25], q = V.norm(V.sub(hin, V.mul(u, V.dot(hin, u)))), K1 = V.add(H0, V.add(V.mul(u, a), V.mul(q, h)));
          const y = (P, Q, R) => { const n = V.norm(V.cross(V.sub(Q, P), V.sub(R, Q))); return n[1] > 0 ? n : V.mul(n, -1); }, y0 = y(H0, K0, A0), y1 = y(H0, K1, A1);
          M.push(vonNach(H0, rahmenA(V.sub(K0, H0), y0), H0, rahmenA(V.sub(K1, H0), y1)), vonNach(K0, rahmenA(V.sub(A0, K0), y0), K1, rahmenA(V.sub(A1, K1), y1)), mal(T(...A1), Ry(fi), T(-A0[0], -A0[1], -A0[2]))); }
        K.mensch = [M]; } }
    else { const tl = Math.tan(s.lenk), L = f.L, ack = sg => Math.atan(tl/(1-sg*tl*f.spur/L)); for (const [k, i] of [["VL", 0], ["VR", 1], ["HL", 2], ["HR", 3]]) { const p = I.rad[k], v = i < 2, M = mal(T(p[0], p[1], p[2]+s.hub[i]), v ? Rz(ack(i ? -1 : 1)) : EINS); K["rad"+k] = [mal(M, Ry(s.dreh4[i]/(v ? I.rv : I.rh)))]; K["zange"+k] = [M]; }
      K.lenk = [I.lenkA ? um(I.lenkP, I.lenkA, s.lenk*1.9) : mal(T(...I.lenkP), Ry(I.lenkW), Rz(s.lenk*1.9))]; }
    return K; }
