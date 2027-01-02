# Swissride

Die ganze Schweiz in 3D im Browser befahren: Velo, E-Bike, Töff, Auto, Traktor, Drohne. Gelände, Häuser, Bäume, Strassen und Luftbild kommen live von swisstopo; Hecken, Ampeln, Lampen, Fussgängerstreifen, Tempolimiten und Bahnübergänge stammen aus OpenStreetMap und stecken fertig in der Seite. Es gibt keinen eigenen Server. Das Ergebnis ist **eine einzige HTML-Datei**, die Andi per Doppelklick in Chrome oder Edge öffnet.

Sprache: Oberfläche, Kommentare und Bezeichner im Code sind Deutsch (Schweizer Schreibweise, ss statt ß). Antworten an Andi auf Deutsch, per Du, kurz.

## Befehle

```
npm install              einmalig (nur playwright-core für die Tests)
npm run bauen            setzt quelle/ + modelle/ zu dist/swissride.html zusammen
npm test                 baut und prüft alles: einheiten, unfall, bedienung, dann Fahren und Bilder in echtem Chrome mit echten Daten (tests/bilder)
npm run einheiten        ohne Browser, 30 s: gemerkte Werte, Wiederholen, beschädigte Daten, Verkehr und Züge auf künstlichem Netz, Schutzregeln, Lizenz
npm run bedienung        20 s im Browser: Tastatur, Suche, Handy, Ausfälle der Dienste. KANAL=msedge für Edge, --nur=Handy für einen Teil
npm test -- --kurz       nur Start, Klang, Velo
node tests/pruefe.mjs --nur=Verkehr,ZuFuss   einzelne Teile; --nur=Fahren und --nur=Welt sind zwei Hälften, die nebeneinander laufen können
node tests/strassen.mjs [--normal] <orte.json> <ergebnis.jsonl>   geht Orte in echtem Chrome ab und meldet Kanten, Löcher, Buckel, fehlende Geländer und Hindernisse auf Autobahnen, mit --normal auf den übrigen Strassen. Orte: [[Breite, Länge, Kurs, Name], …]
npm run unfall           3 s ohne Browser: Zusammenstösse, Züge, Verkehr nach Unfällen, drehende Räder, Pfosten, Schilder, Lampen, Bäume. Mit Namen dahinter nur ein Teil
node --max-old-space-size=12000 tests/netz/pruefe.mjs   1 Minute ohne Browser: das ganze Strassennetz der Schweiz gegen swissTLM3D, schlägt fehl, wenn es schlechter wurde. Daten zuerst holen, siehe tests/netz/LIESMICH.md
node tests/strassen.mjs --amtlich <orte.json> <ergebnis.jsonl>   dasselbe an einzelnen Orten im Spiel: Höhe, Breite, Bauwerke
node tests/lose.mjs      3 s ohne Browser: angefahrene Leute als lose Körper (läuft auch in einheiten mit)
node tests/assistent.mjs 2 s ohne Browser: Tempomat, Spurhalten, Notbremse auf künstlichen Strassen (läuft auch in einheiten mit)
ZIEL=<Ordner> node bau.mjs   baut anderswohin. Andi öffnet dist/ auch mitten in der Arbeit: Zwischenstände so bauen. Die Tests lesen ZIEL auch
FENSTER=-3000,-3000      öffnet die Testfenster ausserhalb des Bildschirms
npm test -- --baeume     prüft die lokale Variante mit den fremden Autos
npm run fahrwerk         misst die Fahrphysik ohne Browser (Anfahren, Bremsen, Kurven, Berg), mit -- --pruefen gegen Sollwerte; Manöver (Drift, Sprünge, Beläge, Bildraten) in tests/manoever.mjs
node modelle/eigenautos.mjs   baut die neun eigenen Autos neu (16 s). Mit Kürzel und --bild=<Ordner> nur Vorschaubilder einzelner Autos
node modelle/lenkrad.mjs      baut das Lenkrad neu (--bild=<Ordner> nur Vorschau)
node modelle/innenneu.mjs [stamm] [Kürzel ...]   neuer Innenraum für das eingebaute Auto (stamm) und die fremden ohne eigenen. Nach einem Bau mit Python stamm nochmals laufen lassen
node modelle/innenneu.mjs --schild <Kürzel ...>   setzt nur die Kontrollschilder neu (1 s je Auto)
node modelle/sitze.mjs <Ordner>   nur ein Vorschaubild der Sitze. Danach eigenautos.mjs und innenneu.mjs laufen lassen
node modelle/baeume.mjs       lässt die Bäume neu wachsen (Blätter: blaetter.mjs)
node modelle/gras.mjs         zeichnet die Wiese neu
node modelle/autos.mjs <Ordner> [Kürzel ...]   wandelt die fremden Automodelle um (nur lokal), vorher einmal cd modelle && npm install
node modelle/autos.mjs --tueren   schreibt nur die Türumrisse (Tabelle TUEREN) in die umgewandelten fremden Autos
node modelle/figur.mjs       baut die eigene Figur aus der MakeHuman-Vorlage (CC0) und ihre Bewegungen
node modelle/charakter.mjs   wandelt den heruntergeladenen Charakter um (nur lokal)
node modelle/hecken.mjs      holt alle Hecken der Schweiz neu aus OpenStreetMap (eine Abfrage, 1 bis 2 Minuten)
node --max-old-space-size=6000 modelle/strassen.mjs   dasselbe für Lampen, Streifen, Tempolimiten und Tafeln (elf Abfragen)
node modelle/privat/haus.mjs   setzt die eigenen Häuser neu zusammen (nur lokal), nach jeder Änderung an hausfarben.json
node modelle/ampeln.mjs      dasselbe für die Ampeln (eine Abfrage)
node modelle/bahnuebergaenge.mjs   dasselbe für die Bahnübergänge (eine Abfrage)
node modelle/zug.mjs         baut die eigenen Züge neu: Doppelstock, Schmalspur, Tram, Güterzug
node modelle/zaeune.mjs      holt alle Zäune der Schweiz neu aus OpenStreetMap (eine Abfrage)
node --max-old-space-size=6000 modelle/schmal.mjs   holt neu, welche schmalen Strassen für Autos sind (eine Abfrage)
node --max-old-space-size=8000 modelle/wegnetz.mjs    holt das Strassennetz für die Navigation neu (elf Abfragen)
node --max-old-space-size=8000 modelle/schilder.mjs   rechnet Ortstafeln, Wegweiser, Stop und Kein Vortritt neu (vier Abfragen dazu, 12 s)
node --max-old-space-size=9000 modelle/signale.mjs   rechnet Signale, Bodenwellen, Velostreifen und Trottoirs neu (elf Abfragen, mit Ordner dahinter aus gespeicherten Antworten, 13 s)
node --max-old-space-size=8000 modelle/klassen.mjs    packt die amtliche Breitenklasse jeder Strasse neu (1 Minute, aus den Daten für tests/netz, Ordner in NETZDATEN). Nach einer neuen Ausgabe der Kacheln nötig
node --max-old-space-size=8000 modelle/bauwerke.mjs   packt Galerien, Tunnel, Brücken und Unterführungen mit amtlicher Höhe neu (gleiche Daten)
node modelle/fahrleitung.mjs holt neu, welche Gleise laut OpenStreetMap keine Fahrleitung haben (eine Abfrage)
node --max-old-space-size=6000 modelle/fahrstreifen.mjs   holt Spurzahl und Einbahnen neu. Mit Ordner dahinter werden Antworten gespeichert und wiederverwendet
node --max-old-space-size=6000 modelle/abbiegen.mjs   holt Abbiegespuren, Busbuchten und Ausweichstellen neu (OpenStreetMap). Mit Ordner dahinter werden Antworten gespeichert und wiederverwendet
node --max-old-space-size=6000 modelle/verkehrsmenge.mjs <Datei.gpkg>   packt die Verkehrszahlen des Bundes neu (Adresse der Datei, 102 MB, steht im Skript)
node modelle/tiere.mjs       baut Kuh, Schaf und Ziege neu (30 s). Mit --bild=<Ordner> kuh nur Vorschaubilder eines Tiers
node modelle/passanten.mjs   baut die vier Figuren der Leute zu Fuss neu (15 s). Mit --bild=<Ordner> dazu Vorschaubilder
node modelle/waffen.mjs      baut die fünf Waffen neu (Vorlagen in modelle/vorlagen/quaternius/waffen). Mit --bild=<Ordner> nur Vorschaubilder
node modelle/perrons.mjs     holt alle Perrons der Schweiz neu aus OpenStreetMap (eine Abfrage)
node modelle/hoefe.mjs       holt alle Bauernhöfe der Schweiz neu aus OpenStreetMap (eine Abfrage)
node modelle/tankstellen.mjs holt alle Tankstellen und Ladestationen neu aus OpenStreetMap (eine Abfrage). Mit gespeicherter Antwort dahinter ohne Netz
node modelle/brunnen.mjs     holt alle Brunnen neu aus OpenStreetMap (eine Abfrage). Mit gespeicherter Antwort dahinter ohne Netz
node modelle/ortsbilder.mjs  schreibt die Farben bekannter Häuser neu (Tabelle im Skript, bis jetzt das Städtli Werdenberg)
node modelle/saeulen.mjs     baut Zapfsäulen, Ladesäulen, Zapfhahn und Stecker neu. Mit --bild=<Ordner> nur Vorschaubilder
node modelle/paesse.mjs      holt die sechs Passstrassen neu (OpenStreetMap, Lage und Höhen von swisstopo). Mit Ordner dahinter werden Antworten gespeichert und wiederverwendet
node modelle/hausfarben.mjs <osm.json> <fotos.json>   verpackt die echten Hausfarben (Listen in modelle/privat/fassaden, nur lokal)
node modelle/wetterstationen.mjs   holt Ort und Höhe der Messstationen von MeteoSchweiz neu
node modelle/menubilder.mjs [Ordner]   zeichnet die Bilder im Startmenü neu (1 Minute, echter Chrome, nimmt die öffentliche Fassung). Mit Ordner werden die Aufnahmen gespeichert und wiederverwendet, --nur=pass,frei für einzelne
node modelle/autos.mjs --klang   schreibt nur die Motorart in die umgewandelten fremden Autos
node modelle/autos.mjs --sicht   dasselbe für Auge, Blickwinkel, Anzeige und Bildschirm (Valkyrie, Astro)
node modelle/paketautos.mjs <Ordner> [Kürzel ...]   wandelt die 33 Autos der zwei Pakete um (12 Minuten, mit `--bild=<Ordner>` nur Vorschaubilder, mit `--auch` beides; <Ordner> enthält polyy/ und circuit/), danach innenneu.mjs mit denselben Kürzeln und parkautos.mjs. `LAGER=<Ordner>` davor merkt sich die Blechhaut: Beim Nachbessern eines Autos viel schneller, nach einer Änderung an blech.mjs den Ordner leeren
node modelle/paketautos.mjs --fahr   trägt nur die Fahrwerte aus paketliste.mjs nach
node modelle/parkautos.mjs   baut die geparkten Autos neu (4 Minuten, mit --eigene 16 s ohne die fremden). Nach jeder Änderung an eigenautos.mjs nötig
npm run klang            rechnet alle Geräusche als WAV nach tests/ton (zum Anhören)
node tests/messen.mjs 2  misst Start, Bildzeit, Ruckler, Speicher und Netz auf Stufe 2 (0 bis 3) in echtem Chrome. --orte=Zuerich,Rheintal, --drossel=4 (langsamer Prozessor), --dauer=30 (Minuten), ZIEL=<Ordner> für einen anderen Bau. Daneben nichts anderes laufen lassen
```

Name, Untertitel, Heimatort und Dateiname stehen in `einstellungen.json`. Nach jeder Änderung bauen, nie `dist/` von Hand ändern.

## Aufbau

| Datei | Inhalt |
|---|---|
| `bau.mjs` | Bau-Skript. Ersetzt `/*PHYSIK*/`, `/*NATURTON*/`, `/*SCHADEN*/`, `/*UEBERSCHLAG*/`, `/*WISCHER*/`, `/*LENKRAD*/`, `/*FAHRZEUG*/`, `/*EBIKE*/`, `/*EIGENHAUS*/`, `/*NETZ*/`, `/*PFOSTEN*/`, `/*LIEGT*/`, `/*BRUECKEN*/`, `/*STEGE*/`, `/*DURCHFAHRT*/`, `/*TUNNEL*/`, `/*BAUWERKE*/`, `/*STRASSENBETT*/`, `/*TROTTOIR*/`, `/*INSELN*/`, `/*DACH*/`, `/*PLANKEN*/`, `/*GLEISE*/`, `/*ZUEGE*/`, `/*UEBERGANG*/`, `/*BAUMSCHNITT*/`, `/*HECKEN*/`, `/*ZAUN*/`, `/*LEITUNG*/`, `/*STRASSENZEUG*/`, `/*FAHRSTREIFEN*/`, `/*ABBIEGEN*/`, `/*MENGE*/`, `/*SCHILDER*/`, `/*AMPELN*/`, `/*FAHRDATEN*/`, `/*FIGUR*/`, `/*PARK*/`, `/*KOERPER*/`, `/*SPUREN*/`, `/*ECHTZEIT*/`, `/*WETTER*/`, `/*VERKEHR*/`, `/*ZUFUSS*/`, `/*LOSE*/`, `/*BLUT*/`, `/*WAFFEN*/`, `/*TIERE*/`, `/*PASSANTEN*/`, `/*ASSISTENT*/`, `/*TASTEN*/`, `/*GLOCKEN*/`, `/*SUCHE*/`, `/*TOUREN*/`, `/*RENNEN*/`, `/*COCKPIT*/`, `/*LADEBALKEN*/`, `/*RADIO*/`, `/*NAVI*/`, `/*WEGWEISER*/`, `/*SIGNALE*/`, `/*SPERRFLAECHEN*/`, `/*SPIEGEL*/`, `/*TANKEN*/`, `/*BRUNNEN*/`, `/*BILDNACH*/`, `/*MENUE*/` in `haupt.js` (und `/*MENUE*/` für die Stile im Kopf von `rahmen.html`) und prüft die Syntax |
| `quelle/rahmen.html` | HTML und CSS, Startmenü, Einstellungen |
| `quelle/kopfteil.js` | Adressen der Dienste, Sprungziele `ORTE`, Abrufe (`holeJson`, `nochmal`), gemerkte Werte, Ladeanzeige |
| `quelle/haupt.js` | Hauptprogramm: WebGPU, Luftbild, Gelände, 3D-Kacheln, Kamera, Bildaufbau, Qualität, Ton-Anbindung |
| `quelle/natur.js` | Baummodelle, Hausstile (`hausstil`), Fahrzeugliste `FAHRZEUGE` (Masse, Kamera, Höchsttempo) |
| `quelle/fahrdaten.js` | Zahlen zur Fahrphysik: Beläge `BODEN`, Fahrwerke `FW`, Fahrprofile `PROFILE`, Fahrhilfen |
| `quelle/physik.js` | Fahrphysik im festen Takt: Untergrund, Reifen, Getriebe, Lenkung, Federung (`takt`), Zwischenbild |
| `quelle/koerper.js` | Alle anderen Fahrzeuge als Körper: Stoss, Reibung, Schlafen, Räder drehen (`kkTakt`) |
| `quelle/spuren.js` | Fahrspuren in Gras und Erde (`spurSchritt`), Brocken, Grasbüschel, Steine und Staub hinter den Rädern (`brockenSchritt`) |
| `quelle/wetter.js` | Wetter und Jahreszeiten: Lagen (`WETTER`, `JAHR`), Nässe, Schneedecke, Nebelschicht, Blitz, kahle Zweige |
| `quelle/figur.js` | Figuren: Skelett, Bewegungen, Haltung aus Zielen für Hände und Füsse, Matrizen |
| `quelle/zufuss.js` | Zu Fuss gehen, ein- und aussteigen, Autos übernehmen, andere Leute |
| `quelle/lose.js` | Angefahrene Leute als lose Körper: Stoss, Flug, Schlittern, liegen bleiben oder aufstehen (`loWirf`, `loTakt`) |
| `quelle/blut.js` | Blut beim Anfahren und bei Schüssen, ab Werk aus: Tropfen, Flecken, Lache (`bluTreff`, `bluSchuss`, `bluSchritt`) |
| `quelle/waffen.js` | Waffen zu Fuss, ab Werk aus: ziehen, zielen, schiessen, Treffer, Haltung der Hände (`wfStrahl`, `wfSchuss`, `wfHaltung`) |
| `quelle/tiere.js` | Kühe, Schafe, Ziegen: wo welche Herde weidet (`tiWahl`), Verhalten (`tiDenk`, `tiereTakt`), Kuhglocken |
| `quelle/passanten.js` | Leute zu Fuss: Wegnetz aus Trottoirs, Streifen und Perrons (`psNetz`), Verhalten (`psDenk`, `psTakt`), wann Autos halten (`psFuerAuto`, `psImWeg`) |
| `quelle/assistent.js` | Tempomat, Spurhalte- und Notbremsassistent, zwischen Eingabe und Fahrphysik (`asHilf`) |
| `quelle/tasten.js` | Tastenbelegung (`TATEN`) und ihre Liste in den Einstellungen |
| `quelle/fahrzeug.js` | Modelle auspacken, bewegliche Teile (`haltung`): Räder, Lenkung, Beine, Arme am Lenkrad |
| `quelle/wischer.js` | Regen auf der Scheibe und Scheibenwischer: Frontscheibe finden (`wiMessen`), Antrieb (`wiTakt`), Blätter (`wiNetz`) |
| `quelle/lenkrad.js` | Lenkrad mit Pedalen: anlernen (`lrLernen`), auslesen (`lrLies`), Kraft (`lrMoment`, `lrKraft`), Gamepad vibrieren (`lrRuettel`) |
| `quelle/schaden.js` | Schäden: Beulen, zersprungene Scheiben, kaputte Lampen (`sdBeule`), Plätze im Grafikspeicher (`sdPlatz`) |
| `quelle/ueberschlag.js` | Überschläge: freier Körper (`ubTakt`), wann etwas kippt (`ubPruef`, `ubStossIch`), aufrichten und reparieren (`helfen`) |
| `quelle/naturton.js` | Vögel, Bäche, Laub im Wind, Grillen, Rufe der Weidetiere: was wo zu hören ist (`ntSchritt`), Strophen (`VOGEL`) |
| `quelle/ebike.js` | E-Bike: beim Laden aus dem Velo abgeleitet |
| `quelle/eigenhaus.js` | Einzelne Häuser genau nachgebaut oder in ihren echten Farben, siehe «Eigene Häuser»; Farben im ganzen Land (`landFarbe`) |
| `quelle/netz.js` | Strassen und Gewässer aus Vektorkacheln, Abstandskarten, Brückengeländer |
| `quelle/leitpfosten.js` | Leitpfosten: Standorte, Form, umfahren; gemeinsame Rechnung für alles, was wegfliegt (`stabTakt`, `stabStoss`), und Aufprallgeräusche (`aufprall`, `krachTon`) |
| `quelle/schilder.js` | Tempotafeln, Strassenlampen und Ampeln umfahren: knicken, abreissen, kippen (`schildTakt`) |
| `quelle/liegt.js` | Merkt sich für die Sitzung, was umgefahren oder verschoben wurde (`lgMerke`, `lgSuche`) |
| `quelle/zaun.js` | Zäune aus OpenStreetMap und um Weiden mit Tieren, Bauarten `ZART`, umfahren (`zaunTakt`) |
| `quelle/glocken.js` | Kirchenglocken: Türme suchen, Läuteplan (`gelaeut`), Schweizer Zeit |
| `quelle/tunnel.js` | Tunnel, Unterführungen und Galerien: Höhenlinie, Portale, Röhren, Verzweigungen, Loch im Gelände, Kollision, Licht |
| `quelle/bauwerke.js` | Amtliche Höhen und Galerien den Strassenlinien zuordnen (`kbLesen`) |
| `quelle/sperrflaechen.js` | Schraffierte Flächen zwischen Rampe und Autobahn und vor Verkehrsinseln |
| `quelle/strassenbett.js` | Ebenes Strassenbett mit Böschung: Höhen je Strasse (`sbRechne`, `sbGlatt`, `sbKnoten`, `sbGraben`), eingerechnet wird es im Arbeiter (`bett`) |
| `quelle/trottoir.js` | Trottoirs: Verlauf je Strassenseite, Ecken, Randstein und Belag, Höhe für Räder und Füsse (`gwHoehe`) |
| `quelle/inseln.js` | Verkehrsinseln: Körper, Tafel, Platz daneben für den Verkehr |
| `quelle/brunnen.js` | Brunnen: Platz suchen, Formen, Wasser |
| `quelle/dach.js` | Dächer als fester Boden: `dachHoehe`, `hausdach` |
| `quelle/leitplanken.js` | Leitplanken an Autobahnen, Autostrassen und Rampen, dazu an Bergstrassen am Hang |
| `quelle/bruecken.js` | Brücken: eigene Platten, wo swisstopo keine hat, Pfeiler; Hilfen für Linien (`aufLinie`, `laenge`, `lotAuf`) |
| `quelle/stege.js` | Bäche unter Strassen und Wegen: Stege, Durchlässe, Öffnungen eingedolter Bäche; gedeckte Brücken öffnen |
| `quelle/durchfahrt.js` | Durchfahrten: Häuser, die quer über einer Strasse stehen, bekommen eine Öffnung mit Wänden und Decke (`dfSuche`, `dfForm`) |
| `quelle/gleise.js` | Bahngleise und Tramschienen: Schotterbett, Schwellen, Schienen; `gleisLage` = Höhe der Schienen, auch für die Züge |
| `quelle/fahrleitung.js` | Fahrleitungen: Masten, Ausleger, Joche, Drähte, Tram, Stromschiene im Tunnel |
| `quelle/zuege.js` | Züge, Güterzüge und Trams: Weg auf den Gleisen, Tempo und Ankunftszeiten, Halte, Vortritt unter Zügen, Wagen aufstellen, Klang |
| `quelle/bahnuebergang.js` | Bahnübergänge: Schranken, Blinklicht, Andreaskreuz, Haltelinie, Glocke; Schranken brechen ab |
| `quelle/baumschnitt.js` | Bäume an Strassen: Abstand und freie Höhe je Baum (`schnittPlan`), verformt wird im Shader (`schnitt`); feste Stämme (`stammSchritt`) |
| `quelle/hecken.js` | Hecken: auspacken (auch Hilfen `osmTeil`, `hkZahl`), neben die Strasse rücken, Körper und Blattbüschel, Kollision |
| `quelle/strassenzeug.js` | Fussgängerstreifen, Strassenlampen, Tempotafeln, erlaubtes Tempo je Strassenlinie (`l.vt`) |
| `quelle/ampeln.js` | Ampeln: Schaltung (`ampelBild`), Haltelinie, Standort, Formen, was ein Auto vor sich hat (`ampelnVoraus`) |
| `quelle/parkplatz.js` | Geparkte Autos: aufstellen, zeichnen, Kollision |
| `quelle/verkehr.js` | Fahrende Autos: Weg suchen, vorausschauen, bewegen |
| `quelle/suche.js` | Adresssuche, Losfahren und Pause, Startplatz auf der Strasse |
| `quelle/menue.js`, `quelle/menue.css` | Startmenü: Bereiche, Garage, Karten der Pässe, Bedienung mit Pfeilen und Gamepad |
| `quelle/touren.js` | Eigene Touren: GPX lesen, Linie am Boden, Höhenprofil, letzte Touren |
| `quelle/navi.js`, `quelle/navirechner.js` | Navigation: Anzeige, Ansagen, neu rechnen; Routensuche in einem eigenen Arbeiter |
| `quelle/wegweiser.js` | Ortstafeln, Wegweiser, Vorwegweiser, Stop und Kein Vortritt: aufstellen, Texte zeichnen, Linien am Boden |
| `quelle/signale.js` | Weitere Signale (Hauptstrasse, Einbahn, Verbote, Gefahren), Bodenwellen, Velostreifen, Trottoirs nach OpenStreetMap |
| `quelle/rennen.js` | Passfahrten auf Zeit: Uhr, Zwischenzeiten, Bestenliste, Geisterauto |
| `quelle/cockpit.js` | Bildschirm hinter dem Lenkrad: Drehzahl, Tempo, Karte, Limite (`ckMalen`) |
| `quelle/spiegel.js` | Rückspiegel: drei Kameras nach hinten (`rsPlan`, `rsMalen`) |
| `quelle/tanken.js` | Tank und Batterie, Verbrauch, Zapfsäulen und Ladesäulen aufstellen, Ablauf beim Tanken und Laden |
| `quelle/bildnach.js`, `quelle/nach.wgsl` | Nachbearbeitung: Schatten in Ecken, Spiegelungen, Lichtschein, Blendung am Tunnel |
| `quelle/radio.js` | Schweizer Webradios im Auto: Senderliste `SENDER`, Bedienung auf dem mittleren Bildschirm (`raBild`, `raTipp`) |
| `quelle/fahrstreifen.js` | Spurzahl, Einbahnen, Bodenlinien an Rampen und Kreiseln, Ecken am Kreisel |
| `quelle/abbiegen.js` | Einspurstrecken vor Kreuzungen, Pfeile, Busbuchten, Ausweichstellen; welche Spur der Verkehr nimmt |
| `quelle/verkehrsmenge.js` | Wie viele Autos je Strasse, Stunde, Wochentag und Jahreszeit (`mgAutos`) |
| `quelle/echtzeit.js` | Echtes Wetter und echte Tageszeit: Messwerte holen, Wetterlage daraus schliessen (`ezLage`), Schneegrenze, Sonnenstand |
| `quelle/klang.js` | Klangerzeugung im AudioWorklet, Motorarten `MOTOREN` |
| `quelle/krach.js` | Aufprall der Fahrzeuge, vorausberechnet (`krachBau`); `bau.mjs` hängt die Datei an den Arbeiter an |
| `quelle/arbeiter.js` | Web Worker: lädt und entpackt Bilder, Gelände, Häuser, Bäume, Vektorkacheln; misst Strassenbreiten; sucht geparkte Autos im Luftbild (`parkplatz`) |
| `quelle/blattbilder.js` | Bilder für Bäume, Hecken und kahle Zweige samt Verkleinerungen; `bau.mjs` hängt die Datei an den Arbeiter an |
| `quelle/ladebalken.js` | Ladebalken bei Start und neuem Standort: was noch fehlt (`ldOffen`), wann alles da ist (`ldRechne`) |
| `quelle/shader.wgsl` | alle Hauptshader (Boden, Strasse, Wasser, Haus, Baum, Gras, Fahrzeug, Glas, Himmel) |
| `quelle/rechnen.wgsl` | Compute: Bäume und Gras auswählen |
| `quelle/wege.wgsl` | Strassen und Bäche als Abstandskarte von oben zeichnen |
| `modelle/` | Fahrzeugmodelle, siehe unten |
| `modelle/eigenautos.mjs` | die neun eigenen Autos: Tabelle `AUTOS`, Karosserie, Räder, Sitze, Cockpit → `modelle/eigenautos.json` |
| `modelle/lenkrad.mjs` | eigenes Lenkrad für alle Autos ohne eigenes → `modelle/lenkrad.json` |
| `modelle/innenraum.mjs`, `modelle/innenneu.mjs` | Bauteile für Armaturenbrett, Konsole, Türen, Nähte, Lichtlinie; eingebaut ins eingebaute Auto → `modelle/stamminnen.json` und in die fremden |
| `modelle/sitze.mjs` | eigene Sitze: Vordersitz mit fester Kopfstütze und Rückbank, für alle Autos ohne eigene |
| `modelle/aussen.mjs` | rechnet je Dreieck, was man von aussen sieht (37 Richtungen); damit findet der Innenneubau Teile, die durchs Blech stechen |
| `modelle/karosserie.mjs` | Werkzeuge dafür: Hülle aus Kurven, Netz, Ausschneiden, Linien auf der Fläche, Drehteile, Vorschau |
| `modelle/baeume.mjs`, `modelle/blaetter.mjs` | eigene Bäume wachsen lassen und Blätter zeichnen → `modelle/baeume.json` |
| `modelle/gras.mjs` | eigene Wiese: 256 Halmformen und eine kachelbare Aufsicht → `modelle/gras.json` |
| `modelle/autos.mjs` | fremde Autos (heruntergeladen): Werkstoffe, Räder, Innenraum, Verdeckung, ausdünnen, packen nach `modelle/privat/auto_<Kürzel>.json` |
| `modelle/paketautos.mjs`, `modelle/paketliste.mjs` | 33 Autos aus zwei Paketen: Umwandlung und Tabelle mit Namen, Farben, Fahrwerten und Anbauteilen → `modelle/frei/` (CC0) und `modelle/privat/` |
| `modelle/blech.mjs`, `modelle/runden.mjs`, `modelle/anbau.mjs`, `modelle/leuchten.mjs`, `modelle/loecher.mjs`, `modelle/spiegelbau.mjs` | dazu: neue glatte Blechhaut für die Autos von Polyy; kantige Vorlagen runden; Auspuff, Leisten, Flügel, Heckschürze, Spiegelglas; Scheinwerfer, Rücklichter und Gitter; kleine Löcher im Blech schliessen; eigene Aussenspiegel samt Türblech |
| `modelle/schild.mjs` | Kontrollschilder aller Autos: Nummer, Schrift, Wappen, Rahmen, Platz an der Karosserie |
| `modelle/parkautos.mjs` | geparkte Autos: die neun eigenen und die drei freien vereinfacht nach `modelle/parkautos.json`, die der zwei Pakete nach `modelle/privat/paketpark.json`, die älteren fremden nach `modelle/privat/parkautos.json` |
| `modelle/figur.mjs`, `modelle/figurpack.mjs`, `modelle/charakter.mjs` | eigene Figur → `modelle/figur.json`; Packen für beide; fremder Charakter → `modelle/privat/figur.json` |
| `modelle/zug.mjs` | eigene Züge: Doppelstockzug, Schmalspurzug, Tram, Lokomotive und vier Güterwagen → `modelle/zug.json` |
| `modelle/zaeune.mjs`, `modelle/schmal.mjs` | Verlauf der Zäune; schmale Strassen für Autos → `modelle/zaeune.json`, `modelle/schmal.json` (ODbL) |
| `modelle/tiere.mjs` | eigene Tiere: Tabelle `TIERE`, Körper, Gelenke, Haltungen → `modelle/tiere.json` |
| `modelle/basisfigur.mjs`, `modelle/passanten.mjs` | Figuren von Quaternius (CC0) lesen und umformen; vier Leute mit Kleidern zur Auswahl → `modelle/passanten.json` |
| `modelle/waffen.mjs` | fünf Waffen nach Vorlagen von Quaternius (CC0) → `modelle/waffen.json` |
| `modelle/perrons.mjs` | Umrisse der Perrons → `modelle/perrons.json` (ODbL) |
| `modelle/hoefe.mjs` | Standorte der Bauernhöfe → `modelle/hoefe.json` (nur Orte, ODbL) |
| `modelle/tankstellen.mjs` | Tankstellen (Lage, Dach) und Ladestationen (Zahl, Leistung) → `modelle/tankstellen.json` (ODbL) |
| `modelle/brunnen.mjs` | Lage, Form und Grösse der Brunnen → `modelle/brunnen.json` (ODbL) |
| `modelle/ortsbilder.mjs` | Häuser in ihren echten Farben, nach Lage → `modelle/ortsbilder.json` |
| `modelle/saeulen.mjs` | eigene Zapfsäulen, Ladesäulen, Zapfhahn, Stecker → `modelle/saeulen.json` |
| `modelle/hecken.mjs`, `modelle/strassen.mjs`, `modelle/ampeln.mjs`, `modelle/bahnuebergaenge.mjs`, `modelle/fahrleitung.mjs` | packen OpenStreetMap-Daten in gleichnamige `.json` in `modelle/` (im Repo, ODbL) |
| `modelle/wegnetz.mjs`, `modelle/schilder.mjs` | Strassennetz mit Namen, Einbahnen und Abbiegeverboten → `modelle/wegnetz.json`; Tafeln mit Ortsnamen → `modelle/schilder.json` (beide ODbL) |
| `modelle/signale.mjs` | Signale, Bodenwellen, Velostreifen und Trottoirs je Strassenseite → `modelle/signale.json` (ODbL) |
| `modelle/fahrstreifen.mjs` | Spurzahl und Einbahnen → `modelle/fahrstreifen.json` (ODbL) |
| `modelle/abbiegen.mjs` | Spuren je Richtung mit Pfeilen, Busbuchten, Ausweichstellen → `modelle/abbiegen.json` (ODbL) |
| `modelle/bauwerke.mjs`, `modelle/klassen.mjs` | amtliche Höhen an Bauwerken → `modelle/bauwerke.json`; Breitenklasse, Fahrerlaubnis und Plätze je Strassenlinie → `modelle/klassen.json` (beide swissTLM3D © swisstopo) |
| `modelle/verkehrsmenge.mjs` | Fahrzeuge je Tag und Strasse, Verlauf über den Tag → `modelle/verkehrsmenge.json` (ARE, CC BY) |
| `modelle/paesse.mjs` | Verlauf der Passstrassen → `modelle/paesse.json` (ODbL) |
| `modelle/hausfarben.mjs` | echte Hausfarben aus OpenStreetMap und freien Strassenfotos → `modelle/hausfarben.json` (ODbL und CC BY-SA 4.0) |
| `modelle/wetterstationen.mjs` | Ort und Höhe der Messstationen, dazu welche die Wärmestrahlung des Himmels messen → `modelle/wetterstationen.json` (MeteoSchweiz) |
| `modelle/formate.mjs` | liest FBX (binär), .blend (ab Blender 2.8, Netze bis Blender 3 über `alt`), Collada und glTF (`glb`) ohne fremde Programme |
| `modelle/menubilder.mjs` | macht aus Aufnahmen im Spiel gezeichnete Bilder → `modelle/menubilder.json` |
| `modelle/bild.mjs` | gemeinsame Bildhelfer für Bäume, Gras und Autos |
| `tests/netz/` | Vergleich des Strassennetzes mit swissTLM3D im ganzen Land; die Daten (16 GB) liegen nie im Repo |
| `berichte/` | Analyse des Strassennetzes vom 1.1.2027 mit Befunden B1 bis B18, Befundliste und Backlog |

