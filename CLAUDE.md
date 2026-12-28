# Swissride

Die ganze Schweiz in 3D im Browser befahren: Velo, E-Bike, Töff, Auto, Traktor, Drohne. Gelände, Häuser, Bäume, Strassen und Luftbild kommen live von swisstopo; Hecken, Ampeln, Lampen, Fussgängerstreifen und Tempolimiten stammen aus OpenStreetMap und stecken fertig in der Seite. Es gibt keinen eigenen Server. Das Ergebnis ist **eine einzige HTML-Datei**, die Andi per Doppelklick in Chrome oder Edge öffnet.

Sprache: Oberfläche, Kommentare und Bezeichner im Code sind Deutsch (Schweizer Schreibweise, ss statt ß). Antworten an Andi auf Deutsch, per Du, kurz.

## Befehle

```
npm install              einmalig (nur playwright-core für die Tests)
npm run bauen            setzt quelle/ + modelle/ zu dist/swissride.html zusammen
npm test                 baut und prüft alles: einheiten, bedienung, dann Fahren und Bilder in echtem Chrome mit echten Daten (tests/bilder)
npm run einheiten        ohne Browser, 2 s: gemerkte Werte, Wiederholen, beschädigte Daten, Verkehr auf künstlichem Strassennetz, Schutzregeln, Lizenz
npm run bedienung        20 s im Browser: Tastatur, Suche, Handy, Ausfälle der Dienste. KANAL=msedge für Edge, --nur=Handy für einen Teil
npm test -- --kurz       nur Start, Klang, Velo
npm test -- --baeume     prüft die lokale Variante mit den fremden Autos
npm run fahrwerk         misst die Fahrphysik ohne Browser (Anfahren, Bremsen, Kurven, Berg), mit -- --pruefen gegen Sollwerte
node modelle/eigenautos.mjs   baut die acht eigenen Autos neu (16 s). Mit Kürzel und --bild=<Ordner> nur Vorschaubilder einzelner Autos
node modelle/baeume.mjs       lässt die Bäume neu wachsen (Blätter: blaetter.mjs)
node modelle/gras.mjs         zeichnet die Wiese neu
node modelle/autos.mjs <Ordner> [Kürzel ...]   wandelt die fremden Automodelle um (nur lokal), vorher einmal cd modelle && npm install
node modelle/hecken.mjs      holt alle Hecken der Schweiz neu aus OpenStreetMap (eine Abfrage, 1 bis 2 Minuten)
node --max-old-space-size=6000 modelle/strassen.mjs   dasselbe für Lampen, Streifen, Tempolimiten und Tafeln (elf Abfragen)
node modelle/ampeln.mjs      dasselbe für die Ampeln (eine Abfrage)
node modelle/parkautos.mjs   baut die geparkten Autos neu (16 s, mit --eigene ohne die fremden). Nach jeder Änderung an eigenautos.mjs nötig
npm run klang            rechnet alle Geräusche als WAV nach tests/ton (zum Anhören)
```

Name, Untertitel, Heimatort und Dateiname stehen in `einstellungen.json`. Nach jeder Änderung bauen, nie `dist/` von Hand ändern.

## Aufbau

