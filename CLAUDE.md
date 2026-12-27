# Swissride

Die ganze Schweiz in 3D im Browser befahren: Velo, Töff, Auto, Traktor, Drohne. Alles kommt live von swisstopo, es gibt keinen eigenen Server. Das Ergebnis ist **eine einzige HTML-Datei**, die Andi per Doppelklick in Chrome oder Edge öffnet.

Sprache: Oberfläche, Kommentare und Bezeichner im Code sind Deutsch (Schweizer Schreibweise, ss statt ß). Antworten an Andi auf Deutsch, per Du, kurz.

## Befehle

```
npm install              einmalig (nur playwright-core für die Tests)
npm run bauen            setzt quelle/ + modelle/ zu dist/swissride.html zusammen
npm test                 baut und prüft in echtem Chrome mit echten Daten, Bilder in tests/bilder
npm test -- --kurz       nur Start, Klang, Velo
npm test -- --baeume     prüft die lokale Variante mit Baum- und Graspaket
node modelle/baeume.mjs <Ordner>   wandelt das entpackte Baumpaket um (nur nötig, wenn modelle/privat/ fehlt)
node modelle/gras.mjs <Grass.fbx>  dasselbe für das Graspaket
npm run klang            rechnet alle Geräusche als WAV nach tests/ton (zum Anhören)
```

Name, Untertitel, Heimatort und Dateiname stehen in `einstellungen.json`. Nach jeder Änderung bauen, nie `dist/` von Hand ändern.

## Aufbau

| Datei | Inhalt |
|---|---|
| `bau.mjs` | Bau-Skript. Ersetzt `/*PHYSIK*/`, `/*FAHRZEUG*/`, `/*NETZ*/`, `/*SUCHE*/` in `haupt.js` und prüft die Syntax |
| `quelle/rahmen.html` | HTML und CSS, Startmenü, Einstellungen |
| `quelle/kopfteil.js` | Adressen der Dienste, Sprungziele `ORTE`, Ladeanzeige |
| `quelle/haupt.js` | Hauptprogramm: WebGPU, Luftbild, Gelände, 3D-Kacheln, Kamera, Bildaufbau, Qualität, Ton-Anbindung |
| `quelle/natur.js` | Baummodelle, Hausstile (`hausstil`), Fahrzeugliste `FAHRZEUGE` (Masse, Kamera, Höchsttempo) |
| `quelle/physik.js` | Untergrund, Fahrwerk `FW`, Getriebe, Haftung, Federung (`schritt`) |
| `quelle/fahrzeug.js` | Modelle auspacken, bewegliche Teile (`haltung`): Räder, Lenkung, Beine |
| `quelle/netz.js` | Strassen und Gewässer aus Vektorkacheln, Abstandskarten, Brückengeländer |
| `quelle/suche.js` | Adresssuche, Startmenü, Startplatz auf der Strasse |
| `quelle/klang.js` | Klangerzeugung im AudioWorklet |
| `quelle/arbeiter.js` | Web Worker: lädt und entpackt Bilder, Gelände, Häuser, Bäume, Vektorkacheln; misst Strassenbreiten |
| `quelle/shader.wgsl` | alle Hauptshader (Boden, Strasse, Wasser, Haus, Baum, Gras, Fahrzeug, Glas, Himmel) |
| `quelle/rechnen.wgsl` | Compute: Bäume und Gras auswählen |
| `quelle/wege.wgsl` | Strassen und Bäche als Abstandskarte von oben zeichnen |
| `modelle/` | Fahrzeugmodelle, siehe unten |
| `modelle/baeume.mjs` | wandelt das Laubbaum-Paket um nach `modelle/privat/` (nur lokal, siehe «Bäume und Wiesen») |
| `modelle/gras.mjs` | dasselbe für das Graspaket: 256 Halmformen und eine kachelbare Aufsicht |
| `modelle/bild.mjs` | gemeinsame Bildhelfer der beiden |

`haupt.js` ist eine grosse `async function start()`. Die eingesetzten Dateien teilen sich deren Variablen. **Reihenfolge beachten:** `const`/`let` aus einem späteren Teil sind beim Start eines früheren noch nicht da (führte schon zu «Cannot access … before initialization»).

## Koordinaten

- Lokal in Metern: x Ost, y Nord, z Höhe (ellipsoidisch, nicht ü. M.), um den Ursprung `ort`. Umrechnen mit `zuXY(lat, lon)` und `zuGrad(x, y)`. Springt man über 14 km weit, setzt `neuerNullpunkt` alles neu auf.
- Kurs in Radiant, 0 = Nord, im Uhrzeigersinn. `versetzt(vor, links)` rechnet vom Fahrzeug aus.
- Fahrzeugraum: x vorn, y links, z oben. `nick` positiv = Nase hoch, `roll` positiv = linke Seite hoch. (Ein Vorzeichenfehler hier liess das Auto gegen den Hang kippen.)
- Auf der Grafikkarte ist alles relativ zur Kamera, Tiefe umgekehrt (1 nah, 0 fern).

## Datenquellen (alle ohne Schlüssel, CORS offen)

- Gelände: `3d.geo.admin.ch/ch.swisstopo.terrain.3d/v1` (quantized mesh, bis Stufe 18). Fehlende Kacheln antworten mit **403**, dann wird aus der Elternkachel verfeinert (`viertel`).
- Häuser `ch.swisstopo.swissbuildings3d.3d`, Brücken `ch.swisstopo.swisstlm3d.3d` (b3dm, Draco), Bäume `ch.swisstopo.vegetation.3d` (`.i3dm`, tatsächlich cmpt-Behälter; Spalte `Height` = Bodenhöhe).
- Luftbild und Landeskarte: `wmts.geo.admin.ch`. Vektorkacheln: `vectortiles.geo.admin.ch` (OpenMapTiles-Schema, höchstens Stufe 14, keine Strassenbreiten).
- Adressen, Höhe ü. M., Gebäuderegister: `api3.geo.admin.ch`.
- Draco-Entpacker: `cdn.jsdelivr.net`.