`haupt.js` ist eine grosse `async function start()`. Die eingesetzten Dateien teilen sich deren Variablen. **Reihenfolge beachten:** `const`/`let` aus einem späteren Teil sind beim Start eines früheren noch nicht da (führte schon zu «Cannot access … before initialization»). Ebenso ein vergessenes `const`: Es überschreibt still eine Variable des Hauptprogramms (ein `offen` im Verkehr setzte so laufend das Tempo auf null). Der Verkehrstest läuft darum im strengen Modus. **Lader, die früh beginnen** (gepackte Daten auspacken), dürfen nie eine Variable setzen, die erst später im Programm steht: Auf Andis PC war die grosse Datei schneller fertig als das Programm, dann fehlten Markierungen, Leitplanken, Brücken und Tunnel im ganzen Land (geprüft in `bedienung`, Teil «Daten»).

## Koordinaten

- Lokal in Metern: x Ost, y Nord, z Höhe (ellipsoidisch, nicht ü. M.), um den Ursprung `ort`. Umrechnen mit `zuXY(lat, lon)` und `zuGrad(x, y)`. Springt man über 14 km weit, setzt `neuerNullpunkt` alles neu auf: Gemerkte Meterangaben zeigen danach anderswohin (Tests merken sich ihren Ort darum in Grad).
- Kurs in Radiant, 0 = Nord, im Uhrzeigersinn. `versetzt(vor, links)` rechnet vom Fahrzeug aus.
- Fahrzeugraum: x vorn, y links, z oben. `nick` positiv = Nase hoch, `roll` positiv = linke Seite hoch. (Ein Vorzeichenfehler hier liess das Auto gegen den Hang kippen.)
- Auf der Grafikkarte ist alles relativ zur Kamera, Tiefe umgekehrt (1 nah, 0 fern).

## Datenquellen (alle ohne Schlüssel, CORS offen)

- Gelände: `3d.geo.admin.ch/ch.swisstopo.terrain.3d/v1` (quantized mesh, bis Stufe 18). Fehlende Kacheln antworten mit **403**, dann wird aus der Elternkachel verfeinert (`viertel`).
- Häuser `ch.swisstopo.swissbuildings3d.3d`, Brücken `ch.swisstopo.swisstlm3d.3d` (b3dm, Draco), Bäume `ch.swisstopo.vegetation.3d` (`.i3dm`, tatsächlich cmpt-Behälter; Spalte `Height` = Bodenhöhe).
- Luftbild und Landeskarte: `wmts.geo.admin.ch`. Vektorkacheln: `vectortiles.geo.admin.ch` (OpenMapTiles-Schema, höchstens Stufe 14, keine Strassenbreiten und keine Kennzeichnung von Velowegen).
- Breitenklassen, Höhen und Galerien an Bauwerken: swissTLM3D, einmal geholt und eingepackt, siehe «Amtliche Strassendaten».
- Strassenbreiten: `ch.swisstopo.swisstlm3d-strassen` (Kartenkachel, Breitenklasse steckt in der Zeichnung) und `ch.kantone.cadastralwebmap-farbe` (amtliche Vermessung), siehe «Strassenbreite».
- Wiesen, Weiden und Alpen: `ch.blw.landwirtschaftliche-nutzungsflaechen` als Bildkachel (`wmts.geo.admin.ch`, nur die Farbe sagt die Nutzung), siehe «Tiere auf den Weiden».
- Adressen, Höhe ü. M., Gebäuderegister: `api3.geo.admin.ch`.
- Messwerte, Schneehöhen und nachts die Wärmestrahlung des Himmels von MeteoSchweiz: `data.geo.admin.ch`, nur wenn «Wetter und Uhrzeit wie gerade am Ort» an ist.
- Höhen für GPX-Dateien ohne Höhenangaben: Profildienst `api3.geo.admin.ch` (höchstens 200 Punkte).
- Draco-Entpacker: `cdn.jsdelivr.net`.
- Hecken, Ampeln, Lampen, Streifen, Tempolimiten, Ausrüstung der Bahnübergänge, Gleise ohne Fahrleitung, Perrons, Zäune, schmale Autostrassen, Tankstellen, Ladestationen, Brunnen, Abbiegespuren, Busbuchten, Ausweichstellen, Verbote, Bodenwellen und Velostreifen: OpenStreetMap, einmal geholt und eingepackt, siehe «Daten aus OpenStreetMap».
- Farben einzelner Häuser: OpenStreetMap und freie Strassenfotos (Panoramax, KartaView), einmal ausgewertet und eingepackt, siehe «Hausfarben im ganzen Land».
- Verkehrsmenge je Strasse: Verkehrsmodell des Bundes (ARE), einmal geholt und eingepackt, siehe «Verkehrsmenge».

Erfunden (nicht in den Daten): Fassaden, Farben (ausser bei den Häusern in `hausfarben.json`), Markierungen, Sperrflächen, Randsteine, Geländer, Leitpfosten, Leitplanken, Brückenpfeiler, Höhenverlauf und Form der Tunnel, Stützen unter Dächern, Schotter und Schwellen, Standort und Bauart der Fahrleitungsmasten, Randsteine und Belag der Trottoirs, Standort der meisten Signale, Form der Bodenwellen, das Wetter und die Schneegrenze, die Tiere und wo sie stehen, die Leute, Verkehr, Züge und Trams samt Fahrplan, Bauart der meisten Zäune, Schaltzeiten der Ampeln, Zahl und genauer Platz der Zapfsäulen, Aussehen der Brunnen und bei den meisten die Bauart, Tankdeckel, Preise, Tankstand am Anfang.

## Abrufe und Störungen

- Nie `fetch(...).json()` direkt: `holeJson` hat eine Frist und prüft die Antwort. Im Arbeiter macht das `hole`.
- Nach einem Fehler entscheidet `nochmal(objekt, fehler, tun)`: 4xx ist endgültig (ausser 408 und 429), alles andere wird mit wachsendem Abstand bis zu achtmal wiederholt. Kommt das Internet zurück (`online`), beginnen aufgegebene Dateien von vorn.
- **Breite nach einer Störung:** Fällt der Kartendienst beim Messen aus, meldet `lager` das als Lücke (`LUECKE`). Die Strasse bekommt eine geratene Breite, und `nachMessen` holt die Messung nach, sobald der Dienst wieder antwortet. Vorher blieb sie zu schmal.
- Stürzt ein Arbeiter ab, ersetzt ihn `neuerArbeiter` und seine Aufträge kommen als Fehler zurück.
- **Gebäuderegister sparsam fragen:** `identify` ist laut swisstopo für einzelne Klicks gedacht, viele kleine Abfragen werden gesperrt. `amtSchritt` fragt darum nur bis 900 m ums Fahrzeug, in Feldern von rund 450 m, mit Vorrat 12 und danach 40 je Minute. 403 heisst zehn Minuten Pause.

## Laden und Ladebalken

Wunsch von Andi: Alles soll da sein, bevor man losfährt, dafür darf ein Balken kommen (`ladebalken.js`, Namen beginnen mit `ld`, Zahlen in `LDB`).

- **Wann:** beim Start im Menü, danach bei jedem Sprung über 400 m (`springe`). Solange `ldAn` gesetzt ist, steht das Fahrzeug. Der neue Nullpunkt mitten in der Fahrt (`springe(o, true)`) zeigt keinen.
- **Fertig** heisst: Gelände, Luftbild, Häuser, Bäume und Strassenbreiten sind da, und 1,3 s lang ist nichts Neues entstanden. `bauTaten` zählt dafür jeden `puffer`, den ein Bauschritt anlegt; ein Schritt, der ohne Ende neu baut, hielte den Balken auf. Hängt eine Datei, geht es nach 12 s ohne Fortschritt los, und nach 12 s kommt der Knopf «Losfahren, ohne zu warten».
- **Solange der Balken steht,** haben die Bauschritte 14 ms je Bild statt höchstens 7, laufen ohne Pause und mehrmals hintereinander, und 16 statt 2 Strassen werden zugleich vermessen. Brücken warten kürzer auf ihre Nachbarn, sobald alles geladen ist (`nochWarten`). Beim Fahren gilt das nicht, sonst ruckelt es.
- **Nachschub** (`Satz.nachschub`): Kommt eine Kachel an, geht sofort die nächste weg. Vorher geschah das nur alle 160 ms, 25 Häuserkacheln in der Sekunde. `einbauen` stellt sie mit Zeitbudget je Bild auf. Bis der Boden unter dem Fahrzeug da ist, bekommen Häuser und Luftbild nur wenige Plätze.
- **Nach acht Fehlern** gibt `nochmal` auf, `spaeter` versucht es nach rund einer Minute nochmals. Vorher blieb die Lücke für immer.
- Tests springen mit `gams.springe` ohne Balken, mit Balken geht `gams.ladebalken.springe`.
- Gemessen auf Andis PC, Stufe «Hoch», leerer Zwischenspeicher, je ein Lauf: Start rund 10 s ab Aufruf bis im Spiel, Balken in Buchs 6 s, Klausen 5 s, Lugano 10 s, Zürich Bahnhof 15 s; danach kam in 6 s nichts oder fast nichts mehr dazu. Hat der Kartendienst die Vermessung einer Gegend noch nicht vorbereitet, dauert es deutlich länger (Zürich beim ersten Mal 26 bis 34 s). In der alten Fassung fehlten in Buchs nach 32 s noch 311 Häuserkacheln, in Zürich nach 48 s noch 724.
- Grenzen: Der erste Start übersetzt die Shader, das dauert rund 2 s. Geländekacheln, die achtmal scheitern, bleiben aus der gröberen Stufe gerechnet.

## Startmenü

Wunsch von Andi: im Stil von GTA (`menue.js`, Namen beginnen mit `mn`). **Nur der Stil, keine Schrift, kein Zeichen und kein Bild daraus.** Die Bilder sind eigene: Aufnahmen aus dem Spiel mit eigenen Fahrzeugen, von `menubilder.mjs` in eine Zeichnung verwandelt. Sie stehen als Stile im Kopf der Seite und sind darum da, bevor der Rest geladen ist.

- **Bereiche:** Freie Fahrt, Passrennen, Touren, Garage, Einstellungen (`mnSeite`, `#laden[data-seite]`). «Losfahren», Ladebalken und Fahrzeug stehen immer unten. Solange geladen wird, darf man alles schon wählen (`mnFrueh` merkt sich sogar Klicks vor dem Start des Programms).
- **Einstellungen gibt es nur einmal:** `#panel` wandert ins Menü und beim Schliessen zurück. Sieben Bereiche (Wunsch von Andi): Fahrt, Fahren, Welt, Grafik, Ton, Steuerung, Info. Links wählt man (`#pnav`, auf schmalen Bildschirmen oben), rechts steht einer davon (`mnGruppe`), im Menü und im Spiel gleich. Jede Einstellung gehört in eine `.gruppe` in `rahmen.html`, seltene in deren `details.mehr` («Mehr: …»), Erklärungen in ein `small`. Was nur im Spiel Sinn hat, bekommt die Klasse `nurspiel`. Tests gehen mit `hin(p, Kennung)` zuerst an die richtige Stelle.
- **Garage:** Das Fahrzeug ist das echte 3D-Bild dahinter, `kamera` rückt es neben die Liste. Die Werte rechnet `fahrwerte`.
- **Pause:** Escape, M oder Start am Gamepad. Dahinter sieht man die Landschaft statt der Bilder (Klasse `pause`).
- **Alles steht still** (Wunsch von Andi), sobald Menü oder Einstellungen offen sind (`ruhAn`): eigenes Fahrzeug, Verkehr, Züge, Leute, Tiere, Wetter, Uhren, Ton. Beim Schliessen geht es mit demselben Tempo weiter. Solange noch geladen wird und 0,9 s nach einem Wechsel des Fahrzeugs läuft es. Ändert man etwas, läuft jeder Schritt einmal (`ruhNeu`), damit Schalter sofort wirken. Neue Abläufe, die Zeit zählen, müssen `ruhAn` beachten.
- **Pfeile und Gamepad:** `mnGeh` springt zum nächsten Feld in dieser Richtung, links und rechts verstellen Regler und Auswahlen.
- Ein neuer Ort beendet Tour und Passrennen.
- **Drosseln** (`verdeckt` in `haupt.js`): Verdecken die Bilder die Landschaft ganz und ist alles geladen, wird sie nur viermal je Sekunde gezeichnet. Gemessen auf Andis PC im Hauptmenü: 14 statt 52 W. In Garage und Pause läuft alles normal.

## Schutzregeln

`bau.mjs` schreibt eine CSP in die Seite: Ausgeführt wird nur das eine Programm (Prüfsumme), Verbindungen gehen nur zu swisstopo, zu jsdelivr und zu den Radiosendern (`media-src`, für den Titel zwei in `connect-src`). **Neue Datenquelle: Adresse in `regeln` eintragen**, sonst blockiert der Browser sie. Kein `eval`, kein `new Function`, kein `innerHTML`. Der Draco-Entpacker läuft nur, wenn seine Prüfsumme (`DRACO.summe`) stimmt; bei einer neuen Fassung neu rechnen. Tests laden ihren Code mit `page.evaluate`, weil `addScriptTag` an der CSP scheitert.

## Bedienung

Einstellungen, Tasten, Fahrzeug, Automodell und Ort stehen in `localStorage` unter `swissride.*` und werden beim Lesen geprüft (`pruefeOrt`, `stelle`). Neue Einstellung: Kennung in `MERKEN` eintragen. Tasten sind umstellbar: Neue Taten in `TATEN` (`tasten.js`) eintragen und in `TUN` oder `eingabe()` auswerten, nie `e.code` fest abfragen. Ist eine Taste vergeben, tauschen die zwei. Ab Werk: F ein- und aussteigen, X Handbremse, V Vollbild. Mit Tab gehören Pfeile und Leertaste dem Element mit Rahmen, nach einem Mausklick wieder dem Fahrzeug (`perTab`, `bedient`). Gamepad: rechter Trigger Gas, linker Bremse, linker Stick lenkt; zu Fuss geht man mit dem linken Stick in alle Richtungen, der rechte schaut. X, L3 oder der rechte Trigger rennt, Y steigt ein und aus. Auf Geräten mit Finger (`pointer: coarse`) kommen Steuerkreis und `#griffe` dazu, Tasten sind dort mindestens 44 px hoch.

## Fahrassistenten

Wunsch von Andi (`assistent.js`, Namen beginnen mit `as`, Zahlen in `ASSIST`). `eingabe()` gibt alles durch `asHilf`: hinein geht, was der Fahrer will, heraus, was das Fahrzeug bekommt. Die Physik weiss nichts davon.

- **Tempomat** (Taste T, LB am Gamepad, Knopf in den Einstellungen; Auto, Töff, Traktor): folgt dem erlaubten Tempo (`l.vt`, sonst Schätzung nach Strassenart), bremst rechtzeitig vor tieferen Limiten und Kurven, hält Abstand und hält hinter anderen an. Gas übersteuert, Bremse oder Handbremse schaltet aus. Schmale Strassen, Nässe, Schnee und Nebel machen ihn langsamer.
- **Spurhalteassistent** (`o_spurhalt`, Taste L, ab Werk aus; Auto, Traktor): lenkt auf die Mitte der Spur. Eigenes Lenken geht immer vor, danach greift er wieder ein. Auf der Autobahn wechselt Antippen die Spur. Wer zu schräg oder zu weit daneben fährt, lenkt allein.
- **Notbremsassistent** (`o_notbrems`, ab Werk aus; Auto, Traktor): `asStoss` rechnet voraus, ob der eigene Bogen Fahrzeuge, Leute, Tiere oder Züge trifft. Zuerst Warnton (`hupe: 4`), dann Vollbremsung. Neues Gas übersteuert 3 s lang. Häuser, Bäume und Leitplanken sieht er nicht.
- **Weg voraus:** `asW` ist aufgebaut wie ein Auto im Verkehr, darum gehen `vkPunkt` und `vkEcke`. An Kreuzungen folgt er der Navigation, sonst geht er geradeaus (`asWeiter`); mündet die Strasse quer ein, endet er. `asSuche` unterscheidet die Strasse auf der Brücke von jener darunter.
- Gemessen (künstliche Strassen): höchstens 0,6 m neben der Spurmitte in Kurven ab 18 m Radius; Halt vor stehenden Autos aus 15 bis 120 km/h.
- Grenzen: **Ampeln, Stop und Vortritt kennen sie nicht.** In sehr engen Kurven gibt es vereinzelt eine Warnung wegen Gegenverkehr, aber keine Bremsung.

## Lenkrad, Pedale, Kraftrückmeldung

Wunsch von Andi (`lenkrad.js`, Namen beginnen mit `lr`). Läuft an Andis Logitech-Lenkrad (Modell nicht bekannt, von Andi bestätigt), sonst nur an einem simulierten geprüft (`npm run bedienung`, Teil «Lenkrad»).

- **Anlernen:** Der Browser meldet Lenkräder ohne feste Belegung, darum zeigt man in den Einstellungen einmal jede Achse und Taste (`LRSCHRITT`). Gemerkt in `swissride.lenkrad`. Pedale dürfen ein eigenes Gerät sein. Bevor man ein Pedal bewegt, meldet der Browser 0 statt der Ruhelage: `lrPedal` wartet auf die erste Bewegung. Stockt das Bild beim ersten Druck, sieht das Anlernen das Pedal erst unterwegs; die Ruhelage ist dann dort, wohin es zuletzt ging und wo es still steht.
- **Fahren:** `eingabe()` gibt `direkt` mit, den Einschlag bei vollem Anschlag. Dann folgen die Räder ohne Glättung, Begrenzung und Gegenlenkhilfe, die nur für Tasten gedacht sind. Das Gaspedal regelt die ganze Motorkraft, rückwärts geht es mit einer angelernten Taste.
- **Kraft:** Der Browser kann das nur bei Gamepads (Vibration, Schalter `o_ruettel`). Für Logitech Driving Force Pro, Driving Force GT, G25, G27 und G29 schickt `lrKraft` die Befehle über WebHID (nur Chrome und Edge), Aufbau nach dem Linux-Treiber hid-lg4ff. Die Richtung misst `lrProbe` beim ersten Verbinden. Höchstens 60 % der Kraft, und `lrStill` schaltet sie in Menü, Hintergrund und beim Schliessen ab: Ein gesetzter Wert bleibt sonst am Gerät stehen.
- Grenzen: G920 und G923 sprechen ein anderes Protokoll, Thrustmaster und Fanatec auch: Lenken und Pedale gehen, Kraft nicht. Keine Kupplung und keine Gangschaltung.

## Grafik in Kürze

Pro Bild: Strassenkarten → Bodenkarte fürs Gras → Compute-Auswahl → Schatten (2–3 Stufen) → eine von fünf Richtungen des Spiegelbilds (`umgebungsbild`, 160 px, für Lack und Glas) → im Auto ein Rückspiegel → Hauptbild → Glas und Rotoren → ab «Hoch» Nachbearbeitung. Qualitätsstufen in `STUFE`; «Automatisch» regelt nach gemessener Bildzeit und geht nur auf «Maximal», wenn die Grafikkarte hochgerechnet unter 8 ms bleibt. Richtwert auf einem Mac (Apple-GPU, 1440 × 757): 7–9 ms pro Bild auf «Hoch».

