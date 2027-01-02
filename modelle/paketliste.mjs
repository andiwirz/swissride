// Tabelle der 33 Autos aus den zwei Paketen: gelesen von paketautos.mjs, innenneu.mjs, parkautos.mjs und den Tests. Hier stehen nur eigene Angaben (Namen, Farben, Fahrwerte), nichts aus den Modellen
//   soll: Sekunden 0-100, passend zur Bauart gewählt. hoch: man sitzt hoch. frei: CC0, darf in die öffentliche Datei
const gaenge = (n, g1, g2) => Array.from({ length: n }, (_, i) => +(g1+(g2-g1)*(i/(n-1))**1.08).toFixed(1));
const ART = {
  super:  { gewicht: .43, hs: .42, haft: 1.24, achse: [1, 1.1], spitz: .115, feder: [2.2, 2.4], zd: .6, stabi: [.35, .15], sperre: .6, schlepp: 48, schalt: .05, cwa: .68, ab: 1.2, brems: 14, flink: 1.4 },
  sport:  { gewicht: .52, hs: .45, haft: 1.12, achse: [1, 1.06], spitz: .125, feder: [1.8, 1.95], zd: .55, stabi: [.33, .18], sperre: .5, schlepp: 42, schalt: .08, cwa: .64, ab: .5, brems: 13, flink: 1.25 },
  rallye: { gewicht: .57, hs: .48, haft: 1.1, achse: [1, 1.03], spitz: .13, feder: [1.7, 1.8], zd: .52, stabi: [.3, .24], sperre: .5, schlepp: 42, schalt: .09, cwa: .7, ab: .5, brems: 13, flink: 1.25 },
  wagen:  { gewicht: .55, hs: .5, haft: 1.02, achse: [1, 1.01], spitz: .145, feder: [1.45, 1.55], zd: .47, stabi: [.3, .22], sperre: .2, schlepp: 38, schalt: .11, cwa: .64, ab: 0, brems: 12.2, flink: 1.05 },
  klein:  { gewicht: .61, hs: .52, haft: .98, achse: [1, 1], spitz: .15, feder: [1.4, 1.5], zd: .44, stabi: [.27, .3], sperre: .05, schlepp: 30, schalt: .14, cwa: .64, ab: 0, brems: 11.8, flink: 1.05 },
  alt:    { gewicht: .54, hs: .5, haft: .94, achse: [1, 1], spitz: .165, feder: [1.2, 1.3], zd: .4, stabi: [.28, .16], sperre: .1, schlepp: 36, schalt: .2, cwa: .78, ab: 0, brems: 10.8, flink: .95 },
  hoch:   { gewicht: .55, hs: .68, haft: .96, los: 1.15, achse: [1, 1], spitz: .165, feder: [1.25, 1.35], zd: .42, stabi: [.32, .22], sperre: .3, schlepp: 42, schalt: .14, cwa: .86, ab: 0, brems: 11.5, flink: .85 },
  pritsche: { gewicht: .56, hs: .74, haft: .9, los: 1.2, achse: [1, 1], spitz: .18, feder: [1.15, 1.25], zd: .4, stabi: [.28, .12], sperre: .45, schlepp: 46, schalt: .16, cwa: 1, ab: 0, brems: 10.8, flink: .76 } };
