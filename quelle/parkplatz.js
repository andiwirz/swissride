  /* ---------- Geparkte Autos ----------
     Die Flächen kommen aus den Kartenkacheln (landuse, class parking). Der Arbeiter sucht im Luftbild, wo Autos stehen (parkplatz in arbeiter.js), hier werden sie aufgestellt:
     Höhe und Neigung vom Gelände, nicht auf Fahrbahnen, unter Brücken oder in Häusern. Die Farbe stammt aus dem Bild, die Form ist gewürfelt.
     parkdaten: die acht eigenen Autos vereinfacht, parkdatenplus: dasselbe von den fremden Autos (nur lokal). */
  const parkT = [], parkL = []; let parkNah = [], parkRunde = 0, parkNr = 0, parkB = null, parkF = null, parkU = null;
  const MOTOR = { klein: 1.4, kompakt: 1.7, kombi: 1.9, suv: 1.9, limousine: 2.4, coupe: 2.7, pickup: 1.4, bus: 1.2 }; // Beschleunigung im Verkehr (m/s²); fremde Autos nach ihrer Leistung
  const parkModelle = async () => { const plus = !!$("parkdatenplus"); for (const id of ["parkdaten", "parkdatenplus"]) { if (!$(id)) continue; const D = JSON.parse($(id).textContent), g = await packeAus(D, D.daten); for (const [name, a] of Object.entries(D.arten)) parkT.push({ ...a, name, kraft: MOTOR[name] ?? .9+(autoD.find(x => x.id === name)?.fahr.p ?? 112)/125, gewicht: a.menge*(plus && id === "parkdaten" ? .5 : 1), gpu: g.gpu, ib: g.ib, st: [0, 1, 2].map(i => D.teile.find(t => t.teil === name+"/"+i)) }); } };
  parkModelle().catch(e => { parkT.length = 0; console.warn("Geparkte Autos", e.message); });
  const zufallP = (x, y, n) => { const w = Math.sin(Math.round(x*2)*12.9898+Math.round(y*2)*78.233+n*37.719)*43758.5453; return w-Math.floor(w); }; // gleicher Ort, gleiches Auto
  const PARKLACK = [[9, "#c9ccce"], [8, "#1a1c1f"], [8, "#6f7478"], [7, "#eceded"], [4, "#20344f"], [2, "#8e1518"], [1.4, "#5b6a4c"], [1, "#2f6ea3"]]; // für frei erfundene: was auf Schweizer Strassen häufig ist
  const wuerfle = (L, z) => { let s = L.reduce((a, l) => a+l[0], 0)*z; for (const l of L) if ((s -= l[0]) < 0) return l[1]; return L[0][1]; };
  function parkAuto(a) { // Form, Farbe und Richtung festlegen
    const z = n => zufallP(a.x, a.y, n), t = wuerfle(parkT.map(t => [t.gewicht, t]), z(1)); let c = a.f ? a.f.map(v => Math.pow(v, 2.2)) : lin(wuerfle(PARKLACK, z(2))); if (a.f) { const g = (c[0]+c[1]+c[2])/3, bunt = (Math.max(...c)-Math.min(...c))/(g+.03), k = bunt < .75 ? .25 : 1.35; c = c.map(v => klemm((g+(v-g)*k)*1.15, .01, .8)); } // schwache Farbstiche kommen vom Licht, kräftige vom Lack
    return { x: a.x, y: a.y, kurs: a.kurs+(a.f && z(3) < .5 ? Math.PI : 0)+(z(4)-.5)*.05, t, nr: parkNr++, farbe: c.reduce((u, v, i) => u | Math.round(Math.sqrt(v)*255) << i*8, 0)>>>0, z: 0, da: false, weg: false, zoll: -1, fest: new Uint32Array(5) };
  }
  function parkHoehe(a) { // auf alle vier Räder stellen
    const S = Math.sin(a.kurs), C = Math.cos(a.kurs), l = 1.3, q = .75, h = (v, w) => boden(a.x+S*v-C*w, a.y+C*v+S*w), VL = h(l, q), VR = h(l, -q), HL = h(-l, q), HR = h(-l, -q); if (VL === undefined || VR === undefined || HL === undefined || HR === undefined) return false;
    a.zoll = bodT.z; if (Math.max(VL, VR, HL, HR)-Math.min(VL, VR, HL, HR) > .95) { a.weg = true; return false; } // Böschung oder Mauer
    a.z = (VL+VR+HL+HR)/4+.01; const v = V.norm([S, C, (VL+VR-HL-HR)/(4*l)]), o = V.norm(V.cross(v, [-C, S, (VL+HL-VR-HR)/(4*q)])), i = new Int16Array(a.fest.buffer); a.fest[0] = a.farbe; for (let k = 0; k < 3; k++) { i[2+k] = v[k]*32767; i[6+k] = o[k]*32767; } return true;
  }
  function parkStrassen(l) { const W = []; for (const e of netzK.values()) if (e.st === 2) for (const w of e.linien) if (w.art !== 3 && w.box[0] < l.box[2]+6 && w.box[2] > l.box[0]-6 && w.box[1] < l.box[3]+6 && w.box[3] > l.box[1]-6) W.push(w); return W; }
  function parkFrei(a, W) { // nicht auf einer Fahrbahn, unter einer Brücke oder in einem Haus
    if (deckHoehe(a.x, a.y, 1e9) !== undefined) return false; const S = Math.sin(a.kurs), C = Math.cos(a.kurs);
    for (const [v, luft] of [[0, .8], [1.9, .1], [-1.9, .1]]) { const x = a.x+S*v, y = a.y+C*v; if (ueberdacht(x, y)) return false; for (const w of W) { if (boxAbst(w.box, x, y) > 9) continue; const p = w.p, b = w.b; for (let i = 0; i+3 < p.length; i += 2) { const dx = p[i+2]-p[i], dy = p[i+3]-p[i+1], t = klemm(((x-p[i])*dx+(y-p[i+1])*dy)/(dx*dx+dy*dy || 1), 0, 1), qx = x-p[i]-dx*t, qy = y-p[i+1]-dy*t, o = dx*qy-dy*qx > 0 ? 0 : 1; if (Math.hypot(qx, qy) < b[i+o]+(b[i+2+o]-b[i+o])*t+luft) return false; } } }
    return true;
  }
  function parkSchritt() {
    const nah = [], weit = Lq.park; if (!parkT.length || !$("o_park").checked) { parkNah = nah; return; } parkRunde++; let best = null, bd = weit+80, frei = 40;
    for (const e of netzK.values()) if (e.st === 2) for (const l of e.park) { const d = boxAbst(l.box, s.x, s.y); if (d > weit+80) continue; if (l.st === 0 && d < bd) { bd = d; best = [e, l]; } if (l.st !== 2 || d > weit) continue; let W = null;
      for (const a of l.autos) { if (a.weg) continue; const w = Math.hypot(a.x-s.x, a.y-s.y); if (w > weit) continue;
        if (!a.da) { if (frei <= 0 || w < 5.5 || boden(a.x, a.y) === undefined || !(bodT.z >= 16 || bodT.kunst)) continue; W ??= parkStrassen(l); if (W.some(w => w.st < 2)) break; frei--; if (!parkFrei(a, W)) { a.weg = true; continue; } if (!parkHoehe(a)) continue; a.da = true; }
        else if ((a.nr+parkRunde)%(w < 60 ? 2 : 12) === 0 && boden(a.x, a.y) !== undefined) { if (bodT.z !== a.zoll) parkHoehe(a); if ((a.nr+parkRunde)%12 === 0 && ueberdacht(a.x, a.y)) a.weg = true; if (a.weg) continue; } // Gelände oder Häuser sind nachgeladen
        nah.push(a); } }
    parkNah = nah; if (!best || flug.park || !s.bereit) return; const [e, l] = best, ep = epoche; l.st = 1; flug.park++;
    auftrag({ art: "parkplatz", r: l.r, kachel: e.kachel, ort: { ...ort } }, [], arbeiter[arbeiter.length-1]).then(r => { flug.park--; if (ep !== epoche || e.st !== 2) return; const da = [...netzK.values()].flatMap(k => k.st === 2 ? k.park : []).flatMap(p => p.autos); l.autos = r.autos.filter(a => !da.some(b => Math.hypot(a.x-b.x, a.y-b.y) < 2)).map(parkAuto); l.st = 2; }, f => { flug.park--; l.st = 3; if (!nochmal(l, f, () => l.st = 0)) console.warn("Parkplatz", f.message); });
  }
  const parkWeg = e => { if (e.park) { const w = new Set(e.park.flatMap(l => l.autos)); parkNah = parkNah.filter(a => !w.has(a)); } };
  function anParkauto(x, y, h, k, f) { // zwei gedrehte Rechtecke: Trennachse suchen, sonst schiebt die Achse mit der kleinsten Überlappung
    const S = Math.sin(k), C = Math.cos(k), m = (f.vorn+f.hinten)/2, l = (f.vorn-f.hinten)/2, b = f.breite/2; for (const a of [...parkNah, ...fahrer]) { const ex = a.x-x, ey = a.y-y; if (ex*ex+ey*ey > 81 || h > a.z+a.t.hoehe-.15 || h < a.z-2) continue; const s2 = Math.sin(a.kurs), c2 = Math.cos(a.kurs), m2 = (a.t.vorn+a.t.hinten)/2, l2 = (a.t.vorn-a.t.hinten)/2, b2 = a.t.breite/2-.12, dx = ex+s2*m2-S*m, dy = ey+c2*m2-C*m, c = Math.abs(S*s2+C*c2), q = Math.abs(S*c2-C*s2); let min = 1e9, n = null;
      for (const [nx, ny, r] of [[S, C, l+l2*c+b2*q], [-C, S, b+l2*q+b2*c], [s2, c2, l2+l*c+b*q], [-c2, s2, b2+l*q+b*c]]) { const u = r-Math.abs(dx*nx+dy*ny); if (u <= 0) { n = null; break; } if (u < min) { min = u; n = [nx, ny]; } } if (n) { tref = n; if (a.weg && a.weg !== true) a.schreck = performance.now()+3500; return true; } } return false; }
  // Je Bild: sortiert nach Form und Verwendung (0–2 Hauptbild nach Feinheit, 3 und 4 Schatten nah und mittel, 5 Spiegelbild) in einen gemeinsamen Puffer
  function parkBild(n) {
    const T = parkT.length*6; while (parkL.length < T) parkL.push({ von: 0, da: [] }); for (const l of parkL) l.da.length = 0; const autos = [...parkNah, ...fahrer]; if (!autos.length) return; let z = 0; const [d0, d1] = Lq.parkFein;
    for (const a of autos) { const x = a.x-kam[0], y = a.y-kam[1], h = a.z+.75-kam[2], d = Math.hypot(x, y, h), o = parkT.indexOf(a.t)*6, dazu = k => { parkL[o+k].da.push(a); z++; }; let sieht = true; for (const e of ebenen) if (e[0]*x+e[1]*y+e[2]*h < -2.7) { sieht = false; break; } if (sieht) dazu(d < d0 ? 0 : d < d1 ? 1 : 2);
      for (let c = 0; c < Math.min(n, 2); c++) { const [m, w] = schMitte[c]; if (Math.max(Math.abs(a.x-m[0]), Math.abs(a.y-m[1])) < w*1.4+6) dazu(3+c); } if (stufe > 0 && Math.abs(a.x-s.x) < 60 && Math.abs(a.y-s.y) < 60) dazu(5); }
    if (!parkB || parkB.size < z*32) { if (parkB) parkB.destroy(); const m = Math.max(512, z*1.5|0); parkB = dev.createBuffer({ size: m*32, usage: GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST }); parkF = new Float32Array(m*8); parkU = new Uint32Array(parkF.buffer); }
    let i = 0; for (const l of parkL) { l.von = i; for (const a of l.da) { const q = i++*8; parkF[q] = a.x-kam[0]; parkF[q+1] = a.y-kam[1]; parkF[q+2] = a.z-kam[2]; parkU.set(a.fest, q+3); } } if (i) Q.writeBuffer(parkB, 0, parkF, 0, i*8);
  }
  function parkZeichne(p, k, fein = k) { let puf = null, dr = 0, au = 0; for (let t = 0; t < parkT.length; t++) { const l = parkL[t*6+k], T = parkT[t]; if (!l || !l.da.length) continue; if (!au) p.setVertexBuffer(1, parkB); if (puf !== T.gpu) { p.setVertexBuffer(0, puf = T.gpu); p.setIndexBuffer(T.ib, "uint32"); } const f = T.st[fein]; p.drawIndexed(f.n, l.da.length, f.von, 0, l.von); dr += f.n/3*l.da.length; au++; } return [dr, au]; }