**Lage und Inhalt gehören ins selbe Bild:** Die Strassenkarten und die Bodenkarte fürs Gras rücken mit dem Fahrzeug nach. `wegPlan` und `bodenPlan` legen die neue Lage fest, **bevor** `rahmenDaten` sie dem Shader gibt, gezeichnet wird danach. War die Reihenfolge verkehrt, lagen alle 28 m für ein Bild sämtliche Strassen am falschen Ort (kurzes Aufblitzen beim Fahren). `pruefung.karten` in `tests/fahrtests.js` prüft das über `gams.kartenLage()`.

**Schritte verteilen** (Andi: «ruckelt nach längerem Spielen»): `schritteTun` in `haupt.js` ruft alles auf, was mehrmals in der Sekunde nachsieht. `BAUEN` (Umgebung aufstellen) läuft der Reihe nach mit einem Zeitbudget je Bild, `LAUFEN` (Verkehr, Züge, Leute, Tiere) alle 160 ms, jeder Schritt in einem anderen Bild. Vorher liefen alle im selben Bild, das ruckelte fünfmal in der Sekunde und umso stärker, je mehr rundum geladen war. Neue Schritte dort eintragen und selbst begrenzen: nach jedem Stück `bauVoll()` fragen und `true` zurückgeben, wenn noch etwas übrig ist. Dann kommt derselbe Schritt im nächsten Bild nochmals dran (höchstens `SCHRITT.wieder` Mal); Rundenzähler nur weiterstellen, wenn `!bauWieder`. `gams.schrittZeit` zeigt je Schritt Zahl, Summe und längste Dauer. **Bodenhöhe:** `boden` merkt sich je Feld der Stufe 18 die zuletzt gefundene Kachel (`bodFein`, `bodGrob`). Wer Kacheln austauscht oder wegnimmt, muss diese Merker leeren. **Start:** Shader, die erst später gebraucht werden, entstehen nebenher (`rohre`, `satzVon`), das spart rund eine Sekunde. Gemessen bei 160 km/h durchs Rheintal: Bilder über 25 ms von 3,1 je Sekunde auf 0. Speicher: Heap und Grafikteile wachsen nicht. Die Seite selbst belegte im Dauerlauf vor der Optimierung nach 30 Minuten 2,8 statt 1,6 GB. Nach 100 s Fahrt war das zum grossen Teil Abfall, den Chrome spät wegräumt (1535 MB, nach erzwungenem Aufräumen 999). Dauerlauf vom 30.12.2026 (30 Minuten, 80 km, Stufe «Hoch»): Heap um 300 MB, die Seite wächst bis zur 20. Minute auf 2,8 GB und bleibt dann stehen, nach fünf weiten Sprüngen 3,0 GB; Bildrate immer 237 bis 239, höchstens 5 Bilder je Minute über 25 ms. Hochgeladene Puffer sofort freizugeben brachte messbar nichts.

## Licht, Schatten, Spiegelungen

Wunsch von Andi (`bildnach.js`, Namen beginnen mit `bn`, Zahlen in `BN`; Shader in `nach.wgsl`). Schalter `o_ecken`, `o_schein`, `o_spiegelung`, `o_wolken`, `o_detail`.

- **Ab «Hoch»** geht das Hauptbild zuerst in ein Zwischenbild (`BNF`, rgba16float), dann erst auf den Bildschirm. Auf «Niedrig» und «Mittel» wird direkt gezeichnet: Dort fehlen Eckenschatten, Lichtschein und Spiegelungen.
- **Ungültige Zahlen** (eine Potenz von etwas knapp Negativem) gibt es an Kanten, weil dort Werte über die Ecken hinaus gerechnet werden. Sie erschienen als einzelne weisse Punkte auf Reifen und Schwellern. `gueltig` in `bunt` und in `nach.wgsl` fängt sie ab.
- **Scharfe Kanten:** `fzgC` vergleicht die geglättete Normale mit der wirklichen Fläche (`gn`). Ohne das gab es schwarze und weisse Zacken an Türfugen.
- **Zwei Abmachungen im Zwischenbild:** Farbe über 1 heisst heller als weiss (`ueber` im Shader), Deckkraft über 1 heisst «spiegelt» (`spK`, Wasser und nasser Belag). Wer im Hauptbild etwas Durchsichtiges zeichnet, darf die Deckkraft nicht überschreiben.
- **Spiegelungen** sucht `spiegelung` im fertigen Bild. Was nicht im Bild ist, spiegelt sich auch nicht, dann bleibt der gerechnete Himmel. Nachts wird dazugezählt statt ersetzt, sonst verschwindet der Lichtkegel der Scheinwerfer.
- **Eckenschatten:** Gras bekommt nur wenig davon, es verdeckt sich überall selbst und wurde sonst einfach dunkel.
- **Blendung** (`bnBelichtung`, ab «Mittel»): Im Tunnel gewöhnt sich das Auge ans Dunkle, der Ausgang ist zuerst zu hell.
- **Wolkenschatten:** `wolkenSchatten` rechnet dieselben Wolken wie `himF`: immer beide ändern.
- **Strasse aus der Nähe** (`strassenDetail`, ab «Mittel»): Rillen, Risse, Flicken, Schachtdeckel, alles erfunden, gleicher Ort gleiches Bild. Die Rillen stehen im Blaukanal der Strassenkarte (Asphalt .70 bis .86, innerorts .92 bis 1). Bei Regen steht das Wasser in den Rillen.
- Gemessen auf Andis PC, Stufe «Hoch»: Licht, Schatten und Spiegelungen zusammen rund 0,3 ms je Bild, Strassendetails bis 0,15 ms.
- `bodT` ist nie `null`, sondern vor dem ersten Gelände `BODLEER`.

## Bäume und Wiesen

Standort und Höhe kommen von swisstopo, die Art ist gewürfelt (`art` im Shader). **Bäume, Wiese, Strassenlampen, Hecken und neun Autos sind selbst gebaut**, ohne etwas aus fremden Modellen zu übernehmen, und dürfen weitergegeben werden (Wunsch von Andi). `npm run bauen` erzeugt zwei Dateien:

- `dist/swissride.html`: alles Eigene und die 33 Autos der zwei Pakete (Wunsch von Andi vom 2.1.2027). Diese Datei darf veröffentlicht werden.
- `dist/swissride-full.html`: dasselbe und dazu zwölf fremde Autos und der fremde Charakter, siehe «Automodelle». Entsteht nur, wenn in `modelle/privat/` eines davon liegt.

**Fremde Modelle, `modelle/privat/` und `dist/*-full.html` nie committen oder veröffentlichen**, auch nicht umgewandelt: Die TurboSquid-Lizenz verbietet das Weitergeben, das GitHub-Repo ist öffentlich, bei den Autos kommen Markenrechte dazu, und bei Audi A7 und Aston Martin ist die Herkunft nicht einmal bekannt. `tests/einheiten.mjs` prüft mit Stichproben, dass nichts davon in der öffentlichen Datei steckt. In `modelle/privat/` liegen noch umgewandelte Bäume, Gras und Lampen aus fremden Paketen; sie werden nicht mehr benützt.

`NADEL` ist die Nummer der ersten Nadelbaum-Art (8); davor stehen alle Laubbäume, danach Fichte, Föhre und Lärche. Je Art drei Stufen nach `baumFein` und `baumMitte`, danach Fernbilder. Die Reihenfolge der Listen muss in `rechnen.wgsl` und `haupt.js` (`LF`, `LS`, `LG`) gleich sein.

**Freie Strassen** (Wunsch von Andi): Über Fahrbahnen bleiben 4,5 m frei, über Wegen 2,5 m (`SCHNITT` in `baumschnitt.js`). swisstopo kennt nur Ort und Höhe des Baums, die erfundene Krone hing sonst bis auf die Autos. `schnittSchritt` rechnet je Baum den Abstand zur Fahrbahn, die nötige Höhe über dem Stammfuss (am Hang mehr oder weniger) und die Richtung zur Strasse aus und legt sie in den zweiten Teil von `baumB` (ab `BMAX`). `schnitt` im Shader hebt Äste und Laub auf dieser Seite an; zu kleine Bäume werden dort schmaler. Wie tief eine Art hängt, steht als `krone` in `baeume.json` (rechnet `baeume.mjs` aus). Gilt für die Modelle, nicht für die Fernbilder. Stamm und Wurzelanläufe bleiben stehen (`ast` und `fuss` in `schnitt`): Ohne `fuss` hielt der Shader die Anläufe für Äste und zog sie als Zacken in die Höhe.

**Bäume auf dem Trottoir** (Wunsch von Andi): `schnittOrt` rückt sie hinter die Trottoirkante und aus den Ecken heraus, höchstens ein paar Meter; der Stamm streckt sich mit den gehobenen Ästen, sonst entstanden senkrechte Fäden.

**Bäume auf der Strasse:** Die Baumdaten sind oft älter als die Strasse. Steht ein Stamm mehr als 80 cm innerhalb des Fahrbahnrands oder ragt er durch eine Brücke, fällt der Baum weg (freie Höhe −1, `waldC` übergeht ihn).

**Platz für Bäume:** `BMAX` (524 288) reicht auf «Maximal» in waldreichen Gegenden nicht für 6 km im Umkreis. `baumPlatz` gibt dann die fernsten Kacheln frei und verkürzt die Sichtweite (`eng` am `Satz`), bis wieder Luft ist. Vorher galten Kacheln ohne Platz als geladen: Wer nach einigen Kilometern dort ankam, fuhr durch kahlen Wald.

**Stämme sind fest** (Wunsch von Andi): `stammSchritt` legt die Bäume ab 1,8 m Höhe im Umkreis von 50 m in `baumNah`, `anSaeule` in `netz.js` hält Fahrzeuge daran auf und dreht sie um den Berührungspunkt. Steht ein Stamm laut Daten auf einer Fahrbahn, bleibt er durchlässig, sonst wären Strassen gesperrt. Bäume fallen nie um.

Wiesen: Die Grundfarbe kommt immer vom Luftbild. `wiese` legt im Bodenshader die Aufsicht als Zeichnung darüber, `halm` zeichnet die Halme in drei Ringen (ganz nah 12 Halme je Büschel, dann 5, dann 3). `WIESE` ist die Bildebene der Aufsicht. Wo Gras wächst, entscheidet die Farbe des Luftbilds in `grasC`. Helle, schmale Striche (Parkfelder, Markierungen) sind ausgenommen: Dort ist auf beiden Seiten in 65 cm Abstand kein Grün.

## Strassenbreite

Die Vektorkacheln liefern nur die Mittellinie. `breite` im Arbeiter kombiniert drei Quellen:

1. **Breitenklasse** aus swissTLM3D: Fahrbahn ohne Trottoir. Sie steckt fertig in der Seite (`l.ak`, siehe «Amtliche Strassendaten»). Nur wo sie fehlt, wird sie wie früher (`klassen`, `breitenKlasse`) abgelesen aus Füllung und Randstärke der Kartenkachel Stufe 17. Klassen nach Objektkatalog: 2,81–4,20 / 4,21–6,20 / 6,21–8,20 / 8,21–10,20 / darüber.
2. **Amtliche Vermessung** (`avRaender`): graue Strassenfläche mit schwarzen Linien. Welche Linie der Fahrbahnrand ist, entscheidet die Klasse. Immer die Kacheln im Schweizer Raster nehmen (`2056/27`, 25 cm je Punkt, `lv95`): In der Web-Projektion ist diese Ebene verzerrt und bis 1,2 m verschoben. In einzelnen Gemeinden (Locarno) ist sie leer.
3. **Luftbild** (`randImLuftbild`), wo die Vermessung nichts hergibt.

Danach gleicht `angleichen` in `netz.js` die Breiten an: Zwei Linien derselben Strasse gehen über 18 m ineinander über, kurze Stücke und Brücken übernehmen die Breite der Nachbarn. `eckenPlan` rundet Einmündungen aus. `l.kl` ist die obere Grenze der Klasse (0 = unbekannt).

**Kurven:** Die Karte zeichnet Vielecke, `rund` im Arbeiter legt Bögen hinein. Die Richtung an einem Punkt wirkt höchstens doppelt so weit, wie das kürzere Nachbarstück lang ist, und nie so weit, dass die Linie mehr als rund 80 cm je Ende neben der Karte läge (`va`, `vb`, `bauch`): Vorher beulte ein kurzer Bogen die lange Gerade daneben aus, landesweit an 28 661 Stellen über 2 m, in Ittigen durch drei Häuser. Jetzt ist es keine mehr. Nach Änderungen `tests/netz/pruefe.mjs`.

**Breiter als die Klasse** (`WEITER`, `weiter()` in `breite`): Vor grossen Kreuzungen hat die Fahrbahn mehr Spuren, als die Klasse hergibt (gesehen in Haag). Nennt OpenStreetMap dort mehr Spuren, sucht die Messung weiter aussen nach einer Kante, die vor und zurück weiterläuft.

## Amtliche Strassendaten

Auftrag vom 1.1.2027, aus der Analyse in `berichte/`. Zwei Dateien aus swissTLM3D, gerechnet aus den Daten für `tests/netz`:

- **`klassen.json`** (0,9 MB): je Kartenkachel eine Prüfsumme und für jede Strassenlinie in der Reihenfolge der Kachel die amtliche Klasse (1 bis 7), dazu 8 = für Autos und 32 = gedachte Linie über einen Platz. `amtKlassen` im Arbeiter rechnet die Prüfsumme nach. **Hat swisstopo die Kachel geändert, gilt der Eintrag nicht mehr** und die Klasse kommt wieder aus dem Kartenbild: Nach einer neuen Ausgabe `modelle/klassen.mjs` laufen lassen. `amtKlassen` und `summe` im Skript: immer beide ändern.
  - **Verkehr:** `akAuto` sagt, ob auf einer schmalen Strasse Autos fahren (Hartbelag, keine Verkehrsbeschränkung). Nur wo die Angabe fehlt, zählt OpenStreetMap. Verglichen mit 212 km Velowegen rund um Zürich: 3 % gelten fälschlich als Strasse für Autos.
  - **Plätze:** swisstopo führt gedachte Linien über Plätze und Parkplätze. Dort wird keine Strasse gezeichnet, man sieht den Belag im Luftbild.
  - Gemessen beim Laden an sechs Orten: rund 10 bis 20 % weniger Abrufe, 1705 von 6717 Strassen hatten vorher keine erkannte Klasse.
- **`bauwerke.json`**: Galerien, Tunnel, Brücken und Unterführungen mit Höhe (`quelle/bauwerke.js`, Namen mit `kb`, Zahlen in `KBAU`). `l.am` trägt die amtliche Höhe je Meter, `amtHoch` gibt sie den Brücken, `tuPortal` den Portalen.
- **Mehrere Ebenen:** `kbWeiter` verwirft eine amtliche Höhe, die vor oder nach dem Stück aufhört: Dann liegt diese Strasse nur neben dem Bauwerk. `andereHoehe` erkennt, ob eine kreuzende Brücke höher oder tiefer liegt; nur auf gleicher Höhe wird das Geländer unterbrochen.
- `GELBAU`: Geländer werden im Umkreis von 170 m gebaut, sobald das Gelände Stufe 16 hat. Lange Viadukte warten nicht mehr auf feines Gelände am fernen Ende, wenn ihre Höhe amtlich bekannt ist.
- **Auffahrten auf Brücken** (`SEITE.auffahrt`, `aufDeck`): Mündet eine Rampe auf eine Brücke, steht dort kein Geländer und keine Leitplanke quer. Hecken und Zäune halten sich vom Brückenende fern (`hkEnden`).

## Sperrflächen

Wunsch von Andi (`sperrflaechen.js`, Namen beginnen mit `sf`, Zahlen in `SPERR`). Schalter `o_weg`. Die Daten kennen keine, alles ist aus der Geometrie gerechnet.

- **Zwischen Rampe und Autobahn** (`sfKeil`): wo die zwei Randlinien auseinander liegen und dazwischen noch Belag ist, Winkel zur Spitze hin. Führt die Rampe steil weg, gibt es keinen Platz dafür.
- **Vor Verkehrsinseln** (`sfInsel`): Die Mittellinie läuft auseinander, 8 bis 20 m lang. Nicht neben Einspurstrecken, auf Fussgängerstreifen, zwischen zwei nahen Inseln und wo weniger als 2,6 m je Spur blieben. `sfOhneMitte` nimmt dort die Mittellinie weg.

## Verkehrsinseln

Wunsch von Andi (`inseln.js`, Namen beginnen mit `vi`, Zahlen in `VINSEL`; gesucht wird in `inseln` im Arbeiter, Zahlen in `INSEL`). Schalter `o_weg`, Tafeln `o_zeug`.

- **Bekannt** aus der amtlichen Vermessung: geschlossene Umrisse, rundum Fahrbahn, höchstens 5,5 m breit. Verworfen wird, was eine Schrift, eine Grundstücksgrenze oder ein Streifen am Rand ist. Wo die Vermessung leer ist (Locarno), gibt es keine.
- `inselBreite` zählt die Insel zur Fahrbahn, sonst endete die Strasse an ihr. `l.ins` sagt dem Verkehr, wo er vorbeimuss (`viSpur`), überholt wird dort nicht.
- Randstein wie beim Trottoir, innen Belag oder Grün nach dem Luftbild, dazu die Tafel «Hindernis rechts umfahren».
- Abbiegebogen beulen an Inseln aus oder beginnen früher (`viBogen`, `viAus`). Gemessen in je 30 s: Winterthur höchstens 0,1 m über dem Stein, an einer Kreuzung in Gams fährt in etwa jedem zweiten Lauf eines von 32 Autos bis 1 m darüber. Inseln in Kreuzungen, die an einem Trottoir hängen, fehlen. Mittellinien laufen vereinzelt bis an die Insel.

## Einmündungen

Wunsch von Andi. Der Arbeiter misst mit dem Auftrag `ecken` in der Vermessung, wie gross der Bogen an jeder Ecke ist und ob das Trottoir über die Seitenstrasse läuft (`ECKMASS`). Vorher galten feste Halbmesser, breite Trichter fehlten.

- `eckMass`, `eckenMessen`, `legTeile` und `eckenBreit` in `netz.js`: breite Mündungen, Randlinien hören davor auf (`eckenSchnitt`).
- `l.ueb`: Das Trottoir geht durch, mit abgesenktem Stein. Wer hinausfährt, hat dort keinen Vortritt.
- `messer()` verteilt Breiten und Ecken auf zwei Arbeiter. Beim Laden wird eine Ecke erst gerechnet, wenn keine Strasse mehr gemessen wird, und bis zu acht Aufträge gehen zugleich weg (`eckFlug`): Sonst dauerte das Laden in Zürich doppelt so lang.
- **Striche der Mittellinie** rechnet `takt` in `wege.wgsl`: An jedem Ende einer Linie liegt eine Lücke, darum stossen zwei Kacheln nicht mehr mit halben oder doppelten Strichen zusammen.

## Fahrstreifen

Wunsch von Andi (`fahrstreifen.js`, Namen beginnen mit `fs`, Zahlen in `FSTR`). Die Vektorkacheln kennen keine Spurzahl, und viele Einbahnen fehlen darin (gesehen in Buchs). Beides kommt aus OpenStreetMap und wird der nächsten gleich gerichteten Linie zugeordnet (`fsBestimme`).

- `l.spn` ist die Zahl der Spuren (0 = unbekannt), `l.fw` begrenzt die gemessene Breite je Punkt (`fsKlemm`): Vorher galten Pannenstreifen und Sperrflächen als Fahrbahn. `l.einNeu` heisst, die Einbahn kommt aus OpenStreetMap. Einbahnen im Ort ohne getrennte Fahrbahnen (`l.parkt`) bleiben mindestens so breit wie ihre amtliche Klasse: Dort stehen am Rand Autos, die OpenStreetMap nicht als Spur zählt.
- Wo zwei Fahrbahnen ineinander übergehen, lässt `fsLinien` je Stück Rand- und Mittellinien weg oder zeichnet sie gestrichelt. `striche` in `wege.wgsl` rechnet dieselbe Lage der Spuren wie `fsLage`: immer beide ändern.
- **Ein- und Ausfädelstreifen** (Wunsch von Andi): `modelle/fahrstreifen.json` nennt rund 720 Ein- und 720 Ausfahrten mit eigenem Streifen (Bit 64). `fsStreif` legt ihn rechts neben die Autobahn bis dorthin, wo die Rampe wirklich anschliesst (bei swisstopo bis 150 m daneben), an Raststätten auch für Strassen der Klasse `service`. `l.fE` sagt je Punkt, ob einer da ist, `l.fA`, wie viele Meter rechts der Linie die Rampe schon liegt, `l.fJ`, wo Rampen anschliessen. Leitplanken stehen aussen daran (`aussen` in `leitplanken.js`).
- Kreisel: `fsKreis` legt einen Kreis durch alle Stücke des Rings, `fsEcke` rundet die Zufahrten daran aus. Auf der Insel (`fsInsel`) gibt es kein Trottoir und niemand geht dort.
- Grenzen: Wo OpenStreetMap keine Spurzahl nennt, entscheidet weiter die Breite.

## Abbiegespuren und Buchten

Wunsch von Andi (`abbiegen.js`, Namen beginnen mit `ab`, Zahlen in `ABB`). `modelle/abbiegen.json` hat 15 932 Strassenstücke mit Spuren je Richtung (rund 12 000 davon mit Pfeilen), 4838 Ausweichstellen und 298 Busbuchten. Haltebuchten für Autos kennt OpenStreetMap nicht.

- **Busbuchten** (Wunsch von Andi): Die 298 aus OpenStreetMap sind nur ein kleiner Teil. swisstopo nennt in den Vektorkacheln jeden Haltepunkt samt Strassenseite (`stop_position`, `e.haltepunkte`). `haltebuchten` im Arbeiter (Zahlen in `HALT`) schaut dort nach: Weicht der Fahrbahnrand in der Vermessung zurück, oder liegt im Luftbild eine gelbe Linie, die hin und her geht? Nur dann entsteht eine Bucht in der gemessenen Länge und Tiefe (`l.halte`, `l.hz` ist die zusätzliche Breite). Das Trottoir liegt von selbst dahinter. Liegt die gelbe Linie auf der Fahrbahn, wird nur sie gezeichnet (`tief` 0). Eine Haltestelle ohne beides bleibt, wie sie ist. Von Auge verglichen an rund 40 Haltepunkten in elf Kantonen: Die Buchten stimmen, im Schatten und unter Bäumen fehlt die aufgemalte Linie oft.

- `l.abb` an der Linie: Spuren je Punkt in und gegen die Linienrichtung (`h`, `r`, weich über 12 m), Breite der Buchten (`bl`, `br`), Abschnitte `S` mit Pfeilen von links nach rechts (1 links, 2 geradeaus, 4 rechts, zusammengezählt). **`abb`, nicht `ab`**: `l.ab` gehört dem Tunnel.
- Gebaut wird nur, wo die gemessene Breite reicht (2,45 m je Spur), sonst bleibt die Strasse, wie sie war. An den Enden einer Linie sucht `abBestimme` etwas weiter innen, sonst fand es schon das nächste Stück.
- Linien zeichnet `striche` in `wege.wgsl` aus dem vierten Eckenwert (`abLinie`); die Lage der Spuren rechnet `abMitte`: immer beide ändern. `SEG` in `netz.js` ist darum 16 Zahlen lang. Pfeile, Buchtlinie und gelbe Zickzacklinie (`abMalen`) gehen mit den Fussgängerstreifen.
- **Verkehr:** `abVoraus` legt den Weg früh fest, `abWahl` nimmt die Spur, deren Pfeil zum Abbiegen passt, `abRuecksicht` lässt beim Wechseln Platz. Gewartet wird vor der ganzen Breite der Querstrasse (`n.quer`). Künstliche Kreuzung mit Ampeln, 40 Startwerte zu 100 s: alle in der richtigen Spur, eine Berührung (Startwert 8, Linksabbieger mit Gegenverkehr). An Ausweichstellen lassen sich Autos kreuzen.
- Grenzen: Auf welcher Seite die Ausweichstelle liegt, ist geraten. Keine Ampeln für einzelne Spuren. Busse fahren keine.

## Strassenbett

Wunsch von Andi (`strassenbett.js`, Namen beginnen mit `sb`, Zahlen in `BETT` und `BANK`). Das Gelände besteht aus Dreiecken, die nichts von der Strasse wissen: Am Hang lief der Belag über ihre Kanten, an Bächen in die Mulde. Jede Strasse und jeder Feldweg bekommt darum ein Bett, quer eben, längs geglättet, mit Böschung bis 9 m daneben.

- Es wird **ins Gelände selbst gerechnet**, in die Kacheln der Stufe 18. `boden()` liefert danach von selbst die neue Höhe. Das unveränderte Gelände gibt `sbRoh`, es bleibt in `t.roh`.
- Eine Kachel erscheint erst mit ihrem Bett, spätestens nach 5 s ohne. Ändert sich das Bett später (Strasse neu gemessen), steigt `t.z` um 1/64: Daran merken Pfosten, Tafeln und Lampen, dass sie neu zu stellen sind. Darum immer `bodT.z >= 18` schreiben, nie `=== 18`.
- Höhe: der mittlere von fünf Werten quer zur Strasse, dann `sbGlatt`. Abgetragen werden höchstens 60 cm, sonst lägen Dorfstrassen im Graben. Tiefe Mulden bleiben, dort baut `stege.js`. Einmal gerechnete Höhen ändern sich nicht mehr, sonst passen Nachbarkacheln nicht zusammen.
- **Autobahn** (`BETT.autobahn`): füllt auch tiefe Mulden, trägt bis 4 m ab und verteilt Absätze zwischen alter und neuer Vermessung auf 6 % Steigung, und zwar zuletzt (`nachher`): Vorher würden Mulden breitgezogen statt gefüllt. Auf Hauptstrassen geschieht das zuerst (`steil`, `hub`). Was zu einer anderen Strasse gehört (`fremd`, `anders`), zählt nicht zur Höhe.
- **Nebenstrassen** (`stufe`): Nur wirkliche Absätze zwischen zwei Höhen werden verteilt (über 24 %), etwa wo die Linie neben der Stützmauer liegt. Gräben und steile Gassen bleiben. Neben Tunnelportalen wirkt das nicht, dort gibt es weiter Stufen.
- **Schmale Gräben** (`sbGraben`): Eine Hauptstrasse über einem Kanal oder Weg geht gerade darüber, auch wenn das Gelände bis auf den Grund ausgeschnitten ist. Endet sie mitten auf einer anderen, schaut `sbMitten` dort weiter. Vorher lag die Fahrbahn in Buchs bis 3 m zu tief.
- **Verschüttete Unterführungen** (`sbFrei`): Liegt das Gelände unter einer Brücke auf deren Höhe (Wildegg), gilt die Höhe der Strasse davor und dahinter.
- An Brücken und Tunnelportalen läuft das Bett aus, unter Gleisen bleibt der Boden. Bäume daneben rücken mit (`baumschnitt.js`). Fehlt beim Rechnen noch eine Strassenkachel der Umgebung (`t.sbFehlt`), wird das Bett nachgeholt, sobald sie da ist: Sonst blieben an Kachelrändern Löcher.
- `sbPlan` hört auf, wenn die Zeit im Bild um ist, und rechnet im nächsten weiter (`tat`: mindestens ein Stück). Vorher bis 41 ms am Stück.
- Gemessen an elf Orten: Querneigung im Mittel 0,1 bis 0,3 % statt 2 bis 6,5 %. Fusswege haben kein Bett, ebenso das gröbere Gelände in der Ferne.