| Datei | Inhalt |
|---|---|
| `bau.mjs` | Bau-Skript. Ersetzt `/*PHYSIK*/`, `/*FAHRZEUG*/`, `/*EBIKE*/`, `/*NETZ*/`, `/*PFOSTEN*/`, `/*BRUECKEN*/`, `/*GLEISE*/`, `/*HECKEN*/`, `/*STRASSENZEUG*/`, `/*AMPELN*/`, `/*PARK*/`, `/*VERKEHR*/`, `/*SUCHE*/` in `haupt.js` und prüft die Syntax |
| `quelle/rahmen.html` | HTML und CSS, Startmenü, Einstellungen |
| `quelle/kopfteil.js` | Adressen der Dienste, Sprungziele `ORTE`, Abrufe (`holeJson`, `nochmal`), gemerkte Werte, Ladeanzeige |
| `quelle/haupt.js` | Hauptprogramm: WebGPU, Luftbild, Gelände, 3D-Kacheln, Kamera, Bildaufbau, Qualität, Ton-Anbindung |
| `quelle/natur.js` | Baummodelle, Hausstile (`hausstil`), Fahrzeugliste `FAHRZEUGE` (Masse, Kamera, Höchsttempo) |
| `quelle/physik.js` | Untergrund, Fahrwerk `FW`, Getriebe, Haftung, Federung (`schritt`) |
| `quelle/fahrzeug.js` | Modelle auspacken, bewegliche Teile (`haltung`): Räder, Lenkung, Beine, Arme am Lenkrad |
| `quelle/ebike.js` | E-Bike: beim Laden aus dem Velo abgeleitet |
| `quelle/netz.js` | Strassen und Gewässer aus Vektorkacheln, Abstandskarten, Brückengeländer |
| `quelle/leitpfosten.js` | Leitpfosten: Standorte, Form, umfahren |
| `quelle/bruecken.js` | Brücken: eigene Platten, wo swisstopo keine hat, Pfeiler; Hilfen für Linien (`aufLinie`, `laenge`, `lotAuf`) |
| `quelle/gleise.js` | Bahngleise und Tramschienen: Schotterbett, Schwellen, Schienen, Bahnübergänge |
| `quelle/hecken.js` | Hecken: auspacken (auch Hilfen `osmTeil`, `hkZahl`), neben die Strasse rücken, Körper und Blattbüschel, Kollision |
| `quelle/strassenzeug.js` | Fussgängerstreifen, Strassenlampen, Tempotafeln, erlaubtes Tempo je Strassenlinie (`l.vt`) |
| `quelle/ampeln.js` | Ampeln: Schaltung (`ampelBild`), Haltelinie, Standort, Formen, was ein Auto vor sich hat (`ampelnVoraus`) |
| `quelle/parkplatz.js` | Geparkte Autos: aufstellen, zeichnen, Kollision |
| `quelle/verkehr.js` | Fahrende Autos: Weg suchen, vorausschauen, bewegen |
| `quelle/suche.js` | Adresssuche, Startmenü, Startplatz auf der Strasse |
| `quelle/klang.js` | Klangerzeugung im AudioWorklet |
| `quelle/arbeiter.js` | Web Worker: lädt und entpackt Bilder, Gelände, Häuser, Bäume, Vektorkacheln; misst Strassenbreiten; sucht geparkte Autos im Luftbild (`parkplatz`) |
| `quelle/shader.wgsl` | alle Hauptshader (Boden, Strasse, Wasser, Haus, Baum, Gras, Fahrzeug, Glas, Himmel) |
| `quelle/rechnen.wgsl` | Compute: Bäume und Gras auswählen |
| `quelle/wege.wgsl` | Strassen und Bäche als Abstandskarte von oben zeichnen |
| `modelle/` | Fahrzeugmodelle, siehe unten |
| `modelle/eigenautos.mjs` | die acht eigenen Autos: Tabelle `AUTOS`, Karosserie, Räder, Sitze, Cockpit → `modelle/eigenautos.json` |
| `modelle/karosserie.mjs` | Werkzeuge dafür: Hülle aus Kurven, Netz, Ausschneiden, Linien auf der Fläche, Drehteile, Vorschau |
| `modelle/baeume.mjs`, `modelle/blaetter.mjs` | eigene Bäume wachsen lassen und Blätter zeichnen → `modelle/baeume.json` |
| `modelle/gras.mjs` | eigene Wiese: 256 Halmformen und eine kachelbare Aufsicht → `modelle/gras.json` |
| `modelle/autos.mjs` | fremde Autos (heruntergeladen): Werkstoffe, Räder, Innenraum, Verdeckung, ausdünnen, packen nach `modelle/privat/auto_<Kürzel>.json` |
| `modelle/parkautos.mjs` | geparkte Autos: die acht eigenen vereinfacht nach `modelle/parkautos.json`, die fremden nach `modelle/privat/parkautos.json` |
| `modelle/hecken.mjs`, `modelle/strassen.mjs`, `modelle/ampeln.mjs` | packen OpenStreetMap-Daten nach `hecken.json`, `strassen.json` und `ampeln.json` in `modelle/` (im Repo, ODbL) |
| `modelle/formate.mjs` | liest FBX (binär) und .blend (ab Blender 2.8, Netze bis Blender 3 über `alt`) ohne fremde Programme |
| `modelle/bild.mjs` | gemeinsame Bildhelfer für Bäume, Gras und Autos |

`haupt.js` ist eine grosse `async function start()`. Die eingesetzten Dateien teilen sich deren Variablen. **Reihenfolge beachten:** `const`/`let` aus einem späteren Teil sind beim Start eines früheren noch nicht da (führte schon zu «Cannot access … before initialization»). Ebenso ein vergessenes `const`: Es überschreibt still eine Variable des Hauptprogramms (ein `offen` im Verkehr setzte so laufend das Tempo auf null). Der Verkehrstest läuft darum im strengen Modus.

## Koordinaten

- Lokal in Metern: x Ost, y Nord, z Höhe (ellipsoidisch, nicht ü. M.), um den Ursprung `ort`. Umrechnen mit `zuXY(lat, lon)` und `zuGrad(x, y)`. Springt man über 14 km weit, setzt `neuerNullpunkt` alles neu auf.
- Kurs in Radiant, 0 = Nord, im Uhrzeigersinn. `versetzt(vor, links)` rechnet vom Fahrzeug aus.
- Fahrzeugraum: x vorn, y links, z oben. `nick` positiv = Nase hoch, `roll` positiv = linke Seite hoch. (Ein Vorzeichenfehler hier liess das Auto gegen den Hang kippen.)
- Auf der Grafikkarte ist alles relativ zur Kamera, Tiefe umgekehrt (1 nah, 0 fern).

## Datenquellen (alle ohne Schlüssel, CORS offen)

