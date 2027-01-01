// node modelle/ortsbilder.mjs   schreibt modelle/ortsbilder.json: bekannte Ortsbilder in ihren echten Farben, von Hand nach Fotos eingetragen. Nur öffentliche Sehenswürdigkeiten, nie Wohnhäuser von Bekannten und nie Adressen
// Je Gebäude: [Breite, Länge, Angaben, [[Kurs, Angaben], ...]]. Die Angaben gelten rundum, jene mit Kurs (Himmelsrichtung, in die die Wand schaut, ±50 Grad) ersetzen sie auf dieser Seite. Angaben wie bei farben in eigenhaus.js, dazu
//   stock Stockwerke bis zur Traufe   bis so viele davon in der Farbe sockel   riegel Farbe der Balken (Riegelbau)   stein sockel aus Bruchstein   bogen Bogengang im Erdgeschoss   zacken Läden mit Zackenmuster   wenig nur halb so viele Fenster   malerei weisse Zierden   schindel Wand aus Schindeln   ort (immer 1) Wand bis zum Boden ohne grauen Sockel
// Farben so eintragen, wie sie auf dem Foto sind: matt rechnet zurück, dass die Bildabstimmung im Spiel (bunt und kurve im Shader) sie kräftiger macht
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const matt = h => { const hell = c => c[0]*.3+c[1]*.59+c[2]*.11, auf = v => { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const g = (a+b)/2; if (g*.72+.28*g*g*(3-2*g) < v) a = g; else b = g; } return a <= .04045 ? a/12.92 : ((a+.055)/1.055)**2.4; }, z = [1, 3, 5].map(i => parseInt(h.slice(i, i+2), 16)/255), g = z.map(v => v**2.2), c = z.map(auf), l = hell(c), m = c.map(v => Math.max(0, l+(v-l)/1.16)), k = hell(g)/Math.max(hell(m), 1e-4); return "#"+m.map(v => Math.round(255*Math.min(1, v*k)**(1/2.2)).toString(16).padStart(2, "0")).join(""); };
const QUER = 7, SENK = 3, holz = (wand, mehr) => ({ typ: 1, saat: QUER, wand, ...mehr }), putz = (wand, mehr) => ({ typ: 0, saat: 1, wand, ...mehr }), ohne = { laeden: false, rahmen: "#e6e3da" }, GASSE = 318, WEISS = "#e6e3da"; // saat: QUER liegende Balken, SENK stehende Bretter, beide ohne Balkon