## Leitplanken

**Man gleitet daran entlang** (Wunsch von Andi): Sie bestehen aus Stücken von höchstens 4 m, die nicht ganz in einer Flucht liegen. `anWandEntlang` in `physik.js` rückt das Fahrzeug am Knick ein paar Zentimeter ab, statt die Bewegung ganz ausfallen zu lassen: Vorher stand es an einer echten Autobahn in 39 % der Bilder still, bei laufendem Tacho. Steht der Anfang einer Planke vor der Stossstange oder springt sie seitlich, gleitet `anEndeVorbei` zur freien Seite ab; ohne Platz hält es an (vorher stand das Auto an 7 % der Stücke bei laufendem Tacho). Reibung dort `PRALL.holm`. Geprüft in `tests/manoever.mjs` (`planke`) und im Teil «Leitplanken».

An Autobahnen, Autostrassen und ihren Rampen (`mitPlanke`), auch auf Brücken, zwischen Gegenfahrbahnen eine gemeinsame. Die Daten kennen keine: `plankeBei` leitet sie vom gemessenen Fahrbahnrand ab (`PLANKE.rand`, wo es eng ist `eng`). Unterbrochen wird an Einmündungen und wo kein Platz ist, freie Enden laufen in den Boden. Sie halten das Fahrzeug auf (`sperre`, wie Geländer). Gemessen: 88 bis 96 % der Autobahnränder, in Städten mit vielen Rampen weniger (Bern 52 %).

**An Bergstrassen** leitet `hangBei` sie aus dem Gelände ab (`HANG`): Fällt es neben einer Hauptstrasse auf 5 m über 2 m oder auf 10 m über 3 m ab, steht dort eine; ebenso dicht am See. Nicht in Dörfern (ausser ab Tempo 60), an schmalen Strassen und an Feldwegen. Geeicht an 57 km Leitplanken aus OpenStreetMap an 44 Orten: An Hauptstrassen stehen zwei Drittel der gebauten wirklich dort, vier Fünftel der echten am Hang werden gefunden. An breiten Nebenstrassen stimmt nur ein Drittel. Bekannt ist nichts davon, es bleibt eine Näherung. `hangLauf` schliesst kurze Lücken und lässt kurze Stücke weg.

## Leitpfosten

**Nur an Hauptstrassen ausserorts und an Autobahnen** (Wunsch von Andi), nie an Nebenstrassen und Rampen. `hauptstrasse` im Arbeiter: 1 = `primary` und `secondary`, 2 = `motorway` und `trunk` (Pfosten nur am äusseren Rand). Masse nach dem Normal 241.402 des Kantons Thurgau: 1 m hoch, 50 cm neben der Fahrbahn, 50 m Abstand auf der Geraden. Der Abstand in Kurven (`PFOSTEN.abstand`) ist eine eigene Näherung, die Tabelle der VSS-Norm liegt nicht vor. In Fahrtrichtung rechts ein Rechteck, links zwei Punkte (SSV 6.30, 6.31). Selbst modelliert, darf veröffentlicht werden.

Liegt ein Veloweg oder Bach dicht daneben, versucht `pfostenFrei` es ein zweites Mal näher am Rand (`PFOSTEN.eng`). Ohne das fehlen ganze Reihen.

## Umfahren: Pfosten, Tafeln, Lampen, Ampeln

Leitpfosten, Tempotafeln, Strassenlampen und Ampeln geben nach (Wunsch von Andi). Alle rechnen als starrer Stab (`stabTakt` in `leitpfosten.js`): Schwerpunkt, Drehung, Aufprall am Boden, Abprall an Hauswänden. Die Zahlen stehen in `PFALL`, `SFALL`, `LFALL` und `GFALL`.

- Langsam knickt das Rohr am Boden und bleibt schief, schnell reisst es ab und fliegt. Das Fahrzeug ist dabei ein Klotz mit niedriger Haube (`fzOben`), Tafeln rutschen über das Dach.
- Lampen brauchen Wucht (`laterneHaelt`: 1,6 · 5500 J je Meter Mast). Reicht sie nicht, stehen sie wie eine Wand und werden schief. Sonst bricht der Mast, kippt um und das Licht geht aus.
- Ampeln am Strassenrand halten so viel aus wie Lampen, solche mit Ausleger doppelt so viel (`GFALL`). Eine umgefahrene ist dunkel (`e.aus`), und `ampelnVoraus` übergeht sie: Dort gilt wieder der normale Vortritt.
- Drehzahl und Tempo sind begrenzt. Ohne das flogen Tafeln bei Autobahntempo 40 m hoch.
- Der Zustand steht am Element (`e.um`, `e.bew`, `e.q`). Kommt etwas zur Ruhe, merkt es sich `liegt.js` in Grad, mit ursprünglichem Ort als Schlüssel: So liegt es auch nach dem Neuladen der Kachel und nach einem Sprung noch dort (Wunsch von Andi), bis die Seite geschlossen wird. Höchstens 900 Stück, das Älteste steht wieder auf. Gilt auch für Schranken, Zaunpfähle und verschobene geparkte Autos.
- Leitplanken und Bäume geben nicht nach.

## Freistehende Dächer

Tankstellen, Perrondächer und Unterstände sind bei swisstopo nur eine schwebende Platte. `vordaecher` im Arbeiter erkennt Dachflächen ohne Wand darunter (ab 1,8 m über dem Boden) und schlägt Stellen für Stützen vor, `stuetzenSchritt` in `netz.js` stellt sie auf den Boden, wo keine Fahrbahn und kein Gleis ist. Die Unterseite mit Trägern zeichnet `vordach` im Shader. Die Gebäudeart aus den Daten (`OBJEKTART`) entscheidet, was keine Fenster bekommt (Flugdach, Tank, Kamin, Mauer: Typ 8 in `natur.js`).

## Hausfarben im ganzen Land

Wunsch von Andi: Farben in der ganzen Schweiz und in Liechtenstein nach frei verfügbaren Bildern. `modelle/hausfarben.json` hat 6813 Gebäude aus OpenStreetMap (`building:colour`, `building:material`) und 5235 aus freien Strassenfotos. **Das ist nur ein kleiner Teil aller Häuser**, die übrigen bleiben erfunden. Gespeichert sind Lage und Farbe, keine Bilder und keine Adressen.

- **Im Spiel:** `landFarbe` sucht das Haus über seinen Punkt aus den Gebäudekacheln (10 Byte je Haus, sortiert). Vorrang: eigene Häuser (nur lokal), OpenStreetMap, Fotos, erfunden. `LAND` steht in `eigenhaus.js` und in `hausfarben.mjs`: immer beide ändern.
- **Quellen:** KartaView (Bedingungen erlauben die Nutzung mit Nennung) und Panoramax, beide CC BY-SA 4.0. Der grösste Server von Panoramax (OpenStreetMap France, 292 000 der 363 000 Schweizer Fotos) sperrt KI-Programme und ist darum nicht dabei. Google Street View und Mapillary scheiden aus.
- **So wurde gelesen** (Skripte in `modelle/privat/fassaden`): Standort und Richtung des Fotos, dazu die Hausformen von swisstopo; die Dachlinie im Bild richtet beides aufeinander aus. Himmel, Laub, Strasse und Schatten fallen weg, der Farbstich wird je Fahrt aus allen hellen Wänden geschätzt. Fahrten, deren Kompass der Fahrtrichtung widerspricht, sind weggelassen.
- **Genauigkeit:** Zufallsbögen von Auge geprüft: rund drei von vier Farben aus Fotos stimmen (37 von 48). Dasselbe Haus aus zwei unabhängigen Fahrten liegt im Mittel 5,6 auseinander (Farbton in Lab, 396 Häuser), zufällig vertauschte 11,0. Helligkeit ist unsicherer als der Farbton. Blaue Ablesungen sind ganz weggelassen: Sie waren fast immer weisse Wände im Schatten. Die Angaben in OpenStreetMap stimmen auch nicht immer.
- Neue Bilder: Listen neu erzeugen, `node modelle/hausfarben.mjs`, bauen, `npm run einheiten`.

## Ortsbilder

Wunsch von Andi: das Städtli Werdenberg in seinen echten Farben. `modelle/ortsbilder.mjs` nennt Häuser nach ihrer Lage: Wand, Sockel, Rahmen, Schindeln, Riegel, Laden, Stockwerke, auf Wunsch je Seite anders (`seiten` mit Kurs, `hausSeiten`). Die Angaben sind von Fotos abgelesen, die Bilder nur angesehen und nicht drin. Sie gehen allen anderen Farben vor, auch den privaten (`hausBild`). `zierWert` packt die Verzierungen für `hausC` im Shader: immer beide ändern. Öffentlich: nur Orte mit Schauwert eintragen, nie Häuser in der Nähe privater Adressen. Grenzen: Die Hausformen bleiben jene von swisstopo, Malereien sind nur angedeutet, die Seitengasse im Norden ist geraten.

## Fenster

`wandFelder` im Arbeiter fasst die Dreiecke einer Wand zusammen und gibt jeder Ecke ihre Breite und ihre Art mit (oberes Wort der Hausnummer: Bit 16 bis 27 Breite, 28 rechteckig, 29 Wand, 30 schmale Kante, 31 Vordach). Der Shader teilt die Fenster auf die ganze Wand auf: keine halben Fenster an Ecken, keine auf Dachkanten. Wer `U[i+5]` liest, muss mit `& 65535` an die Nummer.

- **Unter Dachschrägen** (Wunsch von Andi): `wandUmriss` legt zwei Geraden innen an die Oberkante der Wand, auch bei schiefen Giebeln. Der Shader zeichnet ein Fenster samt Läden nur, wenn es ganz darunter passt, im Giebel eines unter der Spitze.
- **Hinter Anbauten:** `wandVerdeckt` sucht Wände, die auf dieser Wand enden und an der äusseren Ecke weitergehen. Dort gibt es keine Fenster, die der Anbau halb verdecken würde. Gilt nur bei gerader Oberkante, für Giebel mit Anbau ist im Eckenformat kein Platz (rund jeder sechste Fall).
- **Normale gepackt:** Bei Wänden steht in den vier Zahlen der Normale die Richtung (11 Bit) mit Umriss oder Anbau (Stufe 7), dann Meter unter der Oberkante und Lage. `hausV` im Shader und `hausSeiten` in `eigenhaus.js` packen sie aus: immer alle drei ändern.

## Eigene Häuser

Fassaden sind sonst erfunden. `quelle/eigenhaus.js` kann einzelne Gebäude genau nachbauen (`nachbau`: Wände mit Öffnungen, Klötze, Beläge) oder nur umfärben (`farben`: Fassade, Erdgeschoss, Rahmen, Storen, Türen). Das Format steht oben in der Datei, die Werkstoffe (Art ab 20) zeichnet `stoff` im Shader.

- **Die Beschreibungen bleiben lokal** (`modelle/privat/haus.json`, nur in `dist/swissride-full.html`): Sie zeigen, wo jemand wohnt. Nie eine Adresse in eine Datei des Repos schreiben, auch nicht in Tests oder Commit-Nachrichten (geprüft in `tests/einheiten.mjs`). Fotos und Baupläne sind nur Vorlage und werden nie eingebaut.
- Neues Haus färben: in `modelle/privat/hausfarben.json` eine Zeile «Strasse Nummer» mit der Farbe vom Foto eintragen, `node modelle/privat/haus.mjs`, bauen. Das Skript findet das Gebäude ohne Netz (`hausquartier.json`, rund 900 m) und rechnet zurück, dass die Bildabstimmung Farben kräftiger macht. Steht dieselbe Nummer mehrmals in der Nähe, hilft `ort`; nennen die Daten nur das Dach der Garage, hilft `traufe` (sonst fehlen oben die Fenster).
- Aus freien Fotos abgelesene Farben (Panoramax und Wikimedia Commons, CC BY-SA, nur angesehen, nie eingebaut) stehen in `modelle/privat/hausfotos.json`, nach Lage statt Adresse. Was in `hausfarben.json` steht, geht vor. Google Street View scheidet aus.
- Neue Gegend: `node modelle/privat/quartier.mjs <Breite> <Länge>` holt rund 700 m im Umkreis nach `hausquartier.json`, danach wie oben. Steht eine Nummer nicht in den Kacheln, genügt `ort`.
- `boeden` kann als sechsten Wert eine Höhe über dem Gelände haben (sonst 2 cm). Das Gelände kommt in Stufen und wird dabei höher oder tiefer: `belagSchritt` legt die Beläge jedes Mal neu aus, die Kante reicht 20 cm in den Boden. Vorher lagen sie auf der ersten groben Stufe und schwebten. Feste Platten (`kloetze`) brauchen oben 9 cm, sonst stösst das Gelände hindurch. `flecken` legt ein Stück Luftbild von nebenan über einen Bereich, wo das Bild noch die Baustelle zeigt: So wächst dort echtes Gras.
- Die Traufhöhe in den Daten gehört oft zum Anbau: `traufe` und `stock` (Zahl der Stockwerke bis zur Traufe) stellen Fenster und Türen richtig, `saat` wählt die Seite mit der Tür, `laeden: false` lässt die Läden weg. Hohe Kirchen (Typ 6 ab 9 m Wand) bekommen hohe Fenster weit über dem Boden, mit einer Rahmenfarbe dazu Spitzbogen mit Masswerk (`spitz` im Shader). Werbung, Schaufenster und Figuren vom Foto gibt es nicht.
- Der Nachbau ersetzt das Gebäude von swisstopo auch für Zusammenstösse.
- Bilder von einer festen Stelle: `gams.blick = [x, y, z, zielX, zielY, zielZ, Öffnungswinkel]`.

## Brücken

Rund jede zwölfte Brücke der Karte fehlt bei swisstopo, meist Stege. `eigenePlatte` baut sie zwischen den Ufern nach (Auftrag `platte` im Arbeiter). Gedeckte Brücken sind dort Häuser und bekommen keine Platte. Ist die vorhandene Platte schmaler als die Strasse, legt `mittelStueck` eine breitere knapp darunter; hört sie vor dem Ufer auf, verlängert `uferStueck` sie. Pfeiler sind immer erfunden: alle 26 m, wo die Platte über 3,2 m hoch liegt und unten nichts im Weg ist.

**Geländer** folgen der Strassenlinie, nicht den Kanten der Platten (`randPunkte`, `randBauen` in `netz.js`): Quer zur Fahrt wird gesucht, wo alle Platten zusammen aufhören, dort steht je Seite genau eines. Es wartet, bis die Platten der Nachbarbrücken liegen, steht nie auf einer Fahrbahn und nie dicht neben einem anderen. Einzelne Kanten zählen nur bei Bauwerken, zu denen die Karte keine Linie hat (`versorgt`). Vorher bekam jede Platte ihr eigenes, das gab doppelte und dreifache Geländer.

**Übergang zum Ufer:** Liegt das Ufer über der Brücke, baut `uferRampe` eine Rampe hinauf, liegt es darunter, verlängert `uferStueck` die Platte entlang der Strasse (`folge`), bis sie eben ausläuft.

**Ohne Absatz** (Wunsch von Andi): `uebergang` legt an jedem Brückenende eine Platte darüber, die Strasse und Brücke glatt verbindet, mit Halbmessern nach Strassenklasse (`GLATT`). Quer gilt die Neigung der Brücke. Höher als 4,5 m über dem Boden darf sie nur auf 16 m sein (`kluft`). Ist die Brücke neuer als das Gelände, liegen beide Ufer Meter zu tief: Führt dort keine andere Brücke durch, gehört ihr die einzige Platte trotzdem (`einzig`, `andereBruecke`).

Folgt gleich die nächste Brücke, führt der Übergang zu ihr hinüber (`kette`, `deck`). Passt kein Bogen in ein kurzes Stück, deckt eine gerade Platte das Loch zu. `einmuenden` (`SEITE`) baut Rampen für Seitenstrassen, die auf eine Brücke münden.

**Lange Viadukte** teilt `stuecke` im Arbeiter in Stücke von rund 400 m, auch bei der Bahn. Geländer entstehen in Abschnitten von rund 80 m (`l.randT`), ein fernes Ende wartet, bis man in die Nähe kommt (`U.fern`). Pfeiler stehen nie auf einer Brücke darunter. Auf den Platten am Ufer zeichnet der Shader kein Gleis.

**Fehlen Brücken, Geländer und Pfosten erst nach ein bis zwei Minuten**, sind die Plätze für Objekte je Bild ausgegangen (`OMAX` in `haupt.js`, `gams.zustand().plaetze` und `.voll`). So geschehen bei 2048 auf Stufe «Maximal».

Im Luftbild liegt jede Brücke flach auf Wasser und Boden. `ohneBruecke` im Shader ersetzt das durch die Farben daneben; wo, steht im Alphakanal der Brückenebene der Strassenkarte.

**Bäche unter Strassen und Wegen** (`stege.js`): Die Karte nennt bei Fusswegen fast nie eine Brücke (gemessen 53 von 410 Kreuzungen), bei Feldwegen nie, bei Strassen fast immer. Das Gelände entscheidet, was dort steht. `kreuzungen` sucht beim Laden alle Stellen je Kachel, `stegSuche` die Ufer:

- Sinkt der Weg in den Graben, kommt ein Steg darüber (Holz ohne Belag, sonst Beton), mit Geländer, wo es daneben hinuntergeht.
- Liegt er auf einem Damm, bekommt der Bach auf beiden Seiten eine Öffnung aus Beton (`portal`), dazwischen wird er nicht gezeichnet. Dasselbe, wo ein Bach im Boden verschwindet (`rohrEnden`; eingedolte Bäche fehlen in der Karte ganz).
- Unter mancher Strasse ist auch der Bach in der Karte unterbrochen, dann gäbe es keine Kreuzung (gesehen in Buchs, 19 m Lücke). `bachLuecken` legt gedachte Bäche durch solche Lücken (`e.luecken`, `nur: true`), zwischen zwei Enden, die sich ansehen, oder wo eine Wasserfläche an einer Strasse aufhört (`blind`). Sie werden nie gezeichnet, und `lochMachen` darf sie nie bekommen: Sie stehen nicht im Puffer der Strassenkarte.
- Löcher in der Strassenkarte: `l.loch`, `lochStuecke`. Je Kreuzung sind `STEG.platz` Plätze reserviert, unbenutzte liegen bei `WEIT`. Nie auf null lassen, das zeichnet am Nullpunkt.

**Gedeckte Brücken** sind bei swisstopo geschlossene Häuser. `dachSchritt` nimmt die Wände im Weg heraus, lässt das Dach stehen und baut Pfosten und Brüstung aus Holz. Es prüft alle paar Sekunden neu, weil die Häuser unabhängig von den Strassen kommen und gehen. Über eine Strassenbrücke muss ein Auto passen, sie ist darum nie schmaler als 2,9 m.

**Bahnbrücken** sind bei swisstopo oft nur 3 m breit, das Schotterbett 4,4 m. `mittelStueck` legt eine breitere Platte darunter, und `gleisBau` nimmt neben der Platte die Höhe der Brücke, nie die des Bodens. Vorher hing dort eine Wand bis ins Tal.

**Seilbahnen sind keine Brücken:** In derselben Ebene (`swisstlm3d.3d`) liefert swisstopo auch Sessellifte, Gondelbahnen, Materialseilbahnen und Skilifte, das Seil als 1 bis 2 m dicken Schlauch. `seilbahnen` im Arbeiter lässt sie weg; nur sie haben die Angabe `BufferRadius`. Gezeichnet werden sie nicht.

## Tunnel, Unterführungen, Galerien

Wunsch von Andi (`tunnel.js`, alle Namen beginnen mit `tu`, die Zahlen stehen in `ROEHRE`). Die Vektorkacheln kennen nur den Verlauf (`brunnel: tunnel`), Galerien gar nicht. Galerien und die Höhe der Fahrbahn kommen darum aus `bauwerke.json` (siehe «Amtliche Strassendaten»). Form, Beton, Lampen und Portale rechnet das Programm, ebenso die Höhe, wo sie amtlich fehlt.

- **Linien:** `tuNetz` hängt alle Tunnelstücke an ihren Enden zusammen (`tuN`), auch über Kacheln hinweg. Die Kacheln überlappen sich um 13 m, `anKachel` in `netz.js` schneidet Tunnellinien darum genau am Rand ab, sonst liegen Röhren doppelt. `l.T` hält alle 3 m Ort, Boden `z`, Decke `c`, Breite links und rechts und die Meter bis ans Tageslicht `d`.
- **Höhe:** Ist sie amtlich bekannt (`tuAmt`, `l.am`, `T.fa`), gilt sie. Sonst liest `tuPortal` sie draussen vor dem Portal ab, `tuLoesen` verbindet die Portale mit begrenzter Steigung, `tuSenken` drückt die Röhre unter das Gelände und unter Strassen und Gleise, die darüber liegen. Bei einer Unterführung entsteht so die Rampe.
- **Nicht gebaut** wird, wo Karte und Gelände nicht zusammenpassen (`mies`), wo eine Nebenstrasse in ein Gebäude oder eine Garage führt (über dem Eingang kein Hang von 1,9 m) und wo die Karte nur ein Stück weit reicht. Dann bleibt das Gelände, wie es war: lieber kein Tunnel als ein Betonkasten auf einem Platz.
- **Abgänge** (`ABGANG`): An Bahnhöfen liegt der Vorplatz so hoch wie die Gleise, hinunter geht es über Treppe oder Rampe, die das Gelände nicht kennt. Das erste Stück des Tunnels wird darum offen gebaut, mit Mauern und Brüstung, wenn das Netz von Gängen wirklich unter Gleisen durchführt (`tuUnterGleis`) und Platz ist: als Rampe, wo sie höchstens 42 % steil wird, sonst als Treppe bis 33° (`tuTreppe`). Gerechnet wird auch die Treppe als schräge Fläche mitten durch die Stufen, sonst stolpert jedes Rad.
  - Entschieden wird erst, wenn die Häuser rundum geladen sind (`tuHausDa`, höchstens 25 s): Vorher führte manche Rampe durch eine Wand, die noch fehlte. Portale, die noch warten, stehen in `tuWarten`. Neu gerechnet (`tuLoesen`, rund 50 ms) wird nur, wenn dort Häuser angekommen sind: Vorher lief das alle 1,4 s und war in Zürich fast der einzige Grund für Ruckler.
  - Platz heisst: keine Strasse, kein Gleis, keine Hauswand, kein anderer Abgang (`tuBesetzt`) und darunter kein anderer Gang und kein Bauwerk von swisstopo (`tuEng`). Kacheln überlappen sich, derselbe Weg aus der Nachbarkachel zählt nicht als fremde Strasse.
  - Mündet ein Gang mitten in einen anderen, teilt `tuEinmuenden` diesen dort. Vorher hing der Seitengang in der Luft.
  - Trottoirs hören an der Grube auf, Leute gehen darum herum oder kehren um (`tuGrube`).
- **Loch im Gelände:** `tunT` ist eine Karte von oben (zwei Ebenen, 64 und 450 m) mit Abstand zum Rand, Boden, Decke und Metern bis ans Licht. `tuSchnitt` im Shader verwirft damit das Gelände nur dort, wo es in die Röhre ragt. Vor dem Portal liegt ein eigenes Stück Boden (`tuFeldK`).
- **Boden:** `boden` gibt weiter das Gelände, `strasse3` und `vkHoehe` fragen zuerst `tuHoehe`. Wer eine Höhe braucht, muss die eigene Höhe mitgeben, sonst steht das Fahrzeug auf dem Berg statt im Tunnel.
- **Wände:** `tuBei(x, y, z)` sagt, ob ein Punkt in einer Röhre liegt. Die Grenzen zwischen den Stücken sind Gehrungen: Mit geraden Schnitten blieben in Kurven Keile, in denen das Auto auf den Berg gehoben wurde. Steckt ein breites Fahrzeug schon in der Wand, darf wenigstens seine Mitte nicht hindurch (`bewegeEin`).
- **Verzweigungen:** Boden und Decke sind am Knoten gleich hoch. Ragt eine Wand in die andere Röhre, wird sie geteilt (`fl`, `fr`), Lücken füllt ein Keil (`tuKeil`).
- **Galerien** (`tuGalerie`, `tuOffenlegen`): Liegt auf einer Seite der Hang über der Decke und auf der anderen das Gelände unter der Fahrbahn, wird die Talseite offen mit Brüstung und Stützen alle 6 m. Bei den 433 amtlich bekannten (`l.gal`) ist es immer die tiefere Seite. Wo «Tunnel» steht, bleibt es eine Näherung.
- Licht (`tuD`, `tunnelLicht`), Scheinwerfer, Nachhall (`hall` in `klang.js`), Kamera, Drohne, Verkehr und Züge richten sich nach der Röhre. Fahrspuren gibt es darin nicht.

Grenzen: Gelüftet wird nicht, Ausstellbuchten, Notausgänge und Signale fehlen. In grosser Entfernung ist das Gelände zu grob, dort erscheinen Portale erst beim Näherkommen. Von aussen steht vor manchen Galerien noch etwas Gelände im Weg.

## Durchfahrten

Wo ein Haus quer über einer Strasse steht (Tore, Unterführungen von Bauten, Überbauungen), ist es bei swisstopo ein geschlossener Klotz. `durchfahrt.js` (Namen beginnen mit `df`, Zahlen in `DURCH`) sucht solche Stellen entlang der Strassenlinie: eine Wand quer, ein Dach darüber, höchstens 60 m lang und dahinter geht die Strasse weiter. Der Arbeiter schneidet die Öffnung heraus (`durchfahrt`), dazu kommen Seitenwände und Decke. Ist das Haus zu niedrig, bleibt sie oben offen. `dfRest` zählt, was noch wartet. Breite und Höhe der Öffnung sind gerechnet, nicht bekannt.