const fahr = (art, kmh, m, kw, nm, antrieb, dz, n, g1, mehr = {}) => ({ vmax: +(kmh/3.6).toFixed(1), m, ...ART[art], kw, nm, dz, antrieb, gang: gaenge(n, g1, kmh/3.6*1.06), ...mehr });
const B = [800, 1800, 5500, 6500], D = [780, 1500, 3800, 4800], HD = [950, 3000, 7800, 8600], S8 = [800, 2500, 5600, 6400], E = [0, 0, 11000, 16000], strom = { schlepp: 100, je: .05, schalt: 0 };
const c = (id, name, klang, datei, lack, soll, fahr, mehr = {}) => ({ id, name, klang, paket: "polyy", datei: datei+".glb", lack, soll, fahr, ...mehr }), k = (id, name, klang, datei, lack, soll, fahr, mehr) => c(id, name, klang, datei, lack, soll, fahr, { paket: "circuit", ...mehr });
export const PAKET = [
  c("amber", "Amber V12", "V12", "Amber V12", ["#f8680a", .15], 3.1, fahr("super", 335, 1560, 515, 690, 0, HD, 7, 21)),
  c("atlantic", "Atlantic Estate", "R6T", "Atlantic Estate", ["#136062", .35], 6.3, fahr("wagen", 235, 1880, 182, 415, .5, B, 7, 13.5, { hs: .6 })),
  c("azure", "Azure Rally", "B4T", "Azure Rally", ["#0c50b6", .25], 4.7, fahr("rallye", 255, 1480, 225, 410, .45, B, 6, 16)),
  c("cherry", "Cherry Comet", "R3", "Cherry Comet", ["#b80c33", .05], 9.8, fahr("klein", 180, 1040, 69, 150, 1, B, 5, 13.5), { paketdach: 1 }),
  c("citrine", "Citrine Sprint", "R4T", "Citrine Sprint", ["#e8aa04", .05], 5.9, fahr("klein", 250, 1350, 195, 370, 1, B, 6, 16, { haft: 1.06, feder: [1.65, 1.75], flink: 1.2, sperre: .35 }), { frei: 1 }),
  c("cobalt", "Cobalt Ranch", "V8", "Cobalt Ranch", ["#214a8a", .1], 9.6, fahr("pritsche", 175, 1850, 122, 345, 0, S8, 4, 15), { hoch: 1, pritsche: 1, zurueck: .42 }),
  c("copper", "Copper Ridge", "V6T", "Copper Ridge", ["#b8521b", .2], 7.6, fahr("hoch", 185, 2080, 168, 395, .45, B, 7, 12, { hs: .76, cwa: 1.05 }), { hoch: 1, lauf: false, frei: 1, zurueck: .54 }),
  c("coral", "Coral Riviera", "R6", "Coral Riviera", ["#d84434", .1], 8.9, fahr("alt", 200, 1240, 97, 190, 0, B, 4, 18.5)),
  c("garnet", "Garnet GT", "V8T", "Garnet GT", ["#9c0b1c", .3], 3.7, fahr("sport", 315, 1690, 430, 700, 0, B, 8, 21, { gewicht: .47, haft: 1.18, achse: [1, 1.12] }), { frei: 1 }),
  c("glacier", "Glacier Touring", "V8T", "Glacier Touring", ["#2a68b2", .35], 3.9, fahr("wagen", 285, 2020, 372, 675, .45, B, 8, 15, { haft: 1.1, feder: [1.75, 1.85], flink: 1.12, brems: 13 })),
  c("graphite", "Graphite Pursuit", "V8", "Graphite Pursuit", ["#333b43", .5], 4.4, fahr("sport", 275, 1800, 345, 600, 0, S8, 6, 18, { haft: 1.06 }), { stufen: [1, .86, .76] }),
  c("indigo", "Indigo Regent", "V12", "Indigo Regent", ["#242450", .45], 4.9, fahr("wagen", 250, 2340, 317, 635, .2, B, 8, 14.5, { feder: [1.2, 1.3], flink: .92 })),
  c("juniper", "Juniper Scout", "R4D", "Juniper Scout", ["#50602f", .15], 9.3, fahr("hoch", 190, 1780, 116, 335, .5, D, 7, 11), { hoch: 1 }),
  c("kestrel", "Kestrel RS", "B6", "Kestrel RS", ["#78c41a", .1], 3.1, fahr("super", 312, 1450, 390, 490, 0, HD, 7, 20, { gewicht: .39, achse: [1, 1.14], stabi: [.4, .1] }), { flaeche: [[-1, -3, -1.62, 0, 1.2, 0, .44]] }),
  c("malachite", "Malachite Fastback", "B6", "Malachite Fastback", ["#0c5a42", .3], 7.4, fahr("alt", 210, 1080, 108, 190, 0, [900, 2600, 6400, 7200], 5, 18, { gewicht: .42, achse: [1, 1.14], stabi: [.4, .1] })),
  c("marina", "Marina Club", "R4", "Marina Club", ["#0698ab", .2], 7.8, fahr("sport", 215, 1060, 94, 175, 0, [850, 3000, 6900, 7500], 6, 19, { haft: 1.02, feder: [1.5, 1.6], cwa: .62, ab: 0 })),
  c("orchid", "Orchid Aero", "V8T", "Orchid Aero", ["#601f72", .4], 3.6, fahr("sport", 320, 1710, 455, 750, 0, B, 8, 21, { gewicht: .46, haft: 1.2, achse: [1, 1.12] })),
  c("pearl", "Pearl Current", "E", "Pearl Current", ["#dde6ec", .1], 4.3, fahr("wagen", 225, 1950, 300, 640, .4, E, 1, 64, { gang: [62.5], akku: 82, gewicht: .49, hs: .42, haft: 1.05, achse: [1, 1.07], stabi: [.35, .14], cwa: .54, ...strom }), { flaeche: [[1, -3, -1.5, 0, .9, .80, 1.15], [1, -3, -1.5, .3, 1.2, .30, .60]] }),
  c("porcelain", "Porcelain Belle", "V8", "Porcelain Belle", ["#e8e5cc", .02], 10.2, fahr("alt", 175, 1820, 110, 290, 0, S8, 4, 15.5, { feder: [1.05, 1.15], flink: .8 })),
  c("redwood", "Redwood Hauler", "V8", "Redwood Hauler", ["#8e291b", .25], 7.4, fahr("pritsche", 180, 2380, 205, 400, .4, S8, 8, 11.5), { hoch: 1, lauf: false, pritsche: 1, flaeche: [[-1, -4, -2.24, 0, 1.3, 0, .90]] }),
  c("saffron", "Saffron Eight", "V8", "Saffron Eight", ["#e0720c", .1], 6.3, fahr("alt", 215, 1640, 203, 465, 0, S8, 4, 18, { haft: 1 })),
  c("sand", "Sand Voyager", "R4D", "Sand Voyager", ["#b8a180", .3], 10.6, fahr("hoch", 185, 2120, 128, 365, 1, D, 7, 11, { sperre: 0, cwa: .9 }), { hoch: 1 }),
  c("silver", "Silver Vector", "V12", "Silver Vector", ["#a0a8b0", .6], 4.8, fahr("super", 295, 1490, 283, 385, 0, HD, 5, 28, { haft: 1.08, ab: .6 }), { rad: .97, lauf: { oben: 1, luft: .03 } }),
  c("slate", "Slate Summit", "V8T", "Slate Summit", ["#525d67", .4], 5.1, fahr("hoch", 245, 2420, 305, 595, .45, B, 8, 14, { haft: 1.02, feder: [1.4, 1.5], brems: 12.4 }), { hoch: 1, lauf: { breit: .17 } }),
  c("solar", "Solar Apex", "V12", "Solar Apex", ["#df2f06", .2], 2.7, fahr("super", 350, 1430, 514, 625, .15, HD, 7, 22, { haft: 1.34, ab: 1.6 }), { kuppel: 1 }),
  k("bernina", "Bernina", "V10", "Aduo", ["#7c4a22", .35], 3.3, fahr("super", 325, 1560, 407, 505, .3, HD, 7, 20), { laenge: 4.43, breite: 1.95, hoehe: 1.20, licht: [["kunst", 0, 1.2, .75, 1.3, .6, 1.2, "licht"]] }),
  k("eiger", "Eiger", "R6", "BTW", ["#b01410", .05], 5.4, fahr("sport", 262, 1300, 188, 305, 0, [900, 3200, 6500, 7200], 5, 20), { laenge: 4.40, breite: 1.86, hoehe: 1.16, licht: [["lack", -3, -1.4, 0, 1, .84, 1.4]], lampen: [["licht", 1, .62, .44, .15, .036]] }),
  k("saentis", "Säntis", "B6", "Borshe_911", ["#3a6ea5", .25], 3.7, fahr("sport", 300, 1400, 330, 440, 0, HD, 7, 20, { gewicht: .39, haft: 1.2, achse: [1, 1.14], stabi: [.4, .1] }), { laenge: 4.46, breite: 1.90, hoehe: 1.30, zurueck: .46, licht: [["licht", 1.7, 2.1, .4, .75, .5, .8, "spiegel"], ["ruecklicht", -2.3, -1.8, 0, .8, .4, .65, "spiegel"], ["kunst", -2.3, 2.4, 0, .25, .15, .5, "alu"]] }),
  k("pilatus", "Pilatus", "V8T", "Fehhahi", ["#b81414", .05], 4.1, fahr("super", 318, 1240, 345, 560, 0, B, 5, 25, { haft: 1.1, ab: .7 }), { laenge: 4.36, breite: 1.96, hoehe: 1.13, licht: [["rotkunst", -2.2, -1.9, 0, .9, .45, .85, "ruecklicht"]], lampen: [["licht", 1, .79, .27, .085, .038], ["ruecklicht", -1, .715, .65, .07, .07, 1], ["ruecklicht", -1, .515, .65, .07, .07, 1]] }),
  k("titlis", "Titlis", "R4", "Fernedenz", ["#e6e6e3", .05], 5.7, fahr("sport", 245, 1200, 173, 245, 0, [900, 4200, 7400, 8200], 5, 22), { laenge: 4.44, breite: 1.76, hoehe: 1.34, licht: [["alu", -2.4, -1.9, .3, .8, .6, .75, "licht"]] }),
  k("rigi", "Rigi", "V10", "Massalini", ["#e0b416", .1], 3.3, fahr("super", 325, 1480, 380, 490, .3, HD, 7, 20), { laenge: 4.46, breite: 1.93, hoehe: 1.17, lampen: [["licht", 1, .66, .36, .09, .025], ["ruecklicht", -1, .58, .62, .13, .025]] }),
  k("calanda", "Calanda", "B4T", "Sunaru_Arteza", ["#1c4f9e", .25], 5.2, fahr("rallye", 245, 1470, 193, 360, .48, B, 6, 15), { laenge: 4.42, breite: 1.79, hoehe: 1.47 }),
  k("mythen", "Mythen", "V8", "Tort Mustang", ["#1d4a2c", .3], 6.2, fahr("alt", 222, 1500, 188, 415, 0, S8, 4, 18, { haft: 1.02 }), { laenge: 4.68, breite: 1.83, hoehe: 1.30, zurueck: .46, lampen: [["licht", 1, .70, .71, .072, .072, 1], ["ruecklicht", -1, .50, .805, .20, .042]] }),
];
/* Häufigkeit im Verkehr und auf Parkplätzen */
export const MENGE = { atlantic: 2.4, citrine: 2.6, cherry: 1.6, glacier: 1.6, slate: 1.4, sand: 2, pearl: 2, juniper: 1.6, calanda: .8, azure: .6, copper: .5, marina: .4, saentis: .3, indigo: .2, cobalt: .25, redwood: .3, graphite: .3, garnet: .25, orchid: .2, eiger: .2, titlis: .15, mythen: .15, kestrel: .12, saffron: .1, malachite: .08, coral: .08, porcelain: .08, bernina: .08, amber: .06, rigi: .06, silver: .04, pilatus: .04, solar: .04 };
/* Ordner der fertigen Autos: CC0 in modelle/frei (im Repo), die übrigen in modelle/privat (nur lokal) */
export const ordner = id => PAKET.find(c => c.id === id)?.frei ? "frei" : "privat";
/* Vordertür: [vordere Fuge, hintere Fuge, Unterkante] in Metern, grob an der Seitenansicht abgelesen. tuerUmriss in paketautos.mjs sucht dort die gezeichneten Fugen und das Fenster */
export const TUERP = { amber: [.86, -.46, .22], atlantic: [.97, -.05, .42], azure: [.81, -.14, .27], cherry: [.78, -.41, .30], citrine: [.70, -.25, .31], cobalt: [.97, .15, .50, .05], copper: [.49, -.55, .62], coral: [.02, -.63, .32], garnet: [.64, -.67, .28], glacier: [.93, -.16, .21], graphite: [.62, -.56, .28], indigo: [.87, -.06, .31], kestrel: [1.09, -.20, .24], malachite: [.39, -.78, .32], marina: [.48, -.58, .27], orchid: [.73, -.72, .24], pearl: [.94, -.12, .31], porcelain: [.47, -.42, .41], redwood: [1.39, .51, .59], saffron: [.45, -.62, .34], silver: [.84, -.16, .26], slate: [.98, -.03, .50], juniper: [.94, -.03, .49],
  /* ohne gezeichnete Fugen oder zu verwinkelt: Umriss von Hand, Türblatt und Fenster als [x, z] */
  sand: [[[.165,1.17],[1.42,1.17],[1.44,1.02],[1.20,.41],[1.16,.345],[.25,.345],[.215,.40]], [[.165,1.715],[.38,1.72],[.94,1.43],[1.34,1.17],[.165,1.17]]],
  solar: [[[-.185,.80],[.92,.75],[.945,.62],[.91,.27],[.87,.245],[-.07,.245],[-.12,.30]], [[-.175,1.06],[.42,1.07],[.72,.97],[.92,.78],[-.185,.80]]],
  bernina: [[[-.18,.785],[.93,.755],[.98,.65],[.93,.22],[-.10,.22],[-.20,.5]], [[-.18,1.04],[.49,1.04],[.72,.95],[.95,.76],[-.18,.785]]],
  eiger: [[[-.16,.775],[.80,.755],[.86,.68],[.84,.2],[-.16,.2]], [[-.20,1.085],[.39,1.09],[.80,.76],[-.16,.775]]],
  saentis: [[[-.50,.885],[.42,.88],[.48,.78],[.45,.32],[-.36,.32],[-.52,.60]], [[-.585,1.155],[.08,1.195],[.24,1.10],[.42,.88],[-.50,.885]]],
  pilatus: [[[-.27,.785],[.86,.74],[.90,.62],[.86,.2],[-.24,.2]], [[-.31,1.065],[.33,1.11],[.50,1.03],[.86,.745],[-.27,.785]]],
  titlis: [[[-.245,.885],[.66,.875],[.72,.80],[.70,.25],[-.18,.25]], [[-.275,1.28],[.24,1.28],[.66,.875],[-.245,.885]]],
  rigi: [[[-.36,.84],[1.05,.79],[1.10,.68],[1.02,.24],[-.14,.24],[-.36,.72]], [[-.10,1.10],[.62,1.105],[.80,1.02],[1.05,.80],[-.36,.84]]],
  calanda: [[[-.15,1.02],[.74,.985],[.82,.88],[.80,.28],[-.11,.28]], [[-.195,1.395],[.05,1.385],[.28,1.32],[.70,1.0],[-.15,1.02]]],
  mythen: [[[-.69,.935],[.57,.925],[.62,.85],[.60,.35],[-.60,.35]], [[-.725,1.17],[-.31,1.265],[.24,1.25],[.57,.925],[-.69,.935]]] };
