# Das Strassennetz in Swissride im Vergleich mit swisstopo

Analyse vom 1. Januar 2027, Umsetzung und neue Messung vom 2. Januar 2027. **Teil A** zeigt, was behoben ist und was bleibt. **Teil B** ist die ursprüngliche Analyse, sie beschreibt den Stand vorher.
Dazu gehören die [Liste der heutigen Befunde](strassennetz-befunde.csv) (2 910 Zeilen mit Koordinaten und Kartenlink, vorher 11 560) und das [Backlog](strassennetz-backlog.md) mit grösseren Ideen.

# Teil A: Stand heute

## A1. Ergebnis

Gemessen mit denselben Werkzeugen an denselben Orten wie vorher.

| Landesweit, 90 946 km | vorher | heute |
|---|---|---|
| Stellen, an denen die App eine Strasse mehr als 2 m aus der Bahn trägt | 28 661 | **0** |
| Abschnitte mehr als 2,5 m neben der amtlichen Linie | 8834 | **30** |
| Galerien, die als offene Strasse erscheinen | 433 | keine bekannt, 22 von 23 in der Stichprobe stimmen |
| Brückenstücke, die in der Karte fehlen | 24 | 18 |

| Im Spiel, 278 Orte, 518 km | vorher | heute |
|---|---|---|
| Orte mit schwerem Fehler (Loch, Wand quer, Absatz ab 0,5 m) | 50 | **32, davon 7 auf Hauptstrassen und Autobahnen** |
| Tunnel auf amtlicher Höhe | 49 von 63 | 62 von 63 |
| Galerien auf amtlicher Höhe | 0 von 23 | 22 von 23 |
| Unterführungen auf amtlicher Höhe | 66 von 77 | 77 von 77 |
| Brücken mit Platte auf amtlicher Höhe | 209 von 211 | 211 von 211 |
| 6-m-Strassen zu schmal / zu breit | 6,7 % / 11,8 % | 2,0 % / 3,7 % |
| 4-m-Strassen zu breit | 12,4 % | 1,5 % |
| 3-m-Strassen zu breit | 8,7 % | 2,6 % |

Nicht ganz gleich gemessen: Heute wartet die Prüfung bis 45 statt 15 Sekunden auf das Nachladen, und einige Fehlalarme der Messung sind beseitigt. Ein Teil der Verbesserung bei den schweren Fehlern kommt daher. Lage, Breite und Höhen der Bauwerke sind davon nicht betroffen.

![Galerien vorher und nachher](bilder/galerien_nachher.jpg)
*Vier der längsten Galerien im Spiel. Vorher fuhr man auf ihrem Dach. Aufnahmen aus dem Spiel, Gelände und Luftbild © swisstopo.*

![Kurven nachher](bilder/kurven_nachher.jpg)
*Dieselben sechs Orte wie in Teil B: Die gelbe Linie der App liegt wieder auf der Strasse. Bild © swisstopo.*

## A2. Stand je Befund

| | Befund | Stand | Was gemacht wurde |
|---|---|---|---|
| B1 | Kurvenrundung | **behoben** | Ein kurzer Bogen beult die Gerade daneben nicht mehr aus |
| B2 | Galerien fehlen | **behoben** | Lage und Höhe aus swissTLM3D eingepackt (1,7 MB), zur Talseite offen |
| B3 | Tunnel auf falscher Höhe | **behoben** | amtliche Höhe an den Portalen. Ein Stück der Stichprobe weicht noch ab |
| B4 | Ausfall des Kartendiensts | **behoben** | Lücken werden gemerkt und nachgemessen. Die Breitenklasse steckt jetzt im Spiel |
| B5 | Absätze, Löcher, Hindernisse | **stark verbessert** | amtliche Höhe an Brücken und Zufahrten. Was bleibt, steht in A4 |
| B6 | Brückenstücke fehlen | **teilweise** | 24 auf 18. Der Rest sind Stücke bis 40 m |
| B7 | Geländer fehlen | **teilweise** | Kreuzen sich zwei Autobahnbrücken, hat jetzt jede ihr durchgehendes Geländer. 27 Stellen an 14 Orten bleiben, vorher 53 an 15 |
| B8 | Einbahnen im Ort zu schmal | **behoben** | Die amtliche Klasse gilt als Mindestmass |
| B9 | Breite springt | **stark verbessert** | Klasse als Obergrenze, ausser wo mehr Spuren bekannt sind |
| B10 | Kurze Strassen fehlen | **bleibt** | 25 Stellen. Die grösste ist die italienische Seite des Grossen St. Bernhard: Dort hört die Karte auf. Fast alle übrigen sind Treppenunterführungen |
| B11 | Linie weicht schon in der Karte ab | **behoben, Befund war falsch** | siehe A3 |
| B12 | Tunnelstücke fehlen | **behoben für Strassen ab 3 m** | mit den amtlichen Daten ergänzt, nicht einzeln geprüft |
| B13 | Sperrflächen fehlen | **gebaut** | zwischen Rampe und Autobahn und vor Verkehrsinseln, aus der Geometrie gerechnet |
| B14 | Plätze und Verbindungsstücke | **geklärt** | 112 km gedachte Linien über Plätze werden nicht mehr als Strasse gezeichnet. Die fehlenden Stücke sind kurze gedachte Verbindungen |
| B15 | 3-m-Strassen als Feldweg | **behoben** | Ob Autos fahren dürfen, sagt jetzt swissTLM3D. Gegenprobe an 212 km Velowegen: 3,4 km gelten fälschlich als Strasse für Autos |
| B16 | Falsche Verbindungen | **kein Fehler** | Auch die offene Stelle in Chiasso stimmt |
| B17 | Streifen und Mittellinien | **nicht mehr zu sehen** | an den zwei genannten Orten nachgeschaut |
| B18 | Spuren nicht amtlich prüfbar | **bleibt** | keine Quelle bekannt |

