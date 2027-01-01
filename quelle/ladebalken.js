  /* ---------- Ladebalken ----------
     Bei Start und neuem Standort (Wunsch von Andi): Losgefahren wird erst, wenn rundum alles da ist. Vorher fehlten in den ersten Sekunden Brücken,
     Leitplanken, Tunnel und Markierungen. Zuerst kommt das Geladene (Gelände, Luftbild, Häuser, Bäume, Strassen), dann das Aufgestellte: Dort weiss niemand
     im Voraus, wie viel es ist, darum gilt als fertig, wenn eine Weile nichts Neues mehr entsteht (bauTaten zählt, was die Bauschritte auf die Grafikkarte legen). */
  const LDB = { ruhe: 1300, bauen: 12000, still: 12000, knopf: 12000, spaet: 300, weit: 400, teile: [["Gelände", .16], ["Luftbild", .16], ["Häuser", .2], ["Bäume", .12], ["Strassen", .16], ["Umgebung", .2]] };
  // ruhe, bauen: ms ohne Neues bis «fertig», und höchstens; still: kommt so lange gar nichts mehr, geht es trotzdem los; knopf: ab dann darf man selbst losfahren
  let ldText = "", ldZeit = 0;
  function ldBeginn() { ldAn = { t: performance.now(), stand: 0, max: [1, 1, 1, 1, 1], summe: -1, neu: performance.now(), runde: bauRunden, taten: bauTaten, ruhe: 0, da: 0 }; luftOffen = Math.max(luftOffen, 1); ldText = "Gelände"; }
  function ldOffen() { // wie viel noch fehlt, je Teil
    let str = netzK.size ? 0 : 9; for (const e of netzK.values()) { if (e.st === 1) str += 9; else if (e.st === 2) for (const l of e.linien) if (l.st < 2 && fsDa(l) && boxAbst(l.box, s.x, s.y) < 800 || l.bruecke && !l.fertig && l.st >= 2 && boxAbst(l.box, s.x, s.y) < 300) str++; } str += eckWarten;
    return [gelOffen+(s.bereit ? 0 : 1), luftOffen, saetze[0].offen+saetze[2].offen+saetze[0].fertig.length+(nachSprung || toSetz ? 1 : 0), saetze[1].offen+saetze[1].fertig.length, str];
  }
  function ldRechne(A, O, jetzt) { // true = fertig
    let summe = 0, stand = 0; O.forEach((n, i) => { A.max[i] = Math.max(A.max[i], n); summe += n; stand += LDB.teile[i][1]*(1-n/A.max[i]); }); const warm = bauRunden-A.runde < 3; // die ersten Runden: Es ist noch nichts bestellt, 0 heisst nicht fertig
    if (summe !== A.summe || bauTaten !== A.taten) { A.neu = jetzt; A.summe = summe; } if (bauTaten !== A.taten || summe || warm) { A.taten = bauTaten; A.ruhe = jetzt; }
    if (summe || warm) A.da = 0; else { A.da ||= jetzt; stand += LDB.teile[5][1]*Math.max(Math.min(1, (jetzt-A.ruhe)/LDB.ruhe), Math.min(.8, (jetzt-A.da)/4000)); }
    if (!warm) A.stand = Math.max(A.stand, Math.min(1, stand)); const f = O.findIndex(n => n > 0); ldText = LDB.teile[f < 0 ? 5 : f][0];
    return !!A.da && (jetzt-A.ruhe > LDB.ruhe || jetzt-A.da > LDB.bauen) || jetzt-A.neu > LDB.still && s.bereit;
  }
  const ldDarf = jetzt => ldAn && s.bereit && !offen && !nachSprung && jetzt-ldAn.t > LDB.knopf; // langsames Netz: nicht ewig festhalten
  function ldEnde() { ldAn = null; $("sprungladen").hidden = $("ladebalken").hidden = true; tasten.clear(); }
  function ldSchritt() {
    const jetzt = performance.now(); if (!ldAn || jetzt-ldZeit < 100) return; if (jetzt-ldZeit > 2000) { ldAn.neu = ldAn.ruhe = jetzt; ldAn.da = 0; } ldZeit = jetzt; // lange kein Bild (Fenster im Hintergrund): Stillstand zählt erst ab jetzt
    if (ldRechne(ldAn, ldOffen(), jetzt) && !offen) { ldEnde(); return; }
    const p = Math.round(ldAn.stand*100), zeig = !menue && jetzt-ldAn.t > LDB.spaet; $("ladebalken").hidden = false; for (const n of ["ladebalken", "sprungbalken"]) { $(n).firstElementChild.style.width = p+"%"; $(n).setAttribute("aria-valuenow", p); }
    if (zeig) { $("sprungort").textContent = startOrt[4] || HEIMAT; $("sprungtext").textContent = `Lädt ${ldText} … ${p} %`; $("sprungjetzt").hidden = !ldDarf(jetzt); } $("sprungladen").hidden = !zeig;
  }
  $("sprungjetzt").onclick = () => { ldEnde(); document.activeElement?.blur(); };
