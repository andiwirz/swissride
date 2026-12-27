  /* ---------- Adresssuche: ganze Schweiz, Treffer im Heimatort zuerst ---------- */
  async function sucheAdresse(t) {
    const hole = async q => (await (await fetch(`${API}api/SearchServer?type=locations&sr=4326&limit=15&origins=address,gazetteer,zipcode&searchText=${encodeURIComponent(q)}`)).json()).results || [];
    const [nah, alle] = await Promise.all([t.toLowerCase().includes(HEIMAT.toLowerCase()) ? [] : hole(`${t} ${HEIMAT}`), hole(t)]), da = new Set(), wort = (t.match(/[a-zäöüéèà]{3,}/i) || ["~"])[0].toLowerCase(), dort = /^\d{4}\b/.test(t) ? [] : nah.filter(({ attrs: a }) => a.origin === "address" && a.label.includes(HEIMAT) && a.label.toLowerCase().includes(wort)).slice(0, 3);
    const q = t.toLowerCase().replace(/[,\s]+/g, " "), text = e => new DOMParser().parseFromString(e.attrs.label, "text/html").body.textContent, rang = n => { const k = n.toLowerCase(), ort = k.replace(/^\S*(ort|pass|berg|gipfel|see|haltestelle)\s/, "").replace(/ \(.*/, ""); return k === q || ort === q ? 0 : k.startsWith(q+" ") ? 1 : k.startsWith(q) ? 2 : 3; }; // genaue Treffer nach vorn
    return (/\d/.test(t) ? [...dort, ...alle] : [...alle.slice(0, 4), ...dort, ...alle.slice(4)]).filter(e => !da.has(e.attrs.label) && da.add(e.attrs.label)).map((e, i) => { const name = text(e); return { a: e.attrs, name, r: rang(name)*100+i }; }).sort((a, b) => a.r-b.r).slice(0, 7).map(({ a, name }) => { const plz = name.match(/\b\d{4} (?:- )?(.+)$/); return [name, a.lat, a.lon, 0, plz ? plz[1] : name.replace(/^(Ort|Strassenpass|Pass|Berg|Alpiner Gipfel|Hauptgipfel|Gipfel|See|Haltestelle Bahn|Haltestelle Bus) /, "").replace(/ - .*/, "").replace(/\s*\(.*/, "").slice(0, 26)]; });
  }
  // Ein Eingabefeld mit Trefferliste verbinden; gewaehlt(ort) wird beim Anklicken oder mit Enter aufgerufen
  function suchfeld(feld, box, gewaehlt) {
    let uhr, nr = 0; const suche = async () => { const t = feld.value.trim(), n = ++nr; if (t.length < 3) { box.hidden = true; return; } let erg; try { erg = await sucheAdresse(t); } catch (_) { erg = null; } if (n !== nr) return; box.textContent = ""; box.hidden = false;
      if (!erg || !erg.length) { const p = document.createElement("p"); p.textContent = erg ? "Nichts gefunden. Versuche Strasse und Hausnummer." : "Die Suche ist gerade nicht erreichbar."; box.append(p); return; }
      for (const o of erg) { const b = document.createElement("button"); b.type = "button"; b.textContent = o[0]; b.onclick = () => { nr++; clearTimeout(uhr); box.hidden = true; gewaehlt(o); }; box.append(b); } };
    feld.addEventListener("input", () => { clearTimeout(uhr); uhr = setTimeout(suche, 260); });
    feld.addEventListener("keydown", async e => { e.stopPropagation(); if (e.key === "Escape") { box.hidden = true; feld.blur(); } if (e.key === "ArrowDown") { const b = box.querySelector("button"); if (b && !box.hidden) { e.preventDefault(); b.focus(); } } if (e.key !== "Enter") return; e.preventDefault(); if (feld === $("startfeld") && feld.value === gewaehltText) { losfahren(); return; } clearTimeout(uhr); await suche(); const b = box.querySelector("button"); if (b && !box.hidden) b.click(); });
  }
  const merke = (k, w) => { try { localStorage.setItem("swissride."+k, JSON.stringify(w)); } catch (_) {} };
  function starteBei(o) { springe(o); nachSprung = performance.now(); merke("ort", o); } // danach stellt aufDieStrasse() das Fahrzeug auf die nächste Strasse
  suchfeld($("suchfeld"), $("treffer"), o => { starteBei(o); $("suchfeld").value = ""; $("suchfeld").blur(); });

  /* ---------- Startmenü ---------- */
  let menue = true, will = false, gewaehltText = ""; const AUSFLUG = [["Bern", 46.94795, 7.44775, 0, "Bern"], ["Luzern", 47.05240, 8.30860, 0, "Luzern"], ["Lauterbrunnen", 46.59350, 7.90910, 0, "Lauterbrunnen"], ["Zermatt", 46.02070, 7.74910, 0, "Zermatt"]];
  const waehleOrt = o => { gewaehltText = $("startfeld").value = o[0]; $("starttreffer").hidden = true; will = false; $("los").textContent = "Losfahren"; starteBei(o); $("los").focus(); };
  suchfeld($("startfeld"), $("starttreffer"), waehleOrt);
  for (const o of [[HEIMAT, ...ORTE[0].slice(1, 4), HEIMAT], ...AUSFLUG]) { const b = document.createElement("button"); b.type = "button"; b.textContent = o[0]; b.onclick = () => waehleOrt(o); $("startorte").append(b); }
  FAHRZEUGE.forEach((f, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = f.name; b.onclick = () => { waehle(i); merke("fz", i); }; $("startwahl").append(b); });
  const geladen = () => !offen && s.bereit && !nachSprung && !luftGrob && !saetze[0].nah;
  function losfahren() { will = true; if ($("o_ton").checked) ton(); if (geladen()) schliesse(); }
  function schliesse() { menue = will = false; document.body.classList.remove("menue"); $("laden").classList.add("weg"); orbit = orbitHoch = 0; orbitZeit = 0; camH = null; document.activeElement.blur(); tasten.clear(); }
  function oeffne() { menue = true; will = false; tasten.clear(); $("panel").hidden = true; $("menuknopf").textContent = "Einstellungen"; $("menuknopf").setAttribute("aria-expanded", "false"); document.body.classList.add("menue"); $("laden").classList.remove("weg"); $("los").textContent = "Weiterfahren"; $("startfeld").value = gewaehltText = ""; ansicht = 0; setTimeout(() => $("startfeld").focus(), 60); }
  $("los").onclick = losfahren; $("startknopf").onclick = oeffne;
  let menueZeit = 0; function menueSchritt(jetzt, dt) { if (!menue) return; orbit = wickel(orbit+dt*.07); orbitHoch = .03; orbitZeit = performance.now(); if (jetzt-menueZeit < 200) return; menueZeit = jetzt; [...$("startwahl").children].forEach((b, i) => b.setAttribute("aria-pressed", i === fz)); const da = geladen(), was = Object.entries(statusZeilen).filter(([, z]) => z.textContent !== "bereit").map(([n]) => n); if (!$("fehler").hidden) { $("ladezeile").textContent = ""; return; }
    $("ladezeile").textContent = da ? `Bereit: ${startOrt[4] || HEIMAT}` : offen && was.length ? `Lädt ${was.join(", ")} …` : `Lädt ${startOrt[4] || HEIMAT} …`; $("los").toggleAttribute("data-wartet", will && !da); if (will && da) schliesse(); }

  /* ---------- Startplatz: auf der nächsten Strasse, Haus auf der rechten Seite ---------- */
  let nachSprung = 0;
  function naechsteStrasse(x, y, weit) { let best = null, bd = 1e9; for (const e of netzK.values()) if (e.st === 2) for (const l of e.linien) { if (l.bruecke || l.art > 2 || l.w[0] > 4 || boxAbst(l.box, x, y) > weit) continue; const p = l.p, malus = (l.art === 2 ? 30 : 0)+(l.fest ? 0 : 15); for (let i = 0; i+3 < p.length; i += 2) { const ax = p[i], ay = p[i+1], dx = p[i+2]-ax, dy = p[i+3]-ay, n = dx*dx+dy*dy || 1, t = klemm(((x-ax)*dx+(y-ay)*dy)/n, 0, 1), px = ax+dx*t, py = ay+dy*t, d = Math.hypot(x-px, y-py); if (d < weit && d+malus < bd) { bd = d+malus; const L = Math.sqrt(n); best = { px, py, ux: dx/L, uy: dy/L, b: Math.min(l.b[i], l.b[i+1]) }; } } } return best; }
  function aufDieStrasse() {
    if (!nachSprung || !s.bereit) return; const seit = performance.now()-nachSprung; if (s.km > 3) { nachSprung = 0; return; } const [la, lo] = zuGrad(s.x, s.y), n = 2**NZ, k = netzK.get(Math.floor((lo/360+.5)*n)+"/"+Math.floor((1-Math.asinh(Math.tan(rad(la)))/Math.PI)/2*n)), netzDa = k && k.st >= 2; if (seit < 700 || (seit < 12000 && (!netzDa || saetze[0].nah))) return; nachSprung = 0;
    const f = FAHRZEUGE[fz], frei = (x, y, k) => !ueberdacht(x, y) && !stoesst(x, y, (boden(x, y) ?? s.h), k, f), setze = (x, y, k) => { s.x = x; s.y = y; s.kurs = camKurs = k; s.bereit = false; s.gAlt = null; const [la, lo] = zuGrad(x, y); startOrt = [startOrt[0], la, lo, grad(k), startOrt[4]]; };
    const w = naechsteStrasse(s.x, s.y, 140); if (w) { let { px, py, ux, uy, b } = w; if (ux*(s.y-py)-uy*(s.x-px) > 0) { ux = -ux; uy = -uy; } const r = b > 1.9 ? b*.5 : 0, k = Math.atan2(ux, uy); for (const v of [0, 4, -4, 8, -8, 13, -13, 19, -19, 26, -26]) { const x = px+ux*v+uy*r, y = py+uy*v-ux*r; if (frei(x, y, k)) { setze(x, y, k); return; } } }
    if (frei(s.x, s.y, s.kurs)) return; for (let r = 4; r < 45; r += 2.5) for (let i = 0; i < 16; i++) { const k = i/16*2*Math.PI, p = versetzt(r, 0, k), p2 = versetzt(r+2.5, 0, k); if (frei(...p, k) && frei(...p2, k)) { setze(...p2, k); return; } }
  }