- Gelände: `3d.geo.admin.ch/ch.swisstopo.terrain.3d/v1` (quantized mesh, bis Stufe 18). Fehlende Kacheln antworten mit **403**, dann wird aus der Elternkachel verfeinert (`viertel`).
- Häuser `ch.swisstopo.swissbuildings3d.3d`, Brücken `ch.swisstopo.swisstlm3d.3d` (b3dm, Draco), Bäume `ch.swisstopo.vegetation.3d` (`.i3dm`, tatsächlich cmpt-Behälter; Spalte `Height` = Bodenhöhe).
- Luftbild und Landeskarte: `wmts.geo.admin.ch`. Vektorkacheln: `vectortiles.geo.admin.ch` (OpenMapTiles-Schema, höchstens Stufe 14, keine Strassenbreiten und keine Kennzeichnung von Velowegen).
- Strassenbreiten: `ch.swisstopo.swisstlm3d-strassen` (Kartenkachel, Breitenklasse steckt in der Zeichnung) und `ch.kantone.cadastralwebmap-farbe` (amtliche Vermessung), siehe «Strassenbreite».
- Adressen, Höhe ü. M., Gebäuderegister: `api3.geo.admin.ch`.
- Draco-Entpacker: `cdn.jsdelivr.net`.
- Hecken, Ampeln, Lampen, Streifen, Tempolimiten: OpenStreetMap, einmal geholt und eingepackt, siehe «Daten aus OpenStreetMap».

Erfunden (nicht in den Daten): Fassaden, Farben, Markierungen, Randsteine, Geländer, Leitpfosten, Brückenpfeiler, Stützen unter Dächern, Schotter und Schwellen, Verkehr, Schaltzeiten der Ampeln.

## Abrufe und Störungen

- Nie `fetch(...).json()` direkt: `holeJson` hat eine Frist und prüft die Antwort. Im Arbeiter macht das `hole`.
- Nach einem Fehler entscheidet `nochmal(objekt, fehler, tun)`: 4xx ist endgültig (ausser 408 und 429), alles andere wird mit wachsendem Abstand bis zu achtmal wiederholt. Kommt das Internet zurück (`online`), beginnen aufgegebene Dateien von vorn.
- Stürzt ein Arbeiter ab, ersetzt ihn `neuerArbeiter` und seine Aufträge kommen als Fehler zurück.
- **Gebäuderegister sparsam fragen:** `identify` ist laut swisstopo für einzelne Klicks gedacht, viele kleine Abfragen werden gesperrt. `amtSchritt` fragt darum nur bis 900 m ums Fahrzeug, in Feldern von rund 450 m, mit Vorrat 12 und danach 40 je Minute. 403 heisst zehn Minuten Pause.

## Schutzregeln

`bau.mjs` schreibt eine CSP in die Seite: Ausgeführt wird nur das eine Programm (Prüfsumme), Verbindungen gehen nur zu swisstopo und zu jsdelivr. **Neue Datenquelle: Adresse in `regeln` eintragen**, sonst blockiert der Browser sie. Kein `eval`, kein `new Function`, kein `innerHTML`. Der Draco-Entpacker läuft nur, wenn seine Prüfsumme (`DRACO.summe`) stimmt; bei einer neuen Fassung neu rechnen. Tests laden ihren Code mit `page.evaluate`, weil `addScriptTag` an der CSP scheitert.

## Bedienung

Einstellungen, Fahrzeug, Automodell und Ort stehen in `localStorage` unter `swissride.*` und werden beim Lesen geprüft (`pruefeOrt`, `stelle`). Neue Einstellung: Kennung in `MERKEN` eintragen. Mit Tab gehören Pfeile und Leertaste dem Element mit Rahmen, nach einem Mausklick wieder dem Fahrzeug (`perTab`, `bedient`). Auf Geräten mit Finger (`pointer: coarse`) kommen Steuerkreis und `#griffe` dazu, Tasten sind dort mindestens 44 px hoch.

## Grafik in Kürze

Pro Bild: Strassenkarten → Bodenkarte fürs Gras → Compute-Auswahl → Schatten (2–3 Stufen) → eine von fünf Richtungen des Spiegelbilds (`umgebungsbild`, 160 px, für Lack und Glas) → Hauptbild → Glas und Rotoren zuletzt. Qualitätsstufen in `STUFE`; «Automatisch» regelt nach gemessener Bildzeit und geht nur auf «Maximal», wenn die Grafikkarte hochgerechnet unter 8 ms bleibt. Richtwert auf einem Mac (Apple-GPU, 1440 × 757): 7–9 ms pro Bild auf «Hoch».

**Lage und Inhalt gehören ins selbe Bild:** Die Strassenkarten und die Bodenkarte fürs Gras rücken mit dem Fahrzeug nach. `wegPlan` und `bodenPlan` legen die neue Lage fest, **bevor** `rahmenDaten` sie dem Shader gibt, gezeichnet wird danach. War die Reihenfolge verkehrt, lagen alle 28 m für ein Bild sämtliche Strassen am falschen Ort (kurzes Aufblitzen beim Fahren). `pruefung.karten` in `tests/fahrtests.js` prüft das über `gams.kartenLage()`.

## Bäume und Wiesen

Standort und Höhe kommen von swisstopo, die Art ist gewürfelt (`art` im Shader). **Bäume, Wiese, Strassenlampen, Hecken und acht Autos sind selbst gebaut**, ohne etwas aus fremden Modellen zu übernehmen, und dürfen weitergegeben werden (Wunsch von Andi). `npm run bauen` erzeugt zwei Dateien:

- `dist/swissride.html`: alles Eigene. Diese Datei darf veröffentlicht werden.
- `dist/swissride-baeume.html`: dasselbe und dazu zehn fremde Markenautos, siehe «Automodelle». Entsteht nur, wenn in `modelle/privat/` `auto_*.json` oder `parkautos.json` liegt.