## Bahngleise

Verlauf aus den Vektorkacheln (`rail`, `transit`), Schotter, Schwellen und Schienen sind erfunden. Bis 170 m als Körper (Stücke von 120 m), weiter weg nur ein Streifen in der Strassenkarte. An Bahnübergängen und beim Tram bündig mit der Strasse, Schmalspur mit 71 % Breite.

## Fahrleitungen

Wunsch von Andi (`fahrleitung.js`, alle Namen beginnen mit `ol`, Zahlen in `LEITUNG`). Schalter `o_leitung`, Reichweite `leitung` in `STUFE`.

- **Wo:** Fast alle Bahnen fahren mit Strom. `modelle/fahrleitung.json` nennt darum nur die Ausnahmen (11 180 Gleise mit `electrified=no`, Stromschiene oder Nebengleise ohne Angabe). `olStrom` vergleicht damit Lage und Richtung jeder Linie. Standseilbahnen nie, Trams immer. Standort und Bauart der Masten sind gerechnet, nicht bekannt.
- **Träger:** `olPlan` legt je Kachel Querschnitte fest: ein Gleis = Mast mit Ausleger, zwei = Masten aussen, mehr = Joch, Tram = Querdraht zwischen zwei Rohrmasten. Ist neben ein oder zwei Gleisen kein Platz, hängt der Draht wie beim Tram quer über Strasse und Weg. `olPlatz` hält Strassen, Wege und Gleise frei. Abstand 56 m, in Kurven enger.
- **Drähte:** Fahrdraht 5,5 m über der Schiene (Schmalspur 4,8, Tram 5,4), Zickzack 20 cm, Tragseil, Hänger. `drahtV` im Shader hält sie gut einen halben Bildpunkt breit und dafür durchsichtiger, sonst flimmern sie. Unter Brücken tiefer, im Tunnel Stromschiene an der Decke (`olTunnel`).
- Masten halten Fahrzeuge auf (`olNah` in `anSaeule`) und geben nicht nach. Der Stromabnehmer der Züge (`draht` in `zug.mjs`) muss zu `LEITUNG.hoch` und `LEITUNG.schmal` passen.
- Grenzen: keine Nachspannungen mit Gewichten, keine Trennstellen, keine Speiseleitungen, keine Trolleybusse.

## Trottoirs

Wunsch von Andi (`trottoir.js`, alle Namen beginnen mit `gw`). Schalter ist `o_weg`, Reichweite `gehweg` in `STUFE`.

- **Wo:** `gehwege` im Arbeiter liest sie aus der amtlichen Vermessung: die zweite Linie 1,05 bis 3,7 m hinter dem Fahrbahnrand. Lücken bis 32 m werden geschlossen. In Gemeinden mit leerer Vermessung (Locarno) und wo die Karte anders gezeichnet ist (Zürich Hauptbahnhof) gibt es darum keine oder nur wenige.
- **Verlauf:** `gwRand(l)` ist die hintere Kante, `gwMehr(l, d, k)` die Breite nach d Metern (k: 0 links, 1 rechts). An Ecken verbindet `gwEcke` die Trottoirs zweier Strassen mit einem Bogen. An Ecken, Fussgängerstreifen und Einfahrten ist der Randstein abgesenkt.
- **Höhe:** 10 cm. `gwHoehe` gibt sie Rädern, Füssen und dem Verkehr; 24 cm vor dem Stein steigt sie sanft an, sonst schlüge jedes Rad an.
- Strassenbett, Hecken und Leitplanken am Hang richten sich nach der hinteren Kante, Leitpfosten stehen nie auf einem Trottoir. Strassenlampen und Tafeln bleiben am Fahrbahnrand.
- **Lange Stücke reichen über mehrere Geländekacheln.** Ob neu gebaut werden muss, sagt `standBei` an mehreren Stellen, nicht nur in der Mitte: Sonst blieb ein Ende bis 54 cm in der Luft.

## Züge

Wunsch von Andi. Gleise und Bahnhöfe stimmen, Fahrplan, Zuglänge und Tempo sind erfunden. Eigene Modelle (`modelle/zug.mjs`): Doppelstockzug und Güterzug auf Normalspur, roter Triebzug auf Schmalspur und an Strecken über 5 % Steigung, Tram. **Kein Zeichen und keine Schrift einer echten Bahn**, angeschrieben ist «SR». Anzahl je Qualitätsstufe: `zuege` in `STUFE`, Schalter `o_zuege`.

- Ein Zug `Z` hat einen Weg `P` mit einem Punkt alle 3 m, `Z.s` ist die Lage der Spitze darauf. `zugSchritt` (alle 160 ms) verlängert den Weg und legt in `zugPlan` für jeden Punkt voraus Tempo (`V`) und Zeit bis dorthin (`T`) fest. Nach `T` richten sich die Schranken. `zugTakt` fährt im festen Takt.
- Auf Doppelspur links, am Bahnhof steht die Zugmitte beim Bahnhof, an der Endstation wird gewendet. Am Rand der geladenen Karte verschwindet der Zug.
- Vortritt unter Zügen: `zugTreffen` vergleicht die Wege; wer später an der gemeinsamen Stelle ist, wartet davor (`Z.sperre`). Entgegenkommende haben je nur den halben freien Weg. Beides zusammen verhindert Zusammenstösse, darum nach jeder Änderung `npm run einheiten`.
- **Güterzüge** fahren nur auf Normalspur: Lokomotive, dann gewürfelte Wagen (Container, Kessel, Schiebewand, Schüttgut), kein Halt am Bahnhof.
- **Trams** (`trams` in `STUFE`) fahren auf den Tramgleisen auf der Strasse, rechts, und halten an den Haltestellen der Karte. Sie haben Vortritt: Der Verkehr sieht sie als Hindernis (`tramHindernis`), wartet vor dem Gleis (`tramVorAuto`) und rückt daneben zur Seite (`tramRuecken`). Bei Hindernissen läuten sie und bremsen.
- Vor Hindernissen auf dem Gleis bremst der Zug und hornt. Reicht es nicht, schiebt er weg, was dort steht: Als Körper gibt er nie nach (`im: 0`).
- Das Gelände hat bei Tunnelportalen und Dämmen Löcher. `zugHoehen` überbrückt sie; in steilem Gelände (Zermatt) bleiben vereinzelt Buckel.

## Bahnübergänge

Wo eine Strasse ein Gleis kreuzt, rechnet `bueSuche` aus den Vektorkacheln. Die Ausrüstung kommt aus OpenStreetMap (6858 Übergänge für Strassen und Wege, bei 3090 davon ist sie nicht erfasst). Fehlt sie, bekommen Strassen Halbschranken und Blinklicht, Feldwege und Nebengleise nur ein Andreaskreuz: **eine Annahme**, kein Wissen über den Ort.

- Ablauf (`BUE`): 27 s vor dem Zug Blinklicht und Glocke, nach 4,5 s senken sich die Schranken, die auf der Ausfahrt später. Kommt gleich noch ein Zug, bleiben sie unten. Auf ein Fahrzeug senkt sich kein Baum (`schrankeVoll`).
- Der Verkehr sieht den Übergang als Ampel (`l.ampeln` mit `e.bue`) und fährt nur darüber, wenn dahinter Platz ist. Wer `l.ampeln` auswertet, muss mit solchen Einträgen rechnen.
- Gezeichnet werden die Teile mit den Lampen und Tafeln (Formen 5 bis 10 in `bueFormen`). Schranken brechen ab und fliegen wie ein Schild (`schrankeLos`), Kreuze und Antriebe lassen sich umfahren.
- Am Rand zweier Kacheln und bei Wegen neben der Strasse steht derselbe Übergang doppelt in den Daten: `b.fuer` legt sie zusammen.

## Brunnen

Wunsch von Andi (`brunnen.js`, Namen beginnen mit `wb`, Zahlen in `BRUNN`). Schalter `o_zeug`. 24 636 Stück aus OpenStreetMap. Bekannt ist der Ort, bei 1622 auch Form und Grösse. Die Bauart fehlt meist, dann ist ein Trog aus Stein angenommen; dazu gibt es Holztrog, Trinkbrunnen und rundes Becken.

- `wbPlatz` sucht die nächste freie Stelle bis 5 m daneben (nicht auf Fahrbahn, Trottoir, Gleis, in Wand oder Auto), sonst fällt er weg. Der Brunnenstock steht auf der Seite, die von der Strasse weg liegt: angenommen.
- Sie halten Fahrzeuge auf und plätschern (`wbNah`). Werkstoffe 7 bis 9 in `betonF`.

## Geparkte Autos

Die Flächen stehen in den Vektorkacheln (Ebene `landuse`, Klasse `parking`). `parkplatz` im Arbeiter sucht darin im Luftbild (Stufe 19, 20 cm je Punkt) nach Autos: bis zu drei Hauptrichtungen aus den Kanten, dann ein Kasten von 4,6 × 1,8 m, der sich vom Belag abhebt und dessen Umfeld frei ist. Wer in einer Reihe steht, braucht weniger Deutlichkeit als ein Einzelner. Farbe aus dem Bild, Form gewürfelt (gleicher Ort, gleiches Auto). Fast leere Plätze werden am Rand mit erfundenen Autos ergänzt.

`parkSchritt` stellt sie erst auf, wenn Gelände und Strassenbreiten da sind, und lässt weg, was auf einer Fahrbahn, unter einer Brücke, in einem Haus oder an einer Böschung stünde. `parkBild` sortiert je Bild nach Form und Feinheit in einen gemeinsamen Puffer. Reichweite und Feinheit je Qualitätsstufe: `park`, `parkFein` in `STUFE`. Im Modell heisst Werkstoffart 9 «hier kommt der Lack des einzelnen Autos hin».

**Neben eingezeichneten Parkplätzen** (Wunsch von Andi): Vorplätze, Garagen mit ausgestellten Autos, Parkfelder an der Strasse kennt die Karte nicht. `hofSchritt` legt in Ortschaften Felder von 40 m an (`HOF`, `hofE`), baut je Meter eine Maske (0 Haus, Gleis, Parkplatz; 1 möglich; 2 Fahrbahn) und schickt sie mit demselben Auftrag `parkplatz`. Dort gilt ein strengeres Mass: Vor, hinter oder neben dem Auto muss glatter Belag liegen (`zu`), Schatten an Hauswand (`an`) und Hecke (`gr`) scheiden aus, Reihen wachsen von deutlichen Autos aus, erfunden wird nichts. Von Auge auf dem Luftbild geprüft an acht Orten: Die meisten gesetzten stimmen, schätzungsweise die Hälfte der sichtbaren wird gefunden. Falsche gibt es vereinzelt auf Baustellen und an Haltestellen (Bus). Rund vier Felder je Sekunde.

**Lampen** (Wunsch von Andi: nachts bei allen Fahrzeugen vorne Licht): Beim Vereinfachen gingen Scheinwerfer verloren oder lagen hinter Glas, das bei diesen Autos undurchsichtig ist. In `parkautos.mjs` nimmt `ohneGlas` das Glas davor weg, `lampen` setzt vorn ein Vieleck knapp vor das Blech, `schluss` dünnt Rücklichter für sich aus. Jede Seite muss in allen drei Feinheiten zu sehen sein (`einheiten`). Kontrollschilder und Rückfahrlichter leuchten nicht mit; Rücklichter leuchten nur von hinten und von der Seite gesehen (`parkV`), sonst schienen sie durch den Grill.

Grenzen: Autos im tiefen Schatten und unter Bäumen werden oft übersehen. `parking` umfasst in Städten auch Plätze über Tiefgaragen; dort kann ein Marktstand als Auto gelten.

## Daten aus OpenStreetMap

**Das Spiel fragt OpenStreetMap nie.** Der öffentliche Server (Overpass) erlaubt höchstens 10 000 Abfragen am Tag für die ganze App. Die Skripte in `modelle/` holen darum die ganze Schweiz auf einmal und packen sie (Kacheln von 0.02 Grad, 20 cm genau). Zum Ausprobieren die Antworten speichern und den Ordner als Argument mitgeben, statt jedes Mal neu zu fragen. Lizenz ODbL: Die Nennung mit Link in der Fusszeile muss bleiben, die gepackten Daten bleiben unter derselben Lizenz.

OpenStreetMap und swisstopo weichen bis 2 m voneinander ab. Alles richtet sich darum nach der gemessenen Strasse von swisstopo und wartet, bis sie da ist.

**Hecken** (`hecken.js`): 94 000 Stück. Bekannt ist der Verlauf, bei gut einem Prozent die Höhe; Art, Breite und die übrigen Höhen sind gewürfelt. `heckePlan` rückt sie neben die Fahrbahn und unterbricht sie an Einmündungen und in Häusern. Je Feld von 96 m ein Körper, nahe beim Fahrzeug dazu Blattbüschel (`hecke`, `heckeBlatt` in `STUFE`).

**Fussgängerstreifen**: nur markierte, 59 500 Stück, ohne reine Veloquerungen. Eigenes Netz knapp über dem Belag, quer über die gemessene Breite, Balken 50 cm. Liegt einer auf der Hauptstrasse und führt daneben die Linie einer Seitenstrasse hinein, gehört er der Hauptstrasse (`streifenLinie`): Sonst blieben zwei Balken übrig. Liegt der Punkt auf einem kurzen Stück zwischen zwei getrennten Fahrbahnen, führt der Streifen über beide (`streifenPaar`).

**Strassenlampen**: 78 000 Stück, in vielen Gemeinden nicht erfasst (Lugano, Teile von Zürich). Höhe selten bekannt, sonst nach Strassenart. Zwei eigene Formen (`zeugFormen`): gebogener Mast an Hauptstrassen, gerader sonst. Nachts beleuchten die zwölf nächsten die Umgebung wirklich (`laternen` im Shader und in `strassenzeug.js`).

**Tempotafeln**: Standorte stehen kaum in den Daten. `strassen.mjs` rechnet sie aus: dort, wo zwei Strassen mit verschiedenem Limit zusammentreffen, je Fahrtrichtung eine. Zone 30, Begegnungszone, «50 generell» und dessen Ende haben eigene Bilder. Gezeichnet werden sie im Programm (`tafelBild`) nach den Vorlagen des ASTRA (astra.admin.ch/de/signale), nicht kopiert. Bekannt ist nicht, ob am Ort wirklich eine Tafel steht.

**Ampeln** (`ampeln.js`): 9700 Halte an 3900 Anlagen. Bekannt ist der Standort, bei zwei Dritteln auch die Fahrtrichtung. `modelle/ampeln.mjs` leitet den Rest aus dem Strassennetz ab: Halte mit nahem Zielpunkt sind eine Anlage; zusammen Grün haben nur dieselbe Zufahrt und der Gegenverkehr. Ein Streifen mit Ampel weitab einer Kreuzung wird eine eigene Anlage. Die Schaltzeiten (`AMPEL`) sind erfunden: Grün, Gelb, alle Rot, Rot mit Gelb. Der Zustand folgt allein aus `ampelUhr` und dem Element, es gibt nichts zu speichern. `ampelUhr` läuft mit dem Verkehr (`verkehrLauf`), nicht nach der echten Uhr: Bei sehr wenig Bildern fährt der Verkehr langsamer, Gelb wäre sonst zu kurz. `ampelHalt` rückt die Haltelinie vor die Querstrasse und den Fussgängerstreifen. Breite Hauptstrassen bekommen einen Ausleger (Form 4), sonst steht ein Mast am Rand (Form 3). Ampeln nur für Tram, Bus und Feuerwehr sind weggelassen.

**Erlaubtes Tempo**: `tempoSchritt` gibt jeder Linie die Limite je Punkt mit (`l.vt`, 0 = unbekannt). Daran hält sich der Verkehr, und Leitpfosten stehen an Hauptstrassen nur, wo mehr als 50 gilt.

## Zäune

Wunsch von Andi (`zaun.js`, alle Namen beginnen mit `za`). Schalter `o_zaun`, Reichweite `zaun` in `STUFE`.

- **Wo:** 41 000 Zäune aus OpenStreetMap, dazu Weidezäune um Flächen, auf denen gerade eine Herde steht (`zaUmriss`), bis `ZAUN.weit` von einer Strasse, auf der Alp nur nahe am Weg. Die Bauart ist nur bei jedem fünften bekannt, sonst rät `zaArt` aus der Umgebung. Wie die Hecken rücken sie neben die Strasse und haben an Einmündungen eine Lücke (`heckePlan`).
- **Sieben Bauarten** (`ZART`): Maschendraht, Stäbe, Bretter, Rundholz, Draht an Pfählen, Steckpfähle mit Litze, Knotengitter. Körper wie die Leitpfosten, Draht und Gitter wie die Fahrleitung.
- **Sie geben nach:** Reicht die Wucht quer zum Zaun (`bruch` in J), kippen die zwei Pfähle des Felds und ziehen die Nachbarn mit. Sonst hält er auf. Zu Fuss springt man über niedrige.
- Grenzen: keine Tore, viele Zäune fehlen in OpenStreetMap. Tiere halten sich an ihre Fläche, nicht an den Zaun: Ein Loch lässt niemanden hinaus.

## Tiere auf den Weiden

Wunsch von Andi (`tiere.js`, alle Namen beginnen mit `ti`, Zahlen in `TIERE`), seit dem 29.12.2026 in der ganzen Schweiz. Schalter `o_tiere`, Anzahl je Stufe: `tiere` (Reichweite) und `tierFein` in `STUFE`.

- **Wo:** Die Karte der landwirtschaftlichen Nutzungsflächen kommt live. `weide` im Arbeiter liest aus den Farben (`NUTZFARBEN`) Mähwiese, Weide und Alp und trennt die Flächen. Bekannt ist nur die Nutzung, nicht, ob dort Tiere sind. `tiWahl` rät: Kühe auf Weiden bis 24° und auf Mähwiesen bis 18° näher als 300 m bei einem Hof, steiler Schafe und Ziegen. Frühling und Herbst rund jede sechste Mähwiese, im Sommer weniger, dafür die Alp; im Winter und bei Schnee niemand. Gleicher Ort, gleiche Herde.
- **Abseits weniger** (Wunsch von Andi): `tiDicht` senkt den Anteil der Herden von 150 m Abstand zur nächsten Strasse an bis auf ein Fünftel ab 700 m. Feldwege zählen als 100 m weiter weg, Fusswege gar nicht. `tiStrasse` misst den Abstand und wartet, bis die Strassenkarte da ist.
- **Nicht ins Repo:** Die Vektordaten des Kantons St. Gallen dürfen nicht weitergegeben werden, sie liegen in `modelle/privat/weide/` und werden nicht gebraucht. Nennung «BLW, Kantone» in der Fusszeile muss bleiben.
- **Modelle:** selbst gebaut (`modelle/tiere.mjs`), geformt nach Bildern von Andi, die Bilder selbst sind nicht drin. Der Kopf hat einen eigenen Raum (`kopfRaum`: u vom Genick zum Maul, v zum Nasenrücken). `tierV` im Shader bewegt Beine, Hals und Schwanz mit derselben Rechnung wie `haltung` im Skript: **immer beide ändern**. Beim Grasen streckt sich der Hals nach vorn und der Halsansatz sinkt (`reck`), sonst klappt er wie ein Scharnier unter die Brust. Fell und Wolle zeichnet `fell`, acht Rassen (`TIRASSE`, gleiche Nummern im Shader).
- **Verhalten:** `tiDenk` entscheidet zweimal je Sekunde (grasen, schauen, gehen, liegen, flucht), `tiereTakt` bewegt in jedem Bild. Niemand geht durch den Zaun, vor Fahrzeugen, Hupe, Rennenden und der Drohne weichen sie aus. Neue Eigenschaften in `tierNeu` immer mit einem Anfangswert: Ein fehlender machte das Tempo ungültig. Lädt feineres Gelände, rückt jedes Tier innert 160 ms mit (`a.hg`): Vorher steckten sie bis 6 s lang bis 1,3 m im Boden.
- **Zusammenstösse** (Wunsch von Andi, `TITOT`): Körper wie die Fahrzeuge (`k.tier` in `koerper.js`), aber in `tiNah` statt `kkNah`. Sanft gestossen laufen sie weg, bei Wucht fallen sie auf die Seite und stehen wieder auf, über 4,2 m/s sind sie tot (`tun` = «tot») und bleiben liegen, auch nach dem Neuladen (`tiTote`). `tiSeite` rechnet Rolle und Flug, `tierV` macht die Beine schlaff. Die Herde erschrickt.
- **Glocken:** ein Teil der Tiere trägt eine, die acht nächsten bis 170 m klingen beim Gehen und Rupfen (`tiGlocken`, `SCHELLE` in `klang.js`). Schalter `o_glocken`.

Laute: siehe «Naturgeräusche». Grenzen: keine Tränken und Kälber. Die Höfe stammen aus OpenStreetMap und sind nicht vollständig.

## Leute zu Fuss

Wunsch von Andi (`passanten.js`, alle Namen beginnen mit `ps`, Zahlen in `LEUTE`). Schalter `o_leute`, Anzahl und Reichweite `leute`, `leuteWeit`, `leuteFein` in `STUFE`. In der Nacht und bei Regen sind weniger unterwegs (`psMenge`).

- **Wo:** `psNetz` baut aus Trottoirs, Ecken, Fussgängerstreifen und Perrons Strecken und hängt sie zusammen, neu nur, wenn sich etwas geändert hat (3 bis 9 ms). Die Vermessung zeigt nicht überall ein Trottoir: Innerorts gehen Leute dort knapp neben der Fahrbahn, wo kein Haus steht (`psRand`). Über Einmündungen ohne Streifen gehen sie nur, wenn frei ist (`Z.frei`).
- **Wanderer** (`WANDER`, `psWanderweg`): ausserhalb der Orte auf Feld- und Fusswegen, mit Rucksack, oft zu zweit, nahe von Strassen mehr als abseits (`tiDicht`). Strassen überqueren sie nicht, sie kehren davor um.
- **Streifen:** Wer hinüberwill, wartet am Rand (`psFrei` prüft jedes Auto). Autos halten für Wartende, wenn es ohne harte Bremsung geht, und immer für jene, die schon queren. `psImWeg` schaut zusätzlich auf jede Person im Weg: Bei mehreren Fahrbahnen gehört der Streifen oft zu einer anderen Linie, ohne das fuhr ein Auto hindurch. An Ampeln queren sie nur, wenn die Autos lange genug Rot haben. Hält ein Auto über `geduld` Sekunden, darf es fahren (`Z.pause`).
- **Perrons:** Umrisse aus `modelle/perrons.json`. Grosse Perrons sind in OpenStreetMap Relationen, die Abfrage braucht dafür `out geom` ohne `tags`. Hält ein Zug, steigen Leute aus und ein (`psZuege`, Türen in `LEUTE.tuer`). Die Perrons selbst sind flach, ohne Kante.
- **Zeichnen:** Die Haltungen sind einmal gerechnet und liegen hinter den Fahrzeugmatrizen in `dinge` (`psLaden`), `leutV` im Shader mischt zwei davon. Alle Leute einer Form gehen in einem Aufruf. Was jemand trägt, sagt eine Bitmaske: `psTeil` muss zu `WAHL` in `passanten.mjs` passen.
- **Vor dem eigenen Fahrzeug** springen sie zur Seite: `psGanz` macht aus jemandem eine volle Figur in `leute` (kann umfallen), `psHeim` bringt sie zurück.
- **Modelle:** Köpfe, Haare, Hände und Körper von Quaternius (CC0), auf gewöhnliche Proportionen umgeformt, Kleider und Bewegungen eigene. Absichtlich keine Kinder: Man kann Leute anfahren.
- Nach Änderungen `npm run einheiten` (künstliche Dorfstrasse mit Verkehr) und `node tests/pruefe.mjs --nur=Leute`. Seltene Berührungen zeigen sich erst mit vielen Startwerten (40 Läufe gemessen: 199 Querungen, 0 Berührungen).

Grenzen: Rolltreppen, Unterführungen und Läden fehlen, niemand geht in Häuser. Aus der Nähe von 22 m an («Hoch») haben die groben Figuren kein Gesicht mehr.

## Verkehrsmenge

Wunsch von Andi (`verkehrsmenge.js`, Namen beginnen mit `mg`, Zahlen in `MENGE`): so viel Verkehr wie in Wirklichkeit.

- **Bekannt** ist aus dem Verkehrsmodell des Bundes (NPVM 2023), wie viele Fahrzeuge im Jahresmittel je Tag auf einer Strasse fahren. Das ist ein Modell, keine Zählung. Der Verlauf über Tag und Woche stammt aus Zählungen auf Autobahnen im Kanton St. Gallen und in Basel; ausserorts gilt das Mittel aus beiden, eine Annahme. Der Wochentag zählt nur mit «Wetter und Uhrzeit wie gerade am Ort», sonst ist Werktag.
- `mgAutos(l)` = Menge je Stunde ÷ Tempo × Länge. Danach würfelt `vkNeu` die Strasse, danach richten sich Gesamtzahl (`mgSoll`) und Abbiegen (`vkZiel`).
- **Pässe:** Das Modell kennt nur das Jahresmittel samt Wintersperre. `mgPass` rechnet über 1200 bis 1600 m im Sommer 3,5-mal so viel, im Winter 0,4-mal: angenommen.
- **Obergrenze** je Stufe (`verkehr` in `STUFE`: 18, 40, 72, 110). In Städten und auf der Autobahn wären zur Stosszeit zwei- bis dreimal so viele unterwegs: Dort bleibt es unter der Wirklichkeit. Auf Landstrassen, in Dörfern und auf Pässen reicht sie.
- `vkRaster` teilt die Autos in Felder, sonst kostete der Schritt in Zürich 6,5 statt 1,9 ms.

## Verkehr

Wer angefahren wird, verlässt seine Linie und rechnet als Körper weiter (`koerper.js`), bis er steht. Räder drehen mit dem gefahrenen Weg (`raederDrehen`).

Die Autos fahren auf den Linien der Vektorkacheln (`darfFahren`: befestigt, keine Wege; Nebenstrassen erst, wenn sie gemessen und breiter als 4,2 m sind, denn Velowege sind in den Kacheln von Quartierstrassen nicht zu unterscheiden; schmalere nur, wo laut swissTLM3D Autos fahren dürfen (`akAuto`), und wo diese Angabe fehlt, laut OpenStreetMap: `l.auto`), rechts, mit Einbahnen, Rampen und Kreiseln. Formen, Zeichnung und Kollision teilen sie mit den geparkten Autos; das oberste Byte von `fest[0]` trägt Fahr- und Bremslicht. Anzahl und Reichweite je Qualitätsstufe: `verkehr`, `verkehrWeit` in `STUFE`.

