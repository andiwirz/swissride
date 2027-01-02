# Strassennetz mit swisstopo vergleichen

Vergleicht das Strassennetz der App im ganzen Land mit swissTLM3D. Die Vektorkacheln gehen dafür durch denselben Code wie im Spiel (`quelle/arbeiter.js`). Braucht Node ab 22 und rund 12 GB Arbeitsspeicher, keinen Browser.

## Daten holen (einmal, und bei jeder neuen Ausgabe)

Die Daten gehören **nicht ins Repo**. Ordner: `NETZDATEN`, sonst `../swissride-netzdaten` neben dem Projekt.

1. Vektorkacheln (1 GB) als `base.mbtiles`: `https://vectortiles.geo.admin.ch/tiles/ch.swisstopo.base.vt/v1.0.0/ch.swisstopo.base.vt.mbtiles`
2. swissTLM3D (4,8 GB gepackt, 11 GB offen), auspacken: `https://data.geo.admin.ch/ch.swisstopo.swisstlm3d/swisstlm3d_2026-02/swisstlm3d_2026-02_2056_5728.gpkg.zip`
3. `node tests/netz/auszug.mjs <Datei.gpkg>` schreibt `lin.bin`, `pkt.bin` und `namen.json`. Danach braucht es die grosse Datei nicht mehr.

Quelle: © swisstopo, freie Geodaten mit Pflicht zur Nennung.

## Prüfen

| Befehl (`node --max-old-space-size=12000 tests/netz/…`) | macht |
|---|---|
| `pruefe.mjs` | vergleicht alles mit `stand.json`, schlägt fehl, wenn etwas schlechter wurde (1 Minute) |
| `pruefe.mjs --merken` | schreibt die neuen Zahlen als Stand, nach einer gewollten Änderung |
| `pruefe.mjs --gegen=<Ordner>` | nennt neue und verschwundene Befunde gegenüber einem anderen Datenordner |
| `vergleich.mjs`, `summe.mjs`, `rundung.mjs` | die einzelnen Teile: Befunde, Zahlen je Strassenart, Kurvenrundung |
| `PROBE=1` davor | rechnet ganz ohne Kurvenrundung, nur zum Vergleichen: Was damit verschwindet, kommt von der Rundung |
| `region.mjs` | Befunde nach Gebiet und Kanton (vorher `vergleich.mjs` mit und ohne `PROBE=1`) |
| `bild.mjs <ziel.jpg> <halbe Breite in m> <lat,lon> …` | zeichnet App und amtliche Linie aufs Luftbild |
| `liste.mjs <ziel.csv> [ergebnis.jsonl …]` | alle Befunde als Tabelle. `--ohne=<orte.json>` lässt Orte weg |

## Im Spiel prüfen (Höhe, Breite, Bauwerke, Löcher)

```
node --max-old-space-size=12000 tests/netz/orte.mjs          Zufallsorte → stichprobe.json im Datenordner. Mit --bauwerke: alle Galerien und mehrstöckigen Knoten → bauwerksorte.json
node tests/strassen.mjs --amtlich <stichprobe.json> <ergebnis.jsonl>     8 s je Ort, echter Chrome
node tests/netz/auswertung.mjs [--liste] <ergebnis.jsonl> …
```

**Breiten prüfen:** Ist der Kartendienst gestört, fehlen Messungen, bis er wieder antwortet. Steigt «schmaler» bei 6 und 8 m auf einmal über 10 %, die betroffenen Orte wiederholen.

## Daten fürs Spiel

`modelle/bauwerke.mjs` und `modelle/klassen.mjs` rechnen aus denselben Dateien, was im Spiel steckt. Nach einer neuen Ausgabe der Kacheln beide neu laufen lassen.

## Was zu wissen ist

- Bei getrennten Fahrbahnen nennt swissTLM3D den linken Rand, die Kacheln die Mitte. `RUECK` in `daten.mjs` rechnet das um. Ohne das sähe jede Autobahn 4 m verschoben aus.
- «unterbrochen», «kreuzung» und «falsch verbunden» sind nur ein Verdacht: In 21 Stichproben war die Verbindung richtig.
- Strassen mit künftigem Eröffnungsdatum zählen getrennt.