**Fremde Modelle, `modelle/privat/` und `dist/*-baeume.html` nie committen oder veröffentlichen**, auch nicht umgewandelt: Die TurboSquid-Lizenz verbietet das Weitergeben, das GitHub-Repo ist öffentlich, bei den Autos kommen Markenrechte dazu, und bei Audi A7 und Aston Martin ist die Herkunft nicht einmal bekannt. `tests/einheiten.mjs` prüft mit Stichproben, dass nichts davon in der öffentlichen Datei steckt. In `modelle/privat/` liegen noch umgewandelte Bäume, Gras und Lampen aus fremden Paketen; sie werden nicht mehr benützt.

`NADEL` ist die Nummer der ersten Nadelbaum-Art (8); davor stehen alle Laubbäume, danach Fichte, Föhre und Lärche. Je Art drei Stufen nach `baumFein` und `baumMitte`, danach Fernbilder. Die Reihenfolge der Listen muss in `rechnen.wgsl` und `haupt.js` (`LF`, `LS`, `LG`) gleich sein.

Wiesen: Die Grundfarbe kommt immer vom Luftbild. `wiese` legt im Bodenshader die Aufsicht als Zeichnung darüber, `halm` zeichnet die Halme in drei Ringen (ganz nah 12 Halme je Büschel, dann 5, dann 3). `WIESE` ist die Bildebene der Aufsicht. Wo Gras wächst, entscheidet die Farbe des Luftbilds in `grasC`. Helle, schmale Striche (Parkfelder, Markierungen) sind ausgenommen: Dort ist auf beiden Seiten in 65 cm Abstand kein Grün.

## Strassenbreite

Die Vektorkacheln liefern nur die Mittellinie. `breite` im Arbeiter kombiniert drei Quellen:

1. **Breitenklasse** aus swissTLM3D (`klassen`, `breitenKlasse`): Fahrbahn ohne Trottoir, abgelesen aus Füllung und Randstärke der Kartenkachel Stufe 17. Klassen nach Objektkatalog: 2,81–4,20 / 4,21–6,20 / 6,21–8,20 / 8,21–10,20 / darüber.
2. **Amtliche Vermessung** (`avRaender`): graue Strassenfläche mit schwarzen Linien. Welche Linie der Fahrbahnrand ist, entscheidet die Klasse. Immer die Kacheln im Schweizer Raster nehmen (`2056/27`, 25 cm je Punkt, `lv95`): In der Web-Projektion ist diese Ebene verzerrt und bis 1,2 m verschoben. In einzelnen Gemeinden (Locarno) ist sie leer.
3. **Luftbild** (`randImLuftbild`), wo die Vermessung nichts hergibt.

Danach gleicht `angleichen` in `netz.js` die Breiten an: Zwei Linien derselben Strasse gehen über 18 m ineinander über, kurze Stücke und Brücken übernehmen die Breite der Nachbarn. `eckenPlan` rundet Einmündungen aus. `l.kl` ist die obere Grenze der Klasse (0 = unbekannt).

## Leitpfosten

**Nur an Hauptstrassen ausserorts und an Autobahnen** (Wunsch von Andi), nie an Nebenstrassen und Rampen. `hauptstrasse` im Arbeiter: 1 = `primary` und `secondary`, 2 = `motorway` und `trunk` (Pfosten nur am äusseren Rand). Masse nach dem Normal 241.402 des Kantons Thurgau: 1 m hoch, 50 cm neben der Fahrbahn, 50 m Abstand auf der Geraden. Der Abstand in Kurven (`PFOSTEN.abstand`) ist eine eigene Näherung, die Tabelle der VSS-Norm liegt nicht vor. In Fahrtrichtung rechts ein Rechteck, links zwei Punkte (SSV 6.30, 6.31). Selbst modelliert, darf veröffentlicht werden.

Liegt ein Veloweg oder Bach dicht daneben, versucht `pfostenFrei` es ein zweites Mal näher am Rand (`PFOSTEN.eng`). Ohne das fehlen ganze Reihen.

## Freistehende Dächer

Tankstellen, Perrondächer und Unterstände sind bei swisstopo nur eine schwebende Platte. `vordaecher` im Arbeiter erkennt Dachflächen ohne Wand darunter (ab 1,8 m über dem Boden) und schlägt Stellen für Stützen vor, `stuetzenSchritt` in `netz.js` stellt sie auf den Boden, wo keine Fahrbahn und kein Gleis ist. Die Unterseite mit Trägern zeichnet `vordach` im Shader. Die Gebäudeart aus den Daten (`OBJEKTART`) entscheidet, was keine Fenster bekommt (Flugdach, Tank, Kamin, Mauer: Typ 8 in `natur.js`).

## Brücken

Rund jede zwölfte Brücke der Karte fehlt bei swisstopo, meist Stege. `eigenePlatte` baut sie zwischen den Ufern nach (Auftrag `platte` im Arbeiter). Gedeckte Brücken sind dort Häuser und bekommen keine Platte. Ist die vorhandene Platte schmaler als die Strasse, legt `mittelStueck` eine breitere knapp darunter; hört sie vor dem Ufer auf, verlängert `uferStueck` sie. Pfeiler sind immer erfunden: alle 26 m, wo die Platte über 3,2 m hoch liegt und unten nichts im Weg ist.

