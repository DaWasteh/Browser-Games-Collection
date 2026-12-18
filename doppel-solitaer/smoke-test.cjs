/* Doppel-Solitär – DOM-freie Regel-, Zustands-, Ein-Klick-, Auto-Finish- und Shell-Tests. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const E = require('./engine.js');

for (const file of ['engine.js', 'game.js']) {
  execFileSync(process.execPath, ['--check', path.join(__dirname, file)], { stdio: 'pipe' });
}

// 1. Deterministische, vollständige 104-Karten-Deals in beiden Ziehmodi.
for (let seed = 0; seed < 400; seed += 1) {
  for (const drawCount of [1, 3]) {
    const first = E.createState({ seed: `deal-${seed}`, drawCount });
    const second = E.createState({ seed: `deal-${seed}`, drawCount });
    assert.deepEqual(first, second, `Deal ${seed}/${drawCount} ist deterministisch`);
    assert.equal(E.validateState(first), true, `Deal ${seed}/${drawCount} ist gültig`);
    assert.deepEqual(first.tableau.map(column => column.length), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
    assert.equal(first.stock.length, 59);
    assert.equal(first.foundations.length, 8);
    assert.equal(first.drawCount, drawCount);
    const all = [...first.tableau.flat(), ...first.stock];
    assert.equal(all.length, 104);
    assert.equal(new Set(all.map(card => card.id)).size, 104);
    first.tableau.forEach(column => {
      assert.equal(column.filter(card => card.faceUp).length, 1);
      assert.equal(column.at(-1).faceUp, true);
    });
  }
}
assert.notDeepEqual(E.createState({ seed: 'alpha' }).tableau, E.createState({ seed: 'beta' }).tableau);

function card(id, suit, rank, faceUp = true) { return { id, suit, rank, faceUp }; }
function fixture() {
  return {
    version: 1,
    seed: 'fixture',
    dealType: 'random',
    drawCount: 1,
    tableau: Array.from({ length: 9 }, () => []),
    stock: [],
    waste: [],
    foundations: Array.from({ length: 8 }, () => []),
    moves: 0,
    score: 0,
    passes: 0,
    status: 'playing'
  };
}

// 2. Tableau-Folgen: absteigend und wechselnde Farbe.
assert.equal(E.isValidSequence([card(1, 'S', 9), card(2, 'H', 8), card(3, 'C', 7)]), true);
assert.equal(E.isValidSequence([card(1, 'S', 9), card(2, 'C', 8)]), false);
assert.equal(E.isValidSequence([card(1, 'S', 9), card(2, 'H', 7)]), false);
assert.equal(E.isValidSequence([card(1, 'S', 9, false)]), false);

// 3. Aufdecken und Verschieben im Tableau.
{
  const state = fixture();
  state.tableau[0] = [card(1, 'S', 9, false), card(2, 'H', 8)];
  state.tableau[8] = [card(3, 'C', 9)];
  assert.equal(E.canMoveToTableau(state, { zone: 'tableau', col: 0, index: 1 }, 8), true);
  const result = E.move(state, { zone: 'tableau', col: 0, index: 1 }, { zone: 'tableau', col: 8 });
  assert.equal(result.ok, true);
  assert.equal(result.revealed, true);
  assert.equal(state.tableau[0][0].faceUp, true);
  assert.deepEqual(state.tableau[8].map(c => c.rank), [9, 8]);
  assert.equal(state.score, 5, 'Aufdecken gibt Punkte');
}

// 4. Nur Könige dürfen in leere Spalten.
{
  const state = fixture();
  state.tableau[0] = [card(1, 'H', 13)];
  state.tableau[1] = [card(2, 'S', 12)];
  assert.equal(E.canMoveToTableau(state, { zone: 'tableau', col: 0, index: 0 }, 2), true);
  assert.equal(E.canMoveToTableau(state, { zone: 'tableau', col: 1, index: 0 }, 2), false);
}

// 5. Acht fest farbcodierte Fundamente (♠ ♥ ♦ ♣ · ♠ ♥ ♦ ♣): jedes Ass auf ein passendes Symbol-Feld.
{
  const state = fixture();
  assert.deepEqual([...E.FOUNDATION_SUITS], ['S', 'H', 'D', 'C', 'S', 'H', 'D', 'C']);
  state.tableau[0] = [card(1, 'H', 1)];
  state.tableau[1] = [card(2, 'H', 1)];
  state.tableau[2] = [card(3, 'H', 2)];
  assert.equal(E.canMoveToFoundation(state, { zone: 'tableau', col: 0, index: 0 }, 0), false, 'Herz-Ass nicht auf Pik-Feld');
  assert.equal(E.canMoveToFoundation(state, { zone: 'tableau', col: 0, index: 0 }, 5), true, 'Herz-Ass passt auf zweites Herz-Feld');
  assert.equal(E.move(state, { zone: 'tableau', col: 0, index: 0 }, { zone: 'foundation', pile: 5 }).ok, true);
  assert.equal(E.canMoveToFoundation(state, { zone: 'tableau', col: 1, index: 0 }, 5), false, 'Zweites Ass nicht auf belegtes Fundament');
  assert.equal(E.canMoveToFoundation(state, { zone: 'tableau', col: 1, index: 0 }, 1), true, 'Zweites Herz-Ass startet erstes Herz-Fundament');
  assert.equal(E.move(state, { zone: 'tableau', col: 1, index: 0 }, { zone: 'foundation', pile: 1 }).ok, true);
  assert.equal(E.canMoveToFoundation(state, { zone: 'tableau', col: 2, index: 0 }, 1), true);
  assert.equal(E.canMoveToFoundation(state, { zone: 'tableau', col: 2, index: 0 }, 5), true);
  assert.equal(E.move(state, { zone: 'tableau', col: 2, index: 0 }, { zone: 'foundation', pile: 1 }).ok, true);
  assert.equal(state.foundations[1].length, 2);
  // Fundament-zu-Fundament-Jonglage bleibt verboten; Rückzug ins Tableau bleibt legal.
  assert.equal(E.canMoveToFoundation(state, { zone: 'foundation', pile: 5 }, 7), false);
  state.tableau[3] = [card(4, 'S', 3)];
  assert.equal(E.move(state, { zone: 'foundation', pile: 1 }, { zone: 'tableau', col: 3 }).ok, true);
  assert.equal(state.foundations[1].length, 1);
}

// 6. Sichere Fundament-Prüfung berücksichtigt BEIDE gegnerische Stapel je Farbe!
{
  const state = fixture();
  // Ein Pik-Stapel auf 2, zweiter Pik-Stapel noch leer -> Herz 3 ist NICHT sicher (zweites 2♠ fehlt noch!).
  state.foundations[0] = [card(1, 'S', 1), card(2, 'S', 2)];
  state.foundations[1] = [card(7, 'H', 1), card(8, 'H', 2)];
  state.foundations[3] = [card(3, 'C', 1), card(4, 'C', 2)];
  state.foundations[7] = [card(5, 'C', 1), card(6, 'C', 2)];
  const heart3 = card(9, 'H', 3);
  state.tableau[0] = [heart3];
  assert.equal(E.isSafeFoundationCard(state, heart3), false, 'Ohne zweites 2♠ darf 3♥ nicht automatisch hochgezogen werden');
  // Sobald beide Pik- und beide Kreuz-Fundamente >= 2 sind, ist 3♥ garantiert sicher.
  state.foundations[4] = [card(10, 'S', 1), card(11, 'S', 2)];
  assert.equal(E.isSafeFoundationCard(state, heart3), true, 'Mit allen 4 schwarzen Fundamenten >= 2 ist 3♥ sicher');
}

// 7. Ein-Klick-Zielwahl (findBestMoveForSource) & kein sinnloses König-Hin-und-Her.
{
  const state = fixture();
  state.tableau[0] = [card(1, 'S', 13)]; // König liegt schon ganz unten auf leerer Basis
  state.tableau[1] = [card(2, 'C', 4, false), card(3, 'H', 13)]; // König deckt verdeckte Karte zu
  state.tableau[2] = [card(4, 'D', 1)]; // Karo-Ass
  assert.equal(E.findBestMoveForSource(state, { zone: 'tableau', col: 0, index: 0 }), null, 'König auf Basis nicht in andere leere Spalte');
  const kingDest = E.findBestMoveForSource(state, { zone: 'tableau', col: 1, index: 1 });
  assert.deepEqual(kingDest, { zone: 'tableau', col: 3 }, 'König über verdeckter Karte springt in leere Spalte');
  const aceDest = E.findBestMoveForSource(state, { zone: 'tableau', col: 2, index: 0 });
  assert.deepEqual(aceDest, { zone: 'foundation', pile: 2 }, 'Karo-Ass springt direkt aufs passende Karo-Fundament');
}

// 8. Komplettes Auto-Aufräumen (isTriviallyWon + autoFoundation) bis zum 104/104-Sieg!
{
  const state = fixture();
  let id = 0;
  // Zwei volle Decks absteigend in 8 offenen Spalten ablegen -> trivial lösbar!
  for (let copy = 0; copy < 2; copy += 1) {
    E.SUITS.forEach((suit, suitIndex) => {
      const col = copy * 4 + suitIndex;
      for (let rank = 13; rank >= 1; rank -= 1) {
        state.tableau[col].push(card(id++, suit, rank, true));
      }
    });
  }
  assert.equal(E.validateState(state), true);
  assert.equal(E.isTriviallyWon(state), true);
  const res = E.autoFoundation(state);
  assert.equal(res.moved, 104);
  assert.equal(res.won, true);
  assert.equal(res.completedPiles, 8);
  assert.equal(state.status, 'won');
  assert.equal(E.foundationCount(state), 104);
  assert.equal(E.completedFoundations(state), 8);
  assert.equal(E.validateState(state), true);
}

// 9. Zieh-3-Reihenfolge und Recycling.
{
  const state = fixture();
  state.drawCount = 3;
  state.stock = [card(1, 'S', 1, false), card(2, 'H', 2, false), card(3, 'D', 3, false), card(4, 'C', 4, false)];
  let result = E.draw(state);
  assert.deepEqual(result, { ok: true, kind: 'draw', count: 3 });
  assert.deepEqual(state.waste.map(c => c.id), [4, 3, 2]);
  assert.deepEqual(state.stock.map(c => c.id), [1]);
  E.draw(state);
  assert.deepEqual(state.waste.map(c => c.id), [4, 3, 2, 1]);
  result = E.draw(state);
  assert.equal(result.kind, 'recycle');
  assert.deepEqual(state.stock.map(c => c.id), [1, 2, 3, 4]);
  assert.equal(state.stock.every(c => !c.faceUp), true);
  E.draw(state);
  assert.deepEqual(state.waste.map(c => c.id), [4, 3, 2]);
}

// 10. Hinweise liefern über 150 Seeds ausschließlich legale Aktionen und valide Zustände.
for (let seed = 0; seed < 150; seed += 1) {
  const state = E.createState({ seed: `hint-${seed}`, drawCount: seed % 2 ? 3 : 1 });
  for (let step = 0; step < 90 && state.status === 'playing'; step += 1) {
    const hint = E.findHint(state);
    if (!hint) break;
    if (hint.kind === 'draw' || hint.kind === 'recycle') {
      assert.equal(E.draw(state).ok, true);
    } else {
      assert.equal(E.move(state, hint.source, hint.destination).ok, true, `legaler Hinweis ${seed}/${step}`);
    }
    assert.equal(E.validateState(state), true, `gültiger Zustand nach Hinweis ${seed}/${step}`);
  }
}

// 11. Defensive Speicherprüfung verwirft Duplikate, falsche Multiset-Anzahl, kaputte Fundamente.
{
  const state = E.createState({ seed: 'sanitize', drawCount: 1 });
  const duplicateId = E.clone(state);
  duplicateId.stock[0].id = duplicateId.stock[1].id;
  assert.equal(E.validateState(duplicateId), false);

  const badMultiset = E.clone(state);
  badMultiset.stock[0].suit = badMultiset.stock[1].suit;
  badMultiset.stock[0].rank = badMultiset.stock[1].rank;
  if (state.stock[0].suit !== state.stock[1].suit || state.stock[0].rank !== state.stock[1].rank) {
    assert.equal(E.validateState(badMultiset), false, '3x gleiche Karte muss abgelehnt werden');
  }

  const badDraw = E.clone(state);
  badDraw.drawCount = 2;
  assert.equal(E.validateState(badDraw), false);

  const faceUpStock = E.clone(state);
  faceUpStock.stock[0].faceUp = true;
  assert.equal(E.validateState(faceUpStock), false);

  const badFoundation = E.clone(state);
  const aceIndex = badFoundation.stock.findIndex(c => c.suit === 'S' && c.rank === 1);
  const [ace] = badFoundation.stock.splice(aceIndex, 1);
  ace.faceUp = true;
  badFoundation.foundations[0].push(ace);
  assert.equal(E.validateState(badFoundation), true);
  badFoundation.foundations[0][0].rank = 2;
  assert.equal(E.validateState(badFoundation), false);

  // Migration alter v2.9-Spielstände auf feste Fundament-Indizes
  const legacy = E.createState({ seed: 'mig-4', drawCount: 1 });
  const pullAce = suit => {
    const idx = legacy.stock.findIndex(c => c.suit === suit && c.rank === 1);
    assert.ok(idx >= 0, `Ass ${suit} im Talon vorhanden`);
    const [picked] = legacy.stock.splice(idx, 1);
    picked.faceUp = true;
    return picked;
  };
  legacy.foundations[0].push(pullAce('H'));
  legacy.foundations[1].push(pullAce('S'));
  legacy.foundations[2].push(pullAce('C'));
  assert.equal(E.validateState(legacy), false, 'Falsch zugeordnete Alt-Fundamente vor Migration');
  E.normalizeLegacyFoundations(legacy);
  assert.equal(E.validateState(legacy), true, 'Migration sortiert Alt-Fundamente verlustfrei');
  assert.equal(legacy.foundations[0][0].suit, 'S');
  assert.equal(legacy.foundations[1][0].suit, 'H');
  assert.equal(legacy.foundations[3][0].suit, 'C');
}

// 12. Tagesdeal und Deal-Code reproduzierbar.
assert.equal(E.dailySeed(new Date(2026, 0, 2)), 'daily-2026-01-02');
assert.equal(E.dealCode(E.createState({ seed: 'same' })), E.dealCode(E.createState({ seed: 'same' })));

// 13. Statische Offline-/A11y-/Feature-Verträge.
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(__dirname, 'game.js'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, 'styles.css'), 'utf8');
for (const pattern of [
  /lang="de"/, /data-card-face="jumbo"/, /engine\.js/, /game\.js" defer/, /\.\.\/shared\/game-shell\.js/,
  /role="status"[^>]*aria-live="polite"/, /role="dialog"[^>]*aria-modal="true"/,
  /id="hint"/, /id="daily"/, /id="restart"/, /id="draw-mode"/, /id="one-click"/, /id="deck-colors"/,
  /<details class="guide">/, /<details class="rules">/
]) assert.match(html, pattern);
assert.doesNotMatch(html, /<details[^>]*\bopen\b/);
assert.doesNotMatch(html, /onclick=/);
assert.doesNotMatch(html, /https?:\/\//);
assert.doesNotMatch(js, /\.innerHTML\s*=/);
assert.match(js, /GameCards\.makeDraggable/);
assert.match(js, /GameCards\.flip/);
assert.match(js, /stableViewportHeight/);
assert.match(js, /game:fullscreenchange/);
assert.match(html, /shared\/card-deck\.js/);
assert.match(js, /visibilitychange/);
assert.match(js, /addEventListener\(['"]blur['"]/);
assert.match(js, /addEventListener\(['"]focus['"]/);
assert.match(js, /addEventListener\(['"]pagehide['"]/);
assert.match(js, /addEventListener\(['"]pageshow['"]/);
assert.match(js, /addEventListener\(['"]beforeunload['"]/);
assert.match(js, /localStorage/);
assert.match(css, /grid-template-columns:\s*repeat\(9/);
assert.match(css, /grid-template-columns:\s*repeat\(8/);
assert.match(css, /prefers-reduced-motion/);
for (const file of ['index.html', 'styles.css', 'engine.js', 'game.js', 'README.md']) {
  assert.equal(fs.existsSync(path.join(__dirname, file)), true, `${file} vorhanden`);
}

console.log('smoke ok (400×2 Deals, 104-Karten-Regeln, 8 Fundamente, Ein-Klick, Auto-Finish, 150 Hinweis-Pfade, Speicher/Shell)');