- `verkehrSchritt` (alle 160 ms) stellt auf, nimmt weg und legt in `vkDenken` die Beschleunigung fest: erlaubtes Tempo (`vkTempo`, aus `l.vt`), Kurven, Vordermann, Vortritt. `verkehrLauf` bewegt in jedem Bild.
- **Reichweite wächst mit dem Tempo** (`vkReich`, `VERKEHR.flott`, `wachs`): Bei 300 km/h tauchten Autos sonst vor einem auf. Weit entfernte entstehen klein und wachsen auf ihre Grösse (`a.gross`). Gemessen auf «Hoch»: nächstes neues Auto im Bild bei 300 km/h 808 statt 423 m.
- **Niemand taucht im Blickfeld auf** (Wunsch von Andi): Neue Autos entstehen dort erst ab `VERKEHR.sicht` der Reichweite (auf «Hoch» 420 m), sonst ausserhalb des Bilds. Nur in den ersten 9 s nach einem Sprung dürfen sie nahe stehen. In Fahrt verschwinden Autos hinter dem Fahrzeug früher, damit vorn genug sind. Vorher entstanden sie ab 35 m, sobald wenige unterwegs waren.
- Jedes Auto beschleunigt nach seinem Motor (`kraft` in m/s², Tabelle `MOTOR` in `parkplatz.js`, fremde Autos nach Leistung). Stärkere fahren auch etwas flotter (`eile`), höchstens 8 % über dem erlaubten Tempo.
- Ein Weg besteht aus Stücken von Linien. `vkWeiter` hängt das nächste an, `vkZiel` entscheidet über das Abbiegen, `vkEcke` kürzt beide Stücke und legt einen eigenen Bogen dazwischen (`l.bogen`).
- Vortritt: `vkVortritt` legt beim Anhängen fest, wer wartet (1 = kein Vortritt, 2 = Rechtsvortritt, 3 = enge Ecke). `vkDenken` vergleicht dann den eigenen Weg über die Kreuzung mit den Wegen der anderen in den nächsten Sekunden. Kreuzungen dicht hintereinander gelten als eine. In den Kacheln sind die Linien an jeder Kreuzung getrennt, darum taugen einfache Winkelregeln nicht.
- Ampeln: `ampelnVoraus` liefert die Halte auf dem Weg, auch die, die ein Abbiegebogen abgeschnitten hat (`von0`, `bis0`). Bei Gelb fährt nur durch, wer nicht mehr sanft halten kann. Ist die Kreuzung hinter dem Grün verstopft, wartet man davor. Bei Grün zählen im Vortritt nur jene, die auch Grün haben (`hatRot`); Linksabbieger lassen den Gegenverkehr durch. Wer bei Rot wartet, verliert die Geduld nicht (`a.wartet`). Sind «Ampeln, Strassenlampen, Tempotafeln» ausgeschaltet, gilt wieder der normale Vortritt.
- **Schmale Strassen** (`vkSchmal`): Die Autos fahren fast in der Mitte und rücken erst vor Gegenverkehr an den Rand (`vkMitte`, `a.umZiel`), langsam aneinander vorbei. Am Ende einer Sackgasse wenden sie. Gemessen: 0 Berührungen in rund 670 Begegnungen.
- Wer beim Räumen einer Kreuzung noch darauf steht, hat Vorrang vor jenen, die Grün bekommen.
- **Brücken am Kachelrand:** Die Brücke endet dort oft 1,4 bis 2,1 m neben der Strasse danach (an 6 von 10 geprüften Orten). `vkKandidaten` sucht darum, wenn es bis 1,3 m nichts findet, bis 3 m nach einer gleichen Strasse in derselben Richtung. Vorher galt das als Sackgasse und alle wendeten (Simmitobel). Ein gefundenes Ende (`w.tot`) gilt nur rund eine Sekunde, dann wird nochmals gesucht: Die nächste Kachel kann erst danach geladen sein.
- **Um Stehendes herum** (`vkSperre`): Steht das eigene Auto in der Spur, warten sie rund 5 s und fahren vorbei. Vor etwas, das länger steht, lassen sie dafür mehr Abstand (`vkLuft`); wer schon näher steht, setzt zuerst etwas zurück (`a.zurueck`), sonst reicht der Wendekreis nicht. Ausgeschert wird erst, wenn der Gegenverkehr es zulässt. Gewendet wird erst, wenn kein Platz zum Vorbeifahren ist. Wer dahinter wartet, zählt nicht als Gegenverkehr. Geprüft mit sechs Abständen zur Spurmitte und acht Startwerten: keine Berührung.
- **Klang:** `verkehrKlang` gibt das Rollen aller Autos als eines, dazu die Motoren der vier nächsten bis 70 m (`vka`) mit ihrer Bauart, Drehzahl (`vkDrehzahl`, sechs Gänge), Last und Dopplereffekt. `stimme` in `klang.js` rechnet sie einfacher als den eigenen. Elektroautos hört man fast nur rollen.
- Das eigene Fahrzeug zählt als Hindernis (ausser die fliegende Drohne). Wer angefahren wird, bleibt ein paar Sekunden stehen.
- **Änderungen zuerst in `tests/einheiten.mjs` prüfen**, dort fahren 26 Autos mit drei Motorstärken zwei Minuten auf einem künstlichen Netz. Mehrere Startwerte (`z`) probieren: Ein einzelner Durchlauf übersieht seltene Zusammenstösse. Echte Strassennetze sind schwieriger als das künstliche, dort zählt der Test «Verkehr» in `npm test`.
- Fahrtests rechnen im Zeitraffer, der Verkehr steht dabei still und im Weg. `tests/pruefe.mjs` schaltet ihn darum aus.

- **Überholen** (Wunsch von Andi, `VKUEB`): Auf der Autobahn wechselt `vkSpurWahl` die Spur (`a.spurZ` Ziel, `a.spurI` Lage dazwischen) und wieder zurück. Auf Hauptstrassen (`vkUeberholen`) nur ausserorts, gerade, ohne Kreuzung, und nur wenn `vkGegen` bis zum Einscheren niemanden sieht; kommt doch jemand, bricht `vkUeberBei` ab. Sechs Startwerte, 0 Berührungen. Überholt wird vor allem, wer langsam fährt: Velo und Traktor.
- **Ein- und Ausfahrten:** Auf dem Einfädelstreifen (Spur −1) beschleunigt man, sucht eine Lücke und wechselt hinüber (`vkEinfaedeln`), die anderen helfen oder machen links Platz (`vkHelfen`, sie gehen dafür nur vom Gas: `a.sachte`). Hinaus geht es nur über den Ausfädelstreifen (`vkStreifen`); ist es dafür zu spät, fährt man geradeaus weiter. 23 Startwerte auf künstlicher Autobahn: 0 Berührungen.
- **Stop und Kein Vortritt** gelten, wo eine Tafel steht (`vkSignal`, `wwAnL`), sonst weiter die Näherung nach Strassenklasse. Beim Stop halten sie ganz an (`stopp`, `stand`).

Grenzen: keine Lastwagen und Busse. In engen Ecken streifen sich selten zwei Autos im Schritttempo (gemessen: 6 Fälle in 12 Autostunden, vor allem an winzigen Verkehrsinseln). Auf echten Strassen in der Stosszeit kommt es öfter vor: Winterthur 5 Berührungen in gut zwei Minuten mit 110 Autos (vorher 3 in einer Minute mit 75), meist im Schritttempo, wo die Karte Kreuzungen in Stücke von wenigen Metern teilt. Wo kein Signal erfasst ist, bleibt der Vortritt eine Näherung (höhere Strassenklasse, Kreisel, links abbiegen). Ampeln für einzelne Spuren (Abbiegepfeile) und für Fussgänger fehlen, benachbarte Anlagen sind nicht aufeinander abgestimmt.

## Fahrphysik in Kürze

Gerechnet wird im festen Takt von 1/120 s (`TAKT`), unabhängig von der Bildrate; gezeichnet wird die Lage dazwischen (`zwischenbild`). In jedem Takt: eigenes Fahrzeug, andere Fahrzeuge (`kkTakt`), Pfosten, Tafeln und Lampen, Leute zu Fuss.

Drei Fahrprofile (`PROFILE`): Arcade, Ausgewogen (ab Werk), Simulation. Sie bestimmen Haftung, Lenkhilfe bei Tempo und welche Fahrhilfen an sind. ABS, Traktionskontrolle, ESP und nasse Fahrbahn lassen sich einzeln schalten.

`schritt(dt)`: Bodenhöhe unter jedem Rad (`strasse3`, dazu Unebenheit je Belag) → Antrieb und Bremse → Seitenkräfte (Auto/Traktor: Schräglauf; Zweiräder: Schräglage bestimmt die Kurve) → Kollision (`bewege`) → Federung. Belag: Strassenlinien, Bäche, sonst entscheidet die Farbe des Luftbilds zwischen Wiese und Platz. Abstimmung nur über `FW` und `BODEN`. Haftung teilt sich auf Bremsen und Kurve auf; das Auto hat Blockier- und Schleuderschutz (`abs`, `esp`), Traktor und Velo eine Grenze fürs Anfahren (`sanft`), der Traktor eine für die Kurve (`kurv`).

**Bergab nicht hüpfen:** Das Gelände besteht aus ebenen Dreiecken, bei Tempo wäre jede Kante eine Schanze. Darum rundet `schritt` die Höhe unter den Rädern in Fahrtrichtung (`rund`), und `kleb` zieht das Fahrzeug nach, wenn der Boden sanft wegfällt. Erst über einer Stufe von mehr als 30 bis 90 cm fliegt es. Ein neuer Belag gilt erst, wenn er dreimal nacheinander gemessen wurde (`grundWart`), sonst flattern Klang und Haftung. Die Kamera geht mit dem Hang hinter dem Fahrzeug hoch (`kamHang`).

**Fliegen und landen:** In der Luft wirkt kein Hangabtrieb, die Nase folgt der Flugbahn und kurz vor dem Boden dem Hang. Beim Aufsetzen bleiben 30 % der Fallgeschwindigkeit gegenüber dem Hang, der Rest schluckt die Federung. Auf den Boden gesetzt (`gAlt === null`, über 5 m) wird nur, wenn neues Gelände geladen wurde: Vorher zog es das Fahrzeug an Felsstufen dutzende Male auf den Boden (Abfahrt vom Margelchopf). Geprüft von `steilhang` in `tests/manoever.mjs`.

**Lenkung bei hohem Tempo ist absichtlich nicht echt** (Wunsch von Andi): Mit echter Haftung dreht ein Auto bei 120 nur 15° je Sekunde, mit Tasten fühlt sich das an, als lenke es nicht. `griff` in `FW` lässt den Seitenhalt darum mit dem Tempo wachsen (im Code `kq`): bei 120 rund 31° je Sekunde in Arcade, 28° in Ausgewogen, 21° in Simulation. Bremsweg, Wanken und Schräglage rechnen weiter ohne `kq`. Damit kurzes Antippen fein bleibt, läuft die Lenkung sanft an.

**Der Töff ist absichtlich kräftig** (Wunsch von Andi): 130 kW und 135 Nm, wie ein grosses Naked Bike. Wichtig ist der Zug ohne Shift, denn dann gibt der Motor nur 68 % (`teil`). Dass das Vorderrad nicht steigt, besorgt der Schlupfregler (`tcZiel`); wer Kraft, Schwerpunkt oder Haftung ändert, prüft das mit allen drei Profilen am Berg und über Kuppen.

Nach jeder Änderung an der Physik zuerst `npm run fahrwerk -- --pruefen`: `tests/fahrwerk.mjs` rechnet `physik.js` in Node auf künstlichem Boden, die Sollwerte stehen in `urteile()`. Mit `PHYSIK=<datei>` misst es einen anderen Stand zum Vergleich.

Ohne zu zeichnen testen: `gams.schritt(1/60)` in der Konsole, fertige Abläufe in `tests/fahrtests.js` (`pruefung.hang`, `pruefung.tempo`, `pruefung.bruecken`). `window.gams` ist die Test-Schnittstelle.

## Wetter und Jahreszeiten

Wunsch von Andi (`wetter.js`, alle Namen beginnen mit `wt`). Zwei Auswahlen in den Einstellungen: `wetter` (wolkenlos, heiter, bedeckt, Regen, Gewitter, Schneefall, Nebel, Hochnebel) und `jahr`. Ab Werk «Heiter» und «Sommer»: Das muss genau so aussehen, klingen und fahren wie ohne Wetter (geprüft). Es ist eine Wahl, keine Messung.

- **Ablauf:** Die Tabellen `WETTER` und `JAHR` sind das Ziel, `wtSchritt` führt den Zustand `wtW` in jedem Bild weich dorthin. `setzeZeit` rechnet den klaren Tag aus, `wtLicht` färbt ihn danach um. `wtDaten` schreibt `F.wet` (sechs vec4 ab Platz 64). Strassen werden in rund 20 s nass und trocknen in 90 s, Schnee bleibt zuerst neben und nach 80 s auch auf der Strasse liegen.
- **Schnee:** `schneeMenge` (Boden, Dächer, Bäume, Hecken, abgestellte Autos) und `schneeStrasse` im Shader, dieselben Zahlen in `wtBoden` und `wtStrasse` für die Physik: immer beide ändern. Die Grenze hängt von der Jahreszeit ab (Winter 260 m, Frühling 1700, Herbst 2300). Unten sind die Strassen im Winter geräumt, weit oben nur halb. Räder drücken Spuren hinein (`spurTiefe`, Belag 5).
- **Laub:** Das Luftbild ist im Sommer aufgenommen, `jahr` im Shader färbt es um (dunkles Grün gilt als Wald, helles als Wiese). `herbstlaub` würfelt je Baum gelb, orange, rot oder noch grün, Lärchen werden gelb. Im Winter liegen auf den Blattflächen selbst gezeichnete kahle Zweige (`kahlBilder`, zwei weitere Ebenen hinter `HLAUB`), in der Ferne ganze kahle Bäume.
- **Nebel** ist eine Schicht zwischen zwei Höhen ü. M. mit weichen Rändern, aufsummiert ohne Schritte (`nbF`, `nebel`). Er steckt in `dunst`, im Himmel und im Sonnenlicht (`nebelSonne`). Darum steht man auf dem Berg in der Sonne über dem Nebelmeer. Im Tunnel ist keiner.
- **Regen und Flocken** (`niedV`) entstehen ganz auf der Grafikkarte, Anzahl je Stufe: `tropfen` in `STUFE`. Jeder Strich zeigt in seine Richtung, von der fahrenden Kamera aus gesehen. Unter Dächern und Brücken fällt nichts: Die Bodenkarte des Grases (`kH`) dient als Höhe von oben und wird darum bei Regen auch ohne Gras gezeichnet.
- **Fahren:** Beläge `schnee` (tief) und `glatt` (festgefahren), beide Nummer 5, also die sechste Spalte in `haft` und `roll`. `untergrund` fragt `schneeBelag`. `nass` gilt bei Regen oder wenn der Schalter «Nasse Fahrbahn» an ist, nicht im Tunnel. Der Verkehr fährt bei Nässe, Schnee und Nebel langsamer (`wtTempo`, `wtSicht`).
- **Klang:** `wtKlang` schickt Regen, Sturm, Schnee und nasse Strasse; im Auto trommelt der Regen aufs Dach. Der Donner folgt dem Blitz mit 340 m/s. Der Blitz pulst höchstens zweimal: Schnelles Flackern vertragen nicht alle. Regen zischt absichtlich nicht (nichts über 3 kHz).

- **Scheibe und Wischer** (Wunsch von Andi, `wischer.js`, Namen beginnen mit `wi`, Taste B): Kein Modell nennt seine Frontscheibe. `wiMessen` sucht sie vom Auge aus, legt sie als Raster ab und wählt Drehpunkt, Länge und Winkel der Wischer selbst; ein neues Automodell braucht nichts. Fest gezeichnete Wischer fallen beim eigenen Modell weg (`wiAltWeg`). Die Tropfen zeichnet `scheibeNass` im Shader auf das Glas des eigenen Fahrzeugs; jeder Tropfen zeigt die Umgebung auf dem Kopf (aus dem Spiegelbild, darum etwas grob). `scheibeFrei` rechnet je Stelle, wann der Wischer zuletzt da war: dieselbe Bewegung wie `wiTakt`, immer beide ändern. Automatik regelt nach Regen und Tempo, unter Dächern und im Tunnel fällt nichts. Nur Auto und Traktor.

Grenzen: Tropfen gibt es nur auf dem eigenen Fahrzeug, die Heckscheibe hat keinen Wischer, Seen frieren nicht zu, Schneehaufen am Strassenrand fehlen, Schnee hat keine Höhe. Auf dem Luftbild sind Schatten des Sommers zu sehen.

## Echtes Wetter und echte Tageszeit

Wunsch von Andi (`echtzeit.js`, alle Namen beginnen mit `ez`, Zahlen in `EZ`). Schalter `o_echt` in den Einstellungen und gleichbedeutend `o_echt2` im Startmenü, ab Werk aus. Die Regler für Zeit, Wetter und Jahreszeit bleiben dabei unberührt und sind nur ausgeblendet: Wer Stunde oder Jahreszeit braucht, fragt `wtStunde()` und `wtJahrName()`, nie `$("zeit")` oder `$("jahr")`.

- **Geholt** wird immer die Liste der ganzen Schweiz (Messwerte alle 10 Minuten, Schneehöhen alle 3 Stunden), der eigene Ort geht nie hinaus. Ohne Netz oder bei Werten älter als 2 Stunden bleibt das gewählte Wetter, die Uhrzeit stimmt trotzdem.
- **Gemessen** sind Temperatur, Regen, Sonnenschein, Feuchte und Wind. Bewölkung, Nebel, Hochnebel und Gewitter schliesst `ezLage` daraus. Hochnebel: `ezGrenze` sucht die Höhe, die trübe Stationen unten von sonnigen oben am besten trennt. Eine Station ohne Sonne bei trockener Luft liegt im Bergschatten und zählt nicht als trüb. Bei tiefer Sonne und nachts zählt die Wärmestrahlung des Himmels (nächster Punkt); fehlt sie, gilt «heiter» und angezeigt wird «trocken».
- **Nachts** (`ezWolken`): 46 Stationen messen, wie viel Wärme vom Himmel kommt; Wolken strahlen deutlich stärker als klarer Himmel. Die Formel ist an 56 000 klaren und 14 000 trüben Tagstunden eines Jahres geeicht: Bei 0,3 getrennt liegen 0,3 und 1,4 % falsch. Nachts selbst gibt es nichts zum Vergleichen, dort zieht sie im Tal 0,10 ab, weil die Luft unten kälter ist. Hohe Schleierwolken erkennt sie nicht. Diese Werte stehen nur je Station in einer Datei: `ezNachtLade` holt bei Sonne unter 9° alle 20 Minuten alle 46 (rund 0,1 MB), damit der eigene Ort nicht hinausgeht. MeteoSchweiz liefert sie manchmal Stunden zu spät, dann gelten sie nicht (`EZ.alt`).
- **Schneegrenze** aus den Schneehöhen im Umkreis, gleiche Trennung. Beim Fahren gleitet sie, nach einem Sprung über 3 km gilt sofort das Wetter am neuen Ort.
- Jahreszeit nach dem Laub im Mittelland, nicht nach dem Kalender (`ezJahreszeit`). Sonnenstand mit Zeitgleichung, geprüft an Auf- und Untergang in Luzern.
- Die Nennung «MeteoSchweiz» in der Fusszeile (solange eingeschaltet) und bei den Quellen muss bleiben. Prüfen lässt sich jede Uhrzeit mit `gams.wetter.echt.uhr(() => ms)`.

## Eigene Touren

Wunsch von Andi (`touren.js`, alle Namen beginnen mit `to`, Zahlen in `TOUR`). GPX-Datei ins Fenster ziehen oder öffnen: blaue Linie am Boden und auf der Karte, Höhenprofil mit Steigung in Farbe, ein Klick darauf springt dorthin.

- **Die Datei bleibt auf dem Gerät.** Nur wenn ihr die Höhen fehlen, geht der grobe Verlauf an den Profildienst von swisstopo. Namen aus der Datei immer mit `textContent` setzen.
- Wanderungen beginnen zu Fuss (Art in der Datei oder Tempo). `toHoehen` glättet und zählt Höhenmeter erst ab 3 m am Stück, sonst sammelt jede Uhr hunderte aus dem Rauschen.
- Die letzten sechs liegen ausgedünnt in `swissride.touren`.

## Navigation

Wunsch von Andi (Namen beginnen mit `na`). Im Suchfeld hat jeder Treffer den Knopf «Route». Die Route ist eine Strecke wie eine Tour (`T.navi`), Linie am Boden und auf der Karte kommen von `touren.js`, aber ohne Sprung.

- **Gerechnet wird auf dem Gerät** (`navirechner.js`, eigener Arbeiter, startet erst bei der ersten Route). Kein Routendienst: Der Ort geht nicht hinaus. Bern–Zürich 0,2 s, Genf–St. Moritz 1 s.
- Gesucht wird über Strassenstücke mit Richtung (Zustand 2·Stück+Richtung), nur so gehen Abbiegeverbote und Wendezeiten. `kern` lässt Höfe, Inseln und autofreie Orte weg: Nach Zermatt endet die Route in Täsch und sagt das.
- `ART`: Auto (auch Töff und Drohne), Traktor ohne Autobahn, Velo meidet Hauptstrassen, zu Fuss zählen Einbahnen nicht. Beim Wechsel des Fahrzeugs wird neu gerechnet, ebenso nach 1,8 s abseits der Route.
- Ansagen nur mit deutschen Stimmen, die auf dem Gerät liegen (`localService`): Andere schicken den Satz ins Netz. Schalter `o_ansage`.
- Grenzen: kein Verkehrsaufkommen, keine Sperren, keine Fusswege und Feldwege, keine Spurempfehlung.

## Ortstafeln und Wegweiser

Wunsch von Andi (`wegweiser.js`, Namen beginnen mit `ww`). Schalter wie die Tempotafeln (`o_zeug`), sie lassen sich ebenso umfahren.

- **Bekannt** sind die Standorte von Stop und Kein Vortritt, 2600 Ortstafeln und die Ziele an vielen Autobahnausfahrten. **Gerechnet** ist der Rest (`modelle/schilder.mjs`): eine Ortstafel bei jedem «50 generell» (der Name stimmt an drei Vierteln der bekannten Orte, sonst meist der Nachbarort oder eine andere Schreibweise), Wegweiser aus dem schnellsten Weg zu jedem Ort. OpenStreetMap teilt eine Kreuzung oft in mehrere Knoten: An derselben Kreuzung (75 m) steht jedes Ziel darum nur einmal, vorher war es bis fünfmal angeschrieben (`innen` erkennt Arme, die nur zum Nachbarknoten führen). Welche Ziele wirklich auf den Tafeln stehen, weiss niemand.
- Aussehen nach Anhang 2 und Art. 49 bis 52 der Signalisationsverordnung, selbst gezeichnet: Hauptstrassen blau, Nebenstrassen weiss, Autobahn grün. Schrift des Geräts, nicht die amtliche.
- Jede Tafel mit Text braucht einen von 64 Bildplätzen (22 davon fest) in `blattT` (`wwPlaetze`, die nächsten bis 300 m), weiter weg sieht man nur die Farbe. `e.bild` trägt Platz, Seitenverhältnis und Aufteilung: immer mit `wwOrt` im Shader zusammen ändern.
- Grenzen: keine Kantonsbuchstaben, keine Tafeln über der Autobahn, keine Velowegweiser und keine Wanderwegweiser, Ziele im Ausland fehlen.

## Signale, Bodenwellen, Velostreifen

Wunsch von Andi (`signale.js`, Namen beginnen mit `sg`, Zahlen in `SIG`, Tafeln in `SGT`). Schalter `o_zeug` für die Tafeln, `o_weg` für Wellen und Linien am Boden.

- **Bekannt** ist, was auf einer Strasse gilt: Einbahn, Fahrverbot, Abbiegeverbot, Überholverbot, Höhe, Gewicht, Breite, Bodenwelle, Velostreifen. **Gerechnet** ist, wo die Tafel steht (Anfang der Strecke, `modelle/signale.mjs`), dazu alle Tafeln «Hauptstrasse» und «Verzweigung mit Strassen ohne Vortritt»: aus Strassenklasse und bekannten Stop und Kein Vortritt. Auch die Zusatztafel (Zubringerdienst, Land- und Forstwirtschaft) ist aus der Angabe zum Zutritt geschlossen. Gefahrentafeln sind nur an 161 Stellen erfasst.
- 94 685 Signale in 30 Arten. Die Nummern in `ZEICHEN` (`signale.mjs`) und `SGT` müssen gleich sein. Zusätzlich steht an jeder Einfahrt in einen Kreisel «Kein Vortritt» mit dem Kreiselzeichen (`e.kreis`, zweites Bit in den Daten von `schilder.mjs`). Die Zacken am Boden folgen dem Rand des Rings (`wwBogen`, Wunsch von Andi).
- **Bilder:** feste liegen je zu zweit auf einem Platz in `blattT` (`sgStart`, `WW.fest`), nur Höhe, Gewicht und Breite brauchen wegen der Zahl einen eigenen (`wwA` «sw»). Neue Art: Zeile in `SGT`, Zeichnung in `sgZeichen`, `WW.fest` nachrechnen. Gezeichnet nach der Signalisationsverordnung, nicht kopiert.
- **Der Verkehr** meidet Fahrverbote, biegt nicht verboten ab und überholt nicht im Überholverbot (`sgMerk`, solange die Tafel steht). Die Navigation kennt Einbahnen und Abbiegeverbote aus ihren eigenen Daten, die neuen Fahrverbote nicht.
- **Bodenwellen:** vier Arten (`SIG.welle`), höchstens 8 cm hoch. `sgHub` zählt zur Höhe in `strasse3`, `vkHoehe` und `zeugHoehe`, darum liegen Streifen obenauf und der Verkehr bremst davor. Eine Plattform liegt genau unter dem Fussgängerstreifen daneben (`sgStreifBei`). Sie rücken höchstens 8 m; passt es nicht neben die Kreuzung, fehlen sie. Gemessen mit Auto, Velo und Töff bei 18 bis 79 km/h: niemand hebt ab.
- **Velostreifen:** In Einbahnen zählt er zur Breite der Fahrbahn (`l.fwV`). Gelb gestrichelt 1,4 m vom Rand, nur wo die Fahrbahn breit genug ist, nicht neben Einspurstrecken, Buchten und Inseln. Ist die Strasse dafür zu schmal für zwei Spuren, fehlt die Mittellinie (Kernfahrbahn, `sgKern`, Bit 512 in `fsBits`).
- **Trottoirs** aus OpenStreetMap (`l.geh`) ergänzen nur, wo die Vermessung keines zeigt. In zehn Orten verglichen: Nennt OpenStreetMap ein Trottoir, zeigt die Vermessung an 32 bis 61 % der Punkte auch eines, auf der anderen Seite an 1 bis 14 %: Die Seite stimmt. Die Breite ist dort angenommen. Als eigener Weg erfasste zählen nur innerorts und ohne Fussweg daneben (`sgWegDa`).
- Weggelassen: Wendeverbote, Engstellen, Parkverbote, Velowegtafeln.