**Geländer** folgen der Strassenlinie, nicht den Kanten der Platten (`randPunkte`, `randBauen` in `netz.js`): Quer zur Fahrt wird gesucht, wo alle Platten zusammen aufhören, dort steht je Seite genau eines. Es wartet, bis die Platten der Nachbarbrücken liegen, steht nie auf einer Fahrbahn und nie dicht neben einem anderen. Einzelne Kanten zählen nur bei Bauwerken, zu denen die Karte keine Linie hat (`versorgt`). Vorher bekam jede Platte ihr eigenes, das gab doppelte und dreifache Geländer.

**Fehlen Brücken, Geländer und Pfosten erst nach ein bis zwei Minuten**, sind die Plätze für Objekte je Bild ausgegangen (`OMAX` in `haupt.js`, `gams.zustand().plaetze` und `.voll`). So geschehen bei 2048 auf Stufe «Maximal».

Im Luftbild liegt jede Brücke flach auf Wasser und Boden. `ohneBruecke` im Shader ersetzt das durch die Farben daneben; wo, steht im Alphakanal der Brückenebene der Strassenkarte.

## Bahngleise

Verlauf aus den Vektorkacheln (`rail`, `transit`), Schotter, Schwellen und Schienen sind erfunden. Bis 170 m als Körper (Stücke von 120 m), weiter weg nur ein Streifen in der Strassenkarte. An Bahnübergängen und beim Tram bündig mit der Strasse, Schmalspur mit 71 % Breite. Keine Fahrleitungen, keine Züge.

## Geparkte Autos

Die Flächen stehen in den Vektorkacheln (Ebene `landuse`, Klasse `parking`). `parkplatz` im Arbeiter sucht darin im Luftbild (Stufe 19, 20 cm je Punkt) nach Autos: bis zu drei Hauptrichtungen aus den Kanten, dann ein Kasten von 4,6 × 1,8 m, der sich vom Belag abhebt und dessen Umfeld frei ist. Wer in einer Reihe steht, braucht weniger Deutlichkeit als ein Einzelner. Farbe aus dem Bild, Form gewürfelt (gleicher Ort, gleiches Auto). Fast leere Plätze werden am Rand mit erfundenen Autos ergänzt.

`parkSchritt` stellt sie erst auf, wenn Gelände und Strassenbreiten da sind, und lässt weg, was auf einer Fahrbahn, unter einer Brücke, in einem Haus oder an einer Böschung stünde. `parkBild` sortiert je Bild nach Form und Feinheit in einen gemeinsamen Puffer. Reichweite und Feinheit je Qualitätsstufe: `park`, `parkFein` in `STUFE`. Im Modell heisst Werkstoffart 9 «hier kommt der Lack des einzelnen Autos hin».

Grenzen: Autos im tiefen Schatten und unter Bäumen werden oft übersehen. `parking` umfasst in Städten auch Plätze über Tiefgaragen; dort kann ein Marktstand als Auto gelten.

## Daten aus OpenStreetMap

**Das Spiel fragt OpenStreetMap nie.** Der öffentliche Server (Overpass) erlaubt höchstens 10 000 Abfragen am Tag für die ganze App. Die Skripte in `modelle/` holen darum die ganze Schweiz auf einmal und packen sie (Kacheln von 0.02 Grad, 20 cm genau). Zum Ausprobieren die Antworten speichern und den Ordner als Argument mitgeben, statt jedes Mal neu zu fragen. Lizenz ODbL: Die Nennung mit Link in der Fusszeile muss bleiben, die gepackten Daten bleiben unter derselben Lizenz.

OpenStreetMap und swisstopo weichen bis 2 m voneinander ab. Alles richtet sich darum nach der gemessenen Strasse von swisstopo und wartet, bis sie da ist.

**Hecken** (`hecken.js`): 94 000 Stück. Bekannt ist der Verlauf, bei gut einem Prozent die Höhe; Art, Breite und die übrigen Höhen sind gewürfelt. `heckePlan` rückt sie neben die Fahrbahn und unterbricht sie an Einmündungen und in Häusern. Je Feld von 96 m ein Körper, nahe beim Fahrzeug dazu Blattbüschel (`hecke`, `heckeBlatt` in `STUFE`).

**Fussgängerstreifen**: nur markierte, 60 000 Stück. Eigenes Netz knapp über dem Belag, quer über die gemessene Breite, Balken 50 cm.

**Strassenlampen**: 78 000 Stück, in vielen Gemeinden nicht erfasst (Lugano, Teile von Zürich). Höhe selten bekannt, sonst nach Strassenart. Zwei eigene Formen (`zeugFormen`): gebogener Mast an Hauptstrassen, gerader sonst. Nachts beleuchten die zwölf nächsten die Umgebung wirklich (`laternen` im Shader und in `strassenzeug.js`).

**Tempotafeln**: Standorte stehen kaum in den Daten. `strassen.mjs` rechnet sie aus: dort, wo zwei Strassen mit verschiedenem Limit zusammentreffen, je Fahrtrichtung eine. Zone 30, Begegnungszone, «50 generell» und dessen Ende haben eigene Bilder. Gezeichnet werden sie im Programm (`tafelBild`) nach den Vorlagen des ASTRA (astra.admin.ch/de/signale), nicht kopiert. Bekannt ist nicht, ob am Ort wirklich eine Tafel steht.

