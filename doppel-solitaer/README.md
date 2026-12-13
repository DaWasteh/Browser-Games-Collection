# Doppel-Solitär

Doppel-Solitär ist ein vollständig offline spielbares **Doppel-Klondike** mit zwei kompletten Kartendecks (**104 Karten**), neun Tableau-Spalten und acht Zielstapeln – komfortabel bedienbar per Maus, Touch, Stift oder Tastatur.

## Regeln

- **Zwei Decks (104 Karten):** Jede Karte aus den vier Farben (Pik, Herz, Karo, Kreuz) von Ass bis König ist doppelt enthalten.
- **Tableau (9 Spalten):** Ausgeteilt werden 1 bis 9 Karten (45 Karten insgesamt); nur die jeweils oberste Karte jeder Spalte liegt offen.
- **Anlegen im Tableau:** Absteigend und immer abwechselnd rot/schwarz. Einzelne Karten und korrekt sortierte Folgen lassen sich gemeinsam verschieben.
- **Leere Spalten:** Nur ein König (oder eine mit König beginnende Folge) darf auf eine leere Spalte gelegt werden.
- **Talon (59 Karten):** Wahlweise mit **Zieh 1** (Standard) oder **Zieh 3**. Ein leerer Talon dreht die Ablage wieder um.
- **Acht Fundamente:** Jedes Ass darf auf einen beliebigen leeren Zielstapel. Von dort wächst jeder Stapel farbrein bis zum König (je Farbe zweimal). Die oberste Karte eines Fundaments darf bei Bedarf zurück ins Tableau.

## Komfort-Bedienung

- **Drag & Drop:** Karten und Folgen mit echter Kartenvorschau direkt an ein markiertes Ziel ziehen.
- **Antippen & Ziel wählen:** Karte oder Folge anklicken, danach auf eine hervorgehobene Spalte oder ein Fundament tippen.
- **Doppelklick / Doppeltippen:** Bewegt eine passende Karte direkt aufs Fundament oder auf die beste freie Tableau-Spalte.
- **☝️ Ein-Klick-Zug (zuschaltbar):** Ein einzelner Klick reicht, um jede passende Karte oder Folge sofort ans beste Ziel zu bewegen.
- **✨ Alle aufräumen:** Sobald alle verdeckten Karten aufgedeckt sind und der Talon leer ist, räumt ein Klick alle verbleibenden Karten auf die acht Fundamente.
- **Vierfarbiges Deck & Kontrast-Modus:** Oben rechts lassen sich jederzeit vierfarbige Karten (♦ blau, ♣ grün), Nacht- und Kontrast-Ansicht sowie Ton umschalten.
- **Tastaturkürzel:** `D` Ziehen, `E` Ein-Klick umschalten, `U` Rückgängig (bis 400 Züge), `H` Hinweis, `A` Sichere Züge / Alle aufräumen, `R` Partie neu starten, `N` Neue Partie, `Esc` Auswahl aufheben.

## Architektur

- `engine.js` – DOM-freie, deterministische 104-Karten-Engine und Zustandsvalidator (`DoppelSolitaerEngine`)
- `game.js` – Darstellung, Eingabe, Ein-Klick-Zug, Timer, Speicherung, Dialoge und Statistik
- `index.html` – barrierefreie Spieloberfläche und Kurzanleitung
- `styles.css` – responsives 9-Spalten- und 8-Fundamente-Layout für Smartphone, Tablet, Desktop und Ultrawide
- `smoke-test.cjs` – Regel-, Seed-, Hinweis-, Ein-Klick-, Auto-Finish-, Speicher- und Shell-Tests

## Prüfung

```bash
node --check doppel-solitaer/engine.js
node --check doppel-solitaer/game.js
node doppel-solitaer/smoke-test.cjs
node browser-smoke-test.mjs
```