Dazu kommen Ideen aus dem Backlog: 1, 2, 3, 4 und 10 sind umgesetzt, von 6 nur die Korrektur zu B14.

Aus der Breitenklasse im Spiel folgt auch weniger Warten auf den Kartendienst: An den gemessenen Orten sank die Zahl der Abfragen dieser einen Kartenebene von 160 bis 247 auf 20 bis 83.

## A3. Was ich korrigieren muss

- **B11 war falsch erklärt.** Die Analyse sagt, 95 Abschnitte wichen schon in der Karte ab. Bei den meisten war es unsere Rundung, auch nach der ersten Korrektur. Seit sie ganz behoben ist, bleiben 30 kurze Abschnitte von höchstens 45 m.
- **Gruben über Tunneln habe ich selbst eingebaut und wieder behoben.** Mit den amtlichen Höhen nahm eine Strasse, die zufällig über einem fremden Tunnel liegt, zuerst dessen Höhe an: bis 12 m tiefe Löcher, etwa in Zernez, Bremgarten und am Milchbuck in Zürich. Das war nie hochgeladen.
- **Lange Galerien waren zuerst nicht zu sehen.** Die Messung meldete sie als richtig, auf den Bildern stand man im Leeren. Zwei Ursachen: Stücke weit weg vom Portal entstanden erst, wenn man schon darin fuhr, und eine lange Röhre wartete auf die Strasse am fernen Ende. Das zweite betraf auch lange Tunnel in der hochgeladenen Fassung. Beides ist behoben und hat einen eigenen Test.
- **«Ohne Geländer» ist zu hoch gezählt.** Von 121 solchen Stellen auf grossen Strassen hat an 41 doch eines gestanden, nur etwas höher, tiefer oder weiter aussen, als die Messung sucht.

## A4. Was bleibt

Alle 338 Orte an Galerien und alle 76 Orte mit drei oder mehr Ebenen wurden im Spiel geprüft, zusammen 534 km. Einen schweren Fehler auf einer Hauptstrasse oder Autobahn gibt es noch an **23 Galerie-Orten** und **20 mehrstöckigen Knoten**. Auf Nebenstrassen und Zufahrten daneben sind es mehr, oft private Wege an Stützmauern.

| Ort | Was | Position |
|---|---|---|
| Zürich Brunau | mehrere Ebenen, Loch über 45 m, Absatz bis 1,3 m (vorher 5,5 m) | 47.352631, 8.524771 |
| Basel, drei Orte | Ebenen passen nicht zusammen | 47.5425, 7.6221, 47.5744, 7.6004 und 47.5599, 7.6127 |
| Bern, Autobahn im Osten | Rampen bis 6,6 m versetzt | 46.9672, 7.4695 |
| Neuenburg | Ausfahrt stösst an ein Tunnelportal | 46.998069, 6.954984 |
| St. Gallen | Strasse auf der Kante des Autobahndachs | 47.434963, 9.395535 |
| Val d'Anniviers VS | Mulde von 4,5 m an der Galerie | 46.229088, 7.580479 |

- **Ursache, soweit bekannt:** Karte, Gelände und 3D-Brücken von swisstopo stammen aus verschiedenen Jahren. Wo drei Strassen übereinander liegen, passt dann eine nicht zur anderen. Das lässt sich nur Ort für Ort lösen.
- Die Geländer, die auf falscher Höhe stehen, sind noch nicht untersucht.

## A5. Wie geprüft wurde

- Landesweiter Vergleich und 278 Orte im Spiel wie in Teil B, dazu 414 Orte an Bauwerken.
- Die 138 auffälligsten davon nach den letzten Korrekturen nochmals: auf grossen Strassen 65 auf 55 Orte mit Befund, Löcher 39 auf 30, Absätze 76 auf 52.
- 344 Tests ohne Browser laufen durch. Neue Tests zu Tunneln, Galerien und Geländern wurden gegengeprüft: Ohne die Korrektur schlagen sie fehl.
- Die Prüfung in [tests/netz](../tests/netz/LIESMICH.md) kennt den neuen Stand. Wird etwas schlechter, schlägt sie fehl.
- Der vollständige Testlauf im Browser lief am 2. Januar 2027: Welt 29 von 29, Bedienung 158 von 158, Fahren 83 von 84. Der eine Fehler betraf die Beschleunigung neuer Autos, nicht die Strassen; er ist behoben und nachgeprüft.

