/* Doppel-Solitär – DOM-freie Doppel-Klondike-Engine (UMD)
 * Zwei komplette Kartendecks (104 Karten), 9 Tableau-Spalten, 8 Fundamente,
 * deterministische Deals, Zieh-1/3, Direktzug, Hinweise und sichere Auto-Züge.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.DoppelSolitaerEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const SUITS = Object.freeze(['S', 'H', 'D', 'C']);
  const RED = new Set(['H', 'D']);
  const SYMBOLS = Object.freeze({ S: '♠', H: '♥', D: '♦', C: '♣' });
  const SUIT_NAMES = Object.freeze({ S: 'Pik', H: 'Herz', D: 'Karo', C: 'Kreuz' });
  const RANK_NAMES = Object.freeze(['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'B', 'D', 'K']);
  const TABLEAU_COLS = 9;
  const FOUNDATION_PILES = 8;
  const FOUNDATION_SUITS = Object.freeze(['S', 'H', 'D', 'C', 'S', 'H', 'D', 'C']);
  const TOTAL_CARDS = 104;

  function foundationSuit(pileIndex) {
    return Number.isInteger(pileIndex) && pileIndex >= 0 && pileIndex < FOUNDATION_PILES
      ? FOUNDATION_SUITS[pileIndex]
      : null;
  }

  function hashSeed(value) {
    const text = String(value == null ? '' : value);
    let hash = 2166136261;
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    hash += hash << 13; hash ^= hash >>> 7;
    hash += hash << 3; hash ^= hash >>> 17;
    hash += hash << 5;
    return hash >>> 0 || 0x9e3779b9;
  }

  function createPrng(seed) {
    let value = hashSeed(seed);
    return function random() {
      value += 0x6d2b79f5;
      let t = value;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function makeDeck(seed) {
    const deck = [];
    let id = 0;
    for (let copy = 0; copy < 2; copy += 1) {
      for (const suit of SUITS) {
        for (let rank = 1; rank <= 13; rank += 1) {
          deck.push({ id: id++, suit, rank, faceUp: false });
        }
      }
    }
    const random = createPrng(seed);
    for (let i = deck.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }

  function normalizeDrawCount(value) {
    return Number(value) === 3 ? 3 : 1;
  }

  function createState(options) {
    const opts = options || {};
    const seed = String(opts.seed == null ? '1' : opts.seed);
    const deck = makeDeck(seed);
    const tableau = Array.from({ length: TABLEAU_COLS }, () => []);
    let cursor = 0;
    for (let col = 0; col < TABLEAU_COLS; col += 1) {
      for (let row = 0; row <= col; row += 1) {
        const card = deck[cursor++];
        card.faceUp = row === col;
        tableau[col].push(card);
      }
    }
    return {
      version: 1,
      seed,
      dealType: opts.dealType === 'daily' ? 'daily' : 'random',
      drawCount: normalizeDrawCount(opts.drawCount),
      tableau,
      stock: deck.slice(cursor),
      waste: [],
      foundations: Array.from({ length: FOUNDATION_PILES }, () => []),
      moves: 0,
      score: 0,
      passes: 0,
      status: 'playing'
    };
  }

  function cardColor(card) {
    return card && RED.has(card.suit) ? 'red' : 'black';
  }

  function isValidSequence(cards) {
    if (!Array.isArray(cards) || cards.length === 0 || !cards[0].faceUp) return false;
    for (let i = 1; i < cards.length; i += 1) {
      if (!cards[i].faceUp) return false;
      if (cards[i - 1].rank !== cards[i].rank + 1) return false;
      if (cardColor(cards[i - 1]) === cardColor(cards[i])) return false;
    }
    return true;
  }

  function sourceCards(state, source) {
    if (!state || !source) return null;
    if (source.zone === 'tableau') {
      const column = state.tableau[source.col];
      if (!column || !Number.isInteger(source.index) || source.index < 0 || source.index >= column.length) return null;
      const cards = column.slice(source.index);
      return isValidSequence(cards) ? cards : null;
    }
    if (source.zone === 'waste') {
      return state.waste.length ? [state.waste[state.waste.length - 1]] : null;
    }
    if (source.zone === 'foundation' && Number.isInteger(source.pile) && source.pile >= 0 && source.pile < FOUNDATION_PILES) {
      const pile = state.foundations[source.pile];
      return pile && pile.length ? [pile[pile.length - 1]] : null;
    }
    return null;
  }

  function canMoveToTableau(state, source, columnIndex) {
    const cards = sourceCards(state, source);
    const destination = state && state.tableau[columnIndex];
    if (!cards || !destination || (source.zone === 'tableau' && source.col === columnIndex)) return false;
    const target = destination[destination.length - 1];
    if (!target) return cards[0].rank === 13;
    return target.faceUp && target.rank === cards[0].rank + 1 && cardColor(target) !== cardColor(cards[0]);
  }

  function canCardGoToFoundationPile(state, card, pileIndex) {
    const expected = foundationSuit(pileIndex);
    if (!state || !card || !expected || card.suit !== expected) return false;
    const pile = state.foundations[pileIndex];
    if (!pile) return false;
    if (pile.length === 0) return card.rank === 1;
    return pile[0].suit === expected && card.rank === pile.length + 1;
  }

  function canMoveToFoundation(state, source, pileIndex) {
    if (!source || source.zone === 'foundation') return false;
    const cards = sourceCards(state, source);
    if (!cards || cards.length !== 1) return false;
    return canCardGoToFoundationPile(state, cards[0], pileIndex);
  }

  function findFoundationPile(state, card) {
    if (!state || !card) return -1;
    for (let pile = 0; pile < FOUNDATION_PILES; pile += 1) {
      if (canCardGoToFoundationPile(state, card, pile)) return pile;
    }
    return -1;
  }

  function findFoundationPileForSource(state, source) {
    if (!source || source.zone === 'foundation') return -1;
    const cards = sourceCards(state, source);
    if (!cards || cards.length !== 1) return -1;
    return findFoundationPile(state, cards[0]);
  }

  function suitFoundationLengths(state, suit) {
    const lengths = [];
    for (let i = 0; i < FOUNDATION_PILES; i += 1) {
      const pile = state.foundations[i];
      if (pile.length && pile[0].suit === suit) lengths.push(pile.length);
    }
    while (lengths.length < 2) lengths.push(0);
    return lengths;
  }

  function isSafeFoundationCard(state, card) {
    if (!card || findFoundationPile(state, card) === -1) return false;
    if (card.rank <= 2) return true;
    const oppositeSuits = SUITS.filter(suit => RED.has(suit) !== RED.has(card.suit));
    for (const oppSuit of oppositeSuits) {
      const lengths = suitFoundationLengths(state, oppSuit);
      if (lengths.some(len => len < card.rank - 1)) return false;
    }
    return true;
  }

  function cardSource(state, cardId) {
    for (let col = 0; col < TABLEAU_COLS; col += 1) {
      const index = state.tableau[col].findIndex(card => card.id === cardId);
      if (index !== -1) return { zone: 'tableau', col, index };
    }
    if (state.waste.length && state.waste[state.waste.length - 1].id === cardId) return { zone: 'waste' };
    for (let pile = 0; pile < FOUNDATION_PILES; pile += 1) {
      const stack = state.foundations[pile];
      if (stack.length && stack[stack.length - 1].id === cardId) return { zone: 'foundation', pile };
    }
    return null;
  }

  function detach(state, source) {
    if (source.zone === 'tableau') {
      const column = state.tableau[source.col];
      const cards = column.splice(source.index);
      let revealed = false;
      if (column.length && !column[column.length - 1].faceUp) {
        column[column.length - 1].faceUp = true;
        revealed = true;
      }
      return { cards, revealed, leftCompletedFoundation: false };
    }
    if (source.zone === 'waste') {
      return { cards: [state.waste.pop()], revealed: false, leftCompletedFoundation: false };
    }
    const pile = state.foundations[source.pile];
    const wasComplete = pile.length === 13;
    return { cards: [pile.pop()], revealed: false, leftCompletedFoundation: wasComplete };
  }

  function foundationCount(state) {
    return state.foundations.reduce((sum, pile) => sum + pile.length, 0);
  }

  function completedFoundations(state) {
    return state.foundations.filter(pile => pile.length === 13).length;
  }

  function updateWin(state) {
    if (foundationCount(state) === TOTAL_CARDS) state.status = 'won';
  }

  function move(state, source, destination) {
    if (!state || state.status !== 'playing') return { ok: false, reason: 'ended' };
    const cards = sourceCards(state, source);
    if (!cards) return { ok: false, reason: 'source' };
    let legal = false;
    if (destination && destination.zone === 'tableau') legal = canMoveToTableau(state, source, destination.col);
    else if (destination && destination.zone === 'foundation') legal = canMoveToFoundation(state, source, destination.pile);
    if (!legal) return { ok: false, reason: 'destination' };

    const detached = detach(state, source);
    let completedPile = false;
    if (destination.zone === 'tableau') {
      state.tableau[destination.col].push(...detached.cards);
    } else {
      state.foundations[destination.pile].push(detached.cards[0]);
      completedPile = state.foundations[destination.pile].length === 13;
    }

    let delta = detached.revealed ? 5 : 0;
    if (destination.zone === 'foundation') delta += completedPile ? 35 : 10;
    if (source.zone === 'waste' && destination.zone === 'tableau') delta += 5;
    if (source.zone === 'foundation') delta -= detached.leftCompletedFoundation ? 35 : 10;
    state.score = Math.max(0, state.score + delta);
    state.moves += 1;
    updateWin(state);
    return {
      ok: true,
      cards: detached.cards.length,
      revealed: detached.revealed,
      completedPile,
      scoreDelta: delta,
      won: state.status === 'won'
    };
  }

  function draw(state) {
    if (!state || state.status !== 'playing') return { ok: false, reason: 'ended' };
    if (state.stock.length) {
      const count = Math.min(state.drawCount, state.stock.length);
      for (let i = 0; i < count; i += 1) {
        const card = state.stock.pop();
        card.faceUp = true;
        state.waste.push(card);
      }
      state.moves += 1;
      return { ok: true, kind: 'draw', count };
    }
    if (state.waste.length) {
      state.stock = state.waste.reverse();
      state.stock.forEach(card => { card.faceUp = false; });
      state.waste = [];
      state.passes += 1;
      state.moves += 1;
      state.score = Math.max(0, state.score - (state.drawCount === 3 ? 5 : 20));
      return { ok: true, kind: 'recycle', count: state.stock.length };
    }
    return { ok: false, reason: 'empty' };
  }

  function topTableauSources(state) {
    const out = [];
    for (let col = 0; col < TABLEAU_COLS; col += 1) {
      const column = state.tableau[col];
      for (let index = 0; index < column.length; index += 1) {
        if (isValidSequence(column.slice(index))) out.push({ zone: 'tableau', col, index });
      }
    }
    return out;
  }

  function legalMoves(state, options) {
    const opts = options || {};
    const sources = topTableauSources(state);
    if (state.waste.length) sources.push({ zone: 'waste' });
    if (opts.includeFoundationBack) {
      for (let pile = 0; pile < FOUNDATION_PILES; pile += 1) {
        if (state.foundations[pile].length) sources.push({ zone: 'foundation', pile });
      }
    }
    const moves = [];
    for (const source of sources) {
      const cards = sourceCards(state, source);
      if (!cards) continue;
      for (let col = 0; col < TABLEAU_COLS; col += 1) {
        if (canMoveToTableau(state, source, col)) {
          const srcCol = source.zone === 'tableau' ? state.tableau[source.col] : null;
          const reveals = !!(srcCol && source.index > 0 && !srcCol[source.index - 1].faceUp);
          const clearsColumn = !!(srcCol && source.index === 0 && state.tableau[col].length > 0);
          const exposesFoundation = !!(
            srcCol && source.index > 0 && srcCol[source.index - 1].faceUp &&
            findFoundationPile(state, srcCol[source.index - 1]) !== -1
          );
          moves.push({
            source: { ...source },
            destination: { zone: 'tableau', col },
            cardId: cards[0].id,
            reveals,
            clearsColumn,
            exposesFoundation,
            kind: 'tableau'
          });
        }
      }
      if (cards.length === 1 && source.zone !== 'foundation') {
        const pile = findFoundationPileForSource(state, source);
        if (pile !== -1) {
          moves.push({
            source: { ...source },
            destination: { zone: 'foundation', pile },
            cardId: cards[0].id,
            safe: isSafeFoundationCard(state, cards[0]),
            kind: 'foundation'
          });
        }
      }
    }
    return moves;
  }

  function findBestMoveForSource(state, source) {
    if (!state || state.status !== 'playing' || !source) return null;
    const cards = sourceCards(state, source);
    if (!cards) return null;

    if (source.zone !== 'foundation' && cards.length === 1) {
      const pile = findFoundationPileForSource(state, source);
      if (pile !== -1) return { zone: 'foundation', pile };
    }

    const candidates = [];
    for (let col = 0; col < TABLEAU_COLS; col += 1) {
      if (!canMoveToTableau(state, source, col)) continue;
      const destCol = state.tableau[col];
      // Einen König nicht sinnlos von einer bereits leeren Basis in eine andere leere Spalte schieben.
      if (source.zone === 'tableau' && source.index === 0 && destCol.length === 0) continue;
      let weight = destCol.length > 0 ? 100 : 20;
      if (destCol.length > 0) {
        const downCount = destCol.filter(c => !c.faceUp).length;
        weight += Math.max(0, 12 - downCount);
      }
      candidates.push({ col, weight });
    }
    if (!candidates.length) return null;
    candidates.sort((a, b) => b.weight - a.weight || a.col - b.col);
    return { zone: 'tableau', col: candidates[0].col };
  }

  function isTriviallyWon(state) {
    if (!state || state.status !== 'playing' || state.stock.length > 0 || state.waste.length > 1) return false;
    return state.tableau.every(col => col.every(card => card.faceUp));
  }

  function isProductiveHintMove(state, moveInfo) {
    if (moveInfo.kind === 'foundation') return true;
    if (moveInfo.reveals) return true;
    if (moveInfo.source.zone === 'waste') return true;
    if (moveInfo.source.zone === 'tableau') {
      const col = state.tableau[moveInfo.source.col];
      const destCol = state.tableau[moveInfo.destination.col];
      if (moveInfo.source.index === 0 && destCol.length === 0) return false;
      if (moveInfo.source.index > 0 && col[moveInfo.source.index - 1].faceUp && destCol.length > 0) {
        return !!moveInfo.exposesFoundation;
      }
    }
    return true;
  }

  function reachableStockWasteCards(state) {
    // Ermittelt alle Karten, die durch Weiterziehen und einmaliges Umdrehen im aktuellen Zyklus oben auf der Ablage landen.
    const simStock = state.stock.slice();
    const simWaste = state.waste.slice();
    const seen = new Set();
    const reachable = [];
    const maxSteps = Math.ceil((simStock.length + simWaste.length) / state.drawCount) + 3;
    let recycles = 0;
    for (let step = 0; step < maxSteps; step += 1) {
      if (simStock.length) {
        const count = Math.min(state.drawCount, simStock.length);
        for (let i = 0; i < count; i += 1) simWaste.push(simStock.pop());
        const top = simWaste[simWaste.length - 1];
        if (top && !seen.has(top.id)) {
          seen.add(top.id);
          reachable.push(top);
        }
      } else if (simWaste.length && recycles < 1) {
        recycles += 1;
        while (simWaste.length) simStock.push(simWaste.pop());
      } else {
        break;
      }
    }
    return reachable;
  }

  function hasPlayableStockCard(state) {
    const cards = reachableStockWasteCards(state);
    for (const card of cards) {
      if (findFoundationPile(state, card) !== -1) return true;
      for (let col = 0; col < TABLEAU_COLS; col += 1) {
        const dest = state.tableau[col];
        const target = dest[dest.length - 1];
        if (!target) {
          if (card.rank === 13) return true;
        } else if (target.faceUp && target.rank === card.rank + 1 && cardColor(target) !== cardColor(card)) {
          return true;
        }
      }
    }
    return false;
  }

  function findHint(state) {
    const allMoves = legalMoves(state);
    const moves = allMoves.filter(m => isProductiveHintMove(state, m));
    const priorities = [
      moveInfo => moveInfo.reveals,
      moveInfo => moveInfo.kind === 'foundation' && moveInfo.safe,
      moveInfo => moveInfo.source.zone === 'waste' && moveInfo.kind === 'tableau',
      moveInfo => moveInfo.exposesFoundation,
      moveInfo => moveInfo.clearsColumn,
      moveInfo => moveInfo.kind === 'tableau',
      moveInfo => moveInfo.kind === 'foundation'
    ];
    for (const predicate of priorities) {
      const found = moves.find(predicate);
      if (found) return found;
    }
    const playableInCycle = hasPlayableStockCard(state);
    if (state.stock.length) return { kind: 'draw', source: { zone: 'stock' }, destination: { zone: 'waste' }, stuck: !playableInCycle };
    if (state.waste.length) return { kind: 'recycle', source: { zone: 'stock' }, destination: { zone: 'stock' }, stuck: !playableInCycle };
    return null;
  }

  function autoFoundation(state) {
    if (!state || state.status !== 'playing') return { moved: 0, won: false, completedPiles: 0 };
    let moved = 0;
    let completedPiles = 0;
    while (true) {
      const allOpen = isTriviallyWon(state);
      let candidate = null;
      for (let col = 0; col < TABLEAU_COLS && !candidate; col += 1) {
        const column = state.tableau[col];
        const card = column[column.length - 1];
        if (!card) continue;
        const source = { zone: 'tableau', col, index: column.length - 1 };
        const pile = findFoundationPileForSource(state, source);
        if (pile !== -1 && (allOpen || isSafeFoundationCard(state, card))) {
          candidate = { source, pile };
        }
      }
      if (!candidate && state.waste.length) {
        const card = state.waste[state.waste.length - 1];
        const source = { zone: 'waste' };
        const pile = findFoundationPileForSource(state, source);
        if (pile !== -1 && (allOpen || isSafeFoundationCard(state, card))) {
          candidate = { source, pile };
        }
      }
      if (!candidate) break;
      const result = move(state, candidate.source, { zone: 'foundation', pile: candidate.pile });
      if (!result.ok) break;
      moved += 1;
      if (result.completedPile) completedPiles += 1;
      if (state.status === 'won') break;
    }
    return { moved, won: state.status === 'won', completedPiles };
  }

  function dealCode(state) {
    return hashSeed(state.seed).toString(36).toUpperCase().padStart(7, '0').slice(-7);
  }

  function dailySeed(dateValue) {
    const date = dateValue instanceof Date ? dateValue : new Date(dateValue || Date.now());
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `daily-${year}-${month}-${day}`;
  }

  function validateState(value) {
    if (!value || value.version !== 1 || !Array.isArray(value.tableau) || value.tableau.length !== TABLEAU_COLS) return false;
    if (!Array.isArray(value.stock) || !Array.isArray(value.waste) || !Array.isArray(value.foundations) || value.foundations.length !== FOUNDATION_PILES) return false;
    if (![1, 3].includes(value.drawCount) || !['playing', 'won'].includes(value.status)) return false;

    const cards = [];
    value.tableau.forEach(column => { if (Array.isArray(column)) cards.push(...column); });
    cards.push(...value.stock, ...value.waste);

    const foundationSuitCounts = { S: 0, H: 0, D: 0, C: 0 };
    for (let p = 0; p < FOUNDATION_PILES; p += 1) {
      const pile = value.foundations[p];
      if (!Array.isArray(pile) || pile.length > 13) return false;
      cards.push(...pile);
      if (pile.length) {
        const suit = pile[0] && pile[0].suit;
        if (!SUITS.includes(suit) || suit !== FOUNDATION_SUITS[p]) return false;
        foundationSuitCounts[suit] += 1;
        if (foundationSuitCounts[suit] > 2) return false;
        for (let i = 0; i < pile.length; i += 1) {
          if (!pile[i] || pile[i].suit !== suit || pile[i].rank !== i + 1 || !pile[i].faceUp) return false;
        }
      }
    }

    if (cards.length !== TOTAL_CARDS || new Set(cards.map(card => card && card.id)).size !== TOTAL_CARDS) return false;
    const pairCounts = new Map();
    for (const card of cards) {
      if (!card || !Number.isInteger(card.id) || card.id < 0 || card.id >= TOTAL_CARDS) return false;
      if (!SUITS.includes(card.suit) || !Number.isInteger(card.rank) || card.rank < 1 || card.rank > 13 || typeof card.faceUp !== 'boolean') return false;
      const key = `${card.suit}-${card.rank}`;
      pairCounts.set(key, (pairCounts.get(key) || 0) + 1);
    }
    if (pairCounts.size !== 52) return false;
    for (const count of pairCounts.values()) {
      if (count !== 2) return false;
    }

    for (const column of value.tableau) {
      if (!Array.isArray(column)) return false;
      let sawFaceUp = false;
      for (const card of column) {
        if (card.faceUp) sawFaceUp = true;
        else if (sawFaceUp) return false;
      }
    }
    if (!value.stock.every(card => !card.faceUp) || !value.waste.every(card => card.faceUp)) return false;
    if (!Number.isFinite(value.moves) || value.moves < 0 || !Number.isFinite(value.score) || value.score < 0) return false;
    return foundationCount(value) === TOTAL_CARDS ? value.status === 'won' : value.status === 'playing';
  }

  function normalizeLegacyFoundations(state) {
    if (!state || !Array.isArray(state.foundations) || state.foundations.length !== FOUNDATION_PILES) return state;
    const bySuit = { S: [], H: [], D: [], C: [] };
    for (let p = 0; p < FOUNDATION_PILES; p += 1) {
      const pile = state.foundations[p];
      if (!Array.isArray(pile) || pile.length === 0) continue;
      const suit = pile[0] && pile[0].suit;
      if (!bySuit[suit]) return state;
      bySuit[suit].push({ pile, wasIndex: p });
    }
    const next = Array.from({ length: FOUNDATION_PILES }, () => []);
    for (const suit of SUITS) {
      const entries = bySuit[suit];
      if (entries.length > 2) return state;
      const base = SUITS.indexOf(suit);
      const slots = [base, base + 4];
      const used = new Set();
      for (const entry of entries) {
        if (slots.includes(entry.wasIndex) && !next[entry.wasIndex].length) {
          next[entry.wasIndex] = entry.pile;
          used.add(entry);
        }
      }
      for (const entry of entries) {
        if (used.has(entry)) continue;
        const target = slots.find(slot => next[slot].length === 0);
        if (target == null) return state;
        next[target] = entry.pile;
      }
    }
    state.foundations = next;
    return state;
  }

  function cardName(card) {
    return card ? `${RANK_NAMES[card.rank]} ${SUIT_NAMES[card.suit]}` : '';
  }

  return Object.freeze({
    SUITS, RED, SYMBOLS, SUIT_NAMES, RANK_NAMES,
    TABLEAU_COLS, FOUNDATION_PILES, FOUNDATION_SUITS, TOTAL_CARDS,
    hashSeed, createPrng, clone, makeDeck, createState, normalizeDrawCount,
    foundationSuit, normalizeLegacyFoundations,
    cardColor, cardName, cardSource, sourceCards, isValidSequence,
    canMoveToTableau, canCardGoToFoundationPile, canMoveToFoundation,
    findFoundationPile, findFoundationPileForSource, suitFoundationLengths,
    isSafeFoundationCard, findBestMoveForSource, isTriviallyWon,
    hasPlayableStockCard, move, draw, legalMoves, findHint, autoFoundation,
    foundationCount, completedFoundations, dealCode, dailySeed, validateState
  });
});