**Ampeln** (`ampeln.js`): 9700 Halte an 3900 Anlagen. Bekannt ist der Standort, bei zwei Dritteln auch die Fahrtrichtung. `modelle/ampeln.mjs` leitet den Rest aus dem Strassennetz ab: Halte mit nahem Zielpunkt sind eine Anlage; zusammen Grün haben nur dieselbe Zufahrt und der Gegenverkehr. Ein Streifen mit Ampel weitab einer Kreuzung wird eine eigene Anlage. Die Schaltzeiten (`AMPEL`) sind erfunden: Grün, Gelb, alle Rot, Rot mit Gelb. Der Zustand folgt allein aus `ampelUhr` und dem Element, es gibt nichts zu speichern. `ampelUhr` läuft mit dem Verkehr (`verkehrLauf`), nicht nach der echten Uhr: Bei sehr wenig Bildern fährt der Verkehr langsamer, Gelb wäre sonst zu kurz. `ampelHalt` rückt die Haltelinie vor die Querstrasse und den Fussgängerstreifen. Breite Hauptstrassen bekommen einen Ausleger (Form 4), sonst steht ein Mast am Rand (Form 3). Ampeln nur für Tram, Bus und Feuerwehr sind weggelassen.

**Erlaubtes Tempo**: `tempoSchritt` gibt jeder Linie die Limite je Punkt mit (`l.vt`, 0 = unbekannt). Daran hält sich der Verkehr, und Leitpfosten stehen an Hauptstrassen nur, wo mehr als 50 gilt.

## Verkehr

Die Autos fahren auf den Linien der Vektorkacheln (`darfFahren`: befestigt, keine Wege; Nebenstrassen erst, wenn sie gemessen und breiter als 4,2 m sind, denn Velowege sind in den Kacheln von Quartierstrassen nicht zu unterscheiden), rechts, mit Einbahnen, Rampen und Kreiseln. Formen, Zeichnung und Kollision teilen sie mit den geparkten Autos; das oberste Byte von `fest[0]` trägt Fahr- und Bremslicht. Anzahl und Reichweite je Qualitätsstufe: `verkehr`, `verkehrWeit` in `STUFE`.

- `verkehrSchritt` (alle 160 ms) stellt auf, nimmt weg und legt in `vkDenken` die Beschleunigung fest: erlaubtes Tempo (`vkTempo`, aus `l.vt`), Kurven, Vordermann, Vortritt. `verkehrLauf` bewegt in jedem Bild.
- Jedes Auto beschleunigt nach seinem Motor (`kraft` in m/s², Tabelle `MOTOR` in `parkplatz.js`, fremde Autos nach Leistung). Stärkere fahren auch etwas flotter (`eile`), höchstens 8 % über dem erlaubten Tempo.
- Ein Weg besteht aus Stücken von Linien. `vkWeiter` hängt das nächste an, `vkZiel` entscheidet über das Abbiegen, `vkEcke` kürzt beide Stücke und legt einen eigenen Bogen dazwischen (`l.bogen`).
- Vortritt: `vkVortritt` legt beim Anhängen fest, wer wartet (1 = kein Vortritt, 2 = Rechtsvortritt, 3 = enge Ecke). `vkDenken` vergleicht dann den eigenen Weg über die Kreuzung mit den Wegen der anderen in den nächsten Sekunden. Kreuzungen dicht hintereinander gelten als eine. In den Kacheln sind die Linien an jeder Kreuzung getrennt, darum taugen einfache Winkelregeln nicht.
- Ampeln: `ampelnVoraus` liefert die Halte auf dem Weg, auch die, die ein Abbiegebogen abgeschnitten hat (`von0`, `bis0`). Bei Gelb fährt nur durch, wer nicht mehr sanft halten kann. Ist die Kreuzung hinter dem Grün verstopft, wartet man davor. Bei Grün zählen im Vortritt nur jene, die auch Grün haben (`hatRot`); Linksabbieger lassen den Gegenverkehr durch. Wer bei Rot wartet, verliert die Geduld nicht (`a.wartet`). Sind «Ampeln, Strassenlampen, Tempotafeln» ausgeschaltet, gilt wieder der normale Vortritt.
- Das eigene Fahrzeug zählt als Hindernis (ausser die fliegende Drohne). Wer angefahren wird, bleibt ein paar Sekunden stehen.
- **Änderungen zuerst in `tests/einheiten.mjs` prüfen**, dort fahren 26 Autos mit drei Motorstärken zwei Minuten auf einem künstlichen Netz. Mehrere Startwerte (`z`) probieren: Ein einzelner Durchlauf übersieht seltene Zusammenstösse. Echte Strassennetze sind schwieriger als das künstliche, dort zählt der Test «Verkehr» in `npm test`.
- Fahrtests rechnen im Zeitraffer, der Verkehr steht dabei still und im Weg. `tests/pruefe.mjs` schaltet ihn darum aus.

Grenzen: keine Lastwagen und Busse, niemand überholt. In engen Ecken streifen sich selten zwei Autos im Schritttempo (gemessen: 6 Fälle in 12 Autostunden, vor allem an winzigen Verkehrsinseln). Vortritt ist eine Näherung (höhere Strassenklasse, Kreisel, links abbiegen), Vortrittssignale stehen nicht in den Daten. Ampeln für einzelne Spuren (Abbiegepfeile) und für Fussgänger fehlen, benachbarte Anlagen sind nicht aufeinander abgestimmt.