## Passfahrten auf Zeit

Wunsch von Andi (`rennen.js`, alle Namen beginnen mit `rn`, Zahlen in `RENN`). Sechs Strecken aus `modelle/paesse.json`: Klausen, Furka und Grimsel von beiden Seiten, immer vom Tal auf die Passhöhe. Der Verlauf stammt aus OpenStreetMap und ist auf die Strassen von swisstopo gerückt (dieselbe Linie wie gezeichnet); Höhen steiler als 12 % sind der Hang über einer Galerie und werden gekappt.

- Die Uhr beginnt an der Startlinie. Zählen kann nur, wer höchstens `RENN.quer` neben der Strasse ist; abgeschnittene Kehren zählen nicht (`toSchritt`). Fahrzeugwechsel oder Sprung macht die Fahrt ungültig, Drohne und zu Fuss gelten nicht.
- Bestenliste und Geisterfahrten je Strecke und Fahrzeug in `swissride.rennen.<Kennung>`. Der Geist ist nur ein Bild, er stösst mit niemandem zusammen. Seine Meter gelten vom Nullpunkt `T.mitte` aus, darum setzt `toSpring` ihn bei Passfahrten immer genau dorthin.
- Test «Rennen» in `tests/pruefe.mjs` lenkt zwei Fahrten wirklich mit den Tasten.

## Fahrspuren und Dreck

Wunsch von Andi: Wer durch Gras oder Erde fährt, soll es sehen (`spuren.js`). Jedes Rad legt alle 30 cm einen Streifen in einen Ringspeicher (`SPUR.platz`), daraus entstehen zwei Karten von oben (`spurT`, 20 und 120 m halbe Breite): rot niedergedrückt, grün aufgerissen, blau Dreck auf dem Belag. `gelF` färbt und vertieft damit den Boden, `halm` legt das Gras um. Gezeichnet wird nur, was dazukommt; rücken die Karten nach, entstehen sie neu (`spurPlan` vor `rahmenDaten`, wie bei den Strassenkarten).

- `spurTiefe` entscheidet nach Belag, Fahrzeug, Last und Gleiten. Rollen drückt nur, Durchdrehen, Blockieren und Driften reissen auf, Traktorstollen immer etwas.
- **Gummi auf Asphalt** (Wunsch von Andi): `spurGummi` legt schwarze Streifen, sobald der Schlupf über der Spitze der Haftung liegt, also genau dann, wenn es auch quietscht: Vollgasstart (W und Shift), blockierte Räder, Drift. Er steht im Alphakanal der Karte und liegt auch auf Brücken. Mit ABS bleiben beim Bremsen keine, bei Nässe kaum welche.
- `spurWurf` wirft Teilchen in die Richtung, in die der Reifen gleitet. Anzahl je Qualitätsstufe: `dreck` in `STUFE`.
- Spuren bleiben, bis der Ringspeicher voll ist (über 900 m Fahrt) oder man weit springt. Sie verändern nur das Bild, nicht das Gelände.
- Braune Flächen im Luftbild gelten als Erde (`BODEN.erde` in `bildBelag`), graue Äcker bleiben «Platz».

## Zusammenstösse

Jedes andere Fahrzeug (geparkt, im Verkehr, stehen gelassen) ist ein Körper mit Masse und Trägheit (`koerper.js`). Wer steht, schläft und kostet nichts, ein Stoss weckt ihn. Das eigene Fahrzeug rechnet `physik.js`, stösst aber mit denselben Gleichungen. Wände, Stämme und Masten laufen über `stoesstWelt`; `wandArt` sagt danach, was es war (1 Haus, 2 Baum, 3 Mast, 4 Geländer oder Leitplanke, 8 Hecke), und bestimmt das Geräusch. Beulen und Überschläge: siehe «Schäden und Überschläge».

## Schäden und Überschläge

Wunsch von Andi (`schaden.js`, Namen beginnen mit `sd`, Zahlen in `SCHAD`; `ueberschlag.js`, Namen mit `ub`, Zahlen in `UEB`). Schalter `o_schaden`. Taste U (`helfen`) stellt ein liegendes Fahrzeug auf, sonst repariert sie im Stand.

- **Beulen:** Jeder Stoss ab 1,6 m/s legt eine Beule dort ab, wo er war, höchstens sechs (`schad.b`: Ort, Radius, Richtung). `beule` im Shader verschiebt die Ecken, `schadenHier` macht das Blech matt, geknickt und zerkratzt, `sprung` zeichnet Risse ins Glas. Ab 3,4 m/s gehen die Lampen der getroffenen Ecke kaputt (`schad.licht`: 1 und 2 vorn, 4 und 8 hinten), dann leuchten sie auch nicht mehr.
- **Plätze:** 63 Fahrzeuge zugleich, 1 bis 15 für vereinfachte Autos, 16 für das eigene, der Rest für volle Modelle. Der Platz steckt in freien Bits der Lichtangabe (`sdBits`).
- **Überschlag:** `kipp` am Fahrzeug heisst, dass `ubTakt` rechnet statt `takt` oder `kkTakt`: ein freier Körper mit 21 Punkten, die den Boden berühren. **`kipp`, nicht `um`**: `a.um` ist im Verkehr das Ausweichen, `e.um` bei Pfosten das Umgefahrene. Der Nullpunkt liegt dann nicht mehr unten, tiefster Punkt ist `h+kipp.unten` bei `mx`, `my`.
- Gekippt wird nur, wenn der Schwung den Schwerpunkt über die Räder hebt (`ubKippt`). Gemessen: Seitlich gerammt bleibt ein Auto bis 55 km/h stehen, mit 110 rollt es; ein Querhang von 40° hält, 52° nicht; Lenken allein wirft auf der Strasse nichts um.
- An der Dachkante zählt jede Fläche bis zum Schwerpunkt hinauf, sonst schwingt eine Ecke unter das Dach und das Auto fällt hindurch; `ubKlemmt` drückt es aus einer Hauswand. Gemessen: 296 Landungen auf 51 Häusern, keine hindurch.
- Tests: `npm run unfall`, Teile `ueberschlag` und `schaden` (Energie nimmt nur ab, nichts versinkt).

Grenzen: Nur Autos und Traktor, Zweiräder weder verbeult noch umgeworfen. Der Motor leidet nicht, gefahren wird wie vorher. Umgekippte geparkte Autos stehen nach dem Neuladen der Kachel wieder.

## Dächer sind fest

Wunsch von Andi (`dach.js`): Auto, Töff, Drohne und Leute landen auf Hausdächern, statt hineinzufallen. `strasse3` fragt `hausdach` nach der Dachfläche unter jedem Rad.

- Das gilt nur für den, der schon höher als 1,2 m über dem Gelände ist, und nur für Flächen höchstens 50 cm darüber. So hebt ein Vordach oder das Dach einer Tankstelle niemanden hinauf. Flächen über 60° sind Wände.
- `s.aufDach`: Die Mitte des Fahrzeugs sitzt auf (`dachMitte`), sonst tauchte es am First ein. Räder über der Kante hängen 1,2 m tiefer (`HAUSDACH.kante`), so kippt es hinunter. Auf dem Dach zählt der Belag als Asphalt, Spuren gibt es keine.
- In der Luft halten nur Wände auf (`nurWand` in `strahl`). Wer beim Hinunterrutschen in der Hauswand steckt, wird nach aussen gedrückt (`aussen` in `bewegeEin`).
- Wer von drinnen nach draussen will (Ort in einem Haus geladen), darf weiterhin hinaus. Alles gilt nur mit dem Schalter `o_kollision`.

## Angefahrene Leute

Wunsch von Andi (`lose.js`, Namen beginnen mit `lo`, Zahlen in `LOSE`). Niemand fällt nach einer fertigen Bewegung um: Der Körper besteht aus 13 Punkten mit Masse, die Knochen zusammenhalten. Boden, Wände und Fahrzeuge stossen sie, `loHaltung` legt das Ergebnis auf das Skelett.

- Ab 5,2 m/s Aufprall (19 km/h, vom Zweirad 9 m/s) steht niemand mehr auf (`z.tot`), darunter schon. Die eigene Figur steht immer auf. Leute in der Nähe bleiben stehen und schauen (`psSchauen`).
- Liegen bleiben höchstens 40, bis man 420 m weg ist. Der Verkehr hält vor ihnen, solange man näher als 120 m ist, sonst gäbe es Stau ohne Ende.
- **Blut** (Wunsch von Andi, `blut.js`, Namen beginnen mit `blu`, Zahlen in `BLUT`): Schalter `o_blut` im Bereich «Welt», **ab Werk aus**. Ab 3 m/s Aufprall fliegen Tropfen mit dem Stoss und lassen Flecken, wer schlittert, zieht einen Streifen, unter Toten wächst eine Lache. Flecken trocknen in 90 s, höchstens 460 zugleich, beim Springen und Ausschalten sind sie weg. Nie bei der eigenen Figur; Tiere bluten nur bei Schüssen, nicht beim Anfahren. Auf Autos und Kleidern bleibt nichts.
- Schwung kommt nur vom Fahrzeug, nie aus den Gelenken (`darf` in `loTakt`). Wurfweiten im Test: 50 km/h 12 m, 80 km/h 24 m. Nach Änderungen `node tests/lose.mjs`.
- Bilder zum Prüfen: `gams.passanten.wirf` und `gams.blick` (Winkel in Radiant).

## Waffen zu Fuss

Wunsch von Andi (`waffen.js`, Namen beginnen mit `wf`, Tabelle `WAFFE`, Zahlen in `WF`). Schalter `o_waffen` im Bereich «Welt», **ab Werk aus**. Nur wer ausgestiegen ist, kann ziehen; andere Leute haben nie eine Waffe.

- **Bedienung:** Q zieht und wechselt (nach der fünften weggesteckt), auch Mausrad. Linke Maustaste oder E schiesst, rechte zielt, I zielt auf Dauer, N lädt nach. Gamepad: LB, LT, RT. Handy: Knöpfe. `wfAbzug` merkt sich einen Druck, der kürzer ist als ein Bild.
- **Treffer:** ohne Flugzeit. Zuerst von der Kamera aus (Fadenkreuz), dann von der Mündung dorthin: Was vor dem Lauf steht, fängt die Kugel. `wfStrahl` kennt Fahrzeuge, Leute, Tiere, Stämme, Häuser, Gelände und Röhren, aber keine Zäune, Hecken, Schilder und Leitplanken. Abgestellte Zweiräder zählen nur bis 1,05 m, sonst fing ein Velo Kugeln auf Kopfhöhe ab.
- Wer getroffen ist, rennt davon oder fällt als loser Körper (`lose.js`). Mit eingeschaltetem Blut (Wunsch von Andi) spritzt es in Richtung der Kugel (`bluSchuss`), an eine Hauswand bis 3 m dahinter, Verletzte ziehen 14 s lang eine Tropfspur, unter Toten wächst eine Lache, auch bei Tieren. Wer den Schuss hört, flieht (`wfAngst`, höchstens 12 als volle Figur). Fahrzeuge bekommen nur Löcher im Blech, sie fahren weiter. Der Verkehr beachtet Schüsse nicht.
- **Hände:** `wfHaltung` rechnet Waffe und Arme je Bild. Die eigene Figur hat dafür 30 Fingergelenke (`FINGER` in `figur.mjs`), die Leute zu Fuss nicht. `daumen` gilt nur für sie, der lokale Charakter beugt anders.
- **Klang:** `schussBau` in `krach.js`, vorausgerechnet wie der Aufprall, erst geholt, wenn die Option an ist. Nur gemessen, nicht angehört.
- **Modelle:** fünf aus dem «Ultimate Guns Pack» von Quaternius (CC0), umgefärbt, ohne Marken. Gezeichnet mit den Fahrzeugen; Einschüsse, Mündungsfeuer und Leuchtspur über den Shader vom Blut (Arten −2 bis −4).
- Gemessen auf Andis PC: ein Schuss 0,3 bis 0,7 ms, Schrotflinte 2,9 ms (neun Kugeln).
- Tests: `bedienung --nur=Waffen`, `einheiten` (Schüsse).

## Cockpit

Wunsch von Andi (`cockpit.js`, Namen beginnen mit `ck`, Zahlen in `COCK`). Nur im Auto aus Sicht des Fahrers (Taste C), Schalter `o_cockpit`. Ersetzt dort Tacho und Karte. **Eigener Entwurf, keine Zeichen einer Marke.**

- Links Drehzahl mit Gang (Elektroauto: Leistung), rechts Tempo, dazwischen Luftbild mit Strassen, Route und Lage, dazu Limite, Uhr, Temperatur, Höhe. Gezeichnet auf `ckC` alle 70 ms, dann als Bild ins Auto gelegt (`cockV`, `cockF`).
- Strassennamen sucht `hier` in `navirechner.js`, der Ort bleibt auf dem Gerät. Der Verbrauch ist aus der Arbeit des Motors gerechnet, Tank oder Batterie stehen oben zwischen den zwei Anzeigen (unten verdeckt sie das Lenkrad) und auf dem mittleren Bildschirm, siehe «Tanken und Laden».
- Kartenbilder brauchen `crossOrigin = "anonymous"`, sonst darf das Bild nicht auf die Grafikkarte.

## Tanken und Laden

Wunsch von Andi (`tanken.js`, Namen beginnen mit `ta`, Zahlen in `TANKE`). Auto, Töff und Traktor haben einen Tank, das Elektroauto eine Batterie. Taste G neben einer Säule tankt oder lädt, sonst nennt sie die nächste Station, nochmals G führt hin.

- **Bekannt** sind aus OpenStreetMap 3633 Tankstellen und 3799 Ladestationen, oft auch das Dach und die Leistung. **Gerechnet** ist, wo die Säulen stehen: `taTankstelle` und `taLadestation` suchen eben, frei von Fahrbahn, Wand und Stütze, Ladeplätze zuerst auf Belag. Die Suche hält nach jedem Versuch an (`yield`) und geht im nächsten Bild weiter. Tankstellen kommen zuerst dran, man sieht sie von weitem. Namen und Marken der Betreiber sind absichtlich nicht in den Daten.
- **Gerade stehen** (Wunsch von Andi): Zapfsäulen richten sich nach Dachkante oder Hauswand (`taKanten`), nicht nach der Strasse. Ladesäulen stehen zwischen zwei Parkfeldern, die das Luftbild zeigt: `taRaster` holt die Helligkeit rundum, `taStrich` misst, wie gut links, zwischen und rechts der zwei Felder gemalte Linien liegen, `taQuer` zieht ab, was quer hindurchläuft. Dazu zählen erkannte Autos, Hecke oder Wand im Rücken und der Abstand zum bekannten Punkt. Ohne Linien gilt die Richtung von Wand, Autos oder Strasse. Die Säule wartet, bis Luftbild und Autos da sind. Gemessen: rund 80 ms Rechenzeit je Station, höchstens gut 2 ms am Stück.
- **Verbrauch** (`taBedarf`): aus der Arbeit des Motors. `s.aL` enthält Luft und Hang schon, nur das Rollen kommt dazu; vorher zählte die Luft im Cockpit doppelt. Kompaktwagen auf ebener Strasse: 3,4 l bei 50, 5,9 l bei 120. Der Elektromotor lädt beim Bremsen. Einstellung `verbrauch`: aus, echt, 5- oder 20-mal schneller.
- **Stand** je Fahrzeug in `swissride.tank`, bei stehen gelassenen unter `voll.tank`. Leer: `taSperr` nimmt das Gas weg, Taste U ruft den Pannendienst (10 %).
- **Ablauf** (`taAkt`): ein `akt` wie Ein- und Aussteigen, Phasen hin1, nimm, hin2, auf, ein, laeuft, raus, hin3, haeng, heim. Wer aus dem Fahrzeug begonnen hat, steigt danach wieder ein. Abbrechen mit G, F oder Loslaufen. Die Hand folgt dem Hahn (`taDuese`). `taWegRechnen` führt um Autos, Säulen und Stützen herum; wo es zu eng ist, zwängt sich die Figur hindurch (`a.eng`).
- **Schlauch und Kabel** (Wunsch von Andi: am Boden bleiben, `taSchlauchBau`, Zahlen in `SEIL`) sind eine Kette aus 56 Punkten mit Gewicht, Reibung und Biegesteifigkeit (`seilSchritt`). Sie liegen auf dem wirklichen Boden (`taGrund`: wie unter den Füssen, dazu die Sockel der Säulen mit schräger Kante), die Säule gibt beim Gehen Länge nach. Vorher galt eine einzige Höhe für alles, und sie verschwanden, wo der Platz anstieg. Gezeichnet wird die geglättete Linie (`S.L`), sonst sieht man kleine Wellen. `gams.tanken.schlauch()` gibt Punkte und Boden darunter.
- **Tankdeckel** misst `taPort` am Modell (hinten links und rechts, Elektroauto auch vorn, Töff oben, Traktor am Tank), die nähere Seite gilt. Es braucht die Ecken des Modells und muss darum vor `wiMessen` laufen, das sie wegwirft.
- Voll in 13 s (Schnelllader 20 s, gewöhnlicher 24 s), der Bildschirm zeigt die Dauer, die es wirklich bräuchte.
- Tests: `einheiten` (Daten, Verbrauch, leer, Weg), `bedienung --nur=Tank`, `pruefe --nur=Tanken` (ganzer Ablauf an zwei echten Orten).
- Grenzen: keine Kasse, kein Geld, kein Shop, andere Autos tanken nicht. Velo, E-Bike und Drohne brauchen nichts. Säulen lassen sich nicht umfahren. Der Motor läuft beim Tanken nicht, Fahrzeuge wegfahren geht erst nach dem Einsteigen.

## Innenraum, Lenkrad, Rückspiegel

Wunsch von Andi: Lenkrad und Innenraum schöner und ohne Grafikfehler. Alles eigene Formen ohne Marke.

- **Lenkrad** (`modelle/lenkrad.mjs`): in allen Autos ohne eigenes (`eigenesLenkrad` in `info`). `KRANZ` in `zufuss.js` ist der Halbmesser, danach greifen die Hände. Bei vollem Einschlag gleiten sie auf dem Kranz.
- **Innenraum** (`innenraum.mjs`): Armaturenbrett, Bildschirm, Konsole, Türen, Nähte, Lichtlinie. `eigenautos.mjs` baut ihn in die neun eigenen, `innenneu.mjs` in das eingebaute, zehn ältere fremde und die 33 aus den Paketen.
- **Innenspiegel** (`innenspiegel` in `innenraum.mjs`): abgerundet, in allen Autos derselbe. Beim Valkyrie sind die Aussenspiegel Bildschirme (`info.kamera`): Die Kamera steht aussen am Auto, ihr Bild liegt flach auf dem Glas (`rsSchirm`).
- **Sitze** (Wunsch von Andi, `sitze.mjs`): in den 18 Autos, die keine hatten. Sportwagen, Astro und Valkyrie behalten ihre eigenen. Der Sitz wird niedriger, bis er unter das Dach passt. Werkstoffe beginnen mit `sitz.`: Daran erkennt `tuerLoesen`, dass sie nicht mit der Tür aufgehen.
- **Wischer** der eigenen Autos zeichnet `wischer.js`. Fest im Modell sind sie nur noch bei den geparkten, sonst lagen abgeschnittene Stücke auf der Haube.
- **`innenneu.mjs`** geht bei jedem Lauf vom Stand in `modelle/privat/vorher/` aus. Was `autos.mjs` mit `--tueren`, `--klang` oder `--sicht` nachträgt, muss auch dort hinein. Es deckt Lack ab, den man vom Sitz aus sieht, aber nie hinter Glas (Aussenspiegel), und schliesst die Fuge vom Armaturenbrett bis an die Scheibe.
- **Unterboden:** Bei neun fremden Autos fehlte er unter Motor und Kofferraum. `unterboden` in `innenneu.mjs` legt eine Platte mit Radkästen hinein, wo Strahlen von unten erst über 45 cm etwas treffen (`--boden` nur dieser Schritt). `bisBlech` lässt die Wände am Radkasten nur so hoch werden, wie Blech darum herum ist, sonst stechen schwarze Ecken durch den Kotflügel. Danach `parkautos.mjs`.
- **Nichts ragt hinaus:** `nachInnen` in `innenneu.mjs` misst mit `vonAussen`, welche Innenteile vor dem Blech liegen, und schiebt sie nach innen oder nimmt sie weg (gezählte Bildpunkte danach: 0 bis 6 je Auto, A7 843 und RS6 1631, auf Bildern nicht zu sehen). `dichtung` legt eine Gummileiste unter die Seitenfenster. Danach erst wird innen abgedeckt.
- **Dachpfosten:** Bei den fremden Autos ist der Rahmen auch innen lackiert und voller loser Leisten. Platten davor gaben Scherben. Darum zeichnet `imKabine` im Shader aus Sicht des Fahrers alles in 17 cm um den Fensterrahmen als Verkleidung; die Masse dazu (`info.kab`) misst `innenneu.mjs`.
- **Arme aus Sicht des Fahrers** (Wunsch von Andi): `figR` im Shader blendet nahe am Auge nur Rumpf und Schulter aus, den Unterarm nie. Zu welchem Teil eine Ecke gehört, sagt `amArm` in `figur.js` über die letzte Zahl der Gelenkmatrix. Vorher schwebte in flachen Autos beim Lenken nur die Hand.
- **Linker Fuss:** `fussBis` in `zufuss.js` hält den Schuh im Auto, er stach durch den Kotflügel.
- **Türkante:** `gurtBei` in `innenneu.mjs` hält Verkleidung und Dachhimmel unter bzw. ausserhalb des Seitenfensters.
- **Werkstoffarten** im Shader dafür: 13 Lichtlinie, 14 gelochtes Leder, 15 gebürstetes Metall, 16 Naht, 17 Glas des eigenen Rückspiegels. 10 bis 12 gehören den geparkten Autos.
- **Rückspiegel** (`spiegel.js`, Namen beginnen mit `rs`, Zahlen in `RUECK`, Schalter `o_spiegel`): innen und aussen mit echtem Blick nach hinten, je Bild einer davon neu, ab «Mittel», nur aus Sicht des Fahrers. Die Gläser findet `rsEcken` selbst am Modell; die breiteste Lücke trennt innen und aussen (beim Valkyrie stehen die Bildschirme nur 30 cm neben der Mitte). Wohin sie schauen, ist eingestellt, nicht aus dem Modell gerechnet. Beim eingebauten Auto und in flachen fehlt darin das eigene Auto wie bei einer Kamera. Gemessen: 0,07 bis 0,16 ms je Bild.

## Radio

Wunsch von Andi (`radio.js`, Namen beginnen mit `ra`, Zahlen in `RADIO`): 38 Schweizer Webradios in Auto und Traktor.

- **Bedienung:** Knopf oben links auf dem mittleren Bildschirm (Sicht des Fahrers), J an und aus, K nächster Sender, Steuerkreuz am Gamepad, Auswahl und Lautstärke in den Einstellungen. `raZiel` schneidet den Strahl durch den Zeiger mit dem Bildschirm; `raKnopf` sammelt beim Zeichnen, wo man tippen kann. Einen Bildschirm haben alle Autos (Wunsch von Andi), der Traktor nicht, dort gehen Tasten und Einstellungen. Unten links auf der Liste nichts zum Tippen hinlegen, dort verdeckt die Hand die Sicht.
- **Verbunden wird nur, solange es läuft**, direkt mit dem Sender, der dabei die Internetadresse sieht. Darum ist es nach jedem Start aus. Zu Fuss, im Menü, ohne Ton und im Hintergrund wird die Verbindung getrennt. Von aussen gesehen und bei Ansagen der Navigation ist es leiser.
- **Neuer Sender:** Zeile in `SENDER`, Server in `RADIO` in `bau.mjs` (`einheiten` prüft beides). Nur Namen, keine Zeichen der Sender.
- **Edge spielt endlose MP3-Ströme nicht** (gemessen mit Edge 159, auch auf einer leeren Seite), AAC schon. Darum AAC, wo es das gibt (sechste Spalte, `raMp3`). Nur in Chrome spielen Energy (drei), Radio 1, Radio Zürisee und Neo1; das Radio sagt es dann. Neue Sender in beiden Browsern anspielen.
- **Titel** geben nur einzelne Privatsender einer fremden Seite frei (fünfte Spalte). Bei der SRG ginge das nur über ihre Schnittstelle mit Anmeldung.
- Die Adressen sind öffentlich, aber nicht zugesichert: Sie können sich ändern. Ob jeder Privatsender mit dem Einbinden einverstanden ist, ist nicht abgeklärt.

## Zu Fuss, ein- und aussteigen

`F` steigt ein und aus, auch in geparkte Autos und in den Verkehr (der Fahrer steigt dann aus und geht weg). Ist die Fahrertür verstellt, geht man zur anderen Tür (`ausweg`). Sind beide blockiert, steigt man auf einen freien Platz aus und dort auch wieder ein (`klettern`, `einklettern`): Vorher kam man zwischen zwei Dachstützen nicht mehr ins Auto. «Zu Fuss» ist ein eigener Eintrag in `FAHRZEUGE` (`fuss: true`). Stehen gelassene Fahrzeuge bleiben für die Sitzung stehen, höchstens 40. Türen gehen nur vorn an Autos auf (`TUEREN` in `modelle/autos.mjs`). `tuerLoesen` in `fahrzeug.js` schneidet nur die Haut bis zur Tiefe `tief` heraus, sonst gingen Boden und Armaturenbrett mit auf. Aus Sicht des Fahrers auf Velo, E-Bike und Töff rückt der Oberkörper zurück (`rumpfWeg` in `FAHRZEUGE`, `amRumpf` in `figur.js`), damit man Lenker und Hände sieht.

**Figuren** (`figur.js`): Die öffentliche Datei hat eine eigene Figur (`modelle/figur.mjs`, MakeHuman CC0). Die lokale Datei spielt einen heruntergeladenen Charakter; ohne seine Waffen. Hände greifen Lenker und Lenkradkranz wirklich (`faust`, `KRANZ`): Wer Lenker oder Lenkrad ändert, lässt den Test «Hände fassen den Lenker» laufen.

