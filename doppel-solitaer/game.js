(() => {
  'use strict';

  const E = window.DoppelSolitaerEngine;
  if (!E) throw new Error('DoppelSolitaerEngine fehlt.');

  const $ = id => document.getElementById(id);
  const ui = {
    table: document.querySelector('.game-table'),
    tableau: $('tableau'),
    foundations: $('foundations'),
    stock: $('stock'),
    waste: $('waste'),
    stockCount: $('stock-count'),
    completedPiles: $('completed-piles'),
    moves: $('moves'),
    score: $('score'),
    time: $('time'),
    foundationCount: $('foundation-count'),
    hudBest: $('hud-best'),
    drawLabel: $('draw-label'),
    dealCode: $('deal-code'),
    message: $('message'),
    drawMode: $('draw-mode'),
    oneClick: $('one-click'),
    deckColors: $('deck-colors'),
    undo: $('undo'),
    hint: $('hint'),
    auto: $('auto'),
    restart: $('restart'),
    newGame: $('new-game'),
    daily: $('daily'),
    confirm: $('confirm'),
    confirmText: $('confirm-text'),
    confirmCancel: $('confirm-cancel'),
    confirmOk: $('confirm-ok'),
    result: $('result'),
    resultText: $('result-text'),
    resultNew: $('result-new'),
    resultDaily: $('result-daily'),
    resultUndo: $('result-undo'),
    bestScore: $('best-score'),
    bestTime: $('best-time'),
    wins: $('wins'),
    streak: $('streak')
  };

  const SAVE_KEY = 'doppel-solitaer-save-v1';
  const STATS_KEY = 'doppel-solitaer-stats-v1';
  const PREF_KEY = 'doppel-solitaer-draw-mode';
  const ONE_CLICK_KEY = 'doppel-solitaer-one-click';
  const MAX_HISTORY = 400;
  const MAX_CLOCK_STEP_MS = 4000;

  let state = null;
  let selected = null;
  let history = [];
  let elapsedMs = 0;
  let runningSince = null;
  let windowFocused = typeof document.hasFocus === 'function' ? document.hasFocus() : true;
  let hintMove = null;
  let hintTimer = 0;
  let pendingAction = null;
  let confirmReturnFocus = null;
  let pendingFocusKey = '';
  let winRecorded = false;
  let resizeTimer = 0;
  let pendingResize = false;
  let dragController = null;
  let lastLayout = { vw: 0, vh: 0, fs: '' };
  let lastTap = { key: '', time: 0 };
  let oneClickMode = loadOneClickPreference();
  let stats = loadStats();

  function say(text) { ui.message.textContent = text; }
  function sfx(name) { if (window.GameAudio) window.GameAudio.play(name); }

  function randomSeed() {
    try {
      const values = new Uint32Array(2);
      crypto.getRandomValues(values);
      return `${values[0].toString(36)}-${values[1].toString(36)}`;
    } catch (_error) {
      return `${Date.now().toString(36)}-${Math.floor(Math.random() * 0xffffffff).toString(36)}`;
    }
  }

  function preferredDrawCount() {
    try { return localStorage.getItem(PREF_KEY) === '3' ? 3 : 1; }
    catch (_error) { return 1; }
  }

  function storeDrawPreference(value) {
    try { localStorage.setItem(PREF_KEY, String(E.normalizeDrawCount(value))); }
    catch (_error) { /* Speicher kann blockiert sein. */ }
  }

  function loadOneClickPreference() {
    try { return localStorage.getItem(ONE_CLICK_KEY) === '1'; }
    catch (_error) { return false; }
  }

  function setOneClickMode(enabled, announce) {
    oneClickMode = Boolean(enabled);
    if (oneClickMode && selected) selected = null;
    try { localStorage.setItem(ONE_CLICK_KEY, oneClickMode ? '1' : '0'); }
    catch (_error) { /* Speicher optional */ }
    if (ui.oneClick) {
      ui.oneClick.setAttribute('aria-pressed', oneClickMode ? 'true' : 'false');
      ui.oneClick.textContent = oneClickMode ? '☝️ Ein-Klick: An' : '☝️ Ein-Klick';
    }
    if (announce) {
      sfx('tap');
      say(oneClickMode
        ? 'Ein-Klick-Zug aktiv: Ein Tipp bewegt passende Karten sofort ans beste Ziel.'
        : 'Ein-Klick-Zug aus: Karten ziehen oder erst auswählen und dann das Ziel antippen.');
      render();
    }
  }

  function syncDeckButton() {
    if (!ui.deckColors || !window.GameCards) return;
    const four = GameCards.readDeck() === 'four';
    ui.deckColors.setAttribute('aria-pressed', four ? 'true' : 'false');
    ui.deckColors.textContent = four ? '🎨 4 Farben: An' : '🎨 4 Farben';
  }

  function toggleDeckColors(announce) {
    if (!window.GameCards) return;
    const next = GameCards.readDeck() === 'four' ? 'classic' : 'four';
    GameCards.applyDeck(next, true);
    syncDeckButton();
    if (announce) {
      sfx('tap');
      say(next === 'four'
        ? 'Vierfarbiges Deck aktiv: ♦ Karo blau, ♣ Kreuz grün.'
        : 'Zweifarbiges Deck aktiv: klassisch rot und schwarz.');
    }
  }

  function loadStats() {
    const fallback = { wins: 0, bestScore: 0, bestTimeMs: null, dailyStreak: 0, lastDailyWin: '' };
    try {
      const value = JSON.parse(localStorage.getItem(STATS_KEY) || 'null');
      if (!value || typeof value !== 'object') return fallback;
      return {
        wins: Number.isInteger(value.wins) && value.wins >= 0 ? Math.min(value.wins, 1000000) : 0,
        bestScore: Number.isFinite(value.bestScore) && value.bestScore >= 0 ? Math.floor(value.bestScore) : 0,
        bestTimeMs: Number.isFinite(value.bestTimeMs) && value.bestTimeMs >= 0 ? value.bestTimeMs : null,
        dailyStreak: Number.isInteger(value.dailyStreak) && value.dailyStreak >= 0 ? Math.min(value.dailyStreak, 100000) : 0,
        lastDailyWin: /^\d{4}-\d{2}-\d{2}$/.test(value.lastDailyWin || '') ? value.lastDailyWin : ''
      };
    } catch (_error) { return fallback; }
  }

  function saveStats() {
    try { localStorage.setItem(STATS_KEY, JSON.stringify(stats)); }
    catch (_error) { /* Speicher kann blockiert sein. */ }
  }

  function isClockAllowed() {
    return !!(
      state &&
      state.status === 'playing' &&
      ui.confirm.hidden &&
      ui.result.hidden &&
      !document.hidden &&
      document.visibilityState !== 'hidden' &&
      windowFocused
    );
  }

  function currentElapsedMs() {
    if (runningSince == null) return elapsedMs;
    const delta = Date.now() - runningSince;
    return elapsedMs + (delta > 0 && delta <= MAX_CLOCK_STEP_MS ? delta : 0);
  }

  function updateClockDisplay() {
    if (!ui.time) return;
    ui.time.textContent = formatTime(currentElapsedMs());
    const paused = !!(state && state.status === 'playing' && runningSince == null);
    ui.time.dataset.paused = paused ? 'true' : 'false';
    ui.time.title = paused
      ? 'Spielzeit pausiert (läuft weiter, sobald das Spiel wieder aktiv ist)'
      : 'Laufende Spielzeit';
  }

  function syncClock() {
    if (runningSince == null) return;
    if (!isClockAllowed()) {
      pauseClock();
      return;
    }
    const now = Date.now();
    const delta = now - runningSince;
    if (delta > 0 && delta <= MAX_CLOCK_STEP_MS) elapsedMs += delta;
    runningSince = now;
  }

  function pauseClock() {
    if (runningSince != null) {
      const delta = Date.now() - runningSince;
      if (delta > 0 && delta <= MAX_CLOCK_STEP_MS) elapsedMs += delta;
      runningSince = null;
    }
    updateClockDisplay();
  }

  function resumeClock() {
    if (runningSince == null && isClockAllowed()) {
      runningSince = Date.now();
    }
    updateClockDisplay();
  }

  function formatTime(milliseconds) {
    const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor(totalSeconds / 60) % 60;
    const seconds = totalSeconds % 60;
    if (hours) return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    return `${String(Math.floor(totalSeconds / 60)).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  function snapshot() {
    return { state: E.clone(state), elapsedMs: currentElapsedMs() };
  }

  function pushHistory() {
    history.push(snapshot());
    if (history.length > MAX_HISTORY) history.shift();
  }

  function clearHint() {
    hintMove = null;
    if (hintTimer) window.clearTimeout(hintTimer);
    hintTimer = 0;
  }

  function saveGame() {
    if (!state) return;
    const payload = { version: 1, state, elapsedMs: currentElapsedMs(), winRecorded };
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(payload)); }
    catch (_error) { /* Private Modi dürfen localStorage verweigern. */ }
  }

  function loadGame() {
    try {
      const payload = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (!payload || payload.version !== 1 || !payload.state) return false;
      E.normalizeLegacyFoundations(payload.state);
      if (!E.validateState(payload.state)) return false;
      state = payload.state;
      elapsedMs = Number.isFinite(payload.elapsedMs) && payload.elapsedMs >= 0 && payload.elapsedMs < 31536000000 ? payload.elapsedMs : 0;
      winRecorded = payload.winRecorded === true;
      selected = null;
      history = [];
      runningSince = null;
      lastTap = { key: '', time: 0 };
      ui.drawMode.value = String(state.drawCount);
      storeDrawPreference(state.drawCount);
      if (state.status === 'playing') resumeClock();
      skipFlip = true;
      render();
      skipFlip = false;
      say(state.status === 'won' ? 'Gelöste Partie wiederhergestellt.' : 'Laufende Partie wiederhergestellt.');
      if (state.status === 'won') showResult();
      return true;
    } catch (_error) {
      try { localStorage.removeItem(SAVE_KEY); } catch (_ignored) { /* leer */ }
      return false;
    }
  }

  function startGame(options) {
    pauseClock();
    clearHint();
    state = E.createState(options);
    selected = null;
    history = [];
    elapsedMs = 0;
    runningSince = null;
    winRecorded = false;
    lastTap = { key: '', time: 0 };
    pendingFocusKey = 'stock';
    ui.drawMode.value = String(state.drawCount);
    storeDrawPreference(state.drawCount);
    ui.confirm.hidden = true;
    ui.result.hidden = true;
    windowFocused = typeof document.hasFocus === 'function' ? document.hasFocus() : true;
    resumeClock();
    skipFlip = true;
    render();
    skipFlip = false;
    if (window.GameCards) GameCards.deal(ui.tableau, { limit: 45 });
    say(state.dealType === 'daily'
      ? `Tagesdeal ${dailyKeyForState(state)} mit 104 Karten gestartet. Viel Erfolg!`
      : 'Neue Partie mit 104 Karten: Wähle eine offene Karte oder ziehe vom Talon.');
    saveGame();
  }

  function todayKey(dateValue) {
    const date = dateValue || new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  function dailyKeyForState(gameState) {
    const match = /^daily-(\d{4}-\d{2}-\d{2})$/.exec(String(gameState && gameState.seed || ''));
    return match ? match[1] : todayKey();
  }

  function previousDayKey(dateKey) {
    const parts = String(dateKey).split('-').map(Number);
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    date.setDate(date.getDate() - 1);
    return todayKey(date);
  }

  function executeAction(action) {
    const drawCount = E.normalizeDrawCount(action.drawCount == null ? ui.drawMode.value : action.drawCount);
    if (action.kind === 'restart') {
      startGame({ seed: state.seed, dealType: state.dealType, drawCount });
    } else if (action.kind === 'daily') {
      startGame({ seed: E.dailySeed(new Date()), dealType: 'daily', drawCount });
    } else {
      startGame({ seed: randomSeed(), dealType: 'random', drawCount });
    }
  }

  function requestAction(action) {
    if (state && state.status === 'playing' && state.moves > 0) {
      pauseClock();
      pendingAction = action;
      confirmReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      ui.confirmText.textContent = action.kind === 'restart'
        ? 'Alle Züge dieser Partie werden verworfen und derselbe 104-Karten-Deal wird neu ausgeteilt.'
        : 'Die aktuelle Partie wird durch einen neuen Deal ersetzt.';
      ui.confirm.hidden = false;
      return;
    }
    executeAction(action);
  }

  function sameSource(a, b) {
    return !!a && !!b && a.zone === b.zone && a.col === b.col && a.index === b.index && a.pile === b.pile;
  }

  function sourceFocusKey(source) {
    if (source.zone === 'waste') return 'waste';
    if (source.zone === 'foundation') return `foundation-${source.pile}`;
    const cards = E.sourceCards(state, source);
    return cards && cards.length ? `card-${cards[0].id}` : '';
  }

  function destinationFocusKey(destination) {
    if (destination.zone === 'foundation') return `foundation-${destination.pile}`;
    const column = state.tableau[destination.col];
    return column.length ? `card-${column[column.length - 1].id}` : `column-${destination.col}`;
  }

  function performMove(source, destination) {
    if (!source || !destination || state.status !== 'playing') return false;
    pushHistory();
    const result = E.move(state, source, destination);
    if (!result.ok) {
      history.pop();
      sfx('error');
      say('Dieser Zug ist nach den Doppel-Solitär-Regeln nicht möglich.');
      return false;
    }
    selected = null;
    clearHint();
    pendingFocusKey = destinationFocusKey(destination);
    render();
    sfx(destination.zone === 'foundation' ? 'success' : (result.revealed ? 'flip' : 'place'));
    if (result.won) {
      say('Alle acht Fundamente sind vollständig!');
      finishWin();
    } else if (E.isTriviallyWon(state)) {
      say('Alle Karten sind aufgedeckt – tippe auf „Alle aufräumen“, um die Partie abzuschließen!');
    } else if (result.completedPile) {
      say(`Fundament komplett! (${E.completedFoundations(state)} von 8 fertig)`);
    } else if (result.revealed) {
      say('Zug ausgeführt und eine verdeckte Karte aufgedeckt.');
    } else if (destination.zone === 'foundation') {
      say('Karte auf das passende Fundament gelegt.');
    } else {
      say(result.cards > 1 ? `${result.cards} Karten als Folge verschoben.` : 'Karte verschoben.');
    }
    saveGame();
    return true;
  }

  function drawFromStock() {
    if (state.status !== 'playing') return;
    pushHistory();
    const result = E.draw(state);
    if (!result.ok) {
      history.pop();
      say('Talon und Ablage sind leer.');
      return;
    }
    selected = null;
    clearHint();
    pendingFocusKey = result.kind === 'draw' ? 'waste' : 'stock';
    sfx(result.kind === 'draw' ? 'flip' : 'shuffle');
    render();
    if (E.isTriviallyWon(state)) {
      say('Alle Karten sind aufgedeckt – tippe auf „Alle aufräumen“, um direkt abzuschließen!');
    } else {
      say(result.kind === 'draw'
        ? `${result.count} Karte${result.count === 1 ? '' : 'n'} aufgedeckt.`
        : 'Ablage umgedreht – der Talon ist wieder bereit.');
    }
    saveGame();
  }

  function undo() {
    const previous = history.pop();
    if (!previous) { say('Noch kein Zug zum Rückgängigmachen.'); return; }
    pauseClock();
    sfx('undo');
    state = previous.state;
    selected = null;
    clearHint();
    ui.result.hidden = true;
    ui.confirm.hidden = true;
    pendingFocusKey = 'undo';
    resumeClock();
    render();
    say('Letzten Zug rückgängig gemacht.');
    saveGame();
  }

  function tryQuickMove(source, allowTableauFallback) {
    const cards = E.sourceCards(state, source);
    if (!cards) return false;
    if (source.zone !== 'foundation' && cards.length === 1) {
      const pile = E.findFoundationPileForSource(state, source);
      if (pile !== -1) return performMove(source, { zone: 'foundation', pile });
    }
    if (allowTableauFallback) {
      const best = E.findBestMoveForSource(state, source);
      if (best) return performMove(source, best);
    }
    return false;
  }

  function runAutoFoundation() {
    if (state.status !== 'playing') return;
    pushHistory();
    const result = E.autoFoundation(state);
    if (!result.moved) {
      history.pop();
      say('Derzeit gibt es keinen sicheren Fundament-Zug.');
      return;
    }
    selected = null;
    clearHint();
    pendingFocusKey = 'auto';
    sfx('success');
    render();
    if (result.won) {
      say(`Alle ${E.TOTAL_CARDS} Karten erfolgreich auf die acht Fundamente gelegt!`);
      finishWin();
    } else {
      say(result.moved === 1 ? '1 sicherer Fundament-Zug ausgeführt.' : `${result.moved} sichere Fundament-Züge ausgeführt.`);
    }
    saveGame();
  }

  function describeHint(moveInfo) {
    if (moveInfo.kind === 'draw') {
      if (moveInfo.stuck) return 'Im gesamten Talon liegt aktuell keine spielbare Karte – nutze Rückgängig oder starte neu.';
      return state.drawCount === 3 ? 'Ziehe 3 Karten vom Talon.' : 'Ziehe eine Karte vom Talon.';
    }
    if (moveInfo.kind === 'recycle') {
      if (moveInfo.stuck) return 'Auch nach dem Umdrehen gibt es keine spielbare Karte – versuche Rückgängig.';
      return 'Drehe die Ablage um und beginne den Talon erneut.';
    }
    const cards = E.sourceCards(state, moveInfo.source);
    const card = cards && cards[0];
    const sourceName = E.cardName(card);
    if (moveInfo.destination.zone === 'foundation') {
      return `Lege ${sourceName} auf Fundament ${moveInfo.destination.pile + 1}.`;
    }
    const targetCol = state.tableau[moveInfo.destination.col];
    const targetCard = targetCol[targetCol.length - 1];
    return targetCard
      ? `Lege ${sourceName} auf ${E.cardName(targetCard)} (Spalte ${moveInfo.destination.col + 1}).`
      : `Setze ${sourceName} in die leere Spalte ${moveInfo.destination.col + 1}.`;
  }

  function showHint() {
    if (state.status !== 'playing') return;
    clearHint();
    hintMove = E.findHint(state);
    if (!hintMove) {
      say('Kein legaler Zug gefunden. Nutze Rückgängig oder starte eine neue Partie.');
      return;
    }
    sfx('hint');
    say(`Hinweis: ${describeHint(hintMove)}`);
    render();
    hintTimer = window.setTimeout(() => {
      hintMove = null;
      hintTimer = 0;
      ui.table?.querySelectorAll('.hinted').forEach(el => el.classList.remove('hinted'));
    }, 3600);
  }

  function chooseSource(source, event) {
    if (state.status !== 'playing') return;
    const tapKey = source.zone === 'waste'
      ? 'waste'
      : (source.zone === 'foundation' ? `f-${source.pile}` : `t-${source.col}-${source.index}`);
    const now = performance.now();
    const deltaTap = now - lastTap.time;
    const isDoubleTap = (event && event.detail >= 2) || (lastTap.key === tapKey && deltaTap >= 20 && deltaTap < 600);
    lastTap = { key: tapKey, time: now };

    if (oneClickMode && !selected) {
      if (tryQuickMove(source, true)) return;
      const cards = E.sourceCards(state, source);
      if (cards) {
        sfx('error');
        const el = event && event.currentTarget;
        if (window.GameFX && el) window.GameFX.shake(el);
        say(`Für ${E.cardName(cards[0])} gibt es gerade kein freies Ziel.`);
        return;
      }
    }

    if (isDoubleTap && source.zone !== 'foundation') {
      lastTap = { key: '', time: 0 };
      if (tryQuickMove(source, true)) return;
      if (selected && sameSource(selected, source)) return;
    }

    if (selected) {
      if (sameSource(selected, source)) {
        selected = null;
        render();
        say('Auswahl aufgehoben.');
        return;
      }
      if ((source.zone === 'tableau' && (selected.zone !== 'tableau' || selected.col !== source.col)) &&
          E.canMoveToTableau(state, selected, source.col)) {
        if (performMove(selected, { zone: 'tableau', col: source.col })) return;
      }
      if (source.zone === 'foundation' && E.canMoveToFoundation(state, selected, source.pile)) {
        if (performMove(selected, { zone: 'foundation', pile: source.pile })) return;
      }
    }

    const cards = E.sourceCards(state, source);
    if (!cards) {
      selected = null;
      render();
      say('Diese Karte kann nicht bewegt werden.');
      return;
    }
    selected = source;
    clearHint();
    pendingFocusKey = sourceFocusKey(source);
    sfx('select');
    render();
    say(cards.length > 1
      ? `${cards.length} Karten gewählt – tippe oder ziehe sie auf ein markiertes Ziel.`
      : `${E.cardName(cards[0])} gewählt – wähle ein markiertes Ziel.`);
  }

  function cardData(card) {
    return { id: card.id, rank: card.rank, suit: card.suit, label: E.RANK_NAMES[card.rank], faceDown: !card.faceUp };
  }

  function quickMoveFromContext(source, event) {
    if (!state || state.status !== 'playing') return;
    if (event.pointerType === 'touch' || (dragController && dragController.isActive())) {
      event.preventDefault();
      return;
    }
    event.preventDefault();
    if (tryQuickMove(source, true)) return;
    const cards = E.sourceCards(state, source);
    if (cards && cards.length) {
      sfx('error');
      const el = event.currentTarget;
      if (window.GameFX && el) window.GameFX.shake(el);
      say(`Für ${E.cardName(cards[0])} gibt es gerade kein freies Ziel.`);
    }
  }

  function cardButton(card, source, top, zIndex) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `card${E.RED.has(card.suit) ? ' red' : ''}${card.faceUp ? '' : ' face-down'}`;
    button.style.top = `${top}px`;
    button.style.zIndex = String(zIndex);
    button.dataset.focusKey = `card-${card.id}`;
    button.dataset.cardId = String(card.id);
    const seq = card.faceUp ? E.sourceCards(state, source) : null;
    button.setAttribute('aria-label', card.faceUp
      ? `${E.cardName(card)}, Tableau-Spalte ${source.col + 1}${seq && seq.length > 1 ? `, Folge mit ${seq.length} Karten` : ''}`
      : 'Verdeckte Karte');
    GameCards.face(button, cardData(card));
    if (!card.faceUp) {
      button.disabled = true;
      return button;
    }
    if (selected && selected.zone === 'tableau' && selected.col === source.col && source.index >= selected.index) button.classList.add('selected');
    if (hintMove && hintMove.source && sameSource(hintMove.source, source)) button.classList.add('hinted');
    button.dataset.dragSource = 'tableau';
    button.dataset.col = String(source.col);
    button.dataset.index = String(source.index);
    button.addEventListener('click', event => chooseSource(source, event));
    button.addEventListener('contextmenu', event => quickMoveFromContext(source, event));
    button.addEventListener('keydown', event => navigateCards(event, source));
    return button;
  }

  let svhProbe = null;
  function stableViewportHeight() {
    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 800;
    const fs = document.documentElement.dataset.gameFullscreen || '';
    const isTouch = window.GameShell ? window.GameShell.isTouchMode() : !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    let measured = vh;
    if (fs !== 'true' && typeof CSS !== 'undefined' && CSS.supports && CSS.supports('height', '100svh')) {
      if (!svhProbe && document.body) {
        svhProbe = document.createElement('div');
        svhProbe.setAttribute('aria-hidden', 'true');
        svhProbe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none;z-index:-1;';
        document.body.appendChild(svhProbe);
      }
      const probeH = svhProbe ? svhProbe.getBoundingClientRect().height : 0;
      if (probeH >= 240) measured = Math.round(probeH);
    }
    const isAddressBarShift =
      isTouch &&
      lastLayout.vw > 0 &&
      Math.abs(vw - lastLayout.vw) <= 2 &&
      fs === lastLayout.fs &&
      Math.abs(measured - lastLayout.vh) <= 180;
    if (isAddressBarShift) return lastLayout.vh;
    lastLayout = { vw, vh: measured, fs };
    return measured;
  }

  function tableauGeometry() {
    const style = getComputedStyle(ui.tableau);
    const colGap = Number.parseFloat(style.columnGap) || 6;
    const tableStyle = ui.table ? getComputedStyle(ui.table) : null;
    const tablePadX = tableStyle
      ? (parseFloat(tableStyle.paddingLeft) + parseFloat(tableStyle.paddingRight) + parseFloat(tableStyle.borderLeftWidth) + parseFloat(tableStyle.borderRightWidth))
      : 16;
    const parentWidth = ui.table && ui.table.parentElement ? ui.table.parentElement.clientWidth : 0;
    const width = Math.max(240, Math.floor((parentWidth > 0 ? parentWidth - tablePadX : (ui.tableau.clientWidth || 720))));
    const vw = window.innerWidth || 1024;
    const vh = stableViewportHeight();
    const fs = document.documentElement.dataset.gameFullscreen === 'true';
    const stackedTop = vw <= 600 || (vw <= 768 && vh >= 520);

    const maxCardW = vw >= 1440 ? 132 : 124;
    const heightRatio = fs ? 0.22 : 0.215;
    const heightCappedW = Math.max(38, Math.floor(vh * heightRatio * 0.72));
    const columnWidth = (width - colGap * (E.TABLEAU_COLS - 1)) / E.TABLEAU_COLS;
    const cardWidth = Math.floor(Math.min(maxCardW, heightCappedW, Math.max(26, columnWidth)));
    const cardHeight = cardWidth / .72;

    const fndStyle = getComputedStyle(ui.foundations);
    const fndGap = Number.parseFloat(fndStyle.columnGap) || 4;
    const fndSplit = tableStyle ? (Number.parseFloat(tableStyle.getPropertyValue('--fnd-split')) || 0) : 0;
    const tableauTotalW = E.TABLEAU_COLS * cardWidth + (E.TABLEAU_COLS - 1) * colGap;

    let topCardWidth;
    let stockCardWidth;
    if (stackedTop) {
      const maxFndW = (width - fndGap * 7 - fndSplit - 2) / 8;
      topCardWidth = Math.floor(Math.min(cardWidth * 1.12, maxCardW, Math.max(26, maxFndW)));
      stockCardWidth = Math.floor(Math.min(92, Math.max(42, topCardWidth * 1.15), width * 0.28));
    } else {
      const totalGaps = colGap * 2 + fndGap * 7 + fndSplit + 4;
      const topBudgetW = Math.min(width, Math.max(tableauTotalW, width * 0.92));
      const maxTopW = (topBudgetW - totalGaps) / 10.42;
      topCardWidth = Math.floor(Math.min(cardWidth, Math.max(26, maxTopW)));
      stockCardWidth = topCardWidth;
    }

    if (ui.table) {
      const topTotalW = stackedTop
        ? Math.max(8 * topCardWidth + 7 * fndGap + fndSplit, stockCardWidth * 2.42 + colGap)
        : (stockCardWidth * 2.42 + 8 * topCardWidth + 2 * colGap + 7 * fndGap + fndSplit);
      const boardWidth = Math.min(width, Math.ceil(Math.max(tableauTotalW, topTotalW)));
      ui.table.style.setProperty('--card-w', `${cardWidth}px`);
      ui.table.style.setProperty('--top-card-w', `${topCardWidth}px`);
      ui.table.style.setProperty('--stock-card-w', `${stockCardWidth}px`);
      ui.table.style.setProperty('--board-w', `${boardWidth}px`);
      ui.table.style.setProperty('--table-pad-x', `${Math.ceil(tablePadX)}px`);
    }

    const topPiles = ui.table && ui.table.querySelector('.top-piles');
    const topPilesH = topPiles ? Math.max(topCardWidth / .72 + 12, topPiles.getBoundingClientRect().height) : cardHeight + 22;
    const tablePadY = tableStyle ? (parseFloat(tableStyle.paddingTop) + parseFloat(tableStyle.paddingBottom)) : 16;
    const tableauPadTop = parseFloat(style.paddingTop) || 10;
    const tableOffset = ui.table ? Math.min(ui.table.offsetTop, Math.round(vh * 0.42)) : 160;
    const maxFitInView = vh - tableOffset - topPilesH - tablePadY - tableauPadTop - 10;
    const maxFitInTable = vh - topPilesH - tablePadY - tableauPadTop - 16;
    const targetColHeight = Math.max(cardHeight + 64, Math.min(maxFitInTable, Math.max(maxFitInView, Math.round(vh * 0.44))));

    return {
      cardWidth,
      cardHeight,
      targetColHeight,
      downStep: Math.max(7, Math.min(16, cardHeight * .11)),
      minDownStep: Math.max(4, Math.min(7, cardHeight * .055)),
      upStep: Math.max(20, Math.min(48, cardHeight * .285)),
      minUpStep: Math.max(14, Math.min(22, cardHeight * .185))
    };
  }

  function columnSteps(column, geometry) {
    let downCount = 0;
    let upCount = 0;
    for (let i = 0; i < column.length - 1; i += 1) {
      if (column[i].faceUp) upCount += 1;
      else downCount += 1;
    }
    let downStep = geometry.downStep;
    let upStep = geometry.upStep;
    const budget = Math.max(0, geometry.targetColHeight - geometry.cardHeight - 8);
    const naturalSpan = downCount * downStep + upCount * upStep;
    if (naturalSpan > budget && (downCount + upCount) > 0) {
      if (downCount > 0) {
        const minDownTotal = downCount * geometry.minDownStep;
        const neededReduction = naturalSpan - budget;
        const maxDownSavings = downCount * (downStep - geometry.minDownStep);
        const downSavings = Math.min(neededReduction, maxDownSavings);
        downStep = (downCount * downStep - downSavings) / downCount;
        if (downCount * downStep < minDownTotal) downStep = geometry.minDownStep;
      }
      const remaining = Math.max(0, budget - downCount * downStep);
      if (upCount > 0 && upCount * upStep > remaining) {
        const floorUp = upCount >= 10 ? Math.min(geometry.minUpStep, Math.max(13, remaining / upCount)) : geometry.minUpStep;
        upStep = Math.max(floorUp, remaining / upCount);
      }
    }
    return { downStep, upStep };
  }

  function renderTableau(precomputedGeometry) {
    ui.tableau.replaceChildren();
    const geometry = precomputedGeometry || tableauGeometry();
    const columns = [];
    let maximumBottom = Math.min(250, Math.max(175, Math.round(geometry.targetColHeight * 0.72)));

    state.tableau.forEach((column, col) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'column';
      wrapper.dataset.col = String(col);
      wrapper.dataset.dropTableau = String(col);
      wrapper.dataset.focusKey = `column-${col}`;
      wrapper.tabIndex = 0;
      wrapper.setAttribute('role', 'button');
      wrapper.setAttribute('aria-label', `Tableau-Spalte ${col + 1}, ${column.length ? `${column.length} Karten` : 'leer, nimmt nur einen König auf'}`);
      if (selected && E.canMoveToTableau(state, selected, col)) wrapper.classList.add('legal-target');
      if (hintMove && hintMove.destination && hintMove.destination.zone === 'tableau' && hintMove.destination.col === col) wrapper.classList.add('hinted');

      const steps = columnSteps(column, geometry);
      let top = 0;
      column.forEach((card, index) => {
        const source = { zone: 'tableau', col, index };
        wrapper.appendChild(cardButton(card, source, top, index + 1));
        if (index < column.length - 1) top += card.faceUp ? steps.upStep : steps.downStep;
      });
      const bottom = column.length ? top + geometry.cardHeight + 8 : geometry.cardHeight + 8;
      maximumBottom = Math.max(maximumBottom, bottom);
      columns.push(wrapper);
      ui.tableau.appendChild(wrapper);
    });

    const height = Math.ceil(maximumBottom);
    ui.tableau.style.minHeight = `${height}px`;
    columns.forEach(column => { column.style.minHeight = `${height - 4}px`; });

    columns.forEach((wrapper, col) => {
      wrapper.addEventListener('click', event => {
        if (event.target === wrapper && selected) performMove(selected, { zone: 'tableau', col });
      });
      wrapper.addEventListener('keydown', event => {
        if (selected && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          performMove(selected, { zone: 'tableau', col });
        }
      });
    });
  }

  function renderFoundations() {
    ui.foundations.replaceChildren();
    for (let pileIndex = 0; pileIndex < E.FOUNDATION_PILES; pileIndex += 1) {
      const pile = state.foundations[pileIndex];
      const card = pile[pile.length - 1];
      const expectedSuit = E.foundationSuit(pileIndex);
      const suitName = E.SUIT_NAMES[expectedSuit];
      const complete = pile.length === 13;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `foundation${E.RED.has(expectedSuit) ? ' red' : ''}${card ? ' filled' : ''}${complete ? ' complete' : ''}`;
      button.dataset.dropFoundation = String(pileIndex);
      button.dataset.focusKey = `foundation-${pileIndex}`;
      if (card) {
        GameCards.face(button, cardData(card));
        button.dataset.dragSource = 'foundation';
        button.dataset.pile = String(pileIndex);
      } else {
        GameCards.clear(button);
        button.dataset.suit = expectedSuit;
        const rankEl = document.createElement('span');
        rankEl.className = 'fnd-rank';
        rankEl.setAttribute('aria-hidden', 'true');
        rankEl.textContent = 'A';
        const medallion = document.createElement('span');
        medallion.className = 'fnd-medallion';
        medallion.setAttribute('aria-hidden', 'true');
        if (window.GameCards && typeof GameCards.suitSvg === 'function') {
          medallion.append(GameCards.suitSvg(expectedSuit));
        } else {
          medallion.textContent = E.SYMBOLS[expectedSuit];
        }
        button.append(rankEl, medallion);
      }
      button.setAttribute('aria-label', card
        ? `Fundament ${pileIndex + 1} (${suitName}), oben ${E.cardName(card)}${complete ? ', vollständig' : ''}. Aktivieren zum Auswählen oder Ablegen.`
        : `Leeres Fundament ${pileIndex + 1} für ${suitName} (${E.SYMBOLS[expectedSuit]}), nimmt das ${suitName}-Ass auf`);
      if (selected && E.canMoveToFoundation(state, selected, pileIndex)) button.classList.add('legal-target');
      if (selected && selected.zone === 'foundation' && selected.pile === pileIndex) button.classList.add('selected');
      if (hintMove && hintMove.destination && hintMove.destination.zone === 'foundation' && hintMove.destination.pile === pileIndex) button.classList.add('hinted');
      if (hintMove && hintMove.source && hintMove.source.zone === 'foundation' && hintMove.source.pile === pileIndex) button.classList.add('hinted');
      button.addEventListener('click', event => {
        if (selected && !sameSource(selected, { zone: 'foundation', pile: pileIndex })) {
          if (E.canMoveToFoundation(state, selected, pileIndex)) {
            if (performMove(selected, { zone: 'foundation', pile: pileIndex })) return;
          } else if (!card) {
            const selCards = E.sourceCards(state, selected);
            const selCard = selCards && selCards[0];
            sfx('error');
            if (selCard && selCards.length === 1 && selCard.suit !== expectedSuit) {
              say(`Dieses Feld ist für ${E.SYMBOLS[expectedSuit]} ${suitName} – lege ${E.cardName(selCard)} auf ein ${E.SYMBOLS[selCard.suit]}-Feld.`);
            } else {
              say(`Auf das leere ${suitName}-Feld passt zuerst das ${suitName}-Ass.`);
            }
            return;
          }
        }
        chooseSource({ zone: 'foundation', pile: pileIndex }, event);
      });
      ui.foundations.appendChild(button);
    }
  }

  function renderWaste() {
    ui.waste.replaceChildren();
    ui.waste.className = `pile waste${state.waste.length ? '' : ' empty'}${selected && selected.zone === 'waste' ? ' selected' : ''}`;
    ui.waste.dataset.focusKey = 'waste';
    const visibleCount = Math.min(state.drawCount, state.waste.length, 3);
    const visible = state.waste.slice(-visibleCount);
    visible.forEach((card, index) => {
      const face = document.createElement('span');
      const preview = visible.length - index - 1;
      face.className = `waste-card${preview ? ` preview-${preview}` : ''}`;
      face.setAttribute('aria-hidden', 'true');
      GameCards.face(face, Object.assign(cardData(card), { id: preview ? null : card.id }));
      ui.waste.appendChild(face);
    });
    const top = state.waste[state.waste.length - 1];
    if (top) ui.waste.dataset.dragSource = 'waste'; else delete ui.waste.dataset.dragSource;
    ui.waste.disabled = !top || state.status !== 'playing';
    ui.waste.setAttribute('aria-label', top ? `Ablage, oben ${E.cardName(top)}. Aktivieren zum Spielen.` : 'Ablage ist leer');
    ui.waste.classList.toggle('hinted', !!(hintMove && hintMove.source && hintMove.source.zone === 'waste'));
  }

  function renderStock() {
    const hasStock = state.stock.length > 0;
    const recyclable = !hasStock && state.waste.length > 0;
    ui.stock.className = `pile stock${hasStock ? ' pc-card pc-back' : ' empty'}`;
    ui.stock.dataset.focusKey = 'stock';
    ui.stock.disabled = state.status !== 'playing' || (!hasStock && !recyclable);
    ui.stockCount.textContent = hasStock ? String(state.stock.length) : recyclable ? '↻' : '0';
    ui.stock.setAttribute('aria-label', hasStock
      ? `Talon mit ${state.stock.length} Karten. ${state.drawCount} Karte${state.drawCount === 1 ? '' : 'n'} ziehen.`
      : recyclable ? `Talon leer. Ablage mit ${state.waste.length} Karten umdrehen.` : 'Talon und Ablage leer');
    ui.stock.classList.toggle('hinted', !!(hintMove && hintMove.source && hintMove.source.zone === 'stock'));
  }

  let flipOverrides = null;
  let skipFlip = false;
  function render() {
    if (!state) return;
    if (skipFlip || !window.GameCards) { renderNow(); return; }
    const overrides = flipOverrides;
    flipOverrides = null;
    GameCards.flip(ui.table, renderNow, { overrides });
  }

  function renderNow() {
    if (!state) return;
    const active = document.activeElement;
    const activeKey = active && active.dataset ? active.dataset.focusKey : '';

    const fCount = E.foundationCount(state);
    const donePiles = E.completedFoundations(state);
    const trivialFinish = E.isTriviallyWon(state);

    ui.moves.textContent = String(state.moves);
    ui.score.textContent = String(state.score);
    updateClockDisplay();
    ui.foundationCount.textContent = `${fCount} / ${E.TOTAL_CARDS}`;
    if (ui.completedPiles) ui.completedPiles.textContent = `(${donePiles} / ${E.FOUNDATION_PILES})`;
    if (ui.hudBest) ui.hudBest.textContent = stats.bestScore > 0 ? stats.bestScore.toLocaleString('de-DE') : '–';
    ui.drawLabel.textContent = `Zieh ${state.drawCount}`;
    ui.dealCode.textContent = state.dealType === 'daily' ? `☀ ${dailyKeyForState(state).slice(5)}` : E.dealCode(state);
    ui.dealCode.title = `Deal-Code ${E.dealCode(state)}`;
    ui.drawMode.value = String(state.drawCount);
    ui.drawMode.disabled = state.moves > 0 || state.status !== 'playing';
    ui.undo.disabled = history.length === 0;
    ui.hint.disabled = state.status !== 'playing';
    ui.auto.disabled = state.status !== 'playing';
    ui.auto.textContent = trivialFinish ? '✨ Alle aufräumen' : '⤴ Sichere Züge';
    ui.auto.classList.toggle('primary', trivialFinish);
    ui.newGame.classList.toggle('primary', !trivialFinish);
    syncDeckButton();

    const geometry = tableauGeometry();
    renderStock();
    renderWaste();
    renderFoundations();
    renderTableau(geometry);

    const key = pendingFocusKey || activeKey;
    pendingFocusKey = '';
    if (key) document.querySelector(`[data-focus-key="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
  }

  function finishWin() {
    pauseClock();
    sfx('win');
    if (window.GameFX) window.GameFX.celebrate();
    if (!winRecorded) {
      const total = currentElapsedMs();
      stats.wins += 1;
      stats.bestScore = Math.max(stats.bestScore, state.score);
      if (stats.bestTimeMs == null || total < stats.bestTimeMs) stats.bestTimeMs = total;
      if (state.dealType === 'daily') {
        const dealDay = dailyKeyForState(state);
        if ((!stats.lastDailyWin || dealDay > stats.lastDailyWin) && stats.lastDailyWin !== dealDay) {
          stats.dailyStreak = stats.lastDailyWin === previousDayKey(dealDay) ? stats.dailyStreak + 1 : 1;
          stats.lastDailyWin = dealDay;
        }
      }
      winRecorded = true;
      saveStats();
      if (window.GameScores) {
        window.GameScores.record('doppel-solitaer', {
          score: state.score,
          timeSec: Math.floor(total / 1000),
          won: true,
          label: `Bestwert ${stats.bestScore.toLocaleString('de-DE')} · ${stats.wins} ${stats.wins === 1 ? 'Sieg' : 'Siege'}`
        });
      }
    }
    showResult();
    saveGame();
  }

  function showResult() {
    ui.resultText.textContent = `Alle 104 Karten gelöst in ${state.moves} Zügen, ${formatTime(currentElapsedMs())} und mit ${state.score} Punkten.`;
    ui.bestScore.textContent = String(stats.bestScore);
    if (ui.bestTime) ui.bestTime.textContent = stats.bestTimeMs != null ? formatTime(stats.bestTimeMs) : '–';
    ui.wins.textContent = String(stats.wins);
    ui.streak.textContent = String(stats.dailyStreak);
    ui.resultUndo.disabled = history.length === 0;
    ui.result.hidden = false;
  }

  function navigateCards(event, source) {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const col = source.col;
    const index = source.index;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const step = event.key === 'ArrowLeft' ? -1 : 1;
      for (let next = col + step; next >= 0 && next < E.TABLEAU_COLS; next += step) {
        const column = state.tableau[next];
        if (!column.length) {
          document.querySelector(`[data-focus-key="column-${next}"]`)?.focus();
          return;
        }
        let targetIndex = Math.min(index, column.length - 1);
        while (targetIndex >= 0 && !column[targetIndex].faceUp) targetIndex -= 1;
        if (targetIndex >= 0) { document.querySelector(`[data-focus-key="card-${column[targetIndex].id}"]`)?.focus(); return; }
      }
      return;
    }
    const column = state.tableau[col];
    const step = event.key === 'ArrowUp' ? -1 : 1;
    for (let next = index + step; next >= 0 && next < column.length; next += step) {
      if (column[next].faceUp) { document.querySelector(`[data-focus-key="card-${column[next].id}"]`)?.focus(); return; }
    }
  }

  function dragSourceFor(element) {
    const kind = element.dataset.dragSource;
    if (kind === 'tableau') return { zone: 'tableau', col: Number(element.dataset.col), index: Number(element.dataset.index) };
    if (kind === 'waste') return { zone: 'waste' };
    if (kind === 'foundation') return { zone: 'foundation', pile: Number(element.dataset.pile) };
    return null;
  }

  function dropDestination(target) {
    if (target.dataset.dropTableau != null) return { zone: 'tableau', col: Number(target.dataset.dropTableau) };
    if (target.dataset.dropFoundation != null) return { zone: 'foundation', pile: Number(target.dataset.dropFoundation) };
    return null;
  }

  if (window.GameCards) {
    dragController = GameCards.makeDraggable({
      root: ui.table,
      threshold: 9,
      cardSelector: '[data-drag-source]',
      targetSelector: '[data-drop-tableau], [data-drop-foundation]',
      start(element) {
        if (!state || state.status !== 'playing') return null;
        const source = dragSourceFor(element);
        return source && E.sourceCards(state, source) ? source : null;
      },
      cards(source) { return (E.sourceCards(state, source) || []).map(cardData); },
      sourceElements(source) {
        const cards = E.sourceCards(state, source) || [];
        if (source.zone === 'waste') return [ui.waste.querySelector('.waste-card:last-child') || ui.waste];
        if (source.zone === 'foundation') return [document.querySelector(`[data-focus-key="foundation-${source.pile}"]`)].filter(Boolean);
        return cards.map(card => ui.tableau.querySelector(`[data-card-id="${card.id}"]`)).filter(Boolean);
      },
      canDrop(source, target) {
        const destination = dropDestination(target);
        if (!destination) return false;
        if (destination.zone === 'tableau') return !(source.zone === 'tableau' && source.col === destination.col) && E.canMoveToTableau(state, source, destination.col);
        return E.canMoveToFoundation(state, source, destination.pile);
      },
      fallbackTarget(_source, x, y, cardRect, legalTargets) {
        const fGroup = ui.foundations && ui.foundations.closest('.foundation-group');
        const box = (fGroup || ui.foundations)?.getBoundingClientRect();
        if (!box || !legalTargets || !legalTargets.length) return null;
        const pad = 24;
        const cx = cardRect ? (cardRect.left + cardRect.right) / 2 : x;
        const cy = cardRect ? (cardRect.top + cardRect.bottom) / 2 : y;
        const nearBox = cx >= box.left - pad && cx <= box.right + pad && cy >= box.top - pad && cy <= box.bottom + pad;
        const overlapsBox = cardRect && cardRect.right >= box.left - pad && cardRect.left <= box.right + pad && cardRect.bottom >= box.top - pad && cardRect.top <= box.bottom + pad;
        if (!nearBox && !overlapsBox) return null;
        const legalFnds = legalTargets.filter(el => el.dataset && el.dataset.dropFoundation != null);
        if (!legalFnds.length) return null;
        legalFnds.sort((a, b) => {
          const ra = a.getBoundingClientRect();
          const rb = b.getBoundingClientRect();
          const da = Math.hypot(cx - (ra.left + ra.right) / 2, cy - (ra.top + ra.bottom) / 2);
          const db = Math.hypot(cx - (rb.left + rb.right) / 2, cy - (rb.top + rb.bottom) / 2);
          return da - db;
        });
        return legalFnds[0];
      },
      onStart(source) {
        if (selected && !sameSource(selected, source)) {
          selected = null;
          ui.table.querySelectorAll('.selected, .legal-target').forEach(el => el.classList.remove('selected', 'legal-target'));
        }
      },
      drop(source, target, ghostRects) {
        const destination = dropDestination(target);
        if (!destination) return false;
        flipOverrides = ghostRects;
        const ok = performMove(source, destination);
        flipOverrides = null;
        return ok;
      },
      cancel(_source, hadTarget) { if (!hadTarget) say('Karte wieder zurückgelegt.'); },
      onEnd() {
        if (pendingResize) {
          pendingResize = false;
          window.requestAnimationFrame(renderNow);
        }
      }
    });
  }

  ui.stock.addEventListener('click', drawFromStock);
  ui.waste.addEventListener('click', event => chooseSource({ zone: 'waste' }, event));
  ui.waste.addEventListener('contextmenu', event => quickMoveFromContext({ zone: 'waste' }, event));
  ui.foundations.addEventListener('click', event => {
    if (event.target !== ui.foundations || !selected || state.status !== 'playing') return;
    const pile = E.findFoundationPileForSource(state, selected);
    if (pile !== -1) performMove(selected, { zone: 'foundation', pile });
  });
  ui.oneClick.addEventListener('click', () => setOneClickMode(!oneClickMode, true));
  if (ui.deckColors) ui.deckColors.addEventListener('click', () => toggleDeckColors(true));
  ui.undo.addEventListener('click', undo);
  ui.hint.addEventListener('click', showHint);
  ui.auto.addEventListener('click', runAutoFoundation);
  ui.restart.addEventListener('click', () => requestAction({ kind: 'restart', drawCount: state.drawCount }));
  ui.newGame.addEventListener('click', () => requestAction({ kind: 'random', drawCount: ui.drawMode.value }));
  ui.daily.addEventListener('click', () => requestAction({ kind: 'daily', drawCount: ui.drawMode.value }));
  ui.drawMode.addEventListener('change', () => {
    const drawCount = E.normalizeDrawCount(ui.drawMode.value);
    storeDrawPreference(drawCount);
    startGame({ seed: state.seed, dealType: state.dealType, drawCount });
    say(`Partie mit Zieh-${drawCount}-Regel neu ausgeteilt.`);
  });

  function closeConfirm() {
    pendingAction = null;
    ui.confirm.hidden = true;
    resumeClock();
    if (confirmReturnFocus && confirmReturnFocus.isConnected) confirmReturnFocus.focus({ preventScroll: true });
    confirmReturnFocus = null;
  }

  ui.confirmCancel.addEventListener('click', closeConfirm);
  ui.confirmOk.addEventListener('click', () => {
    const action = pendingAction;
    pendingAction = null;
    confirmReturnFocus = null;
    ui.confirm.hidden = true;
    if (action) executeAction(action);
  });
  ui.resultNew.addEventListener('click', () => executeAction({ kind: 'random', drawCount: state.drawCount }));
  ui.resultDaily.addEventListener('click', () => executeAction({ kind: 'daily', drawCount: state.drawCount }));
  ui.resultUndo.addEventListener('click', undo);

  function scheduleResizeRender(force) {
    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 800;
    const fs = document.documentElement.dataset.gameFullscreen || '';
    const isTouch = window.GameShell ? window.GameShell.isTouchMode() : !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    // Adressleisten-Blenden auf Mobil-/Tablet-Browsern (nur geringe Höhenänderung bei gleicher Breite)
    // dürfen weder Karten neu skalieren noch das Tableau unter dem Finger neu aufbauen.
    if (!force && isTouch && lastLayout.vw > 0 && Math.abs(vw - lastLayout.vw) <= 2 && fs === lastLayout.fs && Math.abs(vh - lastLayout.vh) <= 180) {
      return;
    }
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (dragController && dragController.isActive()) {
        pendingResize = true;
        return;
      }
      renderNow();
    }, 100);
  }

  window.addEventListener('resize', () => scheduleResizeRender(false));
  window.addEventListener('orientationchange', () => {
    lastLayout = { vw: 0, vh: 0, fs: '' };
    scheduleResizeRender(true);
  });
  window.addEventListener('game:fullscreenchange', () => {
    lastLayout = { vw: 0, vh: 0, fs: '' };
    scheduleResizeRender(true);
  });
  window.addEventListener('gamecards:deckchange', syncDeckButton);
  window.addEventListener('storage', event => {
    if (event.key === 'browser-games-deck') syncDeckButton();
  });
  window.addEventListener('blur', () => {
    windowFocused = false;
    pauseClock();
    saveGame();
  });
  window.addEventListener('focus', () => {
    windowFocused = true;
    resumeClock();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || document.visibilityState === 'hidden') {
      pauseClock();
      saveGame();
    } else {
      windowFocused = typeof document.hasFocus === 'function' ? document.hasFocus() : true;
      if (windowFocused) resumeClock();
      render();
    }
  });
  document.addEventListener('freeze', () => {
    windowFocused = false;
    pauseClock();
    saveGame();
  });
  document.addEventListener('resume', () => {
    windowFocused = typeof document.hasFocus === 'function' ? document.hasFocus() : true;
    resumeClock();
  });
  window.addEventListener('pagehide', () => {
    windowFocused = false;
    pauseClock();
    saveGame();
  });
  window.addEventListener('beforeunload', () => {
    windowFocused = false;
    pauseClock();
    saveGame();
  });
  window.addEventListener('pageshow', () => {
    windowFocused = typeof document.hasFocus === 'function' ? document.hasFocus() : true;
    resumeClock();
  });
  document.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('a.back, a.back-link')) {
      windowFocused = false;
      pauseClock();
      saveGame();
    }
  }, true);
  document.addEventListener('pointerdown', event => {
    if (event.target instanceof Element && event.target.closest('a.back, a.back-link')) return;
    if (!document.hidden && ui.confirm.hidden && ui.result.hidden && state && state.status === 'playing') {
      windowFocused = true;
      resumeClock();
    }
  }, { capture: true, passive: true });

  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (!(event.target instanceof Element && event.target.closest('a.back, a.back-link')) &&
        !document.hidden && ui.confirm.hidden && ui.result.hidden && state && state.status === 'playing') {
      windowFocused = true;
      resumeClock();
    }
    const key = event.key.toLowerCase();
    if (!ui.confirm.hidden || !ui.result.hidden) {
      if (key === 'escape' && !ui.confirm.hidden) { event.preventDefault(); closeConfirm(); }
      return;
    }
    if (event.target instanceof Element && event.target.matches('input, select, textarea')) return;
    if (key === 'escape') {
      if (selected) { selected = null; render(); say('Auswahl aufgehoben.'); }
      return;
    }
    if (key === 'u') { event.preventDefault(); undo(); }
    else if (key === 'h') { event.preventDefault(); showHint(); }
    else if (key === 'a') { event.preventDefault(); runAutoFoundation(); }
    else if (key === 'e') { event.preventDefault(); setOneClickMode(!oneClickMode, true); }
    else if (key === 'f') { event.preventDefault(); toggleDeckColors(true); }
    else if (key === 'r') { event.preventDefault(); requestAction({ kind: 'restart', drawCount: state.drawCount }); }
    else if (key === 'n') { event.preventDefault(); requestAction({ kind: 'random', drawCount: state.drawCount }); }
    else if (key === 'd') { event.preventDefault(); drawFromStock(); }
  });

  window.setInterval(() => {
    if (state && state.status === 'playing') {
      syncClock();
      updateClockDisplay();
    }
  }, 250);

  window.DoppelSolitaer = {
    getState: () => ({
      ...E.clone(state),
      ended: state.status === 'won',
      selected: selected ? { ...selected } : null,
      oneClickMode,
      clockRunning: runningSince != null,
      elapsedMs: currentElapsedMs(),
      historyLength: history.length
    }),
    newGame: options => startGame(typeof options === 'object' && options ? options : { seed: randomSeed(), drawCount: preferredDrawCount(), dealType: 'random' }),
    restart: () => startGame({ seed: state.seed, drawCount: state.drawCount, dealType: state.dealType }),
    setOneClick: enabled => setOneClickMode(enabled, false),
    hint: () => E.findHint(state),
    engine: E
  };

  setOneClickMode(oneClickMode, false);
  syncDeckButton();
  if (window.GameScores && stats.wins > 0) {
    window.GameScores.sync('doppel-solitaer', {
      score: stats.bestScore,
      timeSec: stats.bestTimeMs != null ? Math.floor(stats.bestTimeMs / 1000) : undefined,
      label: `Bestwert ${stats.bestScore.toLocaleString('de-DE')} · ${stats.wins} ${stats.wins === 1 ? 'Sieg' : 'Siege'}`
    });
  }
  if (!loadGame()) startGame({ seed: randomSeed(), drawCount: preferredDrawCount(), dealType: 'random' });
})();