/* Städtli Werdenberg. Nach freien Fotos auf Wikimedia Commons (Shesmax, CC BY-SA 3.0, und Friedrich Böhringer, CC BY-SA 2.5), nur angesehen. Die Zeile am See von Südwest nach Nordost, zur Gasse hin sehen die meisten anders aus */
const gasse = (tief, f) => [[GASSE, { ...f, tief }]], stein = { typ: 8, wand: "#8f8878", sockel: "#8f8878", stein: 1, bis: 7 }; // tief: so viele m liegt der Boden auf dieser Seite unter der Höhe, die die Daten für das Gebäude nennen (Gasse am Hang, Seeseite tiefer)
const A = holz("#4b3128", { schindel: 1, rahmen: "#55806e", sockel: WEISS, stock: 4 }), B = holz("#4e3328", { schindel: 1, rahmen: "#6f9d8c", sockel: "#dedad0", stock: 4 }), C = holz("#94664a", { schindel: 1, rahmen: "#4b342b", sockel: WEISS, stock: 4 }), D = holz("#4b332b", { schindel: 1, rahmen: "#a8475a", sockel: WEISS, stock: 4 });
const WERDENBERG = [
  [47.1677527, 9.4626749, { ...A, tief: 1.2 }, gasse(-1.4, { ...A, stock: 3 })],
  [47.1678196, 9.4627389, { ...B, tief: 1.4, traufe: 7.4 }, gasse(-1.4, { ...B, stock: 3, traufe: 7.4 })],
  [47.1678816, 9.4627754, { ...C, tief: 1.2 }, gasse(-1.4, { ...C, stock: 3 })],
  [47.1679231, 9.4628139, { ...D, bis: 2, tief: 1.2 }, gasse(-1.4, { ...D, stock: 3 })],
  [47.1679621, 9.4628623, holz("#503830", { schindel: 1, rahmen: "#9a8280", sockel: WEISS, stock: 4, bis: 2, tief: 1.3 }), gasse(-1.4, holz("#503830", { schindel: 1, ...ohne, sockel: WEISS, stock: 3 }))],
  [47.1680139, 9.4629096, holz("#a08160", { rahmen: "#ac3647", sockel: WEISS, stock: 4, bis: 2, tief: 1 }), gasse(-1.3, holz("#61402f", { schindel: 1, rahmen: "#5d444a", sockel: WEISS, stock: 3 }))],
  [47.168048, 9.4629693, holz("#45312a", { ...ohne, sockel: "#a39c8c", stein: 1, stock: 4, bis: 2, tief: 1 }), gasse(-1.3, holz("#7f2f2a", { ...ohne, sockel: "#e9e6de", stock: 3 }))],
  [47.1680924, 9.4630306, holz("#7f5f49", { schindel: 1, rahmen: "#79a592", sockel: "#b9ad9a", stock: 4, tief: .8 }), gasse(-1.1, holz("#80593f", { schindel: 1, ...ohne, sockel: WEISS, stock: 3 }))],
  [47.1681287, 9.4631295, holz("#563a2e", { rahmen: "#6b6a68", sockel: "#eeebe3", stock: 3, bis: 2, tief: .9 }), gasse(-.8, putz("#eeeae0", { ...ohne, riegel: "#5b2822", bogen: 1, sockel: "#eeebe3", stock: 3 }))],
  [47.1681691, 9.4632308, holz("#4e352b", { rahmen: "#a8403b", sockel: "#eae6dc", stock: 4, bis: 3, tief: .8 }), gasse(-.7, holz("#625d59", { saat: SENK, laeden: false, rahmen: "#98a09b", sockel: "#8b8378", stock: 3 }))],
  [47.1682022, 9.4633125, putz("#d8d2c6", { rahmen: "#93403a", zacken: 1, stock: 3, tief: .4 }), gasse(-.5, holz("#493830", { ...ohne, sockel: "#3b332d", stock: 3 }))],
  [47.1682306, 9.4634459, putz("#ebe7dd", { rahmen: "#1d1c1c", zacken: 1, stock: 3, traufe: 8, tief: .3 })],
  // Bergseite der Gasse
  [47.1676974, 9.4622444, putz(WEISS, { rahmen: "#5b4436", tief: 1 })],
  [47.1675584, 9.4624001, holz("#4b3c32", { saat: SENK, ...ohne, sockel: "#dad5c8", stock: 3, tief: .9 })],
  [47.1676251, 9.4623478, holz("#54463b", { saat: SENK, ...ohne, sockel: "#eeebe3", stock: 3, bis: 2 }), [[50, holz("#7a523f", { schindel: 1, ...ohne, stock: 3, sockel: "#7a523f", tief: 1 })]]],
  [47.1675413, 9.4625338, holz("#6f2a25", { malerei: 1, ...ohne, sockel: "#eae5d9", stock: 3, traufe: 5.8, tief: 1.2 })], // Schlangenhaus
  [47.1678577, 9.4624754, holz("#6c3c2f", { schindel: 1, rahmen: "#b08a5c", sockel: "#dcd3c0", stock: 3, tief: 2.7 })],
  [47.1679227, 9.4625619, holz("#80543c", { ...ohne, sockel: "#cdbfa8", stock: 3, tief: 2.8 })],
  [47.1680161, 9.4626944, holz("#957050", { saat: SENK, ...ohne, sockel: WEISS, stock: 3, traufe: 4.7, tief: 3.1 })],
  [47.1680785, 9.4627461, holz("#6d5a49", { laeden: false, rahmen: "#a9aca6", sockel: WEISS, stock: 3, tief: 2.6 })],
  [47.1682376, 9.46287, putz("#eeeae0", { ...ohne, riegel: "#40332b", bogen: 1, sockel: "#eeebe3", stock: 3, traufe: 4.9, tief: 3.1 })], // Montaschinerhaus
  [47.1682906, 9.4628912, putz("#eeeae0", { ...ohne, riegel: "#40332b", bogen: 1, sockel: "#eeebe3", stock: 3, traufe: 4.9, tief: 3.1 })],
  [47.1683404, 9.4629609, holz("#5a3f37", { malerei: 1, ...ohne, stock: 3, sockel: "#4a352e", tief: 2.4 })],
  [47.1683648, 9.4631861, holz("#86382d", { malerei: 1, ...ohne, sockel: "#eae6dc", stock: 3, traufe: 6.5, tief: .9 })],
  [47.1684324, 9.463125, holz("#7a3b2e", { malerei: 1, ...ohne, sockel: "#e6e1d6", stock: 3, tief: 1.2 })],
  [47.1683978, 9.463325, putz("#e8dcc2", { rahmen: "#9ba69f", stock: 2, tief: 1.8 })],
  // Schloss mit Ringmauer und Nebengebäuden
  [47.1684851, 9.461622, putz("#ece8dd", { laeden: false, rahmen: "#4a3d36", wenig: 1, stock: 5 })], [47.1682386, 9.4617815, stein], [47.1687597, 9.4619128, stein], [47.1684351, 9.4619264, stein], [47.1683003, 9.4615195, putz("#e6e1d5", { ...ohne, rahmen: "#4a3d36", wenig: 1 })], [47.1682313, 9.4616306, putz("#9a9484", { ...ohne, rahmen: "#4a3d36", sockel: "#8f8878", stein: 1, bis: 7, wenig: 1 })],
  [47.168046, 9.4599599, holz("#5d4030", { ...ohne, sockel: "#eae7df", stock: 3, bis: 2, tief: 1.3 })],
  [47.1682342, 9.4611015, holz("#51453b", { saat: SENK, ...ohne, sockel: "#51453b" })],
  [47.1681834, 9.4621649, putz("#e6e0d2", { laeden: false, rahmen: "#6b4a3c", tief: 1 })]
];
const FARBEN = ["wand", "sockel", "rahmen", "riegel", "tuer"], um = a => Object.fromEntries(Object.entries(a).map(([k, v]) => [k, FARBEN.includes(k) ? matt(v) : v]));
const aus = WERDENBERG.map(([lat, lon, a, L]) => ({ lat, lon, passt: 2, ort: 1, ...um(a), ...(L ? { seiten: L.map(([kurs, b]) => ({ kurs, ort: 1, ...um(b) })) } : {}) }));
const ZIEL = path.join(path.dirname(fileURLToPath(import.meta.url)), "ortsbilder.json"); fs.writeFileSync(ZIEL, "[\n"+aus.map(d => JSON.stringify(d)).join(",\n")+"\n]\n"); console.log(aus.length, "Gebäude,", fs.statSync(ZIEL).size, "Byte");
