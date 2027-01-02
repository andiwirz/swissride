# Backlog Strassennetz

Ideen und grössere Erweiterungen aus der [Analyse](strassennetz-analyse.md) vom 1. Januar 2027, Stand vom 2. Januar 2027. Fehler mit Nummer (B1, B2 …) stehen in der Analyse, hier steht, was darüber hinausgeht.

## Umgesetzt

| | Idee | Ergebnis |
|---|---|---|
| 1 | **Amtliche Höhe an allen Bauwerken** | Brücken, Tunnel, Galerien und Unterführungen samt Zufahrten sind eingepackt (1,7 MB). Mehrstöckige Knoten sind besser, aber nicht alle gelöst (Analyse, A4) |
| 2 | **Breitenklasse je Strasse einpacken** | 0,9 MB. Gilt je Kartenkachel nur, solange swisstopo sie nicht ändert, sonst liest das Spiel wieder das Kartenbild. Nach einer neuen Ausgabe `modelle/klassen.mjs` laufen lassen |
| 3 | **Strassenklasse der 3-m-Strassen** | in derselben Datei: ob Autos fahren dürfen |
| 4 | **Sperrflächen** | zwischen Rampe und Autobahn und vor Verkehrsinseln, gerechnet |
| 10 | **Alle Galerien und mehrstöckigen Knoten prüfen** | 414 Orte geprüft, Befunde in der Liste. Offen bleiben 23 Galerie-Orte und 20 Knoten |

## Offen

Aufwand: **mittel** heisst mehrere Dateien oder neue eingepackte Daten, **gross** ein Umbau über mehrere Teile.

| | Idee | Nutzen | Daten | Aufwand |
|---|---|---|---|---|
| 5 | **Querneigung in Kurven** | Autobahn und Passstrassen fahren sich natürlicher | vorhandenes Geländemodell, Messung je Kurve | mittel, betrifft die Fahrphysik |
| 6 | **Plätze als befahrbare Flächen** statt Linien (B14). Bisher nur: Gedachte Linien über Plätze werden nicht mehr als Strasse gezeichnet | Dorfplätze, Areale, Raststätten | swissTLM3D und Vermessung | gross |
| 7 | **Parkfelder am Strassenrand** in breiten Einbahnstrassen | Stadtstrassen wie in Wirklichkeit, baut auf B8 auf | Luftbild, vorhandene Autoerkennung | mittel |
| 8 | **Eröffnungsdatum beachten**: Strassen erscheinen, sobald sie offen sind | 45 km Autobahn und Autostrasse in den nächsten Jahren | swissTLM3D kennt das Datum | klein, sobald die Kacheln sie enthalten |
| 9 | **Prüfung bei neuen Geodaten** automatisch laufen lassen | Änderungen von swisstopo fallen sofort auf | vorhandene Prüfung. Braucht rund 20 GB Platz | klein |

**Neu dazugekommen:** die verbleibenden Knoten in Basel, Bern und Zürich Brunau einzeln lösen (Aufwand gross, je Ort von Hand), und Geländer, die auf falscher Höhe stehen, untersuchen (klein bis mittel).
