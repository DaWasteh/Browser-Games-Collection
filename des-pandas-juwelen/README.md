# 🐼 Des Pandas Juwelen

Ein eigenständiges, responsives Match-3-Abenteuer ohne externe Abhängigkeiten. Benachbarte Kristalle werden vertauscht, um waagerechte oder senkrechte Reihen aus mindestens drei gleichen Farben zu bilden – eingebettet in eine 20-Level-Gartenreise mit endlosen Meister-Leveln, Kristallfrost, Sternen-Truhen und Siegesserien, mit fein abgestimmten Edelsteinfarben und individuellen Facettenschliffen für hellen und dunklen Hintergrund.

## 🗺️ Level-Reise & Spielziele

Reise durch vier Kapitel mit **20 handgefertigten Leveln** (*🎋 Bambustor*, *🏮 Laternenpfad*, *🌉 Nebelbrücke*, *🏯 Mondpagode*) und anschließenden **endlosen Meister-Leveln (21+)** – oder starte jederzeit eine klassische 9.000-Punkte-Runde über die Level-Karte (`🗺️ Level` / `L`):

- **💎 Punkteziel:** Erreiche das Punkteziel mit Kaskaden und Spezialsteinen.
- **▲ Kristalle sammeln:** Sammle bestimmte Edelsteinfarben – perfekt kombinierbar mit Panda-Prisma und Farbfunke.
- **❄️ Kristallfrost aufbrechen:** Zerschlage einfache (`❄`) und doppelte (`❄❄`) Eisplatten auf dem Spielfeld, indem du Juwelen darauf abräumst.
- **⚡ Spezialjuwelen zünden:** Schmiede und zünde Linienjuwelen, Pfotenbomben und Prismen.

## 🌟 Motivation & Belohnungen

- **3-Sterne-Wertung & Restzug-Bonus:** Übrige Züge bringen am Level-Ende je **+350 Bonuspunkte** und helfen dir auf 2★ und 3★. Der Fortschrittsbalken markiert live alle drei Stern-Schwellen.
- **🎁 Sternen-Truhen:** Bei `6`, `15`, `25`, `38`, `50` und `60 ★` warten pralle Schatztruhen mit Boostern für deinen Schatzbeutel; zusätzlich gibt es für jeden Erst-Sieg ein Geschenk.
- **🔥 Siegesserie:** Gewinne mehrere Level in Folge, um das nächste Level direkt mit geladener **Panda-Pfote** (ab 1 Sieg), einem freien **Start-Linienjuwel** (ab 2 Siegen) sowie einer zusätzlichen **Start-Pfotenbombe** (ab 3 Siegen) zu beginnen!
- **🏅 Garten-Ränge & Trophäen:** Steige vom *🌱 Bambus-Lehrling* bis zum *👑 Juwelen-Großmeister* auf und sammle sechs Trophäen.

## Besonderheit: Panda-Pfote

Jede abgearbeitete Kaskadenstufe lädt ein Blatt. Nach fünf Blättern lässt sich die **Panda-Pfote** aktivieren: Einmalig dürfen zwei beliebige statt nur benachbarter Juwelen vertauscht werden. Der Fern-Tausch muss weiterhin eine gültige Reihe erzeugen; ein ungültiger Versuch verbraucht die Fähigkeit nicht.

## Spezialjuwelen

- Vier gleiche Juwelen erzeugen ein waagerechtes oder senkrechtes **Linienjuwel**.
- Eine T- oder L-Form erzeugt eine **Pfotenbombe**, die ein 3×3-Feld sprengt.
- Fünf gleiche Juwelen erzeugen ein **Panda-Prisma**, das beim Tausch genau die Farbe des Tauschpartners entfernt.
- Spezialsteine lösen sich gegenseitig in Kettenreaktionen aus; Antippen oder Hover zeigt den Wirkungsbereich.

## Fundstücke und Schatzbeutel

Gelegentlich fällt ein Juwel mit goldenem Abzeichen ins Feld. Wird es abgeräumt, wandert der Booster dauerhaft in den **Schatzbeutel** (bis zu 3 je Sorte, kostenlos einsetzbar ohne Zugverlust):

- 🔨 **Bambushammer** zerschlägt ein beliebiges Juwel (und knackt eine Frostschicht).
- ✚ **Sternkreuz** räumt Zeile und Spalte des Ziels.
- 🌈 **Farbfunke** entfernt alle Juwelen einer Farbe.

## Steuerung

- **Maus/Touch:** Zwei Juwelen antippen oder direkt in eine Richtung wischen.
- **Tastatur:** Mit den Pfeiltasten bewegen, mit `Enter`/`Leertaste` auswählen; `H` Hinweis, `L` Level-Karte, `N` Neustart, `1`–`3` Booster, `Escape` abbrechen.

## Technik & Speicherung

- `jewels-logic.js` – reine CommonJS-/Browser-Engine für Matches, Spezialsteine, Kaskaden, Schwerkraft, 20+ Level, Kristallfrost, Sterne, Truhen, Ränge und Serien-Boni.
- `game.js` – barrierearme DOM-Steuerung, Level-Karte, Wischgesten, Web-Audio-Sound und animierte Zugauflösung.
- `styles.css` – responsive Kristalloptik mit themenabhängiger Edelstein-Palette, sechs eigenen Facettenschliffen und ruhigem Nacht-Brett für Panda-, Nacht- und Kontrastansicht.
- `smoke-test.cjs` – deterministische Logik-, Level-, Frost-, Spezialstein-, Booster-, Kontrast- und Strukturtests.

Alle Fortschritte (Level, Sterne, Truhen, Trophäen, Bestwert, Ton, Schatzbeutel) bleiben lokal in `localStorage` unter `des-pandas-juwelen-settings-v1` (rückwärtskompatibel mit früheren Versionen).
