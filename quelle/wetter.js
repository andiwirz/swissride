  /* ---------- Wetter und Jahreszeiten ----------
     Eine Wahl in den Einstellungen setzt nur das Ziel (WETTER, JAHR). wtSchritt führt den Zustand wtW in jedem Bild weich dorthin und lässt Strassen nass werden und trocknen, Schnee fallen und schmelzen.
     wtLicht färbt danach Himmel und Licht um, wtDaten gibt dem Shader alles, was er dazu braucht (F.wet). Fahrphysik: nass und schneeBelag (fahrdaten.js). Gewählt ist es erfunden; mit dem Schalter o_echt kommen Ziel und Jahr aus Messungen (echtzeit.js).
     wolken: −1 wolkenlos, 0 einzelne, 1 geschlossene Decke; sonne: Anteil des direkten Lichts; grau: wie weit Himmel und Licht grau werden, hell: Helligkeit davon; dunst: um so viel kürzer ist die Fernsicht; regen und schnee: Niederschlag 0 bis 1;
     nebel: [Unterkante, Oberkante in m ü. M., Sichtweite in m]; lampe: wie sehr die Autos Licht brauchen; wind: m/s; blitz: Gewitter */
  const WETTER = {
    klar: { wolken: -1, sonne: 1, grau: 0, hell: 1, dunst: .75, regen: 0, schnee: 0, lampe: 0, wind: 1.5 },
    heiter: { wolken: 0, sonne: 1, grau: 0, hell: 1, dunst: 1, regen: 0, schnee: 0, lampe: 0, wind: 2 },
    bedeckt: { wolken: 1, sonne: .07, grau: 1, hell: .95, dunst: 1.7, regen: 0, schnee: 0, lampe: .1, wind: 3 },
    regen: { wolken: 1, sonne: .02, grau: 1, hell: .72, dunst: 7, regen: .55, schnee: 0, lampe: .6, wind: 4 },
    gewitter: { wolken: 1.25, sonne: 0, grau: 1, hell: .40, dunst: 11, regen: 1, schnee: 0, lampe: 1, wind: 9, blitz: true },
    schnee: { wolken: 1, sonne: .03, grau: 1, hell: .92, dunst: 26, regen: 0, schnee: .8, lampe: .6, wind: 2.5 },
    nebel: { wolken: 1, sonne: .05, grau: 1, hell: .92, dunst: 2, regen: 0, schnee: 0, lampe: .8, wind: .5, nebel: [-900, 9000, 170] },
    meer: { wolken: -.4, sonne: 1, grau: 0, hell: .9, dunst: 1, regen: 0, schnee: 0, lampe: 0, wind: 1, nebel: [720, 920, 150] }
  };
  // neigung: Stand der Sonne (Deklination in Grad), uhr: Stunden vor der Weltzeit (Sommerzeit 2), grenze: Schnee liegt ab dieser Höhe (m ü. M.), herbst: buntes Laub, kahl: ohne Laub, bluete: Blumen und frisches Grün, trocken: so nass ist die Strasse ohne Regen (Schmelzwasser)
  const JAHR = {
    fruehling: { neigung: 11, uhr: 2, grenze: 1700, herbst: 0, kahl: 0, bluete: 1 },
    sommer: { neigung: 23.44, uhr: 2, grenze: 9000, herbst: 0, kahl: 0, bluete: 0 },
    herbst: { neigung: -8, uhr: 2, grenze: 2300, herbst: 1, kahl: 0, bluete: 0 },
    winter: { neigung: -21, uhr: 1, grenze: 260, herbst: 0, kahl: 1, bluete: 0 }
  };
  const wtW = { ...WETTER.heiter, dichte: 0, unten: 0, oben: 0, unter: 0 }, WTZAHL = ["wolken", "sonne", "grau", "hell", "dunst", "regen", "schnee", "lampe", "wind"], wtKam = { p: null, v: [0, 0, 0] };
  let wtZiel = WETTER.heiter, wtJahr = JAHR.sommer, wtNass = 0, wtDecke = 0, wtGlatt = 0, wtBlitz = 0, wtBlitzS = 0, wtBlitzT = 9, wtBlitzIn = 5, wtDonner = [], wtStand = ""; // wtDecke: frisch gefallener Schnee 0 bis 1, wtGlatt: davon auf der Strasse
  const wtUem = z => z-(geoid ?? 48); // Meter über Meer aus der Höhe im Spiel
  const wtBoden = z => Math.max(sst(wtJahr.grenze-130, wtJahr.grenze+170, wtUem(z)), wtDecke), wtStrasse = z => Math.max(wtGlatt, .6*sst(wtJahr.grenze+650, wtJahr.grenze+1100, wtUem(z))); // Anteil Schnee neben und auf der Strasse. Unten sind die Strassen geräumt, weit oben nur halb. Gleiche Zahlen im Shader (schneeMenge, schneeStrasse)
  function wtWeiss(b, strasse) { if (b === BODEN.wasser) return b; return strasse ? wtStrasse(s.h) > .5 ? BODEN.glatt : b : wtBoden(s.h) > .5 ? BODEN.schnee : b; }
  const wtStunde = () => ezStd ?? +$("zeit").value, wtJahrName = () => ezJahrName ?? $("jahr").value;
  function wtNassNeu() { nass = $("o_nass").checked || wtNass > .35 && !(tuIch && tuIch.d > 8); schneeBelag = wtDecke > .3 || wtUem(s.h) > wtJahr.grenze-200 ? wtWeiss : null; }
  function wtNeu(sofort) { wtZiel = ezZiel || WETTER[$("wetter").value] || WETTER.heiter; wtJahr = ezJahr || JAHR[$("jahr").value] || JAHR.sommer; if (sofort) { for (const k of WTZAHL) wtW[k] = wtZiel[k]; wtW.dichte = wtZiel.nebel ? 3/wtZiel.nebel[2] : 0; if (wtZiel.nebel) [wtW.unten, wtW.oben] = wtZiel.nebel; wtNass = wtZiel.regen ? 1 : 0; wtDecke = wtGlatt = wtZiel.schnee ? 1 : 0; wtBlitz = 0; } wtStand = ""; setzeZeit(); wtNassNeu(); }
  // Dicke des Nebels zwischen einer Höhe und dem freien Himmel, in Vielfachen der Schicht. Gleiche Rechnung wie nbF im Shader
  const wtWeich = z => 14*(Math.max(z/14, 0)+Math.log1p(Math.exp(-Math.abs(z/14)))), wtUeber = z => Math.max(0, wtW.oben-wtW.unten-(wtWeich(wtUem(z)-wtW.unten)-wtWeich(wtUem(z)-wtW.oben)));
  const wtEinschlag = (weit, jetzt) => { wtBlitzS = 1.15-weit/6500; wtBlitzT = 0; wtDonner.push([jetzt+weit/.34, weit]); }; // der Donner kommt mit 340 m/s nach
  function wtSchritt(dt, jetzt) { // je Bild
    const k = 1-Math.exp(-dt/1.6); let neu = false; for (const i of WTZAHL) { const d = wtZiel[i]-wtW[i]; if (d) { wtW[i] = Math.abs(d) < .002 ? wtZiel[i] : wtW[i]+d*k; neu = true; } } const zd = wtZiel.nebel ? 3/wtZiel.nebel[2] : 0; if (zd && (wtW.unten !== wtZiel.nebel[0] || wtW.oben !== wtZiel.nebel[1])) { if (wtW.dichte > 2e-4) wtW.dichte -= wtW.dichte*Math.min(1, k*3); else [wtW.unten, wtW.oben] = wtZiel.nebel; neu = true; } else if (wtW.dichte !== zd) { const d = zd-wtW.dichte; wtW.dichte = Math.abs(d) < 5e-5 ? zd : wtW.dichte+d*k; neu = true; } // wechselt die Schicht ihre Höhe, löst sich erst die alte auf
    wtNass = klemm(wtNass+(wtW.regen > .1 ? wtW.regen*.09 : -.011)*dt, 0, 1); wtDecke = klemm(wtDecke+(wtW.schnee > .1 ? wtW.schnee*.028 : wtW.regen > .1 ? -.02 : -.004)*dt, 0, 1); wtGlatt = klemm(wtGlatt+(wtW.schnee > .1 ? wtW.schnee*.016 : wtW.regen > .1 ? -.05 : -.012)*dt, 0, 1); // rund 20 s bis alles nass ist, 45 s bis die Wiese weiss ist, 80 s bis zur Strasse
    const u = wtW.dichte ? 1-Math.exp(-wtW.dichte*wtUeber(kam[2])*2) : 0; if (Math.abs(u-wtW.unter) > .004) { wtW.unter = u; neu = true; } if (neu) setzeZeit(); wtNassNeu();
    if (wtKam.p && dt > 0) { const v = kam.map((x, i) => (x-wtKam.p[i])/dt); if (Math.hypot(...v) < 130) for (let i = 0; i < 3; i++) wtKam.v[i] += (v[i]-wtKam.v[i])*Math.min(1, dt*9); } wtKam.p = [...kam];
    if (wtZiel.blitz && !menue && !ruhAn) { if ((wtBlitzIn -= dt) < 0) { wtEinschlag(300+Math.random()**1.6*5200, jetzt); wtBlitzIn = 5+Math.random()*16; } } wtBlitzT += dt; wtBlitz = wtBlitzT < 1 ? wtBlitzS*Math.min(1, Math.exp(-wtBlitzT*13)+.75*Math.exp(-(((wtBlitzT-.2)/.05)**2))) : 0; // zwei Pulse, mehr nicht: Schnelles Flackern vertragen nicht alle
    if (wtDonner.length && jetzt > wtDonner[0][0]) { const [, weit] = wtDonner.shift(); if (kl) kl.port.postMessage({ donner: klemm(1.25-weit/5200, .15, 1), nah: klemm(1-weit/1800, 0, 1), seite: Math.random()*1.6-.8 }); }
    wtGischt(dt); }
  // Licht und Himmel nach dem Wetter: setzeZeit rechnet zuerst den klaren Tag aus, dies färbt ihn um
  function wtLicht() { const tag = .06+.94*(1-li.nacht), g = Math.max(wtW.grau, wtW.unter*.96), h = wtW.grau >= wtW.unter*.96 ? wtW.hell : .9, m = (a, b) => mix(a, b.map(v => v*h*tag), g); li.oben = V.add(V.mul(li.ambO, .86), V.mul(li.sonnF, .30*wtW.sonne)); li.sonnF = V.mul(li.sonnF, wtW.sonne); li.scheibe *= klemm(wtW.sonne*1.2-.2, 0, 1)*(1-wtW.unter);
    li.zen = m(li.zen, [.40,.43,.47]); li.hor = m(li.hor, [.60,.63,.66]); li.ambO = m(li.ambO, [.76,.79,.84]); li.ambU = m(li.ambU, [.37,.37,.36]); li.nebel = mix(li.oben, V.mul(li.ambO, .84), Math.max(wtW.grau, wtW.unter)); lichtAn = Math.max(lichtAn, wtW.lampe, wtW.unter*.7); }
  function wtDaten(D, o) { const b = wtBlitz, n = [.75, .8, 1]; D.set([wtW.wolken, wtW.regen, wtW.schnee, wtW.dichte, wtW.unten+(geoid ?? 48), wtW.oben+(geoid ?? 48), wtJahr.grenze+(geoid ?? 48), wtDecke, wtGlatt, wtJahr.herbst, wtJahr.kahl, wtJahr.bluete, ...li.nebel.map((v, i) => v+b*.5*n[i]), wtW.wind, ...wtKam.v, tuIch ? tuIch.d : 0, Math.max(wtW.lampe, wtW.unter*.7), $("o_nass").checked ? 1 : wtNass, Math.max(.5, 1+(wtW.wind-2)*.28), boK.gut ? 1 : 0], o); }
  const wtTropfen = () => wtW.regen > .02 || wtW.schnee > .02 ? Math.round((Lq.tropfen || 0)*Math.min(1, wtW.regen+wtW.schnee)) : 0; // so viele Tropfen oder Flocken zeichnet das Bild
  const wtTempo = l => { const z = l.T || !l.p ? 0 : wtStrasse(s.h); return (1-.12*(wtNass > .35 ? 1 : 0))*(1-.38*sst(.3, .6, z)); }, wtSicht = () => wtW.dichte && wtUem(s.h) > wtW.unten-20 && wtUem(s.h) < wtW.oben+20 ? 8+.09*3/wtW.dichte : 99; // Verkehr: langsamer bei Nässe und Schnee, höchstens so schnell, wie man im Nebel sieht (m/s)
  function wtGischt(dt) { // aufgewirbeltes Wasser und Pulverschnee hinter den Rädern
    if (!s.bereit || menue || tuIch) return; const f = FAHRZEUGE[fz], wisch = (x, y, z, vx, vy, v, breit, weiss_) => { const je = sst(9, 26, v)*(weiss_ ? 34 : 75)*breit*dt; for (let n = Math.floor(je+Math.random()); n > 0; n--) staubNeu(x+spurZufall(-.5, .5)*breit, y+spurZufall(-.5, .5)*breit, z+.1, vx*.45+spurZufall(-1, 1), vy*.45+spurZufall(-1, 1), spurZufall(.6, 2)*(.5+v/40), weiss_ ? 2 : 3, (weiss_ ? .20 : .17)*sst(7, 30, v)); };
    const zu = b => schneeBelag && b && b.nr === 5 ? 2 : nass && b && b.nr === 0 ? 1 : 0; if (!f.flug && !f.fuss && s.luft < .05) { const a = zu(grund); if (a) wisch(s.x+Math.sin(s.kurs)*(f.hinten || -1), s.y+Math.cos(s.kurs)*(f.hinten || -1), s.h, Math.sin(s.kurs)*s.v, Math.cos(s.kurs)*s.v, Math.abs(s.v), f.breite, a === 2); }
    const strasse = wtStrasse(s.h) > .5; if (nass || strasse) for (const a of fahrer) { if (a.v < 9 || Math.abs(a.x-s.x) > 70 || Math.abs(a.y-s.y) > 70 || a.weg?.[0]?.l?.T) continue; const S = Math.sin(a.kurs), C = Math.cos(a.kurs); wisch(a.x+S*a.t.hinten, a.y+C*a.t.hinten, a.z, S*a.v, C*a.v, a.v, 1.6*.6, strasse); } }
  const wtKlang = () => { const drin = tuIch ? klemm(1-tuIch.d/18, 0, 1) : 1; return { rg: wtW.regen*drin, wd: klemm((wtW.wind-3)/7, 0, 1)*drin, sn: schneeBelag && grund.nr === 5 ? 1 : 0, nw: nass && grund.nr === 0 ? 1 : 0 }; };