Erfunden (nicht in den Daten): Fassaden, Farben, Markierungen, Randsteine, Geländer.

## Grafik in Kürze

Pro Bild: Strassenkarten → Bodenkarte fürs Gras → Compute-Auswahl → Schatten (2–3 Stufen) → eine von fünf Richtungen des Spiegelbilds (`umgebungsbild`, 160 px, für Lack und Glas) → Hauptbild → Glas und Rotoren zuletzt. Qualitätsstufen in `STUFE`; «Automatisch» regelt nach gemessener Bildzeit. Richtwert auf einem Mac (Apple-GPU, 1440 × 757): 7–9 ms pro Bild auf «Hoch».

## Bäume und Wiesen

Standort und Höhe kommen von swisstopo, die Art ist gewürfelt (`art` im Shader). Es gibt zwei Fassungen, `npm run bauen` erzeugt beide:

- `dist/swissride.html`: gezeichnete Bäume aus `natur.js`. Diese Datei darf veröffentlicht werden.
- `dist/swissride-baeume.html`: 8 Laubbäume aus «k4_treepack1» (TurboSquid), Nadelbäume weiter gezeichnet. Dazu Wiesen aus «Grass» (TurboSquid). Entsteht nur, wenn in `modelle/privat/` `baeume.json` oder `gras.json` liegt.

**Die Pakete, `modelle/privat/` und `dist/*-baeume.html` nie committen oder veröffentlichen:** Die TurboSquid-Lizenz verbietet das Weitergeben, und das GitHub-Repo ist öffentlich.

`NADEL` ist die Nummer der Nadelbaum-Art (2 ohne, 8 mit Paket); davor stehen alle Laubbäume. Je Art drei Stufen nach `baumFein` und `baumMitte`, danach Fernbilder. Die Reihenfolge der Listen muss in `rechnen.wgsl` und `haupt.js` (`LF`, `LS`, `LG`) gleich sein.

Wiesen mit Graspaket: Die Grundfarbe kommt immer vom Luftbild. `wiese` legt im Bodenshader die Aufsicht als Zeichnung darüber, `halm` zeichnet die Halme in drei Ringen (ganz nah 12 Halme je Büschel, dann 5, dann 3). `WIESE` ist die Bildebene der Aufsicht, 0 heisst ohne Paket. Wo Gras wächst, entscheidet die Farbe des Luftbilds in `grasC`.

## Fahrphysik in Kürze

`schritt(dt)`: Bodenhöhe unter jedem Rad (`strasse3`, dazu Unebenheit je Belag) → Antrieb und Bremse → Seitenkräfte (Auto/Traktor: Schräglauf; Zweiräder: Schräglage bestimmt die Kurve) → Kollision (`bewege`) → Federung. Belag: Strassenlinien, Bäche, sonst entscheidet die Farbe des Luftbilds zwischen Wiese und Platz. Abstimmung nur über `FW` und `BODEN`.

Ohne zu zeichnen testen: `gams.schritt(1/60)` in der Konsole, fertige Abläufe in `tests/fahrtests.js` (`pruefung.hang`, `pruefung.tempo`, `pruefung.bruecken`). `window.gams` ist die Test-Schnittstelle.

## Ton

Aus einer lokal geöffneten Datei lädt Chrome **keine Blob-Module** in den AudioWorklet. `klangKnoten` versucht darum Blob, dann `data:`-Adresse, dann Rechnen auf der Hauptspur. Immer auch über `file://` testen, nicht nur über einen Server. Der Ton startet erst nach dem ersten Klick.

## Fahrzeugmodelle

`modelle/fahrzeuge.b64` und `fahrzeuge.json` sind fertig gebaut. Nur wer Formen ändert, braucht die Werkzeugkette: Python mit `numpy scipy opencv-python mapbox_earcut`, einen C-Compiler und Node.

```
cd modelle
gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC strahl.c -o strahl.so -lm    (Windows: -o strahl.dll, ohne -fPIC; oder WSL)
npm install
npm run bauen
```

`python velo.py` (ebenso `toeff.py`, `traktor.py`, `auto.py`) legt Vorschaubilder `x.png` und `y.png` ab, ohne den Browser zu brauchen. Farben und Materialien stehen in `mod.py` (`mat(...)`), Haltung und Kleidung der Fahrer in `fahrer.py`. Lizenzen: `modelle/vorlagen/HERKUNFT.md`; die Nennung in der Fusszeile muss bleiben.

## Offene Punkte

- In manchen Kantonen (gesehen in Zermatt) fehlen die Angaben je Gebäude, dort sehen alle Häuser gleich aus. Stil müsste aus Form und Lage kommen.
- Trottoirs, Zäune, Strassenlampen, Verkehr und Leute fehlen.
- Mitfotografierte Schatten im Luftbild (auffällig in engen Gassen, z. B. Bern).
- Eine Brücke in Gams liegt in den Daten rund 1 m über dem Boden: kurze, unsichtbare Rampe.
- Klang nur gemessen (Tonhöhe, Pegel, Spektrum), noch nicht nach Gehör abgestimmt.
- Auf Windows mit Andis Grafikkarte noch nicht gemessen.
- Ideen: Jahreszeiten und Wetter, GPX-Touren, Laserscan für echte Hecken und Baumformen, Fotos für markante Häuser, Fotoszenen (Gaussian Splatting).
