(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.JewelsLogic = factory();
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  var GEM_TYPES = Object.freeze(['jade', 'amber', 'ruby', 'sapphire', 'amethyst', 'pearl']);
  var SPECIALS = Object.freeze(['row', 'column', 'bomb', 'prism']);
  var BOOSTERS = Object.freeze(['hammer', 'cross', 'color']);
  var CONFIG = Object.freeze({ rows: 8, cols: 8, colorCount: 6, moves: 24, target: 9000, pandaCharge: 5, boosterMax: 3 });
  var FROST_MAX = 2;
  var MOVE_BONUS_POINTS = 350;

  var CHAPTERS = Object.freeze([
    Object.freeze({ id: 1, name: 'Bambustor', icon: '🎋', subtitle: 'Der Eingang zum Schatzgarten' }),
    Object.freeze({ id: 2, name: 'Laternenpfad', icon: '🏮', subtitle: 'Goldener Schein zwischen Kristallen' }),
    Object.freeze({ id: 3, name: 'Nebelbrücke', icon: '🌉', subtitle: 'Frostige Felder und tiefe Kaskaden' }),
    Object.freeze({ id: 4, name: 'Mondpagode', icon: '🏯', subtitle: 'Die geheimen Kammern des Pandas' }),
    Object.freeze({ id: 5, name: 'Meistergarten', icon: '👑', subtitle: 'Endlose Herausforderungen für Großmeister' })
  ]);

  var FROST_PATTERNS = Object.freeze({
    center12: Object.freeze([
      '........',
      '........',
      '...11...',
      '..1111..',
      '..1111..',
      '...11...',
      '........',
      '........'
    ]),
    diamond16: Object.freeze([
      '........',
      '........',
      '..1111..',
      '..1111..',
      '..1111..',
      '..1111..',
      '........',
      '........'
    ]),
    cross20: Object.freeze([
      '........',
      '........',
      '...11...',
      '.112211.',
      '.112211.',
      '...11...',
      '........',
      '........'
    ]),
    frame20: Object.freeze([
      '........',
      '.111111.',
      '.1....1.',
      '.1....1.',
      '.1....1.',
      '.1....1.',
      '.111111.',
      '........'
    ]),
    corners24: Object.freeze([
      '........',
      '.11..11.',
      '.12..21.',
      '...11...',
      '...11...',
      '.12..21.',
      '.11..11.',
      '........'
    ]),
    checker16: Object.freeze([
      '........',
      '..1.1...',
      '.1.1.1..',
      '..1.1.1.',
      '.1.1.1..',
      '..1.1.1.',
      '...1.1..',
      '........'
    ]),
    bridge24: Object.freeze([
      '........',
      '........',
      '..1111..',
      '.112211.',
      '.112211.',
      '..1111..',
      '........',
      '........'
    ]),
    glacier28: Object.freeze([
      '........',
      '........',
      '..1111..',
      '.122221.',
      '.122221.',
      '..1111..',
      '........',
      '........'
    ]),
    crown32: Object.freeze([
      '........',
      '..1..1..',
      '.112211.',
      '..1221..',
      '..1221..',
      '.112211.',
      '..1..1..',
      '........'
    ])
  });

  function createFrostGrid(patternName) {
    var grid = Array.from({ length: CONFIG.rows }, function () { return new Array(CONFIG.cols).fill(0); });
    if (!patternName || !FROST_PATTERNS[patternName]) return grid;
    var lines = FROST_PATTERNS[patternName];
    for (var r = 0; r < CONFIG.rows && r < lines.length; r++) {
      for (var c = 0; c < CONFIG.cols && c < lines[r].length; c++) {
        var ch = lines[r][c];
        grid[r][c] = ch === '2' ? 2 : ch === '1' ? 1 : 0;
      }
    }
    return grid;
  }

  function cloneFrost(frost) {
    if (!Array.isArray(frost)) return null;
    return frost.map(function (row) { return Array.isArray(row) ? row.slice() : []; });
  }

  function countFrost(frost) {
    if (!Array.isArray(frost)) return 0;
    var total = 0;
    for (var r = 0; r < frost.length; r++) {
      for (var c = 0; c < frost[r].length; c++) total += Math.max(0, Number(frost[r][c]) || 0);
    }
    return total;
  }

  var LEVELS = Object.freeze([
    Object.freeze({ id: 1, chapter: 1, title: 'Erstes Funkeln', subtitle: 'Sammle deine ersten Gartenpunkte', moves: 22, colorCount: 5, target: 5500, stars: Object.freeze([5500, 9000, 13000]), goals: Object.freeze([Object.freeze({ type: 'score', target: 5500 })]), frostPattern: null, reward: 'hammer', isBoss: false }),
    Object.freeze({ id: 2, chapter: 1, title: 'Jade & Bernstein', subtitle: 'Pflücke zwei Farben für das Bambustor', moves: 22, colorCount: 5, target: 5000, stars: Object.freeze([5000, 8500, 12500]), goals: Object.freeze([Object.freeze({ type: 'collect', color: 'jade', target: 18 }), Object.freeze({ type: 'collect', color: 'amber', target: 18 })]), frostPattern: null, reward: 'hammer', isBoss: false }),
    Object.freeze({ id: 3, chapter: 1, title: 'Morgentau', subtitle: 'Brich alle Frostplatten in der Mitte', moves: 24, colorCount: 5, target: 5500, stars: Object.freeze([5500, 9000, 13500]), goals: Object.freeze([Object.freeze({ type: 'frost', target: 12 })]), frostPattern: 'center12', reward: 'cross', isBoss: false }),
    Object.freeze({ id: 4, chapter: 1, title: 'Strahlenwerk', subtitle: 'Schmiede und zünde Spezialjuwelen', moves: 24, colorCount: 5, target: 6500, stars: Object.freeze([6500, 10000, 14500]), goals: Object.freeze([Object.freeze({ type: 'specials', target: 3 }), Object.freeze({ type: 'score', target: 6500 })]), frostPattern: null, reward: 'hammer', isBoss: false }),
    Object.freeze({ id: 5, chapter: 1, title: 'Torwächter-Schatz', subtitle: 'Kapitel-Finale: Frost brechen & Rubine sammeln', moves: 25, colorCount: 6, target: 7000, stars: Object.freeze([7000, 11000, 15500]), goals: Object.freeze([Object.freeze({ type: 'frost', target: 16 }), Object.freeze({ type: 'collect', color: 'ruby', target: 16 })]), frostPattern: 'diamond16', reward: 'color', isBoss: true }),

    Object.freeze({ id: 6, chapter: 2, title: 'Kristallregen', subtitle: 'Entfessle große Kaskaden im Laternenlicht', moves: 24, colorCount: 6, target: 9000, stars: Object.freeze([9000, 13000, 17500]), goals: Object.freeze([Object.freeze({ type: 'score', target: 9000 })]), frostPattern: null, reward: 'hammer', isBoss: false }),
    Object.freeze({ id: 7, chapter: 2, title: 'Saphir-Quelle', subtitle: 'Blauer Glanz und violette Blüten', moves: 24, colorCount: 6, target: 7000, stars: Object.freeze([7000, 11000, 15500]), goals: Object.freeze([Object.freeze({ type: 'collect', color: 'sapphire', target: 20 }), Object.freeze({ type: 'collect', color: 'amethyst', target: 20 })]), frostPattern: null, reward: 'cross', isBoss: false }),
    Object.freeze({ id: 8, chapter: 2, title: 'Eiskreuz', subtitle: 'Im Zentrum wartet doppelter Kristallfrost', moves: 25, colorCount: 6, target: 7500, stars: Object.freeze([7500, 11500, 16000]), goals: Object.freeze([Object.freeze({ type: 'frost', target: 20 })]), frostPattern: 'cross20', reward: 'hammer', isBoss: false }),
    Object.freeze({ id: 9, chapter: 2, title: 'Kettenfeuer', subtitle: 'Fünf Spezialjuwelen und violette Blüten', moves: 24, colorCount: 5, target: 8500, stars: Object.freeze([8500, 13000, 18000]), goals: Object.freeze([Object.freeze({ type: 'specials', target: 5 }), Object.freeze({ type: 'collect', color: 'amethyst', target: 20 })]), frostPattern: null, reward: 'cross', isBoss: false }),
    Object.freeze({ id: 10, chapter: 2, title: 'Laternentempel', subtitle: 'Kapitel-Finale: Räume den frostigen Rahmen', moves: 26, colorCount: 6, target: 9500, stars: Object.freeze([9500, 14000, 19000]), goals: Object.freeze([Object.freeze({ type: 'frost', target: 20 }), Object.freeze({ type: 'score', target: 9500 })]), frostPattern: 'frame20', reward: 'color', isBoss: true }),

    Object.freeze({ id: 11, chapter: 3, title: 'Dreiklang', subtitle: 'Drei Edelsteinfarben im Gleichgewicht', moves: 25, colorCount: 6, target: 8000, stars: Object.freeze([8000, 12000, 16500]), goals: Object.freeze([Object.freeze({ type: 'collect', color: 'jade', target: 15 }), Object.freeze({ type: 'collect', color: 'ruby', target: 15 }), Object.freeze({ type: 'collect', color: 'sapphire', target: 15 })]), frostPattern: null, reward: 'hammer', isBoss: false }),
    Object.freeze({ id: 12, chapter: 3, title: 'Ecken-Frost', subtitle: 'Knacke die vier vereisten Nischen', moves: 26, colorCount: 6, target: 8500, stars: Object.freeze([8500, 12500, 17500]), goals: Object.freeze([Object.freeze({ type: 'frost', target: 24 })]), frostPattern: 'corners24', reward: 'cross', isBoss: false }),
    Object.freeze({ id: 13, chapter: 3, title: 'Goldrausch', subtitle: 'Hohe Kaskaden zählen doppelt und dreifach', moves: 24, colorCount: 6, target: 11500, stars: Object.freeze([11500, 16000, 21000]), goals: Object.freeze([Object.freeze({ type: 'score', target: 11500 })]), frostPattern: null, reward: 'hammer', isBoss: false }),
    Object.freeze({ id: 14, chapter: 3, title: 'Schmiedekunst', subtitle: 'Schachbrett-Frost und sechs Spezialjuwelen', moves: 25, colorCount: 5, target: 9500, stars: Object.freeze([9500, 14500, 20000]), goals: Object.freeze([Object.freeze({ type: 'specials', target: 6 }), Object.freeze({ type: 'frost', target: 16 })]), frostPattern: 'checker16', reward: 'cross', isBoss: false }),
    Object.freeze({ id: 15, chapter: 3, title: 'Brücken-Meister', subtitle: 'Kapitel-Finale: Durchbrich das doppelte Eisfeld', moves: 27, colorCount: 6, target: 10000, stars: Object.freeze([10000, 15000, 20500]), goals: Object.freeze([Object.freeze({ type: 'frost', target: 24 }), Object.freeze({ type: 'collect', color: 'amber', target: 20 })]), frostPattern: 'bridge24', reward: 'color', isBoss: true }),

    Object.freeze({ id: 16, chapter: 4, title: 'Perlenflut', subtitle: 'Große Ernte in der Mondpagode', moves: 25, colorCount: 6, target: 9500, stars: Object.freeze([9500, 14000, 19000]), goals: Object.freeze([Object.freeze({ type: 'collect', color: 'pearl', target: 24 }), Object.freeze({ type: 'collect', color: 'amethyst', target: 24 })]), frostPattern: null, reward: 'hammer', isBoss: false }),
    Object.freeze({ id: 17, chapter: 4, title: 'Gletscherkern', subtitle: 'Zwölf Schichten Doppelfrost im Herzen', moves: 27, colorCount: 6, target: 10500, stars: Object.freeze([10500, 15500, 21000]), goals: Object.freeze([Object.freeze({ type: 'frost', target: 28 })]), frostPattern: 'glacier28', reward: 'cross', isBoss: false }),
    Object.freeze({ id: 18, chapter: 4, title: 'Kaskaden-Sturm', subtitle: 'Fünf Farben für ein explosives Feuerwerk', moves: 24, colorCount: 5, target: 14000, stars: Object.freeze([14000, 19500, 26000]), goals: Object.freeze([Object.freeze({ type: 'score', target: 14000 }), Object.freeze({ type: 'specials', target: 6 })]), frostPattern: null, reward: 'cross', isBoss: false }),
    Object.freeze({ id: 19, chapter: 4, title: 'Vier Schätze', subtitle: 'Sammle vier verschiedene Edelsteine zugleich', moves: 26, colorCount: 6, target: 10500, stars: Object.freeze([10500, 15500, 21000]), goals: Object.freeze([Object.freeze({ type: 'collect', color: 'jade', target: 14 }), Object.freeze({ type: 'collect', color: 'ruby', target: 14 }), Object.freeze({ type: 'collect', color: 'sapphire', target: 14 }), Object.freeze({ type: 'collect', color: 'amber', target: 14 })]), frostPattern: null, reward: 'hammer', isBoss: false }),
    Object.freeze({ id: 20, chapter: 4, title: 'Krone des Pandas', subtitle: 'Großes Finale: Zerschlage die Krone aus Eis', moves: 28, colorCount: 6, target: 14000, stars: Object.freeze([14000, 20000, 27000]), goals: Object.freeze([Object.freeze({ type: 'frost', target: 32 }), Object.freeze({ type: 'score', target: 14000 })]), frostPattern: 'crown32', reward: 'color', isBoss: true })
  ]);

  var STAR_CHESTS = Object.freeze([
    Object.freeze({ id: 'chest-6', stars: 6, name: 'Bambus-Truhe', rewards: Object.freeze({ hammer: 1, cross: 1, color: 0 }) }),
    Object.freeze({ id: 'chest-15', stars: 15, name: 'Laternen-Truhe', rewards: Object.freeze({ hammer: 0, cross: 1, color: 1 }) }),
    Object.freeze({ id: 'chest-25', stars: 25, name: 'Nebel-Truhe', rewards: Object.freeze({ hammer: 1, cross: 1, color: 1 }) }),
    Object.freeze({ id: 'chest-38', stars: 38, name: 'Jade-Truhe', rewards: Object.freeze({ hammer: 1, cross: 2, color: 1 }) }),
    Object.freeze({ id: 'chest-50', stars: 50, name: 'Pagoden-Truhe', rewards: Object.freeze({ hammer: 2, cross: 2, color: 2 }) }),
    Object.freeze({ id: 'chest-60', stars: 60, name: 'Kronen-Truhe', rewards: Object.freeze({ hammer: 3, cross: 3, color: 3 }) })
  ]);

  var GARDEN_RANKS = Object.freeze([
    Object.freeze({ minStars: 0, icon: '🌱', title: 'Bambus-Lehrling' }),
    Object.freeze({ minStars: 6, icon: '🏮', title: 'Laternen-Sammler' }),
    Object.freeze({ minStars: 18, icon: '💎', title: 'Kristall-Hüter' }),
    Object.freeze({ minStars: 33, icon: '🌸', title: 'Garten-Meister' }),
    Object.freeze({ minStars: 48, icon: '👑', title: 'Juwelen-Großmeister' })
  ]);

  var TROPHIES = Object.freeze([
    Object.freeze({ id: 'first-win', icon: '🎋', name: 'Erster Glanz', desc: 'Gewinne dein erstes Level' }),
    Object.freeze({ id: 'cascade-4', icon: '⚡', name: 'Kaskaden-König', desc: 'Erreiche eine 4× Kaskade' }),
    Object.freeze({ id: 'frost-breaker', icon: '❄️', name: 'Frostbrecher', desc: 'Schließe ein Frost-Level ab' }),
    Object.freeze({ id: 'stars-15', icon: '⭐', name: 'Sternensammler', desc: 'Sammle insgesamt 15 Sterne' }),
    Object.freeze({ id: 'streak-3', icon: '🔥', name: 'Feuerserie', desc: 'Gewinne 3 Level hintereinander' }),
    Object.freeze({ id: 'garden-master', icon: '👑', name: 'Krone des Pandas', desc: 'Meistere alle 20 Garten-Level' })
  ]);

  var PATTERN_CYCLE = Object.freeze(['diamond16', 'cross20', 'frame20', 'corners24', 'bridge24', 'glacier28', 'crown32']);

  function getLevel(levelNumber) {
    var num = Math.max(1, Math.floor(Number(levelNumber) || 1));
    if (num <= LEVELS.length) return LEVELS[num - 1];
    // Endlose Meister-Level ab Level 21 mit deterministischer Abwechslung.
    var offset = num - LEVELS.length;
    var variant = (offset - 1) % 4;
    var tier = Math.floor((offset - 1) / 4);
    var baseScore = 12500 + tier * 1500;
    var colorA = GEM_TYPES[(offset * 2) % GEM_TYPES.length];
    var colorB = GEM_TYPES[(offset * 2 + 3) % GEM_TYPES.length];
    var frostPattern = null;
    var goals;
    var title;
    var subtitle;
    if (variant === 0) {
      frostPattern = PATTERN_CYCLE[offset % PATTERN_CYCLE.length];
      var frostCount = countFrost(createFrostGrid(frostPattern));
      goals = [Object.freeze({ type: 'frost', target: frostCount }), Object.freeze({ type: 'collect', color: colorA, target: 18 + Math.min(8, tier * 2) })];
      title = 'Meister-Frost ' + offset;
      subtitle = 'Brich den Frost und sammle Kristalle';
    } else if (variant === 1) {
      goals = [Object.freeze({ type: 'collect', color: colorA, target: 22 + Math.min(10, tier * 2) }), Object.freeze({ type: 'collect', color: colorB, target: 22 + Math.min(10, tier * 2) })];
      title = 'Meister-Ernte ' + offset;
      subtitle = 'Zwei seltene Kristallfarben im Fokus';
    } else if (variant === 2) {
      goals = [Object.freeze({ type: 'specials', target: 5 + Math.min(4, tier) }), Object.freeze({ type: 'score', target: baseScore })];
      title = 'Meister-Funken ' + offset;
      subtitle = 'Zünde Spezialjuwelen für hohe Serien';
    } else {
      frostPattern = PATTERN_CYCLE[(offset + 2) % PATTERN_CYCLE.length];
      var bossFrost = countFrost(createFrostGrid(frostPattern));
      goals = [Object.freeze({ type: 'frost', target: bossFrost }), Object.freeze({ type: 'score', target: baseScore + 1500 })];
      title = 'Meister-Prüfung ' + offset;
      subtitle = 'Frost und Punkte zugleich meistern';
    }
    return Object.freeze({
      id: num,
      chapter: 5,
      title: title,
      subtitle: subtitle,
      moves: 26 + (variant === 3 ? 2 : 0),
      colorCount: variant === 2 ? 5 : 6,
      target: baseScore,
      stars: Object.freeze([baseScore, baseScore + 5500, baseScore + 11500]),
      goals: Object.freeze(goals),
      frostPattern: frostPattern,
      reward: BOOSTERS[offset % BOOSTERS.length],
      isBoss: variant === 3
    });
  }

  function getGardenRank(totalStars) {
    var stars = Math.max(0, Math.floor(Number(totalStars) || 0));
    var current = GARDEN_RANKS[0];
    for (var i = 0; i < GARDEN_RANKS.length; i++) {
      if (stars >= GARDEN_RANKS[i].minStars) current = GARDEN_RANKS[i];
    }
    return current;
  }

  function nextStarChest(totalStars, claimedIds) {
    var stars = Math.max(0, Math.floor(Number(totalStars) || 0));
    var claimed = new Set(Array.isArray(claimedIds) ? claimedIds : []);
    for (var i = 0; i < STAR_CHESTS.length; i++) {
      if (!claimed.has(STAR_CHESTS[i].id)) {
        return { chest: STAR_CHESTS[i], ready: stars >= STAR_CHESTS[i].stars, remaining: Math.max(0, STAR_CHESTS[i].stars - stars) };
      }
    }
    return null;
  }

  function streakPerks(streak) {
    var s = Math.max(0, Math.floor(Number(streak) || 0));
    if (s <= 0) return Object.freeze({ startCharge: 0, startSpecials: Object.freeze([]) });
    if (s === 1) return Object.freeze({ startCharge: 1, startSpecials: Object.freeze([]) });
    if (s === 2) return Object.freeze({ startCharge: 2, startSpecials: Object.freeze(['row']) });
    return Object.freeze({ startCharge: 3, startSpecials: Object.freeze(['row', 'bomb']) });
  }

  function applyStreakPerks(board, streak, random) {
    var perks = streakPerks(streak);
    var next = cloneBoard(board);
    var placed = [];
    if (!perks.startSpecials.length) return { board: next, placed: placed, startCharge: perks.startCharge };
    var size = dimensions(next);
    var candidates = [];
    for (var r = 1; r < size.rows - 1; r++) {
      for (var c = 1; c < size.cols - 1; c++) {
        if (next[r][c] && !next[r][c].special) candidates.push({ row: r, col: c });
      }
    }
    for (var i = 0; i < perks.startSpecials.length && candidates.length; i++) {
      var pickIndex = Math.floor(safeRandom(random) * candidates.length);
      var pos = candidates.splice(pickIndex, 1)[0];
      var special = perks.startSpecials[i];
      next[pos.row][pos.col] = makeGem(next[pos.row][pos.col].color, special);
      placed.push({ row: pos.row, col: pos.col, special: special });
    }
    return { board: next, placed: placed, startCharge: perks.startCharge };
  }

  function evaluateGoals(level, progress, score, frostRemaining) {
    var goals = (level && level.goals) || [{ type: 'score', target: CONFIG.target }];
    var prog = progress || {};
    var collected = prog.collected || {};
    var items = goals.map(function (goal) {
      var current = 0;
      if (goal.type === 'score') current = Math.max(0, Math.floor(Number(score) || 0));
      else if (goal.type === 'collect') current = Math.max(0, Math.floor(Number(collected[goal.color]) || 0));
      else if (goal.type === 'frost') current = Math.max(0, goal.target - Math.max(0, Math.floor(Number(frostRemaining) || 0)));
      else if (goal.type === 'specials') current = Math.max(0, Math.floor(Number(prog.specialsTriggered) || 0));
      return {
        type: goal.type,
        color: goal.color || null,
        current: Math.min(goal.target, current),
        rawCurrent: current,
        target: goal.target,
        done: current >= goal.target
      };
    });
    return {
      items: items,
      allDone: items.every(function (item) { return item.done; })
    };
  }

  function computeStars(level, finalScore, won) {
    if (!won) return 0;
    var thresholds = (level && level.stars) || [CONFIG.target, CONFIG.target + 4000, CONFIG.target + 9000];
    if (finalScore >= thresholds[2]) return 3;
    if (finalScore >= thresholds[1]) return 2;
    return 1;
  }

  function safeRandom(random) {
    var value = typeof random === 'function' ? Number(random()) : Math.random();
    if (!Number.isFinite(value)) return 0;
    value %= 1;
    return value < 0 ? value + 1 : value;
  }

  function seededRandom(seed) {
    var text = String(seed == null ? '' : seed);
    var state = 2166136261;
    for (var i = 0; i < text.length; i++) {
      state ^= text.charCodeAt(i);
      state = Math.imul(state, 16777619);
    }
    state >>>= 0;
    return function () {
      state += 0x6D2B79F5;
      var t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Fundstücke (treasure) sitzen nur auf normalen Juwelen und landen beim Abräumen im Schatzbeutel.
  function makeGem(color, special, treasure) {
    var normalizedSpecial = special == null ? null : special;
    if (SPECIALS.indexOf(normalizedSpecial) === -1 && normalizedSpecial !== null) throw new TypeError('Unbekannter Spezialstein');
    if (treasure != null && BOOSTERS.indexOf(treasure) === -1) throw new TypeError('Unbekanntes Fundstück');
    if (normalizedSpecial === 'prism') return { color: null, special: 'prism' };
    if (GEM_TYPES.indexOf(color) === -1) throw new TypeError('Unbekannte Juwelenfarbe');
    var gem = { color: color, special: normalizedSpecial };
    if (treasure && !normalizedSpecial) gem.treasure = treasure;
    return gem;
  }

  function cloneGem(gem) {
    if (!gem) return null;
    var copy = { color: gem.color, special: gem.special || null };
    if (gem.treasure) copy.treasure = gem.treasure;
    return copy;
  }

  function cloneBoard(board) {
    if (!Array.isArray(board)) return [];
    return board.map(function (row) { return Array.isArray(row) ? row.map(cloneGem) : []; });
  }

  function createEmptyBoard(rows, cols) {
    var height = Number.isInteger(rows) && rows > 0 ? rows : CONFIG.rows;
    var width = Number.isInteger(cols) && cols > 0 ? cols : CONFIG.cols;
    return Array.from({ length: height }, function () { return new Array(width).fill(null); });
  }

  function dimensions(board) {
    return { rows: Array.isArray(board) ? board.length : 0, cols: Array.isArray(board) && board[0] ? board[0].length : 0 };
  }

  function inBounds(board, position) {
    var size = dimensions(board);
    return !!position && Number.isInteger(position.row) && Number.isInteger(position.col) &&
      position.row >= 0 && position.row < size.rows && position.col >= 0 && position.col < size.cols;
  }

  function key(row, col) { return row + ':' + col; }

  function parseKey(value) {
    var parts = value.split(':');
    return { row: Number(parts[0]), col: Number(parts[1]) };
  }

  function samePosition(a, b) { return a && b && a.row === b.row && a.col === b.col; }

  function isAdjacent(a, b) {
    return !!a && !!b && Math.abs(a.row - b.row) + Math.abs(a.col - b.col) === 1;
  }

  function findMatches(board) {
    var size = dimensions(board);
    var groups = [];
    var cells = new Map();

    function addRun(orientation, positions) {
      if (positions.length < 3) return;
      var group = { orientation: orientation, cells: positions.map(function (cell) { return { row: cell.row, col: cell.col }; }) };
      groups.push(group);
      for (var i = 0; i < positions.length; i++) cells.set(key(positions[i].row, positions[i].col), { row: positions[i].row, col: positions[i].col });
    }

    for (var row = 0; row < size.rows; row++) {
      var start = 0;
      while (start < size.cols) {
        var gem = board[row][start];
        if (!gem || gem.color == null) { start++; continue; }
        var end = start + 1;
        while (end < size.cols && board[row][end] && board[row][end].color === gem.color) end++;
        if (end - start >= 3) {
          var horizontal = [];
          for (var col = start; col < end; col++) horizontal.push({ row: row, col: col });
          addRun('row', horizontal);
        }
        start = end;
      }
    }

    for (var col = 0; col < size.cols; col++) {
      var top = 0;
      while (top < size.rows) {
        var verticalGem = board[top][col];
        if (!verticalGem || verticalGem.color == null) { top++; continue; }
        var bottom = top + 1;
        while (bottom < size.rows && board[bottom][col] && board[bottom][col].color === verticalGem.color) bottom++;
        if (bottom - top >= 3) {
          var vertical = [];
          for (var r = top; r < bottom; r++) vertical.push({ row: r, col: col });
          addRun('column', vertical);
        }
        top = bottom;
      }
    }

    return {
      groups: groups,
      cells: Array.from(cells.values()).sort(function (a, b) { return a.row - b.row || a.col - b.col; })
    };
  }

  function swapCells(board, from, to) {
    if (!inBounds(board, from) || !inBounds(board, to)) throw new RangeError('Tauschposition außerhalb des Spielfelds');
    var next = cloneBoard(board);
    var temp = next[from.row][from.col];
    next[from.row][from.col] = next[to.row][to.col];
    next[to.row][to.col] = temp;
    return next;
  }

  function matchTouches(matches, position) {
    return matches.cells.some(function (cell) { return samePosition(cell, position); });
  }

  function isProductiveSwap(board, from, to, allowRemote) {
    if (!inBounds(board, from) || !inBounds(board, to) || samePosition(from, to)) return false;
    if (!allowRemote && !isAdjacent(from, to)) return false;
    var first = board[from.row][from.col];
    var second = board[to.row][to.col];
    if (!first || !second) return false;
    if (first.special === 'prism' || second.special === 'prism') return true;
    var swapped = swapCells(board, from, to);
    var matches = findMatches(swapped);
    return matchTouches(matches, from) || matchTouches(matches, to);
  }

  function findValidMoves(board) {
    var size = dimensions(board);
    var moves = [];
    for (var row = 0; row < size.rows; row++) {
      for (var col = 0; col < size.cols; col++) {
        var from = { row: row, col: col };
        var candidates = [{ row: row, col: col + 1 }, { row: row + 1, col: col }];
        for (var i = 0; i < candidates.length; i++) {
          if (inBounds(board, candidates[i]) && isProductiveSwap(board, from, candidates[i], false)) {
            moves.push({ from: from, to: candidates[i] });
          }
        }
      }
    }
    return moves;
  }

  function chooseColor(board, row, col, palette, random, offset) {
    var start = (Math.floor(safeRandom(random) * palette.length) + (offset || 0)) % palette.length;
    for (var attempt = 0; attempt < palette.length; attempt++) {
      var color = palette[(start + attempt) % palette.length];
      var horizontalBad = col >= 2 && board[row][col - 1] && board[row][col - 2] && board[row][col - 1].color === color && board[row][col - 2].color === color;
      var verticalBad = row >= 2 && board[row - 1][col] && board[row - 2][col] && board[row - 1][col].color === color && board[row - 2][col].color === color;
      if (!horizontalBad && !verticalBad) return color;
    }
    return palette[start];
  }

  function buildCandidate(rows, cols, colorCount, random, offset) {
    var board = createEmptyBoard(rows, cols);
    var palette = GEM_TYPES.slice(0, colorCount);
    for (var row = 0; row < rows; row++) {
      for (var col = 0; col < cols; col++) {
        board[row][col] = makeGem(chooseColor(board, row, col, palette, random, offset + row + col), null);
      }
    }
    return board;
  }

  function createBoard(options) {
    options = options || {};
    var rows = Number.isInteger(options.rows) ? Math.max(3, options.rows) : CONFIG.rows;
    var cols = Number.isInteger(options.cols) ? Math.max(3, options.cols) : CONFIG.cols;
    var colorCount = Number.isInteger(options.colorCount) ? Math.max(4, Math.min(GEM_TYPES.length, options.colorCount)) : CONFIG.colorCount;
    var random = options.random;
    for (var attempt = 0; attempt < 180; attempt++) {
      var candidate = buildCandidate(rows, cols, colorCount, random, attempt);
      if (!findMatches(candidate).cells.length && findValidMoves(candidate).length) return candidate;
    }
    var fallbackRandom = seededRandom('jewels-playable-fallback-' + rows + 'x' + cols + '-' + colorCount);
    for (var fallback = 0; fallback < 500; fallback++) {
      var fixed = buildCandidate(rows, cols, colorCount, fallbackRandom, fallback);
      if (!findMatches(fixed).cells.length && findValidMoves(fixed).length) return fixed;
    }
    throw new Error('Kein spielbares Juwelenfeld erzeugt');
  }

  function mostCommonColor(board) {
    var counts = new Map();
    GEM_TYPES.forEach(function (color) { counts.set(color, 0); });
    for (var row = 0; row < board.length; row++) {
      for (var col = 0; col < board[row].length; col++) {
        var gem = board[row][col];
        if (gem && gem.color != null) counts.set(gem.color, (counts.get(gem.color) || 0) + 1);
      }
    }
    var best = GEM_TYPES[0];
    for (var i = 1; i < GEM_TYPES.length; i++) {
      if ((counts.get(GEM_TYPES[i]) || 0) > (counts.get(best) || 0)) best = GEM_TYPES[i];
    }
    return best;
  }

  function planCreations(board, matches, preferred) {
    var creations = [];
    var claimed = new Set();
    var memberships = new Map();
    for (var g = 0; g < matches.groups.length; g++) {
      var group = matches.groups[g];
      for (var i = 0; i < group.cells.length; i++) {
        var cellKey = key(group.cells[i].row, group.cells[i].col);
        var entry = memberships.get(cellKey) || new Set();
        entry.add(group.orientation);
        memberships.set(cellKey, entry);
      }
    }

    function pickCandidate(run) {
      var candidates = preferred.concat(run.cells[Math.floor((run.cells.length - 1) / 2)], run.cells);
      for (var candidateIndex = 0; candidateIndex < candidates.length; candidateIndex++) {
        var candidate = candidates[candidateIndex];
        if (!candidate || !run.cells.some(function (cell) { return samePosition(cell, candidate); })) continue;
        var candidateGem = board[candidate.row][candidate.col];
        if (candidateGem && !candidateGem.special && !claimed.has(key(candidate.row, candidate.col))) {
          return candidate;
        }
      }
      return null;
    }

    // 1) Fünferreihen (Panda-Prisma) haben Vorrang vor T-/L-Kreuzungen (Pfotenbombe).
    for (var pIndex = 0; pIndex < matches.groups.length; pIndex++) {
      var prismRun = matches.groups[pIndex];
      if (prismRun.cells.length < 5) continue;
      if (prismRun.cells.some(function (cell) { return claimed.has(key(cell.row, cell.col)); })) continue;
      var prismTarget = pickCandidate(prismRun);
      if (!prismTarget) continue;
      var prismSource = board[prismTarget.row][prismTarget.col];
      for (var pc = 0; pc < prismRun.cells.length; pc++) claimed.add(key(prismRun.cells[pc].row, prismRun.cells[pc].col));
      creations.push({ row: prismTarget.row, col: prismTarget.col, gem: makeGem(prismSource.color, 'prism') });
    }

    // 2) T- und L-Kreuzungen erzeugen eine Pfotenbombe, sofern kein Teil bereits ein Prisma bildet.
    var intersections = Array.from(memberships.entries()).filter(function (entry) { return entry[1].size > 1; }).map(function (entry) { return parseKey(entry[0]); });
    intersections.sort(function (a, b) {
      var ai = preferred.findIndex(function (cell) { return samePosition(cell, a); });
      var bi = preferred.findIndex(function (cell) { return samePosition(cell, b); });
      ai = ai < 0 ? 999 : ai;
      bi = bi < 0 ? 999 : bi;
      return ai - bi || a.row - b.row || a.col - b.col;
    });
    for (var x = 0; x < intersections.length; x++) {
      var intersection = intersections[x];
      var interKey = key(intersection.row, intersection.col);
      if (claimed.has(interKey)) continue;
      var gem = board[intersection.row][intersection.col];
      if (gem && !gem.special) {
        claimed.add(interKey);
        creations.push({ row: intersection.row, col: intersection.col, gem: makeGem(gem.color, 'bomb') });
      }
    }

    // 3) Viererreihen erzeugen ein Linienjuwel.
    for (var groupIndex = 0; groupIndex < matches.groups.length; groupIndex++) {
      var run = matches.groups[groupIndex];
      if (run.cells.length < 4) continue;
      if (run.cells.some(function (cell) { return claimed.has(key(cell.row, cell.col)); })) continue;
      var chosen = pickCandidate(run);
      if (!chosen) continue;
      var sourceGem = board[chosen.row][chosen.col];
      claimed.add(key(chosen.row, chosen.col));
      creations.push({ row: chosen.row, col: chosen.col, gem: makeGem(sourceGem.color, run.orientation) });
    }
    return creations;
  }

  // Zeit in „Zellschritten“: Ein Linienstrahl erreicht die Nachbarzelle einen Schritt später,
  // ein Prisma blitzt seine Ziele nach Entfernung gestaffelt an. Die Oberfläche nutzt das für
  // synchrone Strahlen, Druckwellen und gestaffeltes Zerspringen.
  function prismDelay(fromRow, fromCol, row, col) {
    return 1 + Math.max(Math.abs(row - fromRow), Math.abs(col - fromCol)) * 0.5;
  }

  function expandSpecialsDetailed(board, initialKeys, protectedKeys, consumedKeys) {
    var protectedSet = protectedKeys || new Set();
    var consumed = consumedKeys || new Set();
    var size = dimensions(board);
    var times = new Map();
    var causes = new Map();
    var processed = new Set();
    var activations = [];
    var queue = [];

    function add(row, col, time, cause) {
      var cellKey = key(row, col);
      if (row < 0 || row >= size.rows || col < 0 || col >= size.cols || !board[row][col] || protectedSet.has(cellKey)) return;
      if (times.has(cellKey)) {
        if (!processed.has(cellKey) && time < times.get(cellKey)) {
          times.set(cellKey, time);
          causes.set(cellKey, cause);
        }
        return;
      }
      times.set(cellKey, time);
      causes.set(cellKey, cause);
      queue.push(cellKey);
    }

    if (initialKeys instanceof Map) initialKeys.forEach(function (time, cellKey) { var p = parseKey(cellKey); add(p.row, p.col, time, -1); });
    else Array.from(initialKeys || []).forEach(function (cellKey) { var p = parseKey(cellKey); add(p.row, p.col, 0, -1); });

    while (queue.length) {
      var best = 0;
      for (var q = 1; q < queue.length; q++) if (times.get(queue[q]) < times.get(queue[best])) best = q;
      var currentKey = queue.splice(best, 1)[0];
      processed.add(currentKey);
      var current = parseKey(currentKey);
      var gem = board[current.row][current.col];
      if (!gem || !gem.special || consumed.has(currentKey)) continue;
      var time = times.get(currentKey);
      var index = activations.length;
      var activation = { row: current.row, col: current.col, special: gem.special, color: gem.color, time: time, targetColor: null };
      activations.push(activation);
      if (gem.special === 'row') {
        for (var col = 0; col < size.cols; col++) add(current.row, col, time + Math.abs(col - current.col), index);
      } else if (gem.special === 'column') {
        for (var row = 0; row < size.rows; row++) add(row, current.col, time + Math.abs(row - current.row), index);
      } else if (gem.special === 'bomb') {
        for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) add(current.row + dr, current.col + dc, time + 1, index);
      } else if (gem.special === 'prism') {
        var targetColor = mostCommonColor(board);
        activation.targetColor = targetColor;
        for (var r = 0; r < size.rows; r++) {
          for (var c = 0; c < size.cols; c++) {
            if (board[r][c] && board[r][c].color === targetColor) add(r, c, time + prismDelay(current.row, current.col, r, c), index);
          }
        }
      }
    }
    return { keys: new Set(times.keys()), times: times, causes: causes, activations: activations };
  }

  function expandSpecials(board, initialKeys, protectedKeys) {
    return expandSpecialsDetailed(board, initialKeys, protectedKeys).keys;
  }

  function pickTreasure(random) {
    var roll = safeRandom(random);
    return roll < 0.5 ? 'hammer' : roll < 0.82 ? 'cross' : 'color';
  }

  function countTreasures(board) {
    var count = 0;
    for (var row = 0; row < board.length; row++) for (var col = 0; col < board[row].length; col++) if (board[row][col] && board[row][col].treasure) count++;
    return count;
  }

  // treasure = { random, chance, max } – ohne diese Option entstehen keine Fundstücke, und der
  // Haupt-Zufallsstrom bleibt unberührt (gleiche Seeds ergeben weiterhin gleiche Felder).
  function collapseAndRefillDetailed(board, random, colorCount, treasure) {
    var size = dimensions(board);
    var next = createEmptyBoard(size.rows, size.cols);
    var palette = GEM_TYPES.slice(0, colorCount || CONFIG.colorCount);
    var movements = [];
    for (var col = 0; col < size.cols; col++) {
      var writeRow = size.rows - 1;
      for (var row = size.rows - 1; row >= 0; row--) {
        if (!board[row][col]) continue;
        next[writeRow][col] = cloneGem(board[row][col]);
        movements.push({
          from: { row: row, col: col },
          to: { row: writeRow, col: col },
          distance: writeRow - row,
          spawned: false
        });
        writeRow--;
      }
      var spawnCount = writeRow + 1;
      while (writeRow >= 0) {
        next[writeRow][col] = makeGem(palette[Math.floor(safeRandom(random) * palette.length)], null);
        movements.push({
          from: { row: writeRow - spawnCount, col: col },
          to: { row: writeRow, col: col },
          distance: spawnCount,
          spawned: true
        });
        writeRow--;
      }
    }
    if (treasure && typeof treasure.random === 'function') {
      var chance = Number(treasure.chance) || 0;
      var max = Number.isInteger(treasure.max) ? treasure.max : 1;
      var present = countTreasures(next);
      for (var m = 0; m < movements.length && present < max; m++) {
        if (!movements[m].spawned || safeRandom(treasure.random) >= chance) continue;
        next[movements[m].to.row][movements[m].to.col].treasure = pickTreasure(treasure.random);
        present++;
      }
    }
    return { board: next, movements: movements };
  }

  function collapseAndRefill(board, random, colorCount) {
    return collapseAndRefillDetailed(board, random, colorCount).board;
  }

  // extra: { consumed, activations, defaultCause, treasure }
  // consumed – Spezialsteine, deren Wirkung schon in initialKeys steckt (z. B. das getauschte Prisma)
  // activations – vorab ausgelöste Effekte (Prisma-Tausch, Booster); defaultCause verknüpft die
  // Startzellen mit diesem Effekt.
  function createClearStep(board, initialKeys, creations, cascade, random, colorCount, matchedCells, extra) {
    extra = extra || {};
    var protectedKeys = new Set(creations.map(function (creation) { return key(creation.row, creation.col); }));
    var detail = expandSpecialsDetailed(board, initialKeys, protectedKeys, extra.consumed);
    var preActivations = (extra.activations || []).map(function (activation) { return Object.assign({}, activation); });
    var offset = preActivations.length;
    var defaultCause = Number.isInteger(extra.defaultCause) ? extra.defaultCause : -1;
    var before = cloneBoard(board);
    var afterClear = cloneBoard(board);
    var afterFrost = extra.frost ? cloneFrost(extra.frost) : null;
    var frostBroken = [];
    var cleared = [];
    var collected = [];
    detail.keys.forEach(function (cellKey) {
      var cell = parseKey(cellKey);
      var gem = afterClear[cell.row][cell.col];
      if (gem) {
        var cause = detail.causes.get(cellKey);
        cleared.push({
          row: cell.row,
          col: cell.col,
          gem: cloneGem(gem),
          delay: detail.times.get(cellKey) || 0,
          cause: cause >= 0 ? cause + offset : defaultCause
        });
        if (gem.treasure) collected.push({ row: cell.row, col: cell.col, treasure: gem.treasure });
      }
      if (afterFrost && afterFrost[cell.row] && afterFrost[cell.row][cell.col] > 0) {
        var beforeFrost = afterFrost[cell.row][cell.col];
        afterFrost[cell.row][cell.col] = beforeFrost - 1;
        frostBroken.push({ row: cell.row, col: cell.col, before: beforeFrost, after: beforeFrost - 1, delay: detail.times.get(cellKey) || 0 });
      }
      afterClear[cell.row][cell.col] = null;
    });
    for (var i = 0; i < creations.length; i++) {
      var source = board[creations[i].row][creations[i].col];
      if (source && source.treasure) collected.push({ row: creations[i].row, col: creations[i].col, treasure: source.treasure });
      if (afterFrost && afterFrost[creations[i].row] && afterFrost[creations[i].row][creations[i].col] > 0) {
        var prevF = afterFrost[creations[i].row][creations[i].col];
        afterFrost[creations[i].row][creations[i].col] = prevF - 1;
        frostBroken.push({ row: creations[i].row, col: creations[i].col, before: prevF, after: prevF - 1, delay: 0 });
      }
      afterClear[creations[i].row][creations[i].col] = cloneGem(creations[i].gem);
    }
    var collapse = collapseAndRefillDetailed(afterClear, random, colorCount, extra.treasure);
    var afterFall = collapse.board;
    var specialTriggers = cleared.filter(function (cell) { return !!cell.gem.special; }).length;
    var points = cleared.length * 60 * cascade + specialTriggers * 120 + creations.length * 90 + frostBroken.length * 100;
    return {
      cascade: cascade,
      matched: (matchedCells || []).map(function (cell) { return { row: cell.row, col: cell.col }; }),
      cleared: cleared,
      created: creations.map(function (creation) { return { row: creation.row, col: creation.col, gem: cloneGem(creation.gem) }; }),
      activations: preActivations.concat(detail.activations),
      collected: collected,
      frostBroken: frostBroken,
      afterFrost: afterFrost,
      before: before,
      afterClear: afterClear,
      afterFall: afterFall,
      falls: collapse.movements.map(function (movement) {
        return {
          from: { row: movement.from.row, col: movement.from.col },
          to: { row: movement.to.row, col: movement.to.col },
          distance: movement.distance,
          spawned: movement.spawned
        };
      }),
      score: points
    };
  }

  function prismClearKeys(board, from, to) {
    var first = board[from.row][from.col];
    var second = board[to.row][to.col];
    var prism = first.special === 'prism' ? from : to;
    var clear = new Map([[key(from.row, from.col), 0], [key(to.row, to.col), 0]]);
    if (first.special === 'prism' && second.special === 'prism') {
      for (var row = 0; row < board.length; row++) {
        for (var col = 0; col < board[row].length; col++) {
          if (board[row][col] && !clear.has(key(row, col))) clear.set(key(row, col), prismDelay(prism.row, prism.col, row, col));
        }
      }
      return { keys: clear, prism: prism, targetColor: null };
    }
    var target = first.special === 'prism' ? second.color : first.color;
    for (var r = 0; r < board.length; r++) {
      for (var c = 0; c < board[r].length; c++) {
        if (board[r][c] && board[r][c].color === target && !clear.has(key(r, c))) clear.set(key(r, c), prismDelay(prism.row, prism.col, r, c));
      }
    }
    return { keys: clear, prism: prism, targetColor: target };
  }

  function boosterClearKeys(board, type, target) {
    var size = dimensions(board);
    var times = new Map();
    function put(row, col, time) {
      if (row < 0 || row >= size.rows || col < 0 || col >= size.cols || !board[row][col]) return;
      var cellKey = key(row, col);
      if (!times.has(cellKey) || time < times.get(cellKey)) times.set(cellKey, time);
    }
    var targetColor = null;
    put(target.row, target.col, 0);
    if (type === 'cross') {
      for (var col = 0; col < size.cols; col++) put(target.row, col, Math.abs(col - target.col));
      for (var row = 0; row < size.rows; row++) put(row, target.col, Math.abs(row - target.row));
    } else if (type === 'color') {
      var gem = board[target.row][target.col];
      targetColor = gem.special === 'prism' ? mostCommonColor(board) : gem.color;
      for (var r = 0; r < size.rows; r++) {
        for (var c = 0; c < size.cols; c++) {
          if (board[r][c] && board[r][c].color === targetColor) put(r, c, prismDelay(target.row, target.col, r, c));
        }
      }
    }
    return { keys: times, targetColor: targetColor };
  }

  function shuffleArray(values, random) {
    for (var i = values.length - 1; i > 0; i--) {
      var j = Math.floor(safeRandom(random) * (i + 1));
      var temp = values[i]; values[i] = values[j]; values[j] = temp;
    }
    return values;
  }

  function reshuffleBoard(board, random) {
    var size = dimensions(board);
    var gems = board.flat().filter(Boolean).map(cloneGem);
    if (gems.length !== size.rows * size.cols) return { board: createBoard({ rows: size.rows, cols: size.cols, random: random }), changed: true, preserved: false };
    for (var attempt = 0; attempt < 400; attempt++) {
      var shuffled = shuffleArray(gems.map(cloneGem), random);
      var candidate = createEmptyBoard(size.rows, size.cols);
      for (var index = 0; index < shuffled.length; index++) candidate[Math.floor(index / size.cols)][index % size.cols] = shuffled[index];
      if (!findMatches(candidate).cells.length && findValidMoves(candidate).length) return { board: candidate, changed: true, preserved: true };
    }
    return { board: createBoard({ rows: size.rows, cols: size.cols, random: random }), changed: true, preserved: false };
  }

  function resolveTurn(board, from, to, options) {
    options = options || {};
    var allowRemote = options.allowRemote === true;
    var random = options.random;
    var colorCount = Number.isInteger(options.colorCount) ? Math.max(4, Math.min(GEM_TYPES.length, options.colorCount)) : CONFIG.colorCount;
    if (!inBounds(board, from) || !inBounds(board, to)) return { valid: false, reason: 'bounds', board: cloneBoard(board), steps: [], score: 0 };
    if (samePosition(from, to)) return { valid: false, reason: 'same', board: cloneBoard(board), steps: [], score: 0 };
    if (!allowRemote && !isAdjacent(from, to)) return { valid: false, reason: 'distance', board: cloneBoard(board), steps: [], score: 0 };
    if (!board[from.row][from.col] || !board[to.row][to.col]) return { valid: false, reason: 'empty', board: cloneBoard(board), steps: [], score: 0 };
    if (!isProductiveSwap(board, from, to, allowRemote)) return { valid: false, reason: 'no-match', board: cloneBoard(board), steps: [], score: 0 };

    var work = swapCells(board, from, to);
    var workFrost = options.frost ? cloneFrost(options.frost) : null;
    var steps = [];
    var cascade = 1;
    var firstGem = work[from.row][from.col];
    var secondGem = work[to.row][to.col];

    if (firstGem.special === 'prism' || secondGem.special === 'prism') {
      // Das getauschte Prisma räumt genau die Partnerfarbe; es löst nicht zusätzlich noch die
      // häufigste Farbe aus (das passiert nur, wenn eine Explosion ein Prisma trifft).
      var prismPlan = prismClearKeys(work, from, to);
      var prismActivation = { row: prismPlan.prism.row, col: prismPlan.prism.col, special: 'prism', color: null, time: 0, targetColor: prismPlan.targetColor };
      var consumed = new Set([key(prismPlan.prism.row, prismPlan.prism.col)]);
      if (firstGem.special === 'prism' && secondGem.special === 'prism') {
        consumed.add(key(from.row, from.col));
        consumed.add(key(to.row, to.col));
      }
      var prismStep = createClearStep(work, prismPlan.keys, [], cascade, random, colorCount, [from, to], {
        consumed: consumed,
        activations: [prismActivation],
        defaultCause: 0,
        treasure: options.treasure,
        frost: workFrost
      });
      steps.push(prismStep);
      work = prismStep.afterFall;
      workFrost = prismStep.afterFrost;
      cascade++;
    }

    var settled = settleCascades(work, steps, cascade, [to, from], random, colorCount, options.treasure, workFrost);
    return Object.assign(summarizeTurn(settled, steps), {
      swapped: { from: { row: from.row, col: from.col }, to: { row: to.row, col: to.col } },
      usedPower: allowRemote && !isAdjacent(from, to)
    });
  }

  function settleCascades(work, steps, cascade, preferredFirst, random, colorCount, treasure, workFrost) {
    var matches = findMatches(work);
    var guard = 0;
    while (matches.cells.length && guard++ < 40) {
      var preferred = cascade === 1 ? preferredFirst : [];
      var creations = planCreations(work, matches, preferred);
      var initialKeys = new Set(matches.cells.map(function (cell) { return key(cell.row, cell.col); }));
      var step = createClearStep(work, initialKeys, creations, cascade, random, colorCount, matches.cells, { treasure: treasure, frost: workFrost });
      steps.push(step);
      work = step.afterFall;
      workFrost = step.afterFrost;
      cascade++;
      matches = findMatches(work);
    }

    if (matches.cells.length) work = createBoard({ rows: work.length, cols: work[0].length, colorCount: colorCount, random: random });
    var reshuffled = false;
    var preserved = true;
    if (!findValidMoves(work).length) {
      var shuffleResult = reshuffleBoard(work, random);
      work = shuffleResult.board;
      reshuffled = true;
      preserved = shuffleResult.preserved;
    }
    return { board: work, frost: workFrost, reshuffled: reshuffled, preserved: preserved };
  }

  function summarizeTurn(settled, steps) {
    return {
      valid: true,
      reason: null,
      board: cloneBoard(settled.board),
      frost: settled.frost ? cloneFrost(settled.frost) : null,
      frostBroken: steps.reduce(function (sum, step) { return sum + (step.frostBroken ? step.frostBroken.length : 0); }, 0),
      steps: steps,
      score: steps.reduce(function (sum, step) { return sum + step.score; }, 0),
      cleared: steps.reduce(function (sum, step) { return sum + step.cleared.length; }, 0),
      cascades: steps.length,
      created: steps.reduce(function (sum, step) { return sum + step.created.length; }, 0),
      collected: steps.reduce(function (list, step) { return list.concat(step.collected); }, []),
      reshuffled: settled.reshuffled,
      shufflePreserved: settled.preserved
    };
  }

  // Booster aus dem Schatzbeutel: kostet keinen Zug, löst aber Spezialsteine und Kaskaden aus.
  function useBooster(board, type, target, options) {
    options = options || {};
    var random = options.random;
    var colorCount = Number.isInteger(options.colorCount) ? Math.max(4, Math.min(GEM_TYPES.length, options.colorCount)) : CONFIG.colorCount;
    function invalid(reason) { return { valid: false, reason: reason, board: cloneBoard(board), steps: [], score: 0 }; }
    if (BOOSTERS.indexOf(type) === -1) return invalid('booster');
    if (!inBounds(board, target)) return invalid('bounds');
    var gem = board[target.row][target.col];
    if (!gem) return invalid('empty');

    var work = cloneBoard(board);
    var workFrost = options.frost ? cloneFrost(options.frost) : null;
    var plan = boosterClearKeys(work, type, target);
    var activation = { row: target.row, col: target.col, special: type, booster: true, color: gem.color, time: 0, targetColor: plan.targetColor };
    var consumed = type === 'color' && gem.special === 'prism' ? new Set([key(target.row, target.col)]) : undefined;
    var steps = [];
    var first = createClearStep(work, plan.keys, [], 1, random, colorCount, [], {
      consumed: consumed,
      activations: [activation],
      defaultCause: 0,
      treasure: options.treasure,
      frost: workFrost
    });
    steps.push(first);
    var settled = settleCascades(first.afterFall, steps, 2, [], random, colorCount, options.treasure, first.afterFrost);
    return Object.assign(summarizeTurn(settled, steps), {
      booster: { type: type, row: target.row, col: target.col },
      usedPower: false
    });
  }

  function boardSignature(board) {
    return board.map(function (row) {
      return row.map(function (gem) { return gem ? (gem.color || '*') + (gem.special ? '/' + gem.special : '') : '-'; }).join(',');
    }).join('|');
  }

  return Object.freeze({
    GEM_TYPES: GEM_TYPES,
    SPECIALS: SPECIALS,
    BOOSTERS: BOOSTERS,
    CONFIG: CONFIG,
    FROST_MAX: FROST_MAX,
    MOVE_BONUS_POINTS: MOVE_BONUS_POINTS,
    CHAPTERS: CHAPTERS,
    FROST_PATTERNS: FROST_PATTERNS,
    LEVELS: LEVELS,
    STAR_CHESTS: STAR_CHESTS,
    GARDEN_RANKS: GARDEN_RANKS,
    TROPHIES: TROPHIES,
    getLevel: getLevel,
    getGardenRank: getGardenRank,
    nextStarChest: nextStarChest,
    streakPerks: streakPerks,
    applyStreakPerks: applyStreakPerks,
    createFrostGrid: createFrostGrid,
    cloneFrost: cloneFrost,
    countFrost: countFrost,
    evaluateGoals: evaluateGoals,
    computeStars: computeStars,
    seededRandom: seededRandom,
    makeGem: makeGem,
    cloneGem: cloneGem,
    cloneBoard: cloneBoard,
    createEmptyBoard: createEmptyBoard,
    dimensions: dimensions,
    inBounds: inBounds,
    isAdjacent: isAdjacent,
    findMatches: findMatches,
    swapCells: swapCells,
    isProductiveSwap: isProductiveSwap,
    findValidMoves: findValidMoves,
    createBoard: createBoard,
    mostCommonColor: mostCommonColor,
    planCreations: planCreations,
    expandSpecials: expandSpecials,
    expandSpecialsDetailed: expandSpecialsDetailed,
    collapseAndRefill: collapseAndRefill,
    collapseAndRefillDetailed: collapseAndRefillDetailed,
    countTreasures: countTreasures,
    reshuffleBoard: reshuffleBoard,
    resolveTurn: resolveTurn,
    useBooster: useBooster,
    boardSignature: boardSignature
  });
});