**Der Kopf bleibt unter dem Dach:** `dachMessen` misst beim Laden die Innenhöhe jedes Automodells, `schaedel` kennt die äussersten Punkte des Kopfs samt Haaren. `sitzOrt` setzt die Figur so tief, dass mindestens 1,5 cm frei bleiben, und duckt sie bei vollem Einschlag (`senk`). `gams.kopfLuft()` misst nach.

## Ton

Aus einer lokal geöffneten Datei lädt Chrome **keine Blob-Module** in den AudioWorklet. `klangKnoten` versucht darum Blob, dann `data:`-Adresse, dann Rechnen auf der Hauptspur. Immer auch über `file://` testen, nicht nur über einen Server. Der Ton startet erst nach dem ersten Klick. Das Abrollen auf Kies und Wiese darf nicht lauter sein als auf Asphalt (Wunsch von Andi, geprüft in `tests/einheiten.mjs`); beim Belagwechsel wird überblendet. Ab 60 km/h werden Rollen und Wind kaum noch lauter und nicht heller: Vorher übertönte bei hohem Tempo ein Zischen den Motor.

**Motoren** (Wunsch von Andi): Jedes Automodell nennt mit `klang` seine Bauart (`eigenautos.mjs`, `autos.mjs`), `MOTOREN` in `klang.js` beschreibt sie: Zündungen auf zwei Umdrehungen, Rohre, Mischung, Turbo, Nageln. Der Grundton folgt daraus von selbst (Dreizylinder 1,5 × Drehzahl, V8 4 ×). `laut` ist so abgeglichen, dass alle gleich laut sind wie das eingebaute Auto; nach Änderungen `einheiten` (Teil «Motoren») laufen lassen. Beim Wechsel geht die Angabe als Nachricht `motor` ans Worklet, das zuerst ausblendet. Der Elektromotor surrt und hat bis 25 km/h einen leisen Warnton. Die Autos im Verkehr benützen dieselbe Tabelle (siehe «Verkehr»).

**Reifen** (neu am 1.1.2027, von Andi angehört und für gut befunden: so lassen): Quietschen sind je Reifen zwei Schwinger, die haften und losreissen (`qu`), jeder Riss etwas anders in Zeit und Stärke, sonst klingt es nach Sirene. Wenig Schlupf schabt nur, mittlerer schreit stossweise, bei Nässe zischt es. Abrollen auf Asphalt rechnet `asphalt`: links und rechts verschieden, ab und zu eine Fuge, zuerst vorn, dann hinten. **Aufprall der Fahrzeuge** (`krach.js`, Zahlen in `KART` und `KTON`): aus drei Hörproben hat Andi am 1.1.2027 die ausgewogene gewählt, echte Aufnahmen wollte er nicht. `krachBau` rechnet ihn im Arbeiter voraus: der Stoss auf die Karosserie, hunderte einzelne Blechknicke (grosse tief und lang, kleine hell und kurz), Teile, Scherben, Rückwurf. `krLaden` holt nach dem Start 32 Stück (sechs Arten, je drei Stärken und zwei Würfe, der Rempler nur eine Stärke; gut 3 s im Hintergrund), `aufprall` schickt `stoss`, `stosse` in `klang.js` spielt den passenden ab, jedes Mal etwas höher oder tiefer. Unter 3,2 m/s ist es ein Rempler. Sind die Klänge noch nicht da, springt `KRACH` ein. Regeln: keine reinen Töne für herumfliegende Teile (klang künstlich), Knicke einzeln hörbar statt Dauerrauschen, Lautstärke nach dem Mittelwert statt nach der Spitze. **Alles andere, was kracht** (Schilder, Lampen, Zäune, Leute): Tabelle `KRACH` in `klang.js`: Anschlag (`an`), Knautschen aus hunderten kleinen Rissen (`kn`), lose Teile, die aufspringen (`tl`), dazu Rauschen und Eigentöne, zusammen leicht übersteuert (`dr`) und mit Rückwurf der Umgebung (`echo`). Motor und Wind treten dabei kurz zurück (`krE`): Vorher war ein Stoss mit 30 nur 4 dB lauter als der Leerlauf. Rechenzeit: rund 2 % eines Kerns beim Fahren; in `vm` gemessen ist es zehnmal mehr, das täuscht; die Leitplanke würfelt dazu bei jedem Stoss 38 dicht liegende Eigentöne (`dicht`; mit wenigen festen klang sie wie eine Glocke) und schrammt danach mit kleinen Rucken und einem Schlag je Pfosten (`schrammen`); ausgelöst durch `aufprall(art, dv, x, y)` mit der Tempoänderung in m/s, leiser mit dem Abstand. Tests in `tests/einheiten.mjs` vergleichen Pegel und Klangfarbe.

## Naturgeräusche

Wunsch von Andi (`naturton.js`, Namen beginnen mit `nt`, Zahlen in `NATUR`; gerechnet in `natur` in `klang.js`, keine Aufnahmen). Schalter `o_natur`.

- **Bekannt** ist der Ort: Bäume, Bäche und Tiere, die man sieht. **Gewürfelt** ist, welcher Vogel singt: nach Stunde, Jahreszeit, Höhe, Wald oder Dorf (`ntVogel`). Morgens am meisten, nachts nur der Waldkauz, Kuckuck nur im Frühling, bei Regen und Wind wenig.
- Bach: `ntBaeche` nimmt den lautesten im Umkreis von 70 m, breiter und steiler ist lauter. Bäche haben kein `l.len` und oft kein `l.box`: `lotAuf` und `aufLinie` gehen dort nicht, dafür gibt es `ntLot`.
- Kuh, Schaf und Ziege (`RUFE`) rufen selten, auf der Flucht öfter. Grillen in Sommernächten bis 1300 m.
- Beim Fahren verschwindet alles hinter Motor und Wind (`ntLeise`), im Tunnel ist es still. Jede Stimme ist leiser als ein Auto im Leerlauf (geprüft, Teil «Natur»).

## Kirchenglocken

Standort, Turm und Höhe stehen in den Vektorkacheln (`building` und `poi`: `place_of_worship`, `church_tower`). Mit Turm = Kirche mit Geläut, kleines Gebetshaus ohne Turm = Kapelle mit einer Glocke, grosse ohne Turm (Säle, andere Religionen) bleiben still. Zahl und Tonhöhe der Glocken sind erfunden: höherer Turm, mehr und tiefere Glocken, je Ort immer gleich.

Geläutet wird **nach der echten Schweizer Zeit**, nicht nach dem Regler «Tageszeit», denn der steht still. Viertel mit 1, 2, 3 Schlägen, volle Stunde 1 bis 12 Schläge, Geläut nach dem Stundenschlag um 6, 12 und 18 Uhr (3,5 Minuten), sonntags alle Glocken von 9.50 bis kurz vor 10 Uhr. Stellt man den Regler auf eine Viertel- oder volle Stunde, hört man diese Schläge einmal zur Probe. Hörbar bis 1500 m, Kapellen 750 m, höchstens drei Türme zugleich. Schalter `o_glocken`.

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

**Neun eigene** (`modelle/eigenautos.mjs`, in beiden Dateien): Kleinwagen, Kompakt, Kombi, Elektro, Taiban, SUV, Coupé, Geländewagen, Bus. **Keine Marken, keine Formen echter Autos nachbauen**; Zeichen ist ein Berg.

- Tabelle `AUTOS`: Masse, Linien und Umrisse (Leuchten, Grill, Fugen) und `fahr` (p in W je kg, a, vmax in m/s, haft, cw). Entwurfsraum: x von der vorderen Stossstange nach hinten, y zur Seite, z hoch.
- **Taiban** (Wunsch von Andi): als einziger nach Bildern eines echten Elektroautos gezeichnet, ohne Wappen, Schrift und Markennamen. 900 PS, 0–100 in 2,0 s, 250 km/h, 93 kWh (`akku` in `fahr`), dunkelgrau matt. Dafür kamen Angaben dazu, die andere Autos nicht brauchen: `kuppen` (Kotflügel über der Haube), `kniffe` (Falten im Blech entlang einer Linie), `felder` (andersfarbige Flächen), `vertieft` (gewölbte Fläche am Heck mit scharfem Rand; `kantig` setzt das Netz genau auf die Kante, sonst wird sie zackig), `hoehle` (Öffnung um die Rohre), `kanteH` (scharfe Heckkante), `kehleH` (Dach und Kofferdeckel sind hinten eine Fläche: gerade 21° bis zur Abrisskante, Wunsch von Andi), Felge `schliff` (Doppelspeichen mit eigener Normale je Fläche; blankes Metall spiegelt die dunkle Strasse, darum helles Silber), Schweller in Wagenfarbe (Wunsch von Andi), `laden` (Klappe am Kotflügel, dort steckt auch das Kabel), `fensterRund`, dritte Zahl in `lack` = Rauheit (ab .5 matt, der Shader lässt den Klarlack weg).
- `entwurf(c).glatt` ist die Hülle als Abstandsfunktion, `netz` macht Dreiecke daraus, `schneiden` trennt Scheiben, Leuchten und Öffnungen randscharf. Vertiefungen nie in die Hülle rechnen (gibt ausgefranste Kanten), sondern ausschneiden und mit eigenen Wänden versehen.
- `zier` (Fugen, Griffe, Spiegel, Leuchtbänder, Schilder) wird getrennt von der Hülle ausgedünnt, sonst zerfallen die schmalen Teile. Räder werden nicht ausgedünnt, und ihre Aussenseite bleibt ganz (sonst Zacken an den Speichen, rechts zeigt aussen nach −y). Lack wird feiner ausgedünnt als der Rest, sonst knicken die Spiegelungen; die Fugen liegen auf dem ausgedünnten Blech. Wie breit das Blech an einer Stelle ist, sagt `haut`, nicht `wand` (das sind nur die Seitenfenster). `fertig` bricht ab, wenn eine Zahl ungültig ist.
- Innenteile müssen innerhalb der Hülle bleiben: mit `frei(x, y, h, abstand)` prüfen.
- Danach `node modelle/parkautos.mjs`: Dieselben Formen fahren im Verkehr und stehen auf Parkplätzen (`menge` = Häufigkeit, `MOTOR` in `parkplatz.js`).

**Kontrollschilder** (Wunsch von Andi, `modelle/schild.mjs`): vorn klein (30 × 8 cm), hinten breit (50 × 11 cm) mit Schweizer Wappen links und St. Galler Wappen rechts, schwarzer Rahmen. Immer «SR» für Swissride, **nie ein echtes Kantonskürzel**, damit niemand seine Nummer findet; die Zahl ist aus dem Kürzel gewürfelt, nie mit 0 vorn. Höhen: `schild` in `eigenautos.mjs` und `paketliste.mjs`, `SCHILDHOCH` in `innenneu.mjs` für die älteren fremden, `HALTER` nimmt dort alte leere Halter weg. Der Valkyrie hat keines.

**33 aus zwei Paketen** (Auftrag von Andi vom 1.1.2027, `modelle/paketliste.mjs` und `modelle/paketautos.mjs`):

- **Lizenzen:** Citrine, Copper und Garnet sind CC0 und liegen in `modelle/frei/`. Die übrigen 22 von Polyy dürfen als Teil eines fertigen Spiels weitergegeben werden, aber nie als Modelle. Die acht aus dem «Low Poly Circuit Cars Pack» von Chromoxi (Bernina, Eiger, Säntis, Pilatus, Titlis, Rigi, Calanda, Mythen) ebenso, mit Nennung: Der Link bei den Quellen muss bleiben. Alle 33 sind darum in der normalen Datei, die 30 Modelldateien bleiben in `modelle/privat/`. Wer das Repo ohne sie baut, bekommt eine kleinere Fassung.
- **Namen und Farben:** Alle sind umgefärbt (`FARBEN`; die Farbe der Vorlage bleibt als `bildlack`, sie trennt Lack und Schwarz im Bild). Darum sind Farbwörter aus den Namen von Polyy weg, die Kürzel sind geblieben. Das zweite Paket hatte verballhornte Marken, sie heissen nach Schweizer Bergen; Schriftzüge und Nummern sind weg (`licht` weist einem Kasten einen anderen Werkstoff zu).
- **Blech:** Die Vorlagen von Polyy haben rund 800 000 Dreiecke mit ausgefransten Kanten und Löchern. `blech.mjs` spannt eine neue Haut darüber (Abstandsraster 9 mm, innen und aussen nach Sichtbarkeit) und glättet sie, ohne Kanten zu verlieren; `einsinken` senkt sie unter Lampen und Leisten, `einfaerben` zieht glatte Grenzen zwischen Lack und Schwarz. Die acht kantigen rundet `runden.mjs` (Unterteilung nach Loop, Falten ab 42° bleiben, je Auto `rund`).
- **Anbauteile** (`anbau.mjs`, Wunsch von Andi): Auspuffrohre bei allen Verbrennern, `leisten`, `fluegel`, `linse` (runde Scheinwerfer in der Leuchte). Die acht runden sind nach Bildern ihrer Vorbilder ergänzt, nur angesehen, ohne Zeichen einer Marke. Die von Polyy sind erfundene Autos, dort gibt es kein Vorbild. Wo das Heck der Vorlage unten zerrissen ist, legt `schuerze` eine glatte schwarze Schürze davor, an den Seiten hochgezogen, `blende` eine schwarze Fläche.
- **Löcher im Blech:** `haut` in der Liste hält Blech unter Teilen, die später wegfallen (alte Schildhalter), `flicken` ergänzt Blech, das schon der Vorlage fehlt: Durch das vorhandene wird eine glatte Fläche gelegt, nur an den fehlenden Stellen kommt ein Stück davon hin (am Scheibenfuss, auf dem Kotflügel, mit Werkstoff dahinter auch im Dach). `loecher.mjs` schliesst danach kleine Löcher in allen; das geht erst am gepackten Modell, vorher liegen die Ecken zweier Nachbarn nicht genau aufeinander. `abschneiden` in `innenneu.mjs` nimmt zuletzt weg, was vom Innenraum noch vor Blech oder Scheibe liegt, auch Spitzen von einem Millimeter: Sie sahen aus wie Kratzer oder Löcher im Lack. Lack unter der Frontscheibe wird dunkel (nicht, was wie eine Tür zur Seite schaut), ebenso `blechInnen`: Blech, das man von aussen nicht sieht, und innere Blechlagen. Sonst leuchten Flecken in Wagenfarbe im Fussraum. Über dem Fensterrand fällt es ganz weg, dort hingen sonst Zacken hinter der Scheibe. Sonnenblenden liegen bei diesen Autos flach unter dem wirklichen Himmel, nicht wie bei den eigenen am Scheibenrand (sie standen als schwarzer Balken im Bild). `himmelGlatt` hört am Blechrand auf, sonst hängt er bei flachen Scheiben weit in die Sicht. `hinterlegt` in der Liste legt hinter feine Risse eine zweite Lage Blech.
- **Leuchten und Gitter** (`leuchten.mjs`, Wunsch von Andi: nach den Vorlagen): In den Vorlagen sind sie auf zerrissenes Blech gelegt und darum oft verbogen. `rundum` macht Ringe und Scheiben wieder rund und baut dahinter Topf, Fassung und Lampe, `rahmen` ordnet Stäbe ihrem Rahmen zu, die Stäbe enden daran. `gitter` in der Liste setzt ein Gitter, wo die Vorlage keines hat oder es kaputt ist. Ihr Deckglas heisst `lampenglas`, nicht `glas`: Sonst hielte der Innenneubau es für ein Fenster.
- **Stellen von Hand** in `paketliste.mjs`, alle als Kasten in Metern (x vorn, |y|, z): `flaeche` legt Lack oder Schwarz fest, `weg` nimmt Anbauteile der Vorlage heraus, `ebnen` glättet das Blech dort stärker.
- **Aussenspiegel der Autos von Polyy** (`spiegelbau.mjs`): In den Vorlagen sind die Gehäuse hinten offen und zerrissen. Das alte fällt weg, an dieselbe Stelle kommt ein eigenes mit Glas und Fuss. Das Türblech darunter wird wie eine gespannte Platte aus dem Blech rundherum ergänzt, damit Höhe und Neigung am Rand stimmen. Findet es den Ort nicht, nennt `spiegel` die Lage nach vorn und `spiegelKante` die Höhe der Fensterkante; `spiegelPfosten` glättet Lack am Fuss des Dachpfostens, statt ihn wegzunehmen, `lose` nimmt lose Stücke der Vorlage heraus, `spiegelAlt` lässt die Vorlage stehen (Ranch, Coral, Belle mit ihren runden). Beim zweiten Paket und bei diesen drei sucht `anbau.mjs` das Gehäuse und setzt nur ein Glas hinein, sonst nennt `aussen` Grösse und Ort.
- **Räder des zweiten Pakets** (Wunsch von Andi: keine Zacken): In der Vorlage sind Reifen und Felge ein grobes Stück. `raeder` in der Liste baut sie darum neu mit `rad` aus `eigenautos.mjs`, in Grösse und Breite der Vorlage.
- **Räder und Türen:** `radlauf` legt das Blech um jedes Rad neu (`lauf`), `tuerUmriss` misst die Tür aus Fugen und Fenster (`TUERP`); wo das nicht geht (Nomade, Solar Apex, Fastback), steht der Umriss von Hand darunter. `einheiten` prüft, dass keiner eine Ecke verliert oder ins Hinterrad reicht.
- **Radkästen** (`unterboden`): Hinter jedem Rad liegt eine eigene Schale, die am Blech des Radlaufs beginnt und am Boden endet, mit zwei Seiten, sonst sieht man vom Sitz aus das Rad. Zerrissene Radhäuser der acht kantigen fallen dafür weg.
- **Schwarze Flecken auf dem Blech** haben zwei Ursachen: Der Shader zeichnet die Rückseite von Blech dunkel (`hinten` in `fzgC`), `zweiseitig` ergänzt darum dünne Teile, die nur eine Seite haben (Heckflügel). Und zu dunkel gerechnete Schatten hellt `blechHell` auf. Kontrollschilder bekommen nie Schatten.
- **Splitter in Wagenfarbe im Fussraum:** `fussraum` macht innere Blechlagen dunkel, die man vom Sitz aus sieht (Räder nie mitrechnen: Sie liegen dort noch um den Nullpunkt und verdecken die Sicht). `ritzen` tastet die Sicht vom Fahrersitz ab und legt dunkle Plättchen in die Löcher der Verkleidung (vier Strahlen je Feld; sie enden 8 mm vor dem Blech, sonst stechen sie als schwarze Punkte durch die Tür), `saum` zieht ausgefranste Dachkanten über der Frontscheibe gerade, `rahmenSaum` dasselbe rund um die linke obere Ecke und den Dachpfosten hinunter (nur wo es wirklich zackig ist). Was zum Aussenspiegel gehört und darum farbig bleibt, sagt `spiegelOrt` über das Spiegelglas. `splitter` nimmt lose Stücke vor den Seitenscheiben weg. `dunkel` in der Liste nennt Flicken am Scheibenfuss, die zum dunklen Glas gehören. **`flach` lässt Glas weg, `dreiecke` nicht:** Wer wissen will, was hinter einer Scheibe liegt, braucht `dreiecke`.
- **Angaben je Auto:** `lampen` setzt Leuchten, wo das Modell keine hat, `zurueck` rückt das Auge von einer steilen Scheibe weg, `hoch` heisst hoher Sitz, `kuppel` Dach aus Glas (Himmel erst hinter dem Kopf).
- **Innenraum:** Für diese Autos räumt `innenneu.mjs` das alte Innere ganz aus (`ausraeumen`) und spannt einen neuen Himmel nach dem wirklichen Dach (`himmelGlatt`). Anzeige und Bildschirm werden nie verschoben (`fest`).
- Gepackte Masse passen nur bis 5,9 m Länge in 16 Bit: `packe` nimmt für lange Autos ein gröberes Raster. Vorher lagen Teile 16 m daneben.
- **Fahrwerte:** erfunden, passend zur Bauart. `soll` nennt 0–100, die Leistung ist so gerechnet, dass `npm run fahrwerk -- --pruefen` sie trifft. Wer viel Gewicht hinten hat, braucht `achse` 1.14 und weichen `stabi` hinten, sonst dreht er sich bei vollem Einschlag ein.
- **Entfernte Fassungen:** `reifen` in `parkautos.mjs` holt die Reifen aus der mittleren Stufe, wenn grobe Vorlagen sie verlieren.
- Neue Motorarten: V10 und B4T. In der Garage und der Auswahl stehen die Autos nach Bauart (`autoArten`).
- **Farbgrenzen am Heck** (Solar, Amber, Kestrel) sind in den Vorlagen fleckig: Dort legt `flaeche` Lack und Schwarz in geraden Kästen fest, `ebnen` beruhigt das Blech, `weg` nimmt wacklige Leisten heraus.

**Zwölf ältere fremde** (`modelle/autos.mjs`, nur lokal): Mini, Porsche, BMW, R34, R35, Supra, Pickup, Audi A7, Audi RS6, Aston Martin, Astro und Valkyrie (aus BeamNG-Mods, gelesen aus Collada `.dae`). Sie stehen in der Liste nach den eigenen.

- Tabelle `AUTOS` in `modelle/autos.mjs`: Länge, Lack, Zuordnung der Werkstoffe, `fahr`. Neue auch in `bau.mjs` eintragen.
- `raeder` in `AUTOS` macht die Räder grösser und setzt sie im Radkasten zurecht (`groessereRaeder`, Mini). Lack wird beim Ausdünnen genauer behandelt als der Rest (`mitLack`), sonst sah das Blech verbeult aus.
- Flache Autos, in denen man liegt (Valkyrie), bringen in `info.liege` Hüfte, Füsse und grösste Rücklage selbst mit. Flügeltüren: `tueren` nennt ihre Teile, `tuer` Angel, Achse und Griff; dann schneidet das Programm nichts aus. Beim Valkyrie sass das Auge zu dicht unter dem Dach, man sah nur den Boden: `auge`, `blick` (Öffnungswinkel, Neigung), `tafel` (Anzeige über dem Lenkrad) und `schirm` in `AUTOS` stellen das je Auto ein.
- Die sieben schlanken Modelle haben keinen Innenraum: Sitze kommen vom eingebauten Auto, Armaturenbrett und Dachhimmel sind selbst gebaut. Der RS6 leiht sich den Innenraum vom A7 (gleicher Radstand). Das Armaturenbrett darf nicht durch die Haube ragen (es war als schwarzes Teil von aussen zu sehen), `autos.mjs` schneidet es unter der Hülle ab.

Fahrwerte prüft `autos()` in `tests/fahrwerk.mjs` gegen die Tabelle `soll` (0–100): bei den eigenen passend zur Bauart gewählt, bei den fremden die gerundete Werksangabe.

## Offene Punkte

- Chrome 159 stürzt unter Testlast gelegentlich ab (Seite weg oder Verbindung zur Grafikkarte verloren), auch bei älteren Ständen: Absturz in `chrome.dll`, genug Speicher frei, Ursache unbekannt. `bedienung` öffnet darum nur zwei Seiten zugleich. Ab und zu liefert Chrome bis zu einer Sekunde lang kein Bild, ohne dass das Programm rechnet (gesehen am 1.1.2027, liess sich danach auch mit voller Grafikkarte nicht wiederholen): Tests warten darum auf ein Ergebnis statt eine feste Zeit.
- Werbetafeln, Schriften, Vordächer und Fensterteilung der gefärbten Häuser stimmen nicht mit dem Foto überein, nur die Farben.
- In manchen Kantonen (gesehen in Zermatt) fehlen die Angaben je Gebäude. Der Stil kommt dort aus Form und Lage (`h.geo` in `hausstil`, Anbauten folgen dem Haus: `h.mutter`): glaubhaft, aber geraten.
- Zäune haben keine Tore, Trams keinen Fahrplan. Sie enden an Tunneln. Kinder gibt es absichtlich keine.
- An Ampeln stossen noch äusserst selten zwei Autos zusammen (künstlicher Test: 1 Fall in 8 Stunden mit unnatürlich dichtem Verkehr, 0 in 8 Stunden mit gewöhnlichem). Trams streifen in engen Gassen selten ein Auto (Basel: 2 in 75 Sekunden, Zürich, Bern und Genf 0).
- Einzelne Unterführungen fehlen noch: An 16 Bahnhöfen sind rund drei Viertel aller Gangstücke gebaut (vorher zwei Drittel). Es bleiben Stellen, wo die Karte nur Bruchstücke ohne Ausgang zeigt (Lugano), Anlagen auf mehreren Ebenen (Bern) und Ausgänge, denen eine Strasse oder Hauswand im Weg steht (Zürich, Zug). Rampe, Treppe und ihre Richtung sind gerechnet, nicht bekannt.
- Mehrstöckige Knoten, bei denen Karte, Gelände und Bauwerke nicht zusammenpassen, bleiben fehlerhaft: Bahnhof Bern, Doppelstockbrücke in Basel (ein Rand ohne Geländer), Yverdon (Bahndamm quer über einer Quartierstrasse), Kreisel in Zürich-Seebach, Flughafen Genf, Morges.
- Echtes Wetter: Bewölkung, Nebel und Gewitter sind geschlossen, nicht gemessen; nachts fehlt die Bewölkung, wenn MeteoSchweiz die Wärmestrahlung zu spät liefert. Schneefall der letzten Stunden erscheint erst, wenn es weiterschneit, die Schneehöhen kommen einmal am Tag.
- Touren: Eine Linie aus einer ungenauen GPS-Uhr liegt neben dem Weg, sie wird nicht auf Strassen gerückt. Passfahrten: Es fährt normaler Verkehr mit, darum schwanken die Zeiten.
- Mitfotografierte Schatten im Luftbild werden beim Laden aufgehellt (dunkel und nicht grün, `arbeiter.js`). Ganz weg sind sie nicht: Wo das Bild fast schwarz ist, fehlt die Zeichnung.
- Eine Brücke in Gams liegt in den Daten rund 1 m über dem Boden: kurze, unsichtbare Rampe.
- Spiegelungen zeigen nur, was auch im Bild ist: Am Bildrand und hinter dem eigenen Auto fehlen sie. Auf «Niedrig» und «Mittel» gibt es keine.
- Klang nur gemessen (Tonhöhe, Pegel, Spektrum), noch nicht nach Gehör abgestimmt, auch Glocken, Schilder und Lampen. Reifen und Aufprall hat Andi angehört.
- Auf Andis PC (RTX 4070 Ti SUPER, 240 Hz) gemessen: ruckelfrei auf allen Stufen. Auf schwachen Geräten, echten Handys, Firefox und Safari noch nicht geprüft.
- Der Draco-Entpacker kommt von jsdelivr. Fällt das aus, fehlen Häuser und Brücken. Einbetten kostet 0,3 MB.
- Ideen: Laserscan für echte Hecken und Baumformen, Fotos für markante Häuser, Fotoszenen (Gaussian Splatting).