## Fahrphysik in Kürze

`schritt(dt)`: Bodenhöhe unter jedem Rad (`strasse3`, dazu Unebenheit je Belag) → Antrieb und Bremse → Seitenkräfte (Auto/Traktor: Schräglauf; Zweiräder: Schräglage bestimmt die Kurve) → Kollision (`bewege`) → Federung. Belag: Strassenlinien, Bäche, sonst entscheidet die Farbe des Luftbilds zwischen Wiese und Platz. Abstimmung nur über `FW` und `BODEN`. Haftung teilt sich auf Bremsen und Kurve auf; das Auto hat Blockier- und Schleuderschutz (`abs`, `esp`), Traktor und Velo eine Grenze fürs Anfahren (`sanft`), der Traktor eine für die Kurve (`kurv`).

**Bergab nicht hüpfen:** Das Gelände besteht aus ebenen Dreiecken, bei Tempo wäre jede Kante eine Schanze. Darum rundet `schritt` die Höhe unter den Rädern in Fahrtrichtung (`rund`), und `kleb` zieht das Fahrzeug nach, wenn der Boden sanft wegfällt. Erst über einer Stufe von mehr als 30 bis 90 cm fliegt es. Ein neuer Belag gilt erst, wenn er dreimal nacheinander gemessen wurde (`grundWart`), sonst flattern Klang und Haftung. Die Kamera geht mit dem Hang hinter dem Fahrzeug hoch (`kamHang`).

**Lenkung bei hohem Tempo ist absichtlich nicht echt** (Wunsch von Andi): Mit echter Haftung dreht ein Auto bei 120 nur 15° je Sekunde, mit Tasten fühlt sich das an, als lenke es nicht. `griff` in `FW` lässt den Seitenhalt darum mit dem Tempo wachsen (im Code `kq`), rund 30° je Sekunde bei 120. Bremsweg, Wanken und Schräglage rechnen weiter ohne `kq`. Damit kurzes Antippen fein bleibt, läuft die Lenkung sanft an.

Nach jeder Änderung an der Physik zuerst `npm run fahrwerk -- --pruefen`: `tests/fahrwerk.mjs` rechnet `physik.js` in Node auf künstlichem Boden, die Sollwerte stehen in `urteile()`. Mit `PHYSIK=<datei>` misst es einen anderen Stand zum Vergleich.

Ohne zu zeichnen testen: `gams.schritt(1/60)` in der Konsole, fertige Abläufe in `tests/fahrtests.js` (`pruefung.hang`, `pruefung.tempo`, `pruefung.bruecken`). `window.gams` ist die Test-Schnittstelle.

## Ton

Aus einer lokal geöffneten Datei lädt Chrome **keine Blob-Module** in den AudioWorklet. `klangKnoten` versucht darum Blob, dann `data:`-Adresse, dann Rechnen auf der Hauptspur. Immer auch über `file://` testen, nicht nur über einen Server. Der Ton startet erst nach dem ersten Klick. Das Abrollen auf Kies und Wiese darf nicht lauter sein als auf Asphalt (Wunsch von Andi, geprüft in `tests/einheiten.mjs`); beim Belagwechsel wird überblendet.

## Fahrzeugmodelle

`modelle/fahrzeuge.b64` und `fahrzeuge.json` sind fertig gebaut. Nur wer Formen ändert, braucht die Werkzeugkette: Python mit `numpy scipy opencv-python mapbox_earcut`, einen C-Compiler und Node.

```
cd modelle
gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC strahl.c -o strahl.so -lm    (Windows: -o strahl.dll, ohne -fPIC; oder WSL)
npm install
npm run bauen
```

`python velo.py` (ebenso `toeff.py`, `traktor.py`, `auto.py`) legt Vorschaubilder `x.png` und `y.png` ab, ohne den Browser zu brauchen. Farben und Materialien stehen in `mod.py` (`mat(...)`), Haltung und Kleidung der Fahrer in `fahrer.py`. Lizenzen: `modelle/vorlagen/HERKUNFT.md`; die Nennung in der Fusszeile muss bleiben.

**Arme am Lenkrad** (Auto, Traktor): Im Modell ist der Fahrer starr mit gestreckten Armen. `armGewichte` ordnet die Ecken beim Laden Schulter, Ellbogen und Hand zu, `armLage` rechnet die Haltung. Die Gelenke stehen in `ARME` und sind am Modell gemessen: Wer die Haltung in `auto.py` oder `traktor.py` ändert, muss sie anpassen. `lenkradW` dreht das Lenkrad bei Tempo stärker als die Räder, höchstens 85°. Velo und Töff haben noch starre Arme.

## E-Bike

