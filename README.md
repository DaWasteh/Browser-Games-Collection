# 🕹️ Browser Games Collection

[![Deploy GitHub Pages](https://github.com/DaWasteh/Browser-Games-Collection/actions/workflows/pages.yml/badge.svg)](https://github.com/DaWasteh/Browser-Games-Collection/actions/workflows/pages.yml)

🌐 **Live spielen:** <https://dawasteh.github.io/Browser-Games-Collection/>

Eine Sammlung von Browser-Spielen – jedes Spiel ist eine eigenständige HTML-Datei
ohne Server, Frameworks oder Build-Prozess. Einfach öffnen und spielen.

## 🎮 Die Spiele

| Spiel | Ordner | Beschreibung |
|---|---|---|
| ✏️ **Pandakreuzwort** | [`pandakreuzwort/`](pandakreuzwort/) | Verbindet Deutsch und Bairisch in einem Kreuzworträtsel – über 5.100 Begriffe, Tagesrätsel, Lösungswort und vier Stufen |
| ♠️ **Panndike Solitär** | [`panndike/`](panndike/) | Klondike-Solitär mit Zieh-1/3, Tagesdeal, Hinweisen, sicheren Fundamentzügen und Bestwerten |
| ♦️ **Doppel-Solitär** | [`doppel-solitaer/`](doppel-solitaer/) | Doppel-Klondike (104 Karten) im großen, klaren Kartenbild mit 9 Spalten, 8 festen Farb-Fundamenten, Ein-Klick-/Rechtsklick-Zug & Auto-Pause |
| 🃏 **Pandataire** | [`pandataire/`](pandataire/) | Drei Solitär-Varianten in einem Spiel: TriPeaks, Golf und Pyramid mit lösbaren Deals |
| 🕷️ **Panda Spider** | [`panda-spider/`](panda-spider/) | Spider-Solitär mit einer, zwei oder vier Farben und acht Zielsequenzen |
| ♥️ **PandaCell** | [`pandacell/`](pandacell/) | FreeCell mit vier freien Ablagefeldern, Deal-Nummern und Mehrfachzügen |
| 🀄 **Pahjong** | [`pahjong/`](pahjong/) | Mahjong-Solitär mit 144 Steinen im Schildkröten-Aufbau, Zoom und Hinweisen |
| 🏮 **Gloamdeep – The Lantern Below** | [`gloamdeep/`](gloamdeep/) | Pixel-Action-RPG: Laternendorf über einem endlosen Dungeon mit Quests, Beute, Wächtern und dynamischem Licht |
| 🧱 **Tetris** | [`tetris/`](tetris/) | Fallende Blöcke drehen, stapeln und Reihen abbauen – mit Wanddrehung, 7-Bag und Highscore |
| 🐍 **Snake Ultimate** | [`snake-ultimate/`](snake-ultimate/) | Snake für ein oder zwei Spieler mit acht Designs und zuschaltbaren Spielregeln |
| 🏓 **Pong** | [`pong/`](pong/) | Schlägerduell bis fünf Punkte – gegen die KI in drei Stufen oder zu zweit am Gerät |
| ☄️ **Asteroids** | [`asteroids/`](asteroids/) | Weltraum-Arcade im Vektorstil mit vier Waffen, UFOs, Upgrades und begrenztem Treibstoff |
| 🫧 **Panda: Jäger der Blasen** | [`panda-bubbles/`](panda-bubbles/) | Bubble Shooter mit Bandenschüssen, fallenden Gruppen und Bambusblase |
| 💎 **Des Pandas Juwelen** | [`des-pandas-juwelen/`](des-pandas-juwelen/) | Match-3-Abenteuer mit 20+ Garten-Leveln, Kristallfrost, Sammelzielen, 3-Sterne-Wertung, Schatztruhen, Siegesserien und Boostern |
| ⏳ **Sand Game** | [`sandgame/`](sandgame/) | Partikel-Sandbox mit Physik, Chemie, Feuer, Wasser, Pflanzen und Wetter |
| 🦠 **Game of Life** | [`game-of-life/`](game-of-life/) | Conways zellulärer Automat mit Vorlagen, Zykluserkennung und Zoom |
| 🐼 **Panda Lemmings** | [`panda-lemmings/`](panda-lemmings/) | Führe deine Pandas mit Kletterern, Brückenbauern, Grabern und Blockern durch zehn Level |
| 💣 **Minenräumkommando Foxtrott** | [`minenraeumkommando-foxtrott/`](minenraeumkommando-foxtrott/) | Minesweeper mit sicherem Erstklick, Schnellaufdecken, Flaggenmodus und vier Stufen plus eigenem Feld |
| 🔤 **Texttl** | [`texttl/`](texttl/) | Deutsches Fünf-Buchstaben-Worträtsel mit Tageswort, Zufallsmodus, Tipp und Knifflig-Regel |
| 🔢 **Pandadoku** | [`pandadoku/`](pandadoku/) | Sudoku in drei Stufen mit Notizen, Hinweisen und eindeutig lösbaren Gittern |
| 🐛 **Maulkorbraupen – Das Spiel** | [`maulkorbraupen-das-spiel/`](maulkorbraupen-das-spiel/) | Vertontes Textadventure in sieben Kapiteln mit Werksrätseln |

Jeder Spiel-Ordner enthält ein eigenes README mit Details, Steuerung und Features.

## 🚀 Spielen

- **Online:** Die [Startseite](https://dawasteh.github.io/Browser-Games-Collection/) öffnen und ein Spiel auswählen.
- **Lokal:** Repository klonen und `index.html` im Browser öffnen – fertig.
  Ausnahme: **Gloamdeep** besteht aus ES-Modulen, die Browser nicht per `file://` laden.
  Dafür im Repository-Ordner einen kleinen Webserver starten (z. B. `python -m http.server 8000`
  und dann <http://localhost:8000> öffnen) oder online spielen.

```bash
git clone https://github.com/DaWasteh/Browser-Games-Collection.git
```

## ✅ Tests

Die browserbasierten Smoke-Tests benötigen **Node.js 22 oder neuer** sowie eine lokale
Installation von Chrome, Edge oder Chromium. Gemeinsam prüfen sie alle 21 Spiele in
vierzehn Phone-, Landscape-, Tablet- (inkl. 1024×640-Querformat), Desktop-, Widescreen- und
Ultrawide-Viewports (DPR 1–3): Boot,
Laufzeitfehler, Navigation, Overflow, Kontrast, Zielgrößen, Tastatur-/Touch-Bedienung,
Dialogfokus, Persistenz und kritische Zustandswechsel. Zusätzliche Logiktests stressen
Generatoren über tausende Seeds, lösbare Deals, Unicode, Rennbedingungen,
Zustandskorruption, Pointer-Abbruch, Renderer-Fallback und Simulations-Tickbudgets.

```bash
node browser-smoke-test.mjs
node classic-games-smoke.mjs
node panda-bubbles/smoke-test.cjs
node des-pandas-juwelen/smoke-test.cjs
node pandataire/smoke-test.cjs
node pahjong/smoke-test.cjs
node panndike/smoke-test.cjs
node doppel-solitaer/smoke-test.cjs
node panda-lemmings/smoke-test.cjs
node tetris/smoke-test.cjs
node minenraeumkommando-foxtrott/smoke-test.cjs
node texttl/smoke-test.cjs
node pandakreuzwort/smoke-test.cjs
node sandgame/smoke-test.cjs
node maulkorbraupen-das-spiel/smoke-test.cjs
node asteroids/smoke-test.cjs
node gloamdeep/smoke-test.cjs
```

Gloamdeep bringt zusätzlich eigene Browser-Tests mit: `node gloamdeep/tests/smoke.mjs`
(21 Schritte mit echten Tastatur-/Mausereignissen durch Dorf, Händler, Truhe, Kampf, zehn
Etagen und Wächter) und `node gloamdeep/tests/soak.mjs` (Bot kämpft beschleunigt durch
20 Etagen inklusive aller vier Wächter).

## ✨ Neu in v3.3

### 📱 Echter Tablet-Touch-Drag-Fix für alle fünf Kartenspiele (`shared/card-deck.js`)

- **Bubbelndes `lostpointercapture` beim Touch-Ziehen behoben:**
  - Auf echten Touch-Geräten (z. B. Chrome auf Android-Tablets wie Samsung Galaxy Tab S7+) hält die angetippte Karte bei `pointerdown` automatisch ein **implizites Pointer-Capture**. Übernimmt der Spielfeld-Container (`root`) das Capture beim Überschreiten der Ziehschwelle in `begin()`, feuert der Browser `lostpointercapture` an der Karten-Schaltfläche – dieses Ereignis bubbelt bis zu `root` hoch und hatte in v3.2 jeden Touch-Zug nach ~15 ms sofort wieder abgebrochen (`„Karte wieder zurückgelegt.“`).
  - Der `lostpointercapture`-Listener prüft nun strikt `event.target === root`, verfolgt bestätigtes Capture über `gotpointercapture` und bricht laufende Touch-Züge nicht fälschlich beim Capture-Wechsel ab.
- **Synchrone Kartenvorschau & schnelle Wischzüge:**
  - Die Zieh-Vorschau (`.pc-ghost`) wird jetzt sofort in `begin()` sowie direkt vor der Zielsuche in `onUp()` synchron an die reale Fingerposition gesetzt – kein Frame-Versatz bei `(0, 0)` und treffsicheres Ablegen auch bei sehr schnellen Wischbewegungen.
  - Die Post-Drag-Klicksperre verhindert zuverlässig späte Geisterklicks nach abgebrochenen oder beendeten Zügen, wird aber bei jedem neuen echten Touch-Kontakt (`pointerdown`) sofort zurückgesetzt, sodass direkte Folgetipps verzögerungsfrei reagieren.
- **Echte CDP-Touch-Regressionstests (`browser-smoke-test.mjs`):**
  - Alle fünf Kartenspiele (**Doppel-Solitär**, **Panndike**, **Panda Spider**, **PandaCell** und **Pandataire**) werden nun mit echten Chromium-Touch-Ereignissen (`Input.dispatchTouchEvent` inklusive implizitem Touch-Pointer-Capture) statt nur synthetischen `PointerEvent`-Objekten getestet.

## ✨ Neu in v3.2

### ♦️ Doppel-Solitär & Kartenspiele: Stabiler Touch-Drag, Vollbildmodus, eingeklappte Erklärungen & kompakte Tablet-Abstände

- **Touch-Drag-Blockade auf Tablets behoben (`shared/card-deck.js`, `shared/card-deck.css`, `doppel-solitaer/game.js`):**
  - Pointer-Capture wird erst ab echtem Ziehbeginn auf dem dauerhaften Spielfeld-Container statt auf flüchtigen Karten-Buttons gesetzt, und abgebrochene oder verwaiste Touch-Zustände (z. B. nach DOM-Neuaufbau, Adressleisten-Resize, Hinweis-Timeout, `lostpointercapture` oder Mehrfinger-Berührung) heilen sich automatisch selbst – Karten lassen sich dauerhaft per Touch ziehen statt plötzlich nur noch per Klick.
  - Android-/Tablet-Langdruck (`contextmenu`) während eines Touch-Haltens wird sauber abgefangen, ohne den Desktop-Rechtsklick-Direktzug einzuschränken; alle ziehbaren Quellen inkl. Ablage (`[data-drag-source]`) erhalten zuverlässig `touch-action: none`.
  - Hinweis-Timeouts entfernen Markierungen direkt ohne vollständigen Tableau-Neuaufbau, und Resize-Renderings warten, bis ein laufender Touch-Kontakt beendet ist.
- **Keine merkwürdige Innen-Skalierung beim Ausblenden der Browser-Adressleiste:**
  - `doppel-solitaer`, `panndike`, `pandacell`, `panda-spider`, `pandataire` und `pahjong` nutzen eine stabile Viewport-Höhe (`100svh` + Adressleisten-Filter auf Touch-Geräten) ohne harte Sprungschwellen, sodass das innere Spielfeld beim Scrollen ruhig stehen bleibt.
- **Ablenkungsfreier Vollbildmodus (`⛶ Vollbild` in `shared/game-shell.js` / `shared/game-shell.css`):**
  - Neuer Vollbild-Schalter in der oberen Spielleiste (Fullscreen API mit nahtlosem CSS-Vollbild-Fallback).
  - Im Vollbildmodus verschwinden Seitentitel, Beschreibungen, Erklärungen, Regeln und Footer – sichtbar bleiben ausschließlich **Spielstand-/Zeitleiste, Einstellungen/Aktionen und das Spielfeld**.
- **Kompakte, Galaxy-Tablet-freundliche Abstände bei allen Kartenspielen (normal & Vollbild):**
  - `panndike`, `pandacell`, `panda-spider`, `doppel-solitaer` und `pandataire` richten ihre Spalten konsequent an kompakten `--card-w`-Spuren mit engen Spaltenabständen (`≤ 10 px`) und passgenau gerahmtem Spieltisch aus, sodass sich Karten auf Tablets ohne weite Fingerwege geschmeidig verschieben lassen.
- **Erklärungen standardmäßig eingeklappt:**
  - Alle unteren Kurzanleitungen, Legenden und Steuerungsboxen (`doppel-solitaer`, `panndike`, `pahjong`, `des-pandas-juwelen`, `panda-bubbles`, `minenraeumkommando-foxtrott`) starten platzsparend eingeklappt als `<details>` und lassen sich bei Bedarf mit einem Tipp öffnen.

## ✨ Neu in v3.1

### 💎 Des Pandas Juwelen: Verfeinerte Edelstein-Palette, eigene Facettenschliffe & dunkles Spielbrett

- **Klar trennbare, edle Juwelenfarben statt greller Neontöne:**
  - Alle sechs Edelsteine (*Jade*, *Bernstein*, *Rubin*, *Saphir*, *Amethyst*, *Perle*) wurden im wahrnehmungsbasierten OKLCH-/OKLab-Farbraum neu abgestimmt (`styles.css`, synchronisiert mit `GEM_HEX` in `game.js` für Splitter, Strahlen, Explosionen und Konfetti): **Amethyst** rückt ins wärmere Orchidee-Violett weg vom Blau des **Saphirs**, **Jade** ins reine Smaragdgrün, **Rubin** ins klare Karmesinrot, **Bernstein** ins warme Gold und **Perle** in ein neutrales Elfenbein-Perlmutt ohne Blaustich.
  - Eigene, abgestimmte Farbvariablen je Darstellung (*Panda hell*, *Nacht* und *Kontrast*) sorgen dafür, dass alle Paare einen hohen Farbabstand (`OKLab ΔE ≥ 18`) behalten, ohne grell oder beißend zu wirken.
- **Ruhiges Obsidian-Spielbrett & gestochen scharfe Details im Nacht-Modus:**
  - Das dunkle Spielfeld verzichtet auf das blaustichige Grünblau und den milchigen Lichtschleier zugunsten einer ruhigen Obsidian-Schiefer-Fassung (`#121a23` / Zellmulden `#17202b`), wodurch alle sechs Juwelen und der Kristallfrost (`❄` / `❄❄`) mühelos lesbar bleiben.
  - **Perle** und **Bernstein** tragen dunkle, kontrastreiche Symbole und Spezial-Markierungen (Linienpfeile und Bombenring), und die goldene Reichweiten-Vorschau lässt die Juwelenfarbe darunter unverfälscht.
- **Sechs individuelle Facettenschliffe:**
  - Statt eines einheitlichen Polygons besitzt jeder Edelstein jetzt einen eigenen Schliff (Smaragd-Schild für *Jade*, Kissen-Achteck für *Bernstein*, runder Brillant-Zwölfeckschliff für *Rubin*, Rauten-Brillant für *Saphir*, Sechseck-Kristall für *Amethyst*, Fünfeck-Schliff für *Perle* und Stern-Achteck für das *Panda-Prisma*).
- **Tests & Wartung:**
  - `des-pandas-juwelen/smoke-test.cjs` und `browser-smoke-test.mjs` prüfen jetzt die sechs Schliffe, den Farb-Sync mit `GEM_HEX`, Kontrastverhältnisse (`≥ 3,5:1`) und OKLab-Abstände; außerdem wurde die überflüssige UTF-8-BOM-Markierung in `sandgame/sand_game.html` bereinigt.

## ✨ Neu in v3.0

### ♦️ Doppel-Solitär: Großbild-Optik (Ü50/60+-freundlich), feste Farb-Fundamente & Auto-Pause

- **Großes, klares Kartenbild & gestochen scharfe SVG-Symbole:**
  - Maßgeschneiderte, kontrastreiche Vektor-Symbole in `shared/card-deck.js` für alle Kartenspiele: spitze **Pik (`♠`)**, weit abgesetztes dreiblättriges **Kreuz (`♣`)**, rundes **Herz (`♥`)** und scharfkantiges **Karo (`♦`)** sowie heraldische Bildkarten-Wappen mit zusätzlichem Farbsymbol in der Mitte.
  - **Ü50/60+-Großbild-Modus** in *Doppel-Solitär*: extragroße Kopfzeile über die gesamte Kartenbreite und EIN großes, sofort erkennbares Zentralsymbol je Zahlenkarte statt vieler kleiner Pip-Symbole.
  - Schneller **`🎨 4 Farben`-Schalter** (`F`) direkt in der Aktionsleiste (♦ blau, ♣ grün), synchron mit dem Toolbar-Schalter.
- **Größere Karten, straffere Abstände & feste Farb-Fundamente:**
  - Karten füllen auf Desktop, Laptop, Tablet und Smartphone den verfügbaren Platz großzügig ohne breite Lücken zwischen den neun Spalten und acht Fundamenten.
  - Alle acht Fundamente sind jetzt **fest farbcodiert** (`♠ ♥ ♦ ♣ · ♠ ♥ ♦ ♣`) mit gut sichtbarem `A`-Hinweis und kontrastreichem Symbol-Medaillon; bestehende Spielstände werden beim Laden verlustfrei migriert.
- **Butterweiches Game-Handling:**
  - **Magnetisches Drag & Drop** mit Überlappungserkennung und Fangzone im gesamten Fundamentbereich (inkl. sauberer Zieh-3-Ablage-Vorschau), entspanntes **600-ms-Doppeltippen**, **Rechtsklick-Direktzug** auf Karten sowie **☝️ Ein-Klick-Zug** (`E`).
- **Automatische Spielzeit-Pause:**
  - Die Spieluhr pausiert automatisch (`⏸`), sobald der Tab gewechselt, das Browserfenster verlassen/minimiert/geschlossen, der Rechner in den Ruhezustand versetzt oder **`← Spieleübersicht`** angeklickt wird – und läuft erst exakt an der gespeicherten Stelle weiter, wenn man wieder ins aktive Spiel zurückkehrt.

## ✨ Neu in v2.9

### Neues Spiel: ♦️ Doppel-Solitär (104 Karten)

- **Echtes Doppel-Klondike (wie auf 50PLUS & Co.):** Zwei vollständige Kartendecks (104 Karten),
  neun Tableau-Spalten im klassischen Treppenaufbau (45 Karten), 59 Karten im Talon und acht
  flexible Fundamente (jedes Ass darf auf einen beliebigen freien Zielstapel).
- **Besonders komfortabel zu bedienen:**
  - **Drag & Drop** mit echter Kartenvorschau, **Antippen + Ziel wählen** mit goldener
    Zielhervorhebung sowie **Doppelklick/Doppeltippen** direkt aufs Fundament oder beste Tableau-Feld.
  - Zuschaltbarer **☝️ Ein-Klick-Zug** (`E`): ein einzelner Klick bewegt jede passende Karte oder
    Folge sofort an ihr bestes Ziel.
  - **✨ Alle aufräumen** (`A`): sobald alle verdeckten Karten aufgedeckt sind, räumt ein Klick alle
    verbleibenden Karten auf die acht Fundamente.
  - **Zieh 1** (Standard) oder **Zieh 3**, reproduzierbare Deal-Codes, **☀ Tagesdeal**, 400-fach
    Rückgängig (`U`), schleifenfreie Hinweise (`H`), automatisches Speichern, vierfarbiges Deck und
    Kontrast-/Nacht-Ansicht.

### 💎 Des Pandas Juwelen: 20+ Garten-Level, Kristallfrost & Motivationssystem

- **Reise durch 4 Kapitel (20 handgefertigte Level) + endlose Meister-Level (21+):**
  Abwechslungsreiche Missionen aus **Punktezielen**, **Kristall-Sammelzielen**, **Spezialjuwelen-Aufgaben**
  und neuem **einfachem & doppeltem Kristallfrost** (`❄` / `❄❄`), der beim Abräumen sichtbar zerspringt.
- **Echte Weiter-Spiel-Anreize:**
  - **3-Sterne-Wertung** pro Level mit sichtbaren Stern-Markierungen am Fortschrittsbalken und
    **Restzug-Bonus** (`+350` Punkte je übrigem Zug).
  - **🎁 Sternen-Truhen** (`6`, `15`, `25`, `38`, `50`, `60 ★`) voller Booster für den Schatzbeutel
    sowie **Erst-Sieg-Belohnungen** pro Level.
  - **🔥 Siegesserien-Boni:** Siege in Folge lassen das nächste Level direkt mit vorgeladener
    Panda-Pfote sowie freien Start-Linienjuwelen und Pfotenbomben beginnen.
  - **🏅 Garten-Ränge & 6 Trophäen** in der neuen **🗺️ Level-Karte** (inkl. jederzeit wählbarer
    *Klassik-Runde* mit 9.000 Punkten).

## ✨ Neu in v2.8

### Mobile- & Tablet-Feinschliff für alle 20 Spiele (nichts mehr abgeschnitten!)

- **Dynamische Kartenstapel in allen Solitär-Spielen (*Panndike*, *Panda Spider*, *PandaCell*):**
  Lange Kartenspalten (z. B. 12–17 Karten im Tableau) komprimieren ihren vertikalen Versatz
  spaltenweise und skalieren die Kartenhöhe an die Viewport-Höhe, sodass sowohl obere
  Ablagen/Fundamente als auch die unterste Karte gleichzeitig im Tablet-Querformat sichtbar
  und gut antippbar bleiben.
- **Kompaktes Tablet-Querformat & Mobile-Chrome across-the-board:** Gemeinsame Shell-Toolbar
  (`shared/game-shell.css`), Kopfzeilen, HUDs und Aktionsleisten rücken auf kompakten
  Bildschirmhöhen (`≤ 820 px`, typisch für Android-Tablets & iPads im Querformat) enger
  zusammen, ohne Touch-Ziele unter 44 px zu drücken.
- **Pahjong & Pandataire sofort voll im Bild:** In *Pahjong* wandert die Kurzanleitung unter
  das Spielfeld und die 144-Stein-Schildkröte passt sich im 100-%-Modus dynamisch der
  Viewport-Höhe an; in *Pandataire* skalieren *TriPeaks*, *Golf* und *Pyramid* proportional
  mit, damit Tableau, Talon und Buttons auf einem Bildschirm bleiben.
- **Puzzle- & Wortspiele ohne Abschneiden:**
  - **Pandakreuzwort:** Gitter, aktiver Hinweis, Wortfeld, QWERTZ-Bildschirmtastatur und alle
    Aktions-Buttons passen auf Tablets im Querformat gleichzeitig ins Bild.
  - **Pandadoku:** Kompaktes Tablet-Layout hält alle 9×9 Felder und das gesamte Tastenfeld
    inkl. ungekürztem *Wiederherstellen*-Button sichtbar.
  - **Texttl:** Alle 6 Ratezeilen plus komplette 3-reihige deutsche Tastatur bleiben auf
    Tablets und Smartphones ohne Scrollen erreichbar.
  - **Des Pandas Juwelen & Panda: Jäger der Blasen:** Das komplette 8×8-Feld bzw. das
    Blasenfeld samt Panda-Werfer und Vorschau bleiben auf Tablets (Hoch- und Querformat) und
    Smartphones vollständig sichtbar.
  - **Minenräumkommando Foxtrott:** Dynamische Zellgrößenanpassung (`fitCellSize`) sorgt dafür,
    dass *Rekrut*- und *Feldwebel*-Felder auf Tablets ohne Scrollbalken ins Bild passen; der
    Ton-Schalter überlappt auf Smartphones nicht mehr den Titel.
- **Arcade, Story & Sandbox:**
  - **Tetris:** Reservierter Platz für die Touch-Leiste im Tablet-Querformat (keine abgeschnittenen
    Tasten mehr); Ton-Schalter auf Hochformat-Handys nach unten rechts verlegt, damit die
    *Nächstes*-Vorschau frei bleibt.
  - **Snake Ultimate:** Kompakte Tablet-Kopfzeile, vollständiges Startmenü ohne abgeschnittenen
    Start-Button und seitlich neben dem Spielfeld platziertes Touch-Steuerkreuz im Querformat.
  - **Pong, Gloamdeep, Maulkorbraupen, Panda Lemmings, Game of Life & Sand Game:**
    Abgerundete `100dvh`-Höhenanpassungen, ungeschnittene Gloamdeep-XP-Leiste und kompakte
    Tablet-Kopfzeilen.
- **Neue automatisierte Tablet-Tests:** Beide Browser-Smoke-Suites prüfen jetzt zusätzlich den
  Tablet-Querformat-Viewport **1024×640** sowie einen **17-Karten-Stapel-Stresstest** in
  *Panndike*.

## ✨ Neu in v2.7

### Pandakreuzwort: Deutsch & Bairisch verbunden, über 5.100 Begriffe & dichtere Rätsel

- **Deutsch & Bairisch in einem gemeinsamen Gitter:** Der neue Standardmodus **Deutsch & Bairisch**
  verbindet hochdeutsche und bairische Begriffe in jedem Rätsel zu einem ausgewogenen, eng
  verzahnten Kreuzwortgitter (je nach Stufe mindestens 3–6 bairische Begriffe direkt mit deutschen
  Wörtern verkreuzt). *Nur Deutsch* und *Nur Bairisch* bleiben jederzeit im Wortschatz-Menü wählbar.
- **Wortschatz massiv auf 5.179 redaktionelle Einträge ausgebaut** (**4.209 Deutsch**, **970 Bairisch**;
  zuvor 1.510 Einträge) – dazu **242 klassische Lösungswörter** (164 Deutsch, 80 Bairisch).
  Alle bisherigen Wortbänke (v1.5, v1.6, v1.9 und v2.6) bleiben für bestehende Speicherstände eingefroren.
- **Dichterer, schnellerer Kreuzwort-Generator:** Der überarbeitete v2.7-Generator bevorzugt
  Mehrfachkreuzungen, quadratische Kompaktheit und eine ausgewogene Waagrecht-/Senkrecht-Balance.
  Kreuzungsrate (~28–30 %) und Gitterdichte (~50 %) steigen spürbar, während doppelte Antworten über
  Sprachgrenzen hinweg ausgeschlossen sind.
- **Tagesrätsel, Bairisch-Glossar & komfortableres Lösen:**
  - Neues **📅 Tagesrätsel** mit festem täglichem Seed im Deutsch-&-Bairisch-Verbund samt
    Gelöst-Haken.
  - Bairische Hinweise tragen eine kontrastreiche **Bairisch**-Markierung samt Region, unterdrücken
    Antwort-Spoiler bei gleichlautenden Hochdeutsch-Entsprechungen automatisch und erscheinen nach
    dem Sieg als kompaktes **🏔️ Bairisch-Glossar** mit hochdeutscher Übersetzung.
  - **💡 Hinweis** hilft nun bevorzugt im gerade gewählten Wort; **✓ Prüfen** bestätigt richtige
    Buchstaben grün, markiert Fehler rot und bietet eine **✕ Fehler leeren**-Schaltfläche.
  - Live-Fortschrittszähler an den Hinweislisten (`Waagrecht` / `Senkrecht`), ein direkter
    **Kreuzungs-Umschalter** im aktiven Hinweisbalken, sanftes Mitscrollen auf dem Desktop und
    kurzes Aufleuchten frisch gelöster Wörter runden das Rätselerlebnis ab.

## ✨ Neu in v2.6

### Pandakreuzwort: Lösungswort, über 1.500 Begriffe & flüssige Eingabe

- **Klassisches Lösungswort:** Nummerierte Gold-Felder im Gitter ergeben wie bei echten
  Kreuzworträtseln ein gesuchtes Lösungswort (über 70 deutsche und 25 bairische Sonderwörter).
  Die klickbare Lösungswort-Leiste unter dem Gitter füllt sich live mit und springt direkt zum
  zugehörigen Feld.
- **Wortbank auf 1.510 Einträge erweitert** (1.309 Deutsch, 201 Bairisch). Ältere Speicherstände
  (v1.5, v1.6, v1.9) bleiben über eingefrorene Wortbänke weiter spielbar.
- **Tastatur, Tablet-Tastatur & Bildschirmtastatur:** `Backspace` und `Entf` arbeiten sauber im
  aktuellen Wort, ohne ungewollt zum nächsten Wort zu springen; auf Touch-Geräten erscheint eine
  kompakte 3-Reihen-QWERTZ-Tastatur unter dem Gitter (am Desktop per Knopfdruck ein-/ausblendbar),
  und `visualViewport` hält Gitter und Hinweis auch bei geöffneter Systemtastatur sichtbar.
- **Drei-Spalten-Layout** für Widescreen und Ultrawide (16:9, 21:9, 32:9) sowie angepasste
  Ansichten für 16:10-Notebooks, Tablets und 9:16/9:18-Smartphones.

### Solitär, Klondike & Mahjong überarbeitet

- **Panndike Solitär (Klondike):** Tastaturkürzel (`U/H/A/R/N/D/Esc`) funktionieren nun auch
  bei fokussierten Karten, Zieh-3-Ablage fächert lesbar nach rechts, Hinweise vermeiden
  Endlosschleifen, Doppeltippen und Auto-Fertigstellen bei komplett offenen Karten laufen rund,
  und Bestzeit sowie Bestwert sind direkt sichtbar.
- **Pandataire:** Korrekte TriPeaks-Ausrichtung (Gipfelkarten liegen deckungsgleich über ihren
  Blockern), Partner-Hervorhebung in Pyramid, responsive Kartengrößen ohne Überlappung auf
  Smartphones sowie Punkte und lokale Statistik.
- **Panda Spider:** Alle 10 Spalten passen responsiv ohne kaputten Touch-Horizontalscroll,
  Ziehstapel liegt griffbereit über dem Tableau, alle legalen Zielspalten werden markiert,
  Pausen-Timer und vollständige lokale Persistenz wurden ergänzt.
- **PandaCell:** Zuverlässiges Doppeltippen für Tableau und freie Zellen, korrigierte
  Freizellen-Abwahl, saubere Mehrfach-Auto-Züge ohne Sound-Stapel, einheitliche deutsche
  Kartenbezeichnungen (`B/D/K`) und lokale Bestwerte.
- **Pahjong:** Symmetrisch zentrierter Turtle-Aufbau, echter Container-Query-Zoom für Zahlen und
  Symbole sowie lokale Bestzeiten und Siege.
- **Gemeinsames Kartenmodul:** Präzisere Touch-Zielerkennung beim Anheben der Karte und kürzere
  Klick-Sperre nach Drag-and-drop.

### Alle 20 Spiele geprüft, ent-sloppt & mit lokalen Bestwerten

- **Einheitlicher lokaler Punktestand (`shared/game-scores.js`):** Alle 20 Spiele speichern
  jetzt Bestwerte, Bestzeiten, Siege oder Fortschritte lokal im Browser und zeigen sie sowohl im
  Spiel als auch direkt auf den Karten der Spieleübersicht an.
- **Adaptive Touch-Erkennung (`shared/game-shell.js`):** Erkennt Touch- und Mauswechsel
  dynamisch, zeigt Touch-Hilfen nur bei Bedarf (z. B. Bildschirmtastatur im Kreuzworträtsel,
  Touch-Steuerung in Tetris/Snake/Asteroids, Flaggenmodus in Minesweeper, Radierer in Sand Game).
- **Wichtige Bugfixes in den übrigen Spielen:**
  - *Pandadoku:* Sichtbare 3×3-Rahmen wiederhergestellt, Undo-Hinweis-Exploit und Strg-Kürzel-Konflikt behoben.
  - *Panda: Jäger der Blasen:* Bambusblase-Fortschrittsbalken sichtbar, Ziehen-und-Loslassen-Zielen per Touch, Ton-Schalter vereinheitlicht, Canvas-Höhe begrenzt.
  - *Des Pandas Juwelen:* Ton-Schalter vereinheitlicht, 5er-Prisma-Priorität und Farbfunke-Doppeltrigger behoben, Grammatik korrigiert.
  - *Minenräumkommando Foxtrott:* Android-Touch-Minenzündungs-Race behoben, Flaggenmodus und In-Game-Menü ergänzt, 0-Sekunden-Bestzeit akzeptiert.
  - *Texttl:* Tipp-Symbol im Teilen-Text, Tages-Neustart überschreibt Statistik nicht mehr, flüssige Tastatur ohne Zeilenumbruch auf schmalen Displays.
  - *Maulkorbraupen:* Fortschrittsbalken, Vorlese-Stopp, Bild-Zoom und Schicht-Auswertung korrigiert.
  - *Tetris, Snake, Pong, Asteroids, Panda Lemmings, Sand Game, Game of Life & Gloamdeep:*
    Wanddrehung und 7-Bag in Tetris; korrigierte Ball-/KI-Physik, W/S im Einzelspieler und
    Smartphone-Menü in Pong; zuverlässige Munitions-Pickups und Wrap-Raketen in Asteroids;
    Radierer und Strg+C-Schutz in Sand Game; Zoom-Panning und Touch-Zeichnen in Game of Life;
    saubere Boss-Drops und volle-Tasche-Behandlung in Gloamdeep.
- **Texte & Tests:** Alle Beschreibungen und Anleitungen bereinigt; beide Browser-Suiten testen
  jetzt **13 Viewports** (9:16, 9:18, Querformat, Tablet, 16:10, 16:9, 21:9 und 32:9).

## ✨ Neu in v2.5

### Des Pandas Juwelen: Animationen und Spezialjuwelen überarbeitet

- **Echte Schwerkraft beim Fallen:** Juwelen beschleunigen beim Fallen, die Fallzeit wächst
  mit der Fallhöhe, Steine einer Spalte starten von unten nach oben versetzt und landen mit
  Stauchung, kleinem Rückprall und Staubwolke. Neue Juwelen fallen sichtbar von oben ins
  Feld, eine neue Runde rieselt spaltenweise herein.
- **Linien, Explosionen und Prisma neu inszeniert:** Linienstrahlen schießen vom Stein bis zum
  Rand und lassen jedes Juwel genau dann zerspringen, wenn der Strahl es erreicht. Die
  Pfotenbombe zündet mit Lichtblitz über exakt 3 × 3 Felder, Druckwelle und Funkenregen, das
  Prisma schickt Blitze zu jedem Juwel der Zielfarbe. Kettenreaktionen laufen zeitlich
  nacheinander ab, das Feld bebt bei Spezialsteinen.
- **Allgemein aufgehübscht:** Splitter fliegen auf echten Wurfbahnen, bei neuen Spezialsteinen
  fliegen die übrigen Steine der Reihe in den neuen Stein hinein, der Tausch hebt den gezogenen
  Stein an, Hinweise wackeln die beiden Steine aufeinander zu, Punkte zählen hoch und
  Kaskaden-Anzeigen werden mit jeder Stufe größer und bunter.
- **Spezialjuwelen erklären sich selbst:** Linienjuwelen tragen Pfeilspitzen in Strahlrichtung
  und ein Lichtband, die Pfotenbombe pocht mit Zündring und Funke, das Prisma hat einen eigenen
  Stern. Wer einen Spezialstein antippt (oder mit der Maus darüberfährt), sieht seinen
  Wirkungsbereich samt Kettenreaktionen markiert. Beim ersten Entstehen erklärt eine Tipp-Karte,
  was der Stein tut, und die Seitenleiste zeigt echte Vorschauen statt abstrakter Symbole.
- **Neu: Fundstücke und Schatzbeutel:** Ab und zu fällt ein Juwel mit goldenem Abzeichen ins
  Feld. Wird es abgeräumt, fliegt der Booster in den Schatzbeutel: 🔨 Bambushammer (ein Juwel),
  ✚ Sternkreuz (Zeile und Spalte) oder 🌈 Farbfunke (eine ganze Farbe). Booster kosten keinen
  Zug, lösen aber Spezialsteine und Kaskaden aus. Der Beutel fasst drei je Sorte und bleibt
  über Runden hinweg gefüllt; zum Start liegt ein Hammer bereit. Bedienung per Klick/Touch oder
  Tasten 1–3, Esc bricht ab.
- **Spielstände bleiben erhalten:** Bestwert und Ton-Einstellung liegen weiter unter demselben
  Speicherschlüssel; Schatzbeutel und gesehene Tipps kommen nur als zusätzliche Felder hinzu.

### Fehlerbehebung

- Ein getauschtes **Panda-Prisma** räumte zusätzlich zur Partnerfarbe auch noch die häufigste
  Farbe ab. Jetzt verschwindet – wie beschrieben – genau die Farbe des Tauschpartners.

### Tests

- Die Logiktests prüfen den Prisma-Fix, die Zeit- und Ursachen-Daten der Kettenreaktionen,
  Fundstücke (eigener Zufallsstrom, Obergrenze, Einsammeln) und alle drei Booster. Die
  Browser-Suite prüft Aura, Vorschau, Barrierefreiheits-Texte, einen Booster-Einsatz ohne
  Zugverbrauch und das Speichern des Schatzbeutels.

## ✨ Neu in v2.4

### Gloamdeep: Touch-Steuerung für Tablet und Smartphone

- **Tablets mit Tastatur:** WASD läuft, der Finger zielt – die Welt antippen oder halten greift
  genau dort an. Runde Daumenknöpfe für Angriff, Zauber, Dash und Trank ersetzen die fehlende
  rechte Maustaste; mit einem Finger in der Welt zielt auch der Zauber auf diesen Punkt.
- **Echter Mobile-Modus** im Querformat: schwebender Daumen-Stick links, rechts ein Bogen aus den
  HUD-Skill-Slots (Icons, Cooldowns, Manakosten, Trankzahl bleiben sichtbar) mit großem
  Angriffsknopf, der automatisch den nächsten Gegner anvisiert, und einem ✋-Knopf, der nur
  erscheint, wenn es etwas zu tun gibt. Größere HUD-Knöpfe, ein Tipp schließt die große Karte,
  hochkant erscheint ein Dreh-Hinweis.
- Inventar, Händler und Truhe per Touch: Antippen wählt aus, langes Drücken zeigt den Tooltip,
  Panels scrollen per Wischen; langes Drücken löst keinen versehentlichen Schnell-Verkauf aus.
- Einstellung **Touch controls: Automatic / Always on / Off**. „Automatic“ schaltet bei
  Touch-Eingabe ein und sobald eine Maus benutzt wird wieder aus – am PC bleibt der Look unverändert.

### Fehlerbehebung

- **Kein Brummen mehr bei Musik 0:** Die tiefen Bordun-Töne der Musik liefen am Musikregler
  vorbei direkt in den Hall und blieben hörbar, bis man alles stummschaltete. Die Hall-Wege von
  Musik und Effekten folgen jetzt ihrem Regler; bei den Standardeinstellungen klingt alles
  unverändert.

### Tests

- Unit-Tests bauen den Web-Audio-Graphen nach und prüfen, dass bei Regler 0 kein Pfad zum
  Ausgang mehr hörbar ist; die Klassiker-Suite rendert die Musik zusätzlich offline und misst
  die Stille. Touch wird mit echten Touch-Events geprüft: Stick, Angriff, Trank, Interaktion
  (ohne Ghost-Click, der Dialoge sofort wieder schloss) und der Dreh-Hinweis.

## ✨ Neu in v2.3

### Neues Spiel: Gloamdeep – The Lantern Below

- **Gloamdeep** ist der 20. Titel der Sammlung und das erste Action-RPG: Im Laternendorf
  Wickhollow gibt es Quests bei Wächterin Isolde, einen Händler, eine Lagertruhe und die
  Gloam-Treppe hinab in einen endlosen, aus dem Welt-Seed erzeugten Dungeon mit vier Biomen.
- Fünf Waffenarten, vier Zauber, Dash, sechs Gegner-Archetypen mit eigener KI, sieben
  Elite-Modifikatoren und alle fünf Etagen ein Wächter mit zwei Phasen. Beute in fünf
  Seltenheiten mit Affixen und legendären Kräften, Vergleichs-Tooltips und Speicherstand.
- Pixel-Art mit dynamischem Licht, Raycast-Schatten, Bloom, Partikeln und bleibenden
  Blut-, Brand- und Trümmerspuren – Grafik, Sound und Musik entstehen komplett im Code.
- Neue Launcher-Kategorie **Action & RPG**; „← Spieleauswahl“ im Titelbildschirm und im
  Pausenmenü (speichert vorher). Gesteuert wird mit Maus und Tastatur.

### Fehlerbehebung gegenüber der Vorlage

- **Laternen und Fackeln werfen jetzt Licht.** Das Backen der statischen Lichter mit
  Raycast-Schatten wurde nie aufgerufen, sodass Wandfackeln, Laternenpfähle, Kohlebecken,
  Kerzen, Lagerfeuer und Fensterschein nur als Glühpunkt sichtbar waren. Der Renderer backt sie
  jetzt einmal pro Areal; ihr Flackern folgt demselben Schattenpolygon und dringt nicht mehr
  durch Wände.

### Launcher und Tests

- Der Launcher-Kopf zählt wieder korrekt (**20 Spiele**, vorher noch „18“).
- Die Klassiker-Suite prüft Gloamdeep in allen zehn Viewports und misst per Pixel-Luminanz,
  dass Laterne und Wandfackel die Szene aufhellen; zwei neue Unit-Tests sichern das Licht-Baking.

## ✨ Neu in v2.2

### Neues Spiel: Asteroids

- **Asteroids** ist der 19. Titel der Sammlung: ein Vektor-Arcade-Shooter mit Neon-Glow,
  begrenztem Treibstoff, UFOs, die zurückschießen, und vier Waffen mit eigenen Regeln –
  Blaster (Munition), Laser (Hitze), zielsuchende Missiles und eine verschleißende Cannon.
- Asteroiden lassen Treibstoff, Munition, temporäre Power-ups und seltene permanente
  Upgrades fallen; abgeschossene UFOs liefern neue Waffen und epische Upgrades.
- Touch-Steuerung mit Dreh-, Schub- und Feuertasten, Waffenwechsel, Pause und Ton in der
  Toolbar, scharfe HiDPI-Darstellung und eine auf Smartphones verkleinerte Spielwelt.

### Fehlerbehebungen gegenüber der Vorlage

- Der Laser überhitzt jetzt wirklich (vorher wurde die Hitze im selben Frame wieder
  heruntergekühlt), die Cannon zeigt nicht mehr dauerhaft „Keine Munition“.
- Das Quantum-Schild gibt nach einem Treffer eine kurze Schonfrist, statt das Schiff im
  nächsten Frame im selben Asteroiden explodieren zu lassen.
- Kein Festsitzen mehr ohne Munition oder Treibstoff: Blaster-Notreserve, Reservetank,
  Nachfüllen beim Respawn und Levelbonus. Zerstörte Waffen lassen sich per UFO-Drop reparieren.
- Stapelbare Upgrades sind begrenzt (maximierte geben Bonuspunkte), Fokusverlust pausiert
  und löst hängende Tasten, und ein kurzer Riegel verhindert versehentliche Neustarts.

## ✨ Neu in v2.1

### Kartengesichter ohne Überlappungen

- Festes Raster für alle Karten: Der Eckindex belegt die oberen rund 19 % der Kartenhöhe
  (unten gespiegelt), das Pip-Feld liegt zwischen 29,5 % und 70,5 %, Bildkarten-Rahmen
  zwischen 27 % und 73 % – das Emblem (🎋/🌸/👑) sitzt jetzt innerhalb des Rahmens.
- Kompakterer Index (Rang 23 cqw, Farbe 17 cqw), engere Pips bei 9 und 10, größere Bildkarten-Initiale.
- Bei sehr schmalen Karten (unter 36 px) entfallen unterer Index und Emblem, das Initial rückt in die Mitte.

## ✨ Neu in v2.0

### Gemeinsames Kartendesign für alle Kartenspiele

- Neues Modul `shared/card-deck.css` + `shared/card-deck.js` (`window.GameCards`), genutzt von
  **Pandataire, Panda Spider, Panndike und PandaCell**. Jede Karte zeigt einen klaren Eckindex
  (Rang + Farbe, unten gespiegelt), echte **Pip-Layouts** für 2–10, ein großes Ass und gerahmte
  Bildkarten mit Emblem (🎋 Bube, 🌸 Dame, 👑 König). Die Typografie skaliert per Container-Query
  mit der Kartenbreite, sodass dieselbe Karte auf 36 px und 88 px stimmig bleibt.
- Neue **Panda-Rückseite** (Gitter mit Medaillon) für Talon, verdeckte Karten und Stock; eigene
  Farbwerte für Nacht- und Kontrast-Ansicht.
- Neuer Schalter **Zweifarbig/Vierfarbig** in der Toolbar der Kartenspiele: im Vierfarbdeck
  sind ♦ blau und ♣ grün, damit sich alle Farben sofort unterscheiden lassen. Die Wahl wird
  geräteweit gespeichert.

### Flüssige Animationen und Drag-and-drop mit Kartenvorschau

- **Ziehen mit Vorschau**: Karten und ganze Folgen folgen dem Finger oder Zeiger als echte
  Kartenvorschau mit leichter Neigung; gültige Ziele werden markiert, das Ziel unter dem
  Finger leuchtet auf. Ungültige Ablagen federn sichtbar zurück. Antippen-und-Ziel-wählen bleibt
  parallel erhalten.
- **FLIP-Flüge**: Bei Tipp-Zügen, Auto-Zügen, Rückgängig und Austeilen fliegen die Karten
  sichtbar an ihren neuen Platz; freigelegte Karten drehen sich um; neue Deals werden gestaffelt
  ausgeteilt. Alles per `prefers-reduced-motion` abschaltbar.
- Mobile Optimierung: Bewegung über `transform`/`translate` in `requestAnimationFrame`, nur
  bewegliche Karten blockieren das Scrollen, Touch hebt die Vorschau leicht über den Finger.
- Panda Spider misst die Kartengeometrie jetzt wie die anderen Spiele aus der realen
  Spaltenbreite (festes Seitenverhältnis 0,72).

## ✨ Neu in v1.9

### Gemeinsames Ton- und Effektsystem

- Neues Modul `shared/game-audio.js`: prozedurale Web-Audio-Klänge (Tippen, Legen,
  Umdrehen, Treffer, Fehler, Hinweis, Rückgängig, Mischen, Sieg, Niederlage, Fanfare)
  ohne externe Assets. Ein **Ton-Schalter** in der gemeinsamen Toolbar gilt geräteweit
  für alle Spiele und wird lokal gespeichert; vor der ersten Nutzergeste bleibt alles still.
- Neues Modul `shared/game-fx.js`: **Konfetti** beim Sieg, Puls- und Wackel-Feedback für
  richtige bzw. falsche Eingaben, jeweils mit Rücksicht auf `prefers-reduced-motion`.
- Pahjong, Panda Spider, PandaCell, Pandadoku, Pandataire, Panndike, Texttl,
  Pandakreuzwort, Maulkorbraupen und der Launcher nutzen die Module; Dialoge blenden
  in allen Shell-Spielen weich ein, Toolbar-Buttons erhielten Hover-Glow.

### Texttl und Pandakreuzwort deutlich erweitert

- **Texttl** wächst auf **1022 Lösungen und 1118 gültige Ratewörter**. Der bisherige
  Tagespool bleibt eingefroren; der erweiterte Pool gilt ab **10. September 2026 (UTC)**.
  Neu sind ein einmaliger **💡 Tipp** pro Runde (Buchstabe samt Position, im Teilen-Text
  markiert), ein Live-Countdown bis zum nächsten Tagesrätsel sowie Flip-, Fehler- und
  Siegklänge. Spielfeld und Tastatur behalten auf allen Bildschirmen ihre volle Breite.
- **Pandakreuzwort** umfasst jetzt **969 redaktionelle Einträge** (844 Deutsch,
  125 Bairisch). Neue **Bestzeiten** je Sprache und Stufe erscheinen im HUD und im
  Ergebnisdialog; fertige Wörter geben ein Erfolgssignal, Prüfen und Hinweis eigene
  Klänge. Die v1.5- und v1.6-Wortbänke bleiben für laufende Rätsel eingefroren.

### Sand Game Pro 2.3 – schlankerer Simulationskern

- Die Reaktionskette läuft nur noch für Materialien, die tatsächlich Reaktionszentrum
  sein können, oder für Zellen über 44 °C; leere Nachbarn werden sofort übersprungen.
- Umgebungstemperatur einmal pro Tick statt pro Zelle, Rauchbildung ohne Allokation.
  Das Simulationsergebnis bleibt identisch, ruhende und sandlastige Szenen werden spürbar günstiger.

### Launcher und Responsivität

- Der Launcher besitzt **Kategorie-Chips**, eine **Suche**, Badges für aktualisierte
  Spiele, eine „Zuletzt gespielt“-Markierung und größere Karten auf Widescreen-Monitoren.
- Die gemeinsame Shell skaliert Schrift und Bedienelemente ab 1800 px bzw. 2400 px Breite;
  Texttl und Pandakreuzwort erhielten eigene Ultrawide-Layouts.
- Beide Browser-Suiten prüfen zusätzlich **1920×1080, 2560×1080 und 3440×1440** auf
  Überlauf, Kontrast und Bedienbarkeit, der Launcher-Test deckt Filter, Suche und
  Ton-Schalter ab.

## ✨ Neu in v1.8

### Des Pandas Juwelen – sauberer Spielfluss

- Juwelen tauschen nun ihre Plätze sichtbar per richtungsgenauer Bewegung; ungültige
  Züge federn zurück, statt nur an derselben Stelle zu wackeln.
- Die Engine liefert für jede Kaskade echte Quell-, Ziel- und Spawnpositionen.
  Dadurch fallen ausschließlich bewegte oder neue Steine – über exakt die
  zurückgelegte Zeilendistanz, gestaffelt und mit einem kleinen Landeeffekt.
- Treffer besitzen Kristallsplitter und Punkte-Popups; Liniensteine, Bomben und
  Prismen eigene Strahl-/Wellenanimationen. Auch Spezialstein-Erzeugung,
  automatisches Mischen und Rundenstart sind klar getrennte Übergänge.
- Ein Sieg endet jetzt in einer vollständigen Abschlusswelle: Das Spielfeld wird
  sichtbar abgeräumt und bleibt nach „Ergebnis ansehen“ in einem ruhigen, leeren
  Endzustand. Timer, Kombotext, Eingabesperre und Live-Status werden dabei sauber
  abgeschlossen.

### Panda: Jäger der Blasen – mehr Dynamik

- Das Panda-Katapult folgt jetzt der tatsächlichen Zielrichtung und reagiert mit
  Rückstoß, Mündungsring und Flugspur. Bewegte Zielpunkte, eine transparente
  Einrastvorschau und ein eigener Bandenimpuls machen jeden Schuss besser lesbar.
- Blasen rasten federnd ein, Gruppen platzen gestaffelt mit Ringen und Splittern,
  lose Gruppen fallen rotierend und Punkte erscheinen direkt am Treffer. Die
  Bambusblase erhielt zusätzlich eine echte schillernde Oberfläche.
- Neue Druckreihen schieben das komplette Hexraster weich nach unten, statt es
  springen zu lassen. Eine explizite Flug-/Treffer-/Fall-/Druck-/Abschlussphase
  verhindert Eingaben zwischen Zuständen und lässt das letzte Trefferfeedback vor
  dem Ergebnisdialog vollständig ausspielen.
- Pause friert jetzt auch Partikel und Übergänge ein; ein Wechsel auf reduzierte
  Bewegung räumt laufende Kosmetik sofort auf. Die neue kurze Querformatansicht
  hält Spielfeld, Vorschau und Hauptaktionen auf Smartphone-Displays gemeinsam im
  Blick.

### Qualität

- Die Logiktests prüfen Bewegungsmetadaten der Juwelenschwerkraft. Die Browser-Suite
  kontrolliert zusätzlich richtungsgenaue Tauschaktionen, selektive Fallwege,
  saubere Siegzustände, Druckreihen, Eingabesperren, pausierte Effekte und den
  Wechsel zu reduzierter Bewegung.

## ✨ Neu in v1.7

### Zwei neue Panda-Spiele

- **Panda: Jäger der Blasen** bringt einen vollständig responsiven Bubble Shooter
  mit präziser Maus-, Touch- und Tastatursteuerung, sichtbarer Abprall-Vorschau,
  Farbtausch, nachrückenden Reihen sowie animierten Platz-, Fall- und Flugphasen.
  Erfolgreiche Bandenwürfe laden die **Bambusblase**, die beim Auftreffen
  automatisch die dort stärkste Farbe annimmt.
- **Des Pandas Juwelen** ergänzt ein zugbasiertes Match-3-Spiel mit garantierter
  Startbewegung, automatischem Mischen festgefahrener Felder, Kaskadenwertung und
  Liniensteinen, 3×3-Pfotenbomben sowie farblöschenden Prismen. Die aufladbare
  **Panda-Pfote** erlaubt einmalig einen gültigen Fern-Tausch.

### Oberfläche, Sound und Qualität

- Beide Spiele verwenden die gemeinsame Panda-, Nacht- und Kontrastansicht,
  schlanke responsive Bedienfelder, eigenständige Farbsymbole, Live-Status und
  dialoggerechte Fokusführung. Der Bubble Shooter besitzt ein fokussierbares
  Tastatur-Canvas; das Juwelenspiel ergänzt roving Grid-Fokus und Wischgesten.
- Prozedural erzeugte Web-Audio-Effekte und reduzierte, bei Bedarf abschaltbare
  Animationen begleiten Schüsse, Abpraller, Treffer, Kaskaden, Spezialsteine,
  Siege und Niederlagen – ohne externe Assets oder Bibliotheken.
- Neue deterministische Logik-Suites stressen Hexraster, Gruppenabwurf,
  Andockgeometrie, Generatoren, gültige Züge, Spezialketten, Fern-Tausch,
  Schwerkraft und tausende Kaskadenauflösungen. Die Browser-Suite deckt jetzt alle
  **18 Spiele** ab; GitHub Pages wird erst nach den Logik- und Browser-Gates
  veröffentlicht.

## ✨ Neu in v1.6

### Inhalte und Oberfläche

- **Pandakreuzwort** umfasst jetzt **659 redaktionelle Einträge** (576 Deutsch,
  83 Bairisch). Die mobile Worteingabe lässt Cursor und IME-Komposition unberührt,
  statt den aktiven Text nach jedem Zeichen mit Platzhaltern zu überschreiben.
  Laufende v1.5-Rätsel bleiben über den eingefrorenen Altdatenbestand spielbar.
- **Texttl** wächst auf **739 Lösungen und 789 gültige Ratewörter**. Der neue
  optionale Modus **Knifflig** erzwingt bereits aufgedeckte grüne und gelbe Hinweise.
  Historische Tageswörter bleiben durch einen eingefrorenen v1-Pool unverändert;
  der erweiterte Tagespool beginnt am 4. September 2026 (UTC).
- **Pahjong** erhält einen plastischeren Holzrahmen-/Filztisch-Look für Panda-,
  Nacht- und Kontrastansicht. Seine Rückgängig-Historie speichert kompakte Aktionen
  statt kompletter Kopien aller 144 Steine.

### Stabilität und Bedienung

- Neustart und Moduswechsel in Texttl sind während der finalen Auswertung gesperrt;
  Statistikereignisse sind idempotent und gegen parallele Tabs abgesichert.
- Canvas, Dialoge und Tastatursteuerung wurden vereinheitlicht: Sand Game besitzt
  einen sichtbaren Tastatur-Zeichenpunkt, Pong kontinuierliche W/S- und Pfeiltasten-
  Steuerung, und globale Spielkürzel lösen nicht mehr hinter offenen Dialogen aus.
- Game of Life bleibt nach einem größenneutralen Resize aktiv, Snake verarbeitet
  alle aufgelaufenen Simulationsticks, Panda Lemmings startet zuverlässig ungepaust,
  und Minesweeper verwendet in HUD und Ergebnis dieselbe volle-Sekunden-Regel.
- Weitere Korrekturen betreffen leere Spider-Spalten, native Dialogbuttons in
  Pandadoku, historische Tagesdeal-Datumsangaben in Panndike, verzögerte Erzählung
  in Maulkorbraupen sowie präzisere ARIA-Auswahlzustände in Pandataire.
- Die automatisierten Logik- und Browser-Suites prüfen alle 16 Spiele einschließlich
  IME, Tastatur-Canvas, Modal-Fokus, Timing-Akkumulatoren und kompakter Undo-Historie.

## ✨ Neu in v1.5

### Große Überarbeitungen

- **Panndike Solitär** erhielt eine vollständige zeitungsartige Neugestaltung:
  reproduzierbare Deal-Codes, Tagesdeal, feste Zieh-1/3-Regel je Partie, Hinweise,
  sichere Auto-Moves, Doppelklick, Pointer-Drag, Touch, lokale Fortsetzung,
  aktive Spielzeit, Punkte/Statistik und ein vollständig responsives Sieben-Spalten-Layout.
- **Pandakreuzwort** wuchs von 189 auf **464 redaktionelle Einträge**. Sichtbare
  Sperrfelder, Mindestzellgröße, aktiver Hinweis und positionssichere Worteingabe
  wirken wie ein klassisches Kreuzworträtsel. Generator v3 verhindert
  gleichgerichtete Schein-Kreuzungen und bewertet Dichte, Kreuzungsrate,
  Richtungsbalance und Kompaktheit.
- **Pahjong** verwendet nun ein echtes, geometrisch konsistentes
  144-Stein-Turtle-Layout (87+36+16+4+1), eine sichtbare Drei-Schritte-Anleitung,
  klare Frei-/Bedeckt-/Auswahl-/Hinweis-Zustände, Zoom und räumliche Tastaturnavigation.
- **Sand Game Pro 2.2** begrenzt Catch-up auf acht Ticks, verarbeitet Wind nur über
  aktive Zellen, stoppt Uploads in pausierten Szenen, entprellt Welt-Resizes,
  begrenzt Bildimporte auf W×H und besitzt einen echten WebGL2→Canvas2D-Fallback.

### Fehlerbehebungen in den übrigen Spielen

- TriPeaks verrät keine verdeckten Ränge mehr; TriPeaks/Golf variieren ihre Rangpfade.
- PandaCell und Panda Spider berechnen tiefe Spaltenhöhen dynamisch; Escape und
  Rückgängig in Endzuständen funktionieren konsistent.
- Panda Lemmings ist per Tastatur bis zur Panda-/Fähigkeitszuweisung spielbar,
  wahrt native Dialogbuttons, vergrößert mobile Trefferflächen und speichert Fortschritt.
- Pong speichert CPU-/Spieler-2-Ergebnisse korrekt, startet Replays ohne Timing-Sprung
  und besitzt lesbare 44-Pixel-Mobile-Controls.
- Minesweeper trennt Custom-Bestzeiten nach Feldmaßen und löst nach Touch-Scrollen
  kein Feld mehr aus.
- Pandadoku speichert Puzzle, Notizen, Timer und Undo/Redo defensiv; häufiges Pausieren
  verliert keine Teilsekunden.
- Texttl persistiert bestätigte Versuche vor der Flip-Animation.

`game-of-life`, `maulkorbraupen-das-spiel` und `snake-ultimate` blieben auf Wunsch
inhaltlich unverändert; Tetris wurde geprüft, aber mangels reproduzierbarer Regression
nicht unnötig umgebaut.

## v1.4

- Pandataire enthält **TriPeaks, Golf und Pyramid** als auswählbare, lösbare Modi.
- Alle 16 Spiele erhielten Logik-, Browser-, Mobil- und Barrierefreiheitstests.

## 📜 Historie

Dieses Repository fasst sechs ehemals eigenständige Repositories zusammen
(GameOfLife, Panda-Lemmings, Pong, SandGame, Snake-Ultimate, Tetris).
Die vollständige Commit-Historie aller Spiele wurde per `git subtree` übernommen.

## 📄 Lizenz

Der Quellcode steht unter der [MIT-Lizenz](LICENSE).
