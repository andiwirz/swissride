  /* ---------- Fahrdaten: alles, was das Fahrgefühl bestimmt, an einer Stelle. Gerechnet wird in physik.js ---------- */
  // Beläge. nr: Spalte in «haft», ton: Rollgeräusch, mu: Haftung, gleit: Anteil, der bleibt, wenn das Rad ganz rutscht, spitz: Schlupf bei der höchsten Haftung (1 = Asphalt, auf losem Boden viel mehr: dort lässt es sich leicht quer fahren), nass: Anteil bei Nässe
  const BODEN = {
    asphalt: { nr: 0, ton: 0, mu: 1, gleit: .80, spitz: 1, roll: .011, rau: .0022, nass: .72 },
    kies: { nr: 1, ton: 1, mu: .62, gleit: .92, spitz: 2.1, roll: .026, rau: .013, nass: .94 },
    wiese: { nr: 2, ton: 2, mu: .56, gleit: .88, spitz: 1.8, roll: .058, rau: .020, nass: .72 },
    wasser: { nr: 3, ton: 3, mu: .48, gleit: .95, spitz: 2.2, roll: .20, rau: .030, nass: 1 },
    erde: { nr: 4, ton: 2, mu: .60, gleit: .93, spitz: 2.0, roll: .045, rau: .017, nass: .68 },
    schnee: { nr: 5, ton: 4, mu: .42, gleit: .93, spitz: 2.3, roll: .062, rau: .010, nass: .85 }, // tief, neben der Strasse
    glatt: { nr: 5, ton: 4, mu: .40, gleit: .86, spitz: 1.7, roll: .019, rau: .004, nass: .80 } // festgefahren auf der Strasse
  };
  // Fahrprofile. griff: Haftung überhaupt, tempo/tempo2: wie stark der Seitenhalt mit dem Tempo wächst (Auto/Zweirad, siehe «griff» in FW), gleit: um so viel bleibt mehr Haftung beim Rutschen,
  // tc: Schlupf, ab dem die Traktionskontrolle Gas wegnimmt (1 = Spitze der Haftung), esp: Stärke, winkel: Schwimmwinkel (rad), den es zulässt, drift: dasselbe nach dem Ziehen der Handbremse, gegen: wie weit sich die Räder beim Ausbrechen von selbst in die Fahrtrichtung stellen (Nachlauf),
  // fang: wie weit der Fahrer die Lenkung im Drift aufmacht, statt weiter einzudrehen, rutsch: Einschlag über die Spitze der Vorderreifen hinaus, hilfen: was beim Wählen des Profils eingeschaltet wird. Kamera: weit = Grad mehr Sichtfeld bei 200 km/h
  const PROFILE = {
    arcade: { name: "Arcade", griff: 1.12, tempo: .74, tempo2: 1, gleit: .5, tc: .9, esp: 1, winkel: .09, drift: .50, gegen: 1, fang: .9, rutsch: 0, weit: 11, hilfen: { abs: true, tc: true, esp: true } },
    balanced: { name: "Ausgewogen", griff: 1.06, tempo: .52, tempo2: .8, gleit: .2, tc: 1.6, esp: .6, winkel: .20, drift: .60, gegen: .9, fang: .8, rutsch: .01, weit: 9, hilfen: { abs: true, tc: true, esp: true } },
    simulation: { name: "Simulation", griff: 1, tempo: 0, tempo2: .25, gleit: 0, tc: 1.2, esp: .8, winkel: .13, drift: .70, gegen: .6, fang: .3, rutsch: .03, weit: 6, hilfen: { abs: true, tc: true, esp: false } }
  };
  // Fahrzeuge. m: Masse mit Fahrer (kg), gewicht: Anteil auf der Vorderachse, hs: Höhe des Schwerpunkts (m), kx/ky/kz: Trägheitsradien im Quadrat für Nicken, Wanken, Drehen (m²)
  // haft: Haftung je Belag (Asphalt, Kies, Wiese, Wasser, Erde, Schnee mit Winterreifen), achse: Haftung vorn und hinten im Verhältnis dazu, spitz: Schräglauf bei der höchsten Haftung (rad), roll: Rollwiderstand je Belag, rau: wie viel von Unebenheiten ankommt
  // feder: Federfrequenz vorn und hinten (Hz), zd: Dämpfung (1 = kein Nachschwingen), stabi: Stabilisator vorn und hinten (Anteil der Feder). Vorn mehr = untersteuert eher, hinten mehr = Heck kommt eher
  // kw, nm, dz: [Leerlauf, volles Drehmoment ab, Höchstleistung bei, Höchstdrehzahl], antrieb: Anteil an der Vorderachse (0 Heck, 1 Front), sperre: Sperrdifferenzial 0 bis 1, gang: Tempo je Gang bei Höchstdrehzahl (m/s), schalt: Schaltzeit, zieht: Zugkraft in dieser Zeit, schlepp: Motorbremse (Nm), je: Trägheit des Motors (kg m²; fehlt sie, folgt sie aus nm)
  // cwa: Luftwiderstand mal Fläche (m²), ab: Abtrieb (m²), brems: stärkste Verzögerung der Bremse (m/s²), flink: wie rasch die Lenkung folgt
  // griff: [ab Tempo in m/s, Zunahme je m/s, höchstens]. Mit echter Haftung dreht ein Auto bei 120 nur 15° je Sekunde, mit Tasten fühlt sich das an, als lenke es nicht. Darum hält der Reifen seitlich mit dem Tempo etwas mehr; wie viel, bestimmt das Fahrprofil. Bremsweg und Neigung bleiben echt
  // Nur Zweiräder: a, p, boost (Antrieb durch Treten: m/s², W je kg), neig: grösste Schräglage, wn: wie rasch sie folgt. sanft: höchste Beschleunigung, die der Fahrer zulässt, kurv: höchste Querbeschleunigung (g), die er fährt
  const FW = {
    "Velo": { m: 86, gewicht: .43, hs: 1.02, kx: .46, kz: .42, haft: [.92, .81, .72, 1, .78, .85], spitz: .085, roll: [.6, 1.1, .75, 1, .9, .7], rau: .8, feder: [3.34, 3.34], zd: .55, a: 3.1, p: 4.4, boost: 2.3, sanft: 1.8, cwa: .43, brems: 5.1, neig: .56, wn: 7.5, griff: [5, .055, .7] },
    "E-Bike": { m: 106, gewicht: .41, hs: 1.05, kx: .48, kz: .44, haft: [.95, .84, .76, 1, .8, .88], spitz: .085, roll: [.65, 1.0, .65, 1, .85, .65], rau: .7, feder: [3.02, 3.02], zd: .55, a: 3.2, p: 3.1, boost: 2.2, motor: 7.5, bis: [11.8, 14.2], sanft: 2.5, cwa: .48, brems: 6.0, neig: .58, wn: 7.2, griff: [5, .055, .8] }, // motor: Hilfe in W je kg, lässt zwischen den beiden Tempi (m/s) nach
    "Töff": { m: 285, gewicht: .50, hs: .62, kx: .56, kz: .52, haft: [1.08, .92, .86, 1, .9, .88], spitz: .08, roll: [1.2, 1.1, 1, 1, 1, 1], rau: 1, feder: [1.75, 1.75], zd: .55, kw: 130, nm: 135, dz: [1300, 5500, 9000, 10200], antrieb: 0, sperre: 1, schlepp: 9, je: .012, cwa: .46, brems: 10.6, neig: .82, wn: 6.6, griff: [8, .036, 1.1], gang: [26, 36.5, 46.5, 56, 65, 74], leer: .125, schalt: .09, zieht: .35 },
    "Auto": { m: 1440, gewicht: .50, hs: .47, kx: 1.85, ky: .52, kz: 2.0, haft: [1.05, .95, .85, 1, .9, 1], achse: [1, 1.05], spitz: .135, roll: [1, 1, 1, 1, 1, 1], rau: .9, feder: [1.60, 1.75], zd: .50, stabi: [.30, .12], kw: 258, nm: 420, dz: [900, 2200, 6200, 7400], antrieb: 0, sperre: .55, schlepp: 42, cwa: .64, ab: .25, brems: 12.5, flink: 1.15, griff: [8, .036, 1.1], gang: [18, 28.5, 39.5, 51, 62, 73], leer: .125, schalt: .10, zieht: .4 },
    "Traktor": { m: 5200, gewicht: .42, hs: 1.12, kx: 1.65, ky: .78, kz: 1.5, haft: [.82, 1.25, 1.45, 1.5, 1.35, 1.0], spitz: .19, roll: [1.6, .9, .50, .5, .6, .6], rau: .75, feder: [1.99, 1.99], zd: .24, stabi: [.2, 0], kw: 121, nm: 700, dz: [750, 1100, 1900, 2350], antrieb: .35, sperre: .6, schlepp: 60, teil: .92, ruck: 2.6, sanft: 2.1, kurv: .56, cwa: 4.6, brems: 5.2, flink: .8, griff: [5, .045, .35], gang: [2.8, 4.6, 6.8, 9.4, 12.0, 14.4], leer: .36, schalt: .26, zieht: .75 }
  };
  // Automodelle bringen ihre Werte selbst mit («fahr» in modelle/eigenautos.mjs und autos.mjs). Was fehlt, gilt vom eingebauten Auto. los: Reifen für losen Boden (1 = Strassenreifen)
  const autoWerk = { ...FW.Auto }, autoFahrwerk = a => { for (const k in FW.Auto) delete FW.Auto[k]; Object.assign(FW.Auto, autoWerk); const d = a?.fahr; if (!d) return; const L = a.form.L/2.93; Object.assign(FW.Auto, d, { haft: [d.haft, .95*(d.los ?? 1), .85*(d.los ?? 1), 1, .9*(d.los ?? 1), .5+.5*(d.los ?? 1)], kx: +(autoWerk.kx*L**1.6).toFixed(2), kz: +(autoWerk.kz*L**1.6).toFixed(2), leer: d.gang.length > 1 ? +(d.dz[0]/d.dz[3]).toFixed(3) : .05 }); };
  let profil = PROFILE.balanced, nass = false, schneeBelag = null; // schneeBelag(Belag, auf der Strasse?): was dort bei Schnee gilt, sonst null (wetter.js)
  const hilfen = { ...profil.hilfen }; // eingeschaltet in den Einstellungen