Schnelles E-Bike mit gelbem Schild: Der Motor (`motor` in `FW`, W je kg) hilft bis gegen 47 km/h, mit Sprint bis 56, und zieht vor allem am Berg. Kein eigenes Modell in `modelle/`: `ebikeBauen` übernimmt beim Laden Räder, Beine und Kleidung des Velos, ersetzt Lenker und Unterrohr, ergänzt Akku, Nabenmotor, Schutzbleche und Licht und richtet den Fahrer auf (`lage`). Wer das Velomodell ändert, prüft auch das E-Bike (Test in `tests/einheiten.mjs`). Es steht als letztes in `FAHRZEUGE` (Taste 6), damit die Nummern der anderen gleich bleiben. `tritt` heisst «wird getreten» (Velo und E-Bike), `motor` nur E-Bike.

## Automodelle

Varianten des Fahrzeugs «Auto» (Nummer 2 in `FAHRZEUGE`): `waehleAuto(i)` in `fahrzeug.js` tauscht Modell, Masse, Kamera und Fahrwerk aus, 0 ist das eingebaute. Im Spiel: Taste 3 nochmals drücken oder «Automodell» in den Einstellungen. Beim Wechsel zeigt eine Meldung 0–100 und Höchsttempo; `fahrwerte` in `physik.js` rechnet sie mit demselben Antrieb wie beim Fahren aus. Fahrer und Lenkrad zeichnet das Programm vom eingebauten Auto, verschoben um `info.sitz` (x, y, z, Massstab).

**Acht eigene** (`modelle/eigenautos.mjs`, in beiden Dateien): Kleinwagen, Kompakt, Kombi, Elektro, SUV, Coupé, Geländewagen, Bus. **Keine Marken, keine Formen echter Autos nachbauen**; Zeichen ist ein Berg, Kontrollschilder beginnen mit «SR».

- Tabelle `AUTOS`: Masse, Linien und Umrisse (Leuchten, Grill, Fugen) und `fahr` (p in W je kg, a, vmax in m/s, haft, cw). Entwurfsraum: x von der vorderen Stossstange nach hinten, y zur Seite, z hoch.
- `entwurf(c).glatt` ist die Hülle als Abstandsfunktion, `netz` macht Dreiecke daraus, `schneiden` trennt Scheiben, Leuchten und Öffnungen randscharf. Vertiefungen nie in die Hülle rechnen (gibt ausgefranste Kanten), sondern ausschneiden und mit eigenen Wänden versehen.
- `zier` (Fugen, Griffe, Spiegel, Leuchtbänder, Schilder) wird getrennt von der Hülle ausgedünnt, sonst zerfallen die schmalen Teile. Räder werden nicht ausgedünnt. `fertig` bricht ab, wenn eine Zahl ungültig ist.
- Innenteile müssen innerhalb der Hülle bleiben: mit `frei(x, y, h, abstand)` prüfen.
- Danach `node modelle/parkautos.mjs`: Dieselben Formen fahren im Verkehr und stehen auf Parkplätzen (`menge` = Häufigkeit, `MOTOR` in `parkplatz.js`).

**Zehn fremde** (`modelle/autos.mjs`, nur lokal): Mini, Porsche, BMW, R34, R35, Supra, Pickup, Audi A7, Audi RS6, Aston Martin. Sie stehen in der Liste nach den eigenen.

- Tabelle `AUTOS` in `modelle/autos.mjs`: Länge, Lack, Zuordnung der Werkstoffe, `fahr`. Neue auch in `bau.mjs` eintragen.
- Die sieben schlanken Modelle haben keinen Innenraum: Sitze kommen vom eingebauten Auto, Armaturenbrett und Dachhimmel sind selbst gebaut. Der RS6 leiht sich den Innenraum vom A7 (gleicher Radstand).

Fahrwerte prüft `autos()` in `tests/fahrwerk.mjs` gegen die Tabelle `soll` (0–100): bei den eigenen passend zur Bauart gewählt, bei den fremden die gerundete Werksangabe.

## Offene Punkte

- In manchen Kantonen (gesehen in Zermatt) fehlen die Angaben je Gebäude, dort sehen alle Häuser gleich aus. Stil müsste aus Form und Lage kommen.
- Trottoirs, Zäune, Leute, Züge und Fahrleitungen fehlen.
- Unterführungen und Tunnel sind nicht ausgehoben.
- An 7 von 60 gemessenen Strassenbrücken bleibt am Ende eine Lücke oder Stufe über 0,7 m, vor allem, wo die Strasse vor der Brücke schon am Hang liegt.
- Schmale Strassen (Klasse bis 4,2 m, auch echte Bergstrassen) haben keinen Verkehr.
- Alle Automodelle klingen wie das eingebaute Auto.
- Mitfotografierte Schatten im Luftbild (auffällig in engen Gassen, z. B. Bern).
- Eine Brücke in Gams liegt in den Daten rund 1 m über dem Boden: kurze, unsichtbare Rampe.
- Klang nur gemessen (Tonhöhe, Pegel, Spektrum), noch nicht nach Gehör abgestimmt.
- Auf Andis PC (RTX 4070 Ti SUPER, 240 Hz) gemessen: ruckelfrei auf allen Stufen. Auf schwachen Geräten, echten Handys, Firefox und Safari noch nicht geprüft.
- Der Draco-Entpacker kommt von jsdelivr. Fällt das aus, fehlen Häuser und Brücken. Einbetten kostet 0,3 MB.
- Ideen: Jahreszeiten und Wetter, GPX-Touren, Laserscan für echte Hecken und Baumformen, Fotos für markante Häuser, Fotoszenen (Gaussian Splatting).