# Teil B: Analyse vom 1. Januar 2027

Stand vor der Umsetzung. Zeilennummern und Zahlen gelten für die damalige Fassung.

## 1. Das Wichtigste

**Das Netz ist praktisch vollständig und liegt gut.** Von 90 946 km Strasse ab 3 m Breite fehlen, abgesehen von noch nicht eröffneten Strassen, 25 Stellen mit zusammen 2,6 km. Die Linie liegt im Mittel 0,2 m neben der amtlichen, 90 % liegen innerhalb von 0,6 m. Die Fahrbahnhöhe stimmt im Mittel, 90 % der Punkte liegen innerhalb von rund 0,3 m.

**Die deutlichen Abweichungen haben wenige Ursachen:**

| | Befund | Umfang | Priorität | Aufwand |
|---|---|---|---|---|
| B1 | Die Kurvenrundung der App trägt Strassen aus der Bahn | 28 661 Stellen über 2 m, grösste 38,7 m | P1 | klein |
| B5 | Absätze, Löcher, Hindernisse auf der Fahrbahn | schwer an 50 von 278 geprüften Orten, fast nur an Bauwerken | P1 | gross |
| B4 | Fällt der Kartendienst kurz aus, rät die App die Breite und misst nie nach | zeitweise, alle Strassen im Umkreis | P1 | klein |
| B2 | Galerien fehlen und erscheinen als offene Strasse | 433 Abschnitte, 68,2 km | P2 | mittel |
| B3 | Tunnel liegen auf falscher Höhe, oft wegen einer Galerie davor | 14 von 63 geprüften Tunnelstücken | P2 | mittel, zusammen mit B2 |
| B8 | Einbahnstrassen im Ort sind viel zu schmal | 86 bis 100 % der Messpunkte auf 6-m-Strassen | P2 | klein |

**Empfehlung:** mit B1 beginnen. Es ist eine Änderung an einer Formel und beseitigt nach der Messung 98 % der verschobenen Abschnitte im ganzen Land. Danach B4 und B8, dann B2 zusammen mit B3.

## 2. So entsteht das Strassennetz heute

| Teil | Quelle | Wo im Code |
|---|---|---|
| Verlauf, Klasse, Brücke oder Tunnel ja/nein | Vektorkacheln von swisstopo, Stufe 14, 3 × 3 Kacheln um das Fahrzeug | `karte()` in `quelle/arbeiter.js`, `netzSchritt` in `quelle/netz.js` |
| Kurven | eigene Rundung: Zwischen zwei Punkten liegt ein Bogen statt einer Geraden | `rund`, ab `quelle/arbeiter.js:269` |
| Breite | Breitenklasse aus dem Bild der Strassenkarte, dann amtliche Vermessung, dann Luftbild | `klassen`, `avRaender`, `randImLuftbild`, `breite` |
| Höhe | Geländemodell Stufe 18, darin ein ebenes Bett je Strasse | `quelle/strassenbett.js` |
| Brücken | 3D-Bauwerke von swisstopo, fehlende Platten gerechnet | `quelle/bruecken.js` |
| Tunnel | nur der Verlauf ist bekannt. Höhe und Form rechnet die App aus dem Gelände an den Portalen | `quelle/tunnel.js` |
| Spurzahl, Einbahn, Abbiegespuren, Tempo, Signale, Streifen | OpenStreetMap, einmal geholt und eingepackt | `quelle/fahrstreifen.js`, `abbiegen.js`, `signale.js`, `strassenzeug.js` |
| Kreisel, Ecken, Inseln, Trottoirs | aus Linien und Vermessung gerechnet | `fahrstreifen.js`, `netz.js`, `inseln.js`, `trottoir.js` |

Vereinfacht oder erfunden sind: Querneigung (immer 0), Tunnelform, Leitplanken, Pfosten, Strassendetails, Lage der meisten Signale. Nicht vorhanden sind Galerien als solche, Sperrflächen und befahrbare Plätze als Flächen.

## 3. Referenz und Nutzungsbedingungen

| Daten | Stand | Nutzung |
|---|---|---|
| swissTLM3D 2.4, Ebene Strassen | Ausgabe Februar 2026. Einzelne Strassen wurden 2018 bis 2025 zuletzt nachgeführt | freie Geodaten von swisstopo: nutzen, bearbeiten und weitergeben erlaubt, auch kommerziell, Quelle muss genannt werden |
| Vektorkacheln `ch.swisstopo.base.vt`, ganzes Paket | 14. Dezember 2026 | ebenso |
| SWISSIMAGE, Luftbild | alle drei Jahre neu, 10 cm im Mittelland, 20 bis 25 cm in den Alpen | ebenso |
| OpenStreetMap | bereits im Spiel | ODbL, Nennung und gleiche Lizenz |

- swisstopo gibt für gut bestimmte Objekte im swissTLM3D 0,2 bis 1,5 m Genauigkeit an, für das Luftbild ±0,15 m. Abweichungen darunter sind keine Fehler.
- Die Webdienste von geo.admin.ch dürfen im Rahmen der «fairen Nutzung» verwendet werden, für ganze Datensätze soll man herunterladen. Die Prüfung arbeitet darum mit heruntergeladenen Paketen. Wie viele Abfragen genau erlaubt sind, war auf der Seite nicht lesbar.
- Quellen: [Nutzungsbedingungen swisstopo](https://www.swisstopo.admin.ch/de/nutzungsbedingungen-kostenlose-geodaten-und-geodienste), [Nutzungsbedingungen geo.admin.ch](https://www.geo.admin.ch/de/allgemeine-nutzungsbedingungen-bgdi). Gelesen und zusammengefasst, keine Rechtsberatung.

## 4. Was geprüft wurde

1. **Ganze Schweiz, ohne Browser.** Das vollständige Kachelpaket geht durch denselben Code wie im Spiel (`quelle/arbeiter.js`) und wird mit allen 90 946 km Strasse ab 3 m und 165 000 km Wegen aus swissTLM3D verglichen: Lage, Vollständigkeit, Klasse, Einbahn, Belag, Brücke, Tunnel, Verbindungen.
2. **Stichprobe im Spiel.** 278 zufällige Orte in 14 Gruppen (Autobahn, Anschluss, Kreisel, Brücke, Tunnel, Galerie, Kehren, Bergstrasse und so weiter), 525 km Strasse im echten Chrome: Höhe, Breite, Brücken, Röhren, Absätze, Löcher.
3. **Luftbild.** Auffällige und zufällige Stellen von Auge. Nur was so oder durch eine amtliche Angabe belegt ist, heisst unten «bestätigt».

Wie Karte und swissTLM3D voneinander abweichen dürfen, war zuerst zu klären: Bei getrennten Fahrbahnen nennt swissTLM3D den linken Rand, die Kacheln die Mitte. Das sieht nach 4 m Fehler aus, ist aber keiner. Der Vergleich rechnet es heraus.

## 5. Ergebnis für die ganze Schweiz

### Vollständigkeit und Lage

| Strasse | km | fehlt | davon noch nicht eröffnet | mehr als 2,5 m daneben |
|---|---|---|---|---|
| Autobahn | 3196 | 0,40 % | fast alles | 0,25 % |
| Autostrasse | 539 | 5,71 % | fast alles | 0,6 % |
| Rampen | 447 | 0,00 % | | 0,40 % |
| 10 m | 944 | 0,04 % | | 0,36 % |
| 8 m | 1639 | 0,01 % | | 0,23 % |
| 6 m | 10 320 | 0,03 % | | 0,30 % |
| 4 m | 31 532 | 0,01 % | | 0,46 % |
| 3 m | 42 266 | 0,01 % | | 0,38 % |
| 2-m-Wege | 114 264 | 0,01 % | | 0,15 % |
| 1-m-Wege | 51 269 | 0,00 % | | 0,00 % |

- **Noch nicht eröffnet** sind 45 km, die swissTLM3D schon enthält: zweite Gotthardröhre, A9 im Wallis, Umfahrungen Lungern und Morschach. Die App hat sie zu Recht nicht.
- Belag und Einbahnen stimmen zu über 99,9 % überein.
- Enge Kehren: 98 % ihrer Länge liegen innerhalb von 1 m.
- Plätze und kurze Verbindungsstücke fehlen zu rund 30 %, Wegfragmente zu 42 % (B14).

### Höhe, im Spiel gemessen

| Strasse | Mittel | 90 % liegen zwischen | über 1 m daneben |
|---|---|---|---|
| Autobahn | −0,01 m | −0,22 und 0,28 m | 1,7 % |
| Autostrasse | 0,00 m | −0,26 und 0,20 m | 1,3 % |
| Rampen | −0,03 m | −0,16 und 0,13 m | 0,4 % |
| Hauptstrassen 6 bis 10 m | 0,00 m | −0,16 und 0,13 m | 0,2 bis 0,9 % |
| Nebenstrassen 3 und 4 m | 0,00 m | −0,14 und 0,14 m | 0,7 bis 1,2 % |

Steigungen wurden nicht getrennt ausgewertet. Sie folgen aus der Höhe und stimmen dort, wo die Höhe stimmt. Die groben Fehler liegen fast alle an Galerien, Portalen und Bauwerken.

### Breite, im Spiel gemessen

| Klasse | Mitte der Messwerte | schmaler als die Klasse | breiter als die Klasse |
|---|---|---|---|
| 10 m (über 10,2) | 12,3 m | 6,7 % | – |
| 8 m (8,2 bis 10,2) | 9,9 m | 5,2 % | 24,7 % |
| 6 m (6,2 bis 8,2) | 7,3 m | 6,7 % | 11,8 % |
| 4 m (4,2 bis 6,2) | 5,5 m | 0,3 % | 12,4 % |
| 3 m (2,8 bis 4,2) | 3,7 m | 0,6 % | 8,7 % |

Gezählt ist, was mehr als 0,5 m ausserhalb liegt. «Zu schmal» betrifft fast nur Einbahnstrassen (B8). «Zu breit» ist gemischt: teils richtig (Spuren vor Kreuzungen), teils falsch (B9).

### Brücken und Tunnel

- Brücken: 209 von 211 in der Stichprobe haben eine Platte auf amtlicher Höhe. Landesweit fehlen 24 kurze Stücke.
- Tunnel: 49 von 63 Stücken auf amtlicher Höhe. Unterführungen: 66 von 77. **Galerien: 0 von 23.**

## 6. Nach Regionen

«Verschoben» heisst: ein Abschnitt von mindestens 25 m liegt mehr als 2,5 m daneben.

| Gebiet | km | verschoben je 100 km | das wäre es ohne B1 | Galerien, die fehlen |
|---|---|---|---|---|
| Ganze Schweiz | 90 946 | 9,8 | 0,22 | 433 (68,2 km) |
| Zehn grösste Städte | 4 454 | 15,3 | 0,31 | 12 (2,0 km) |
| Agglomerationen | 14 125 | **17,1** | 0,19 | 19 (3,7 km) |
| Dörfer und Hügelland | 42 920 | 10,3 | 0,13 | 68 (11,7 km) |
| Ländlich | 17 632 | 5,9 | 0,41 | 91 (12,3 km) |
| Alpentäler unter 1000 m | 23 711 | 11,4 | 0,45 | 149 (24,3 km) |
| Alpen über 1000 m | 11 965 | 4,3 | 0,32 | **247 (38,5 km)** |
| Pass- und Höhenstrassen über 1500 m | 2 059 | 5,2 | 0,68 | 107 (20,0 km) |
| Autobahnkorridore | 25 438 | 12,9 | 0,30 | 138 (26,5 km) |
| Grenzregion | 3 823 | 14,8 | 0,24 | 20 (3,1 km) |
| 1068 kleine Gemeinden | 17 954 | 8,8 | nicht gerechnet | nicht gerechnet |

Die Gebiete überschneiden sich. Zwei Muster:

- **Städte und Agglomerationen** leiden am meisten unter B1, weil dort viele kurze Bögen an lange Geraden stossen. Spitzen: Basel-Stadt 20,2 und Genf 17,7 je 100 km. Am besten stehen Appenzell Innerrhoden mit 4,5 und Graubünden mit 5,1.
- **Berge** leiden an den Galerien: Wallis 21,8 km, Graubünden 12,9, Uri 8,4, Neuenburg 5,4, Tessin 3,7.

Im Spiel waren schwere Fehler an der Fahrbahn so verteilt: Galerien 9 von 14 Orten, Unterführungen 7 von 16, Brücken 7 von 26, Kreisel 6 von 22, Tunnel 5 von 20, Bergstrassen 5 von 22, Autobahn 1 von 22, **Hauptstrassen ausserorts 0 von 22**.

## 7. Die Befunde im Einzelnen

Art des Fehlers: **G** geografisch, **T** technisch, **V** nur im Bild. Aufwand: **klein** heisst eine Funktion, **mittel** mehrere Dateien oder neue eingepackte Daten, **gross** ein Umbau über mehrere Teile.

Was daraus geworden ist, steht in A2.

### P1: kritisch

#### B1 Kurvenrundung trägt Strassen aus der Bahn (T, mit Wirkung auf die Lage) – bestätigt

![Sechs Beispiele](bilder/kurven.jpg)
*Gelb: wie die App die Strasse legt. Cyan: Kartendaten. Rot und violett: amtlich. Bild © swisstopo.*

- **Wo:** ganze Schweiz, 28 661 Stellen über 2 m, davon 2038 über 5 m und 165 über 10 m. Die grössten:

| Abstand | Gemeinde | Position |
|---|---|---|
| 38,7 m | Pregny-Chambésy GE | 46.235666, 6.148551 |
| 29,6 m | Corcelles-près-Payerne VD | 46.847128, 6.972691 |
| 21,5 m | Ittigen BE | 46.977696, 7.473201 |
| 21,4 m | Samedan GR | 46.516017, 9.877181 |
| 20,4 m | Ependes VD | 46.749196, 6.601668 |
| 19,7 m | Chavannes-le-Veyron VD | 46.607726, 6.446863 |

- **Referenz:** swissTLM3D und die Kartendaten selbst. Beide stimmen dort überein, erst die App verschiebt.
- **Heute im Spiel:** Eine gerade Strasse wölbt sich bis 38 m zur Seite. In Ittigen führt sie durch drei Wohnhäuser. Breite, Strassenbett, Leitplanken und Verkehr folgen der falschen Linie.
- **Richtig wäre:** gerade bleibt gerade, nur der Knick wird rund.
- **Ursache (sicher):** `rund` in `quelle/arbeiter.js` legt an jedem Punkt eine Richtung fest, die zum kürzeren Nachbarstück passt, und gewichtet sie dann mit der Länge des langen Stücks (`h1 = l*(…)`, `h2 = l*(…)`). Stösst ein kurzer Bogen an eine lange Gerade, wird die Gerade ausgebeult. Im Code seit dem 29. Dezember 2026.
- **Lösung:** das Gewicht auf die doppelte Länge des Nachbarstücks begrenzen. In der Messung bleiben so 290 statt 28 661 Stellen, und 199 statt 8953 verschobene Abschnitte.
- **Aufwand:** klein. Rechenzeit unverändert.

#### B4 Ausfall des Kartendiensts führt zu falschen Breiten (T) – bestätigt

- **Wo:** überall, nur zeitweise. Während der Prüfung war der Dienst einige Minuten gestört: An vielen der rund 70 Orte danach wurden 50 bis 100 % der breiten Strassen zu schmal. Dieselben Orte waren bei der Wiederholung richtig.
- **Referenz:** Breitenklasse aus swissTLM3D.
- **Heute im Spiel:** Eine Hauptstrasse mit 7 m wird 4,2 m breit und bleibt es, bis die Gegend neu geladen wird. Der Ladebalken meldet «alles da».
- **Richtig wäre:** warten und nachmessen, sobald der Dienst wieder antwortet.
- **Ursache (sicher):** `lager` (`quelle/arbeiter.js:300`) verwandelt jeden Fehler in «kein Bild». Die Messung unterscheidet nicht zwischen «hier ist nichts» und «konnte nicht laden». Gezielt nachgestellt: Fällt nur die Ebene mit den Breitenklassen aus, steigt der Anteil zu schmaler 6-m-Strassen an drei Orten von 1,2 auf 19,7 %, und trotzdem gilt alles als geladen.
- **Lösung:** Fehler ausser 403 und 404 melden, die Strasse vormerken und mit `nochmal` später neu messen.
- **Aufwand:** klein.

#### B5 Absätze, Löcher und Hindernisse auf der Fahrbahn (T) – im Spiel gemessen

- **Wo:** an 50 von 278 Orten schwer (Loch, Wand oder Sperre quer, Absatz oder Buckel ab 0,5 m), an weiteren 49 nur leicht (kleine Kante, Breite, Geländer). Die Stichprobe enthält absichtlich viele Bauwerke, der Anteil gilt nicht fürs ganze Netz.

| Ort | Was | Position |
|---|---|---|
| Zürich Brunau, Anschluss über mehreren Ebenen | Loch über 100 m, Absätze bis 5,5 m | 47.351749, 8.524718 |
| Kreisel bei Sierre | Absätze bis 5,1 m | 46.297320, 7.551380 |
| Wetzikon ZH, Unterführung | Absatz 4,9 m | 47.318745, 8.790487 |
| Horw LU, Nebenstrasse über dem Autobahntunnel | Absatz 3,0 m | 47.010491, 8.303994 |
| Spiez BE, Nebenstrasse an der Galerie | Absatz 3,0 m | 46.679813, 7.664961 |
| Bickwil ZH | Betonröhre liegt sichtbar über dem Boden | 47.270027, 8.424489 |

- **Referenz:** swissTLM3D kennt an jedem Punkt die Höhe. Dort ist die Fahrbahn überall durchgehend.
- **Richtig wäre:** eine durchgehende Fahrbahn auf jeder Ebene.
- **Ursache:** teils sicher, teils vermutet. Sicher: An Galerien kommt es von B2 und B3. Vermutet: Liegen mehrere Strassen übereinander, wählt die App die falsche Ebene, weil die Kacheln keine Höhe nennen. Beobachtet: Übergänge an Brücken hängen davon ab, was zuerst geladen ist (46 bis 67 cm Unterschied bei 46.1870, 6.0804).
- **Lösung:** zuerst B2 und B3, dann die amtliche Höhe für Brücken, Tunnel und ihre Zufahrten einpacken und daran ausrichten statt am Gelände (Backlog 1). Übergänge erst rechnen, wenn alle Nachbarn da sind.
- **Aufwand:** gross.

### P2: deutliche geografische Abweichungen

#### B2 Galerien fehlen (G) – bestätigt

![Simplon, La Grande Béroche, Walensee](bilder/galerien.jpg)
*Violett: amtlich Galerie oder Tunnel. Cyan: Die Karte nennt eine offene Strasse. Bild © swisstopo.*

- **Wo:** 433 Abschnitte, 68,2 km. Die längsten: Simplon VS 1625 m (46.221902, 8.031782), La Grande Béroche NE 1430 m (46.928246, 6.818957), Bourg-Saint-Pierre VS 1095 m (45.941073, 7.209016), Stadt St. Gallen 940 m (47.435455, 9.396768), Lukmanier GR 885 m (46.569998, 8.801016), Hergiswil NW 800 m (46.986836, 8.308221).
- **Referenz:** swissTLM3D, Kunstbaute «Galerie».
- **Heute im Spiel:** offene Strasse, oft auf dem Dach der Galerie. Gebaut waren 0 von 23.
- **Richtig wäre:** überdeckte Strasse, zur Talseite offen.
- **Ursache (sicher):** Die Vektorkacheln kennen nur Brücke und Tunnel. Die App kann Galerien bauen (`tuGalerie`), aber nur, wo «Tunnel» steht.
- **Lösung:** die 433 Abschnitte mit amtlicher Höhe aus swissTLM3D einpacken, wie es die App mit OpenStreetMap-Daten schon macht, und `tunnel.js` übergeben. Dateigrösse geschätzt unter 0,1 MB.
- **Aufwand:** mittel.

#### B3 Tunnel auf falscher Höhe (T) – bestätigt

- **Wo:** 14 von 63 Tunnelstücken, bis rund 9 m daneben, meist zu hoch. Beispiele: 46.349780, 7.755613 (8,7 m), 46.646690, 9.448280 (7,6 m), 46.968 bis 46.970, 8.613 (bis 7 m), 47.269890, 8.423940 (3,9 m), 46.681720, 7.665840 (3,7 m). Zwischen Sierre und Salgesch (46.307900, 7.573720) fehlt die Röhre ganz.
- **Referenz:** Höhe der Linie in swissTLM3D.
- **Ursache (sicher an den Galerien):** Die App liest die Höhe des Portals am Gelände davor ab. Steht dort eine Galerie, ist das ihr Dach.
- **Lösung:** amtliche Portalhöhen mit B2 einpacken und in `tuPortal` verwenden.
- **Aufwand:** zusammen mit B2.

#### B8 Einbahnstrassen im Ort zu schmal (G) – bestätigt

![Breiten](bilder/breiten.jpg)
*Der weisse Kreis ist so gross wie die Strassenbreite im Spiel. Oben links und Mitte: La Chaux-de-Fonds, zu schmal. Bild © swisstopo.*

- **Wo:** 6-m-Strassen mit Einbahn ohne getrennte Fahrbahnen, gemessen an 489 Punkten: 86 bis 100 % zu schmal, Mitte bei 4,5 statt 6,2 bis 8,2 m. Beispiel La Chaux-de-Fonds: 47.102566, 6.825297.
- **Heute im Spiel:** eine einzige Spur, wo in Wirklichkeit beidseits Autos parkieren.
- **Ursache (sehr wahrscheinlich):** OpenStreetMap nennt eine Spur, und `fsKlemm` begrenzt die Breite darauf. Parkfelder am Rand zählen dort nicht als Spur.
- **Lösung:** im Ort und ohne getrennte Fahrbahnen gilt die Breitenklasse als Mindestmass, nicht die Spurzahl.
- **Aufwand:** klein. Danach prüfen, dass Rampen und Autobahnen gleich bleiben.

### P3: fehlende oder ungenaue Details

| | Befund | Wo, Umfang | Heute und richtig | Ursache und Lösung | Aufwand |
|---|---|---|---|---|---|
| B6 | Brückenstücke fehlen (G, gemessen) | 24 landesweit, grösste: Le Grand-Saconnex 85 m (46.230585, 6.108924), Kloten 45 m (47.450860, 8.561787), Zürich 40 m (47.388546, 8.520376) | am Boden, richtig wäre eine Platte | in den Kacheln nicht als Brücke bezeichnet. Mit B2 einpacken | klein nach B2 |
| B7 | Geländer fehlen (T, im Spiel gemessen) | 53 Stellen an 15 von 278 Orten, etwa 46.220904, 9.038084 | offene Kante, richtig wäre ein Geländer | vermutet: Rand nicht gefunden, wo Platten mehrerer Brücken überlappen | mittel |
| B9 | Breite springt oder ist zu gross (T, teils bestätigt) | 35 Sprünge an 25 Orten. Zu breit etwa 47.210153, 9.503919 (14,1 m), 46.530500, 8.591908 (7,3 m), 46.581461, 6.607661 (8,8 m) | richtig wären dort rund 8, 6 und 6 m | Messung nimmt die Aussenkante des Trottoirs oder des Banketts. Klasse als Obergrenze, ausser wo mehr Spuren bekannt sind | mittel |
| B10 | Kurze Strassen fehlen (G, gemessen) | 25 Stellen, 2,6 km: Gr.-St.-Bernhard-Tunnel auf italienischer Seite (1,7 km), Dammstrasse Evionnaz, Treppenunterführungen | | fehlt in den Kacheln. Kein Handlungsbedarf ausser am Tunnel | klein |
| B11 | Linie weicht schon in den Kacheln ab (G, gemessen). **Falsch, siehe A3** | 95 Abschnitte ohne B1, etwa Mesocco (46.486018, 9.181164), Rümlang (47.449061, 8.546117) | | teils neuerer Stand der Kacheln. Einzeln prüfen | klein |
| B12 | Tunnelstücke fehlen (G oder Datenstand) | 99 Stück, ohne B1 79, etwa Füllinsdorf 160 m, Locarno 100 m | Portal einige Meter verschoben | die Kacheln sind zehn Monate neuer als die Referenz. Wird mit amtlichen Portalen besser | mit B2 |
| B13 | Sperrflächen an Rampen und Kreuzungen fehlen (G, am Luftbild gesehen) | an den meisten Anschlüssen | glatter Belag, richtig wären Schraffuren | keine Daten bekannt, liesse sich zwischen Rampe und Autobahn rechnen | mittel |

### P4: Feinschliff

| | Befund | Umfang | Lösung | Aufwand |
|---|---|---|---|---|
| B14 | Plätze, Verbindungsstücke und Wegfragmente fehlen (V) | 30 % von 291 km, 42 % von 3905 km | für das Fahren unwichtig, siehe Backlog | mittel |
| B15 | 10 % der 3-m-Strassen heissen in der Karte Feldweg oder Pfad (G, Datenmodell) | rund 4200 km | dort fährt kein Verkehr. Klasse aus swissTLM3D einpacken | mittel |
| B16 | Mögliche falsche Verbindungen (Verdacht) | 415 Meldungen | in 21 Stichproben war die Verbindung richtig. Eine Stelle bleibt offen: Chiasso 45.838372, 9.035938 | klein |
| B17 | Einzelne Fussgängerstreifen liegen längs, Mittellinien stossen an Inseln und Gleise (V) | vereinzelt, 47.4713, 8.3058 und 47.4285, 9.6447 | `streifenLinie` | klein |
| B18 | Zahl und Verlauf der Spuren lassen sich nicht amtlich prüfen | ganzes Land | bleibt bei OpenStreetMap | – |

### Kein Fehler, aber auffällig in der Liste

Strassen vor der Eröffnung (326 Zeilen), Strassen in oder auf Gebäuden, die swissTLM3D nicht Tunnel nennt (192), und Ausfahrten, die in den Kacheln bis 40 m früher beginnen (235).

## 8. Bessere Strassengeometrie ohne Umbau

| Ziel | Vorschlag | Kosten beim Fahren |
|---|---|---|
| genauer Verlauf, natürliche Kurven | B1 | keine |
| keine schwebenden oder versunkenen Strassen | amtliche Höhe an Bauwerken (B2, B3, Backlog 1) statt Ablesen am Gelände | keine bekannt, `tuLoesen` müsste eher weniger suchen |
| Steigungen | bereits gut. `strassenbett.js` bleibt, wie es ist | keine |
| Kreuzungen und Kreisel | Rundung im Ort prüfen nach B1: Viele Abweichungen an Kreiseln kommen von dort | keine |
| keine Unterbrechungen | Übergänge an Brücken erst rechnen, wenn die Nachbarn da sind | keine |
| stabile Breiten | B4, B8, B9 | keine |

Die Bauweise der App trägt das alles: einmal eingepackte Daten, Nachladen in Kacheln um das Fahrzeug, eine HTML-Datei, kein Server. Es braucht keine neue Abhängigkeit. Detailstufen sind vorhanden (`STUFE`) und müssen nicht geändert werden.

## 9. Automatische Prüfung

Neu in [tests/netz](../tests/netz/LIESMICH.md), ohne Einfluss auf das Spiel:

| Was | Befehl | Dauer |
|---|---|---|
| Ganze Schweiz: Lage, fehlende Abschnitte, Verbindungen, Brücken, Tunnel, Geometrie | `node --max-old-space-size=12000 tests/netz/pruefe.mjs` | rund 1 Minute |
| Neue Ausgabe der Geodaten: Was ist dazugekommen oder verschwunden? | dasselbe mit `--gegen=<alter Ordner>` | rund 1 Minute |
| Höhe, Breite, Bauwerke, Löcher im Spiel | `node tests/strassen.mjs --amtlich …` | 8 s je Ort |

- Der jeweils geltende Stand liegt in `tests/netz/stand.json`. Wird eine Kennzahl schlechter, schlägt die Prüfung fehl.
- **Wiederholbar:** Zwei Läufe ergaben dieselben Befunde.
- **Gegenprobe:** In einer absichtlich verschlechterten Kopie meldete sie 15 schlechtere Kennzahlen und schlug fehl.
- Sinnvoller Ablauf: nach jeder Änderung an `arbeiter.js` oder `netz.js`, und wenn swisstopo neue Daten herausgibt.

## 10. Grenzen dieser Analyse

- **Höhe, Breite und Löcher** sind nur an 278 Orten gemessen, nicht im ganzen Land. Die Gruppen sind gleich gross gewählt, Bauwerke sind darum übervertreten. An 8 Orten war nicht alles fertig geladen.
- **Der Datenstand ist verschieden:** Referenz Februar 2026, Kacheln Dezember 2026. Wo die Kacheln neuer sind, etwa an der A9 bei Sierre, kann die App recht haben.
- **Das Jahr des Luftbilds** liess sich je Ort nicht zuverlässig bestimmen.
- **Spuren, Abbiegepfeile und Markierungen** haben keine amtliche Vergleichsquelle.
- **Einbahnen und Belag** sind mit der Kartenquelle verglichen, nicht mit der Wirklichkeit.
- Die Spalte «Abweichung» in der Liste geht beim Lagevergleich höchstens bis 10 m, so weit wird gesucht. Was dort 10 heisst, kann mehr sein.

## 11. Vorgeschlagene Reihenfolge

Abgearbeitet am 1. und 2. Januar 2027, siehe Teil A.

1. B1 Kurvenrundung, danach `pruefe.mjs`, Fahrtests und Kreisel ansehen
2. B4 Nachmessen nach Ausfällen
3. B8 Einbahnen im Ort
4. B2, B3, B6 und B12 zusammen: amtliche Galerien, Tunnel- und Brückenhöhen einpacken
5. B5 erneut messen und die übrigen Bauwerke einzeln angehen
6. B7, B9, B13, danach P4
