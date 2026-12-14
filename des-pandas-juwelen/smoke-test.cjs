const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Logic = require('./jewels-logic.js');

const C = {
  A: 'jade', B: 'amber', C: 'ruby', D: 'sapphire', E: 'amethyst', F: 'pearl'
};

function boardFromRows(rows) {
  return rows.map(row => [...row].map(letter => letter === '-' ? null : Logic.makeGem(C[letter], null)));
}

function gemMultiset(board) {
  return board.flat().filter(Boolean).map(gem => `${gem.color || '*'}:${gem.special || '-'}`).sort();
}

// Stable public contract.
assert.deepEqual(Logic.GEM_TYPES, ['jade', 'amber', 'ruby', 'sapphire', 'amethyst', 'pearl']);
assert.deepEqual(Logic.SPECIALS, ['row', 'column', 'bomb', 'prism']);
assert.equal(Logic.CONFIG.rows, 8);
assert.equal(Logic.CONFIG.cols, 8);
assert.equal(Logic.CONFIG.moves, 24);
assert.equal(Logic.CONFIG.target, 9000);
assert.equal(Logic.CONFIG.pandaCharge, 5);
assert.ok(Object.isFrozen(Logic.GEM_TYPES));
assert.ok(Object.isFrozen(Logic.CONFIG));
assert.ok(Object.isFrozen(Logic));
assert.deepEqual(Logic.makeGem('jade', 'row'), { color: 'jade', special: 'row' });
assert.deepEqual(Logic.makeGem('ruby', 'prism'), { color: null, special: 'prism' });
assert.throws(() => Logic.makeGem('unknown'), TypeError);
assert.throws(() => Logic.makeGem('jade', 'laser'), TypeError);

// Generated fields are deterministic, full, match-free and always playable.
for (let seed = 0; seed < 250; seed++) {
  const randomA = Logic.seededRandom(`board-${seed}`);
  const randomB = Logic.seededRandom(`board-${seed}`);
  const a = Logic.createBoard({ random: randomA });
  const b = Logic.createBoard({ random: randomB });
  assert.equal(Logic.boardSignature(a), Logic.boardSignature(b), 'same seed must create same board');
  assert.deepEqual(Logic.dimensions(a), { rows: 8, cols: 8 });
  assert.ok(a.every(row => row.length === 8 && row.every(Boolean)), 'board is full');
  assert.equal(Logic.findMatches(a).cells.length, 0, 'board begins without free matches');
  assert.ok(Logic.findValidMoves(a).length > 0, 'board begins with a valid move');
}
const constantBoard = Logic.createBoard({ random: () => 0 });
assert.equal(Logic.findMatches(constantBoard).cells.length, 0, 'constant RNG still yields stable board');
assert.ok(Logic.findValidMoves(constantBoard).length > 0, 'constant RNG still yields playable board');

// Match detection finds full runs and de-duplicates an overlapping T intersection.
const matchBoard = boardFromRows([
  'BCADB',
  'CAAAC',
  'DBACD',
  'ACBDB',
  'BADCB'
]);
const matches = Logic.findMatches(matchBoard);
assert.equal(matches.groups.length, 2);
assert.deepEqual(matches.groups.map(group => group.orientation).sort(), ['column', 'row']);
assert.equal(matches.cells.length, 5, 'T intersection belongs to both groups but is returned once');
assert.ok(matches.cells.some(cell => cell.row === 1 && cell.col === 2));

// Swaps clone deeply and adjacency is strictly orthogonal.
const base = Logic.createBoard({ random: Logic.seededRandom('clone') });
const baseSignature = Logic.boardSignature(base);
const swapped = Logic.swapCells(base, { row: 0, col: 0 }, { row: 0, col: 1 });
assert.equal(Logic.boardSignature(base), baseSignature, 'swap must not mutate input');
assert.notEqual(swapped[0][0], base[0][1], 'gems are cloned, not aliased');
swapped[0][0].color = 'ruby';
assert.equal(Logic.boardSignature(base), baseSignature, 'nested gem mutation cannot leak back');
assert.equal(Logic.isAdjacent({ row: 1, col: 1 }, { row: 1, col: 2 }), true);
assert.equal(Logic.isAdjacent({ row: 1, col: 1 }, { row: 2, col: 2 }), false);
assert.equal(Logic.isAdjacent({ row: 1, col: 1 }, { row: 1, col: 1 }), false);
assert.throws(() => Logic.swapCells(base, { row: -1, col: 0 }, { row: 0, col: 0 }), RangeError);

// Invalid adjacent moves return an unchanged board and no animation steps/score.
const invalidPair = (() => {
  for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
    const from = { row, col };
    for (const to of [{ row, col: col + 1 }, { row: row + 1, col }]) {
      if (Logic.inBounds(base, to) && !Logic.isProductiveSwap(base, from, to, false)) return { from, to };
    }
  }
  throw new Error('expected at least one invalid adjacent pair');
})();
const invalid = Logic.resolveTurn(base, invalidPair.from, invalidPair.to, { random: Logic.seededRandom('unused') });
assert.equal(invalid.valid, false);
assert.equal(invalid.reason, 'no-match');
assert.equal(invalid.score, 0);
assert.equal(invalid.steps.length, 0);
assert.equal(Logic.boardSignature(invalid.board), baseSignature);
assert.equal(Logic.resolveTurn(base, { row: 0, col: 0 }, { row: 2, col: 2 }).reason, 'distance');
assert.equal(Logic.resolveTurn(base, { row: 0, col: 0 }, { row: 0, col: 0 }).reason, 'same');
assert.equal(Logic.resolveTurn(base, { row: -1, col: 0 }, { row: 0, col: 0 }).reason, 'bounds');

// A standard valid move clears at least three, scores, and leaves a stable playable board.
const validMove = Logic.findValidMoves(base)[0];
const valid = Logic.resolveTurn(base, validMove.from, validMove.to, { random: Logic.seededRandom('resolve-valid') });
assert.equal(valid.valid, true);
assert.ok(valid.cleared >= 3);
assert.ok(valid.score >= 180);
assert.ok(valid.steps.length >= 1);
assert.equal(valid.steps[0].falls.length, 64, 'every settled destination has motion metadata');
assert.equal(new Set(valid.steps[0].falls.map(move => `${move.to.row}:${move.to.col}`)).size, 64, 'fall destinations are unique');
assert.equal(Logic.findMatches(valid.board).cells.length, 0);
assert.ok(Logic.findValidMoves(valid.board).length > 0);
assert.equal(Logic.boardSignature(base), baseSignature, 'valid resolution must not mutate input');

// Four in a row creates the expected horizontal line jewel at the moved destination.
const fourBoard = boardFromRows([
  'ABAAC',
  'BACDB',
  'CDBCD',
  'DCDBA',
  'BDCAB'
]);
assert.equal(Logic.findMatches(fourBoard).cells.length, 0);
const four = Logic.resolveTurn(fourBoard, { row: 1, col: 1 }, { row: 0, col: 1 }, { random: Logic.seededRandom('four'), colorCount: 5 });
assert.equal(four.valid, true);
assert.ok(four.steps[0].created.some(item => item.row === 0 && item.col === 1 && item.gem.special === 'row'));
assert.equal(four.steps[0].matched.length, 4);

// Five in a row creates a color-clearing prism.
const fiveBoard = boardFromRows([
  'AABAAC',
  'BCADBE',
  'CDBECD',
  'DCDEAB',
  'BEDABC',
  'EDCBED'
]);
assert.equal(Logic.findMatches(fiveBoard).cells.length, 0);
const five = Logic.resolveTurn(fiveBoard, { row: 1, col: 2 }, { row: 0, col: 2 }, { random: Logic.seededRandom('five') });
assert.equal(five.valid, true);
assert.ok(five.steps[0].created.some(item => item.row === 0 && item.col === 2 && item.gem.special === 'prism'));
assert.equal(five.steps[0].matched.length, 5);

// A T formation creates the 3×3 Pfotenbombe at its intersection.
const tBoard = boardFromRows([
  'BCADB',
  'AABAC',
  'DBACD',
  'CDBCA',
  'BADDB'
]);
assert.equal(Logic.findMatches(tBoard).cells.length, 0);
const tee = Logic.resolveTurn(tBoard, { row: 1, col: 3 }, { row: 1, col: 2 }, { random: Logic.seededRandom('tee'), colorCount: 5 });
assert.equal(tee.valid, true);
assert.ok(tee.steps[0].created.some(item => item.row === 1 && item.col === 2 && item.gem.special === 'bomb'));
assert.equal(tee.steps[0].matched.length, 5);

// Two disjoint T/L intersections in one Panda-Pfote move each create a bomb.
const multiTBoard = boardFromRows([
  'AACDEFA',
  'ABAEFAB',
  'CAEFABC',
  'DEFABCD',
  'EFABCBE',
  'FABCBAB',
  'ABCDEBA'
]);
assert.equal(Logic.findMatches(multiTBoard).cells.length, 0);
const multiT = Logic.resolveTurn(multiTBoard, { row: 1, col: 1 }, { row: 5, col: 5 }, { allowRemote: true, random: Logic.seededRandom('multi-tee') });
assert.equal(multiT.valid, true);
assert.deepEqual(multiT.steps[0].created.map(item => `${item.row}:${item.col}:${item.gem.special}`).sort(), ['1:1:bomb', '5:5:bomb']);
assert.equal(multiT.steps[0].matched.length, 10);

// Special expansion is recursive: row, column, bomb and prism all reach the right cells.
const specialBoard = boardFromRows([
  'ABCD',
  'BCDA',
  'CDAB',
  'DABC'
]);
specialBoard[1][1] = Logic.makeGem('ruby', 'row');
specialBoard[1][3] = Logic.makeGem('jade', 'column');
specialBoard[3][3] = Logic.makeGem('sapphire', 'bomb');
let expanded = Logic.expandSpecials(specialBoard, new Set(['1:1']), new Set());
assert.ok(['1:0', '1:1', '1:2', '1:3', '0:3', '2:3', '3:3', '2:2', '2:3', '3:2'].every(key => expanded.has(key)), 'specials trigger each other recursively');
const prismBoard = boardFromRows([
  'AAAB',
  'ACDB',
  'BCDA',
  'DABC'
]);
prismBoard[3][3] = Logic.makeGem('amber', 'prism');
expanded = Logic.expandSpecials(prismBoard, new Set(['3:3']), new Set());
assert.ok(expanded.has('0:0') && expanded.has('0:1') && expanded.has('0:2'), 'prism clears most common color');
assert.ok(expanded.has('3:3'));

// Gravity keeps the vertical order of survivors and retains their special type.
const gravityBoard = Logic.createEmptyBoard(4, 3);
gravityBoard[0][0] = Logic.makeGem('jade', 'row');
gravityBoard[2][0] = Logic.makeGem('ruby', null);
gravityBoard[1][1] = Logic.makeGem('amber', null);
const collapsed = Logic.collapseAndRefill(gravityBoard, () => 0, 4);
const gravityDetail = Logic.collapseAndRefillDetailed(gravityBoard, () => 0, 4);
assert.deepEqual(gravityDetail.board, collapsed, 'detailed gravity preserves the public board result');
assert.equal(collapsed[2][0].color, 'jade');
assert.equal(collapsed[2][0].special, 'row');
assert.equal(collapsed[3][0].color, 'ruby');
assert.equal(collapsed[3][1].color, 'amber');
assert.ok(collapsed.flat().every(Boolean));
assert.equal(gravityDetail.movements.length, 12);
assert.equal(gravityDetail.movements.filter(move => move.spawned).length, 9);
assert.ok(gravityDetail.movements.filter(move => move.spawned).every(move => move.from.row < 0 && move.distance > 0));
assert.deepEqual(
  gravityDetail.movements.find(move => !move.spawned && move.from.row === 0 && move.from.col === 0),
  { from: { row: 0, col: 0 }, to: { row: 2, col: 0 }, distance: 2, spawned: false }
);
assert.equal(new Set(gravityDetail.movements.map(move => `${move.to.row}:${move.to.col}`)).size, 12, 'gravity destinations are unique');

// Swapping a prism clears its partner color and can trigger special jewels of that color.
const prismSwapBoard = Logic.createBoard({ random: Logic.seededRandom('prism-swap-board') });
prismSwapBoard[0][0] = Logic.makeGem('jade', 'prism');
const targetColor = prismSwapBoard[0][1].color;
const targetBefore = prismSwapBoard.flat().filter(gem => gem && gem.color === targetColor).length;
const prismTurn = Logic.resolveTurn(prismSwapBoard, { row: 0, col: 0 }, { row: 0, col: 1 }, { random: Logic.seededRandom('prism-refill') });
assert.equal(prismTurn.valid, true);
assert.ok(prismTurn.steps[0].cleared.length >= targetBefore + 1);
assert.ok(prismTurn.steps[0].cleared.some(item => item.gem.special === 'prism'));

const prismChainBoard = boardFromRows(['ABCD', 'BCDA', 'CDAB', 'DABC']);
prismChainBoard[0][0] = Logic.makeGem('jade', 'prism');
prismChainBoard[2][3] = Logic.makeGem('amber', 'row');
const prismChain = Logic.resolveTurn(prismChainBoard, { row: 0, col: 0 }, { row: 0, col: 1 }, { random: Logic.seededRandom('prism-chain'), colorCount: 4 });
assert.ok(prismChain.steps[0].cleared.some(item => item.row === 2 && item.col === 3 && item.gem.special === 'row'));
assert.ok([0, 1, 2, 3].every(col => prismChain.steps[0].cleared.some(item => item.row === 2 && item.col === col)), 'prism-triggered line clears its row');

const doublePrismBoard = boardFromRows(['ABCD', 'BCDA', 'CDAB', 'DABC']);
doublePrismBoard[0][0] = Logic.makeGem('jade', 'prism');
doublePrismBoard[0][1] = Logic.makeGem('amber', 'prism');
const doublePrism = Logic.resolveTurn(doublePrismBoard, { row: 0, col: 0 }, { row: 0, col: 1 }, { random: Logic.seededRandom('double-prism'), colorCount: 4 });
assert.equal(doublePrism.steps[0].cleared.length, 16, 'two prisms clear the complete board');

// A swapped prism clears exactly its partner colour (it no longer also fires the most common colour).
const prismOnlyBoard = boardFromRows(['ABCDEF', 'BCDEFA', 'CDEFAB', 'DEFABC', 'EFABCD', 'FABCDE']);
prismOnlyBoard[0][0] = Logic.makeGem('jade', 'prism');
const prismOnly = Logic.resolveTurn(prismOnlyBoard, { row: 0, col: 0 }, { row: 0, col: 1 }, { random: Logic.seededRandom('prism-only') });
assert.ok(prismOnly.steps[0].cleared.every(item => item.gem.special === 'prism' || item.gem.color === 'amber'), 'prism swap clears only the partner colour');
assert.equal(prismOnly.steps[0].cleared.length, 1 + prismOnlyBoard.flat().filter(gem => gem.color === 'amber').length);
assert.equal(prismOnly.steps[0].activations[0].special, 'prism');
assert.equal(prismOnly.steps[0].activations[0].targetColor, 'amber');
assert.ok(prismOnly.steps[0].cleared.every(item => item.cause === 0), 'prism rays are linked to the prism activation');

// Chain timing metadata: a line clears outward one step per cell, a bomb hit later fires afterwards.
const timingBoard = boardFromRows(['ABCDEF', 'BCDEFA', 'CDEFAB', 'DEFABC', 'EFABCD', 'FABCDE']);
timingBoard[2][1] = Logic.makeGem('ruby', 'row');
timingBoard[2][5] = Logic.makeGem('amber', 'bomb');
const timing = Logic.expandSpecialsDetailed(timingBoard, new Set(['2:1']), new Set());
assert.equal(timing.times.get('2:1'), 0);
assert.equal(timing.times.get('2:0'), 1);
assert.equal(timing.times.get('2:4'), 3);
assert.equal(timing.times.get('2:5'), 4, 'beam reaches the bomb after four cells');
assert.equal(timing.times.get('1:5'), 5, 'bomb fires one step after it is reached');
assert.deepEqual(timing.activations.map(item => item.special), ['row', 'bomb']);
assert.equal(timing.causes.get('3:4'), 1, 'bomb cells point to the bomb activation');

// Fundstücke: only spawned gems carry them, the cap is respected, the main RNG stream is untouched.
assert.deepEqual(Logic.BOOSTERS, ['hammer', 'cross', 'color']);
assert.deepEqual(Logic.makeGem('jade', null, 'hammer'), { color: 'jade', special: null, treasure: 'hammer' });
assert.deepEqual(Logic.cloneGem(Logic.makeGem('jade', null, 'cross')), { color: 'jade', special: null, treasure: 'cross' });
assert.throws(() => Logic.makeGem('jade', null, 'sword'), TypeError);
const emptyColumn = Logic.createEmptyBoard(4, 3);
emptyColumn[3][0] = Logic.makeGem('ruby', null);
const withTreasure = Logic.collapseAndRefillDetailed(emptyColumn, Logic.seededRandom('fund-main'), 4, { random: () => 0, chance: 1, max: 2 });
const withoutTreasure = Logic.collapseAndRefillDetailed(emptyColumn, Logic.seededRandom('fund-main'), 4);
assert.equal(Logic.countTreasures(withTreasure.board), 2, 'treasure cap is respected');
assert.equal(Logic.countTreasures(withoutTreasure.board), 0, 'no treasures without the option');
assert.equal(Logic.boardSignature(withTreasure.board), Logic.boardSignature(withoutTreasure.board), 'treasures do not consume the main random stream');
assert.ok(!withTreasure.board[3][0].treasure, 'survivors never gain a treasure');

const treasureTurnBoard = Logic.createBoard({ random: Logic.seededRandom('treasure-turn') });
const treasureMove = Logic.findValidMoves(treasureTurnBoard)[0];
const treasureCell = Logic.resolveTurn(treasureTurnBoard, treasureMove.from, treasureMove.to, { random: Logic.seededRandom('x') }).steps[0].cleared[0];
treasureTurnBoard[treasureCell.row][treasureCell.col].treasure = 'color';
const treasureTurn = Logic.resolveTurn(treasureTurnBoard, treasureMove.from, treasureMove.to, { random: Logic.seededRandom('x') });
assert.ok(treasureTurn.collected.some(item => item.treasure === 'color' && item.row === treasureCell.row && item.col === treasureCell.col), 'clearing a treasure gem collects it');

// Booster: free, valid on any gem, cascades settle to a stable playable board.
const boosterBase = Logic.createBoard({ random: Logic.seededRandom('booster-base') });
const boosterSignature = Logic.boardSignature(boosterBase);
const hammer = Logic.useBooster(boosterBase, 'hammer', { row: 4, col: 4 }, { random: Logic.seededRandom('booster-a') });
assert.equal(hammer.valid, true);
assert.ok(hammer.steps[0].cleared.some(item => item.row === 4 && item.col === 4));
assert.equal(hammer.steps[0].activations[0].special, 'hammer');
assert.equal(Logic.findMatches(hammer.board).cells.length, 0);
assert.ok(Logic.findValidMoves(hammer.board).length > 0);
assert.equal(Logic.boardSignature(boosterBase), boosterSignature, 'booster must not mutate input');
const cross = Logic.useBooster(boosterBase, 'cross', { row: 2, col: 5 }, { random: Logic.seededRandom('booster-b') });
assert.ok(cross.steps[0].cleared.length >= 15, 'cross clears row and column');
assert.ok([0, 1, 2, 3, 4, 5, 6, 7].every(col => cross.steps[0].cleared.some(item => item.row === 2 && item.col === col)));
assert.ok([0, 1, 2, 3, 4, 5, 6, 7].every(row => cross.steps[0].cleared.some(item => item.row === row && item.col === 5)));
const colorTarget = boosterBase[0][0].color;
const colorBoost = Logic.useBooster(boosterBase, 'color', { row: 0, col: 0 }, { random: Logic.seededRandom('booster-c') });
assert.equal(colorBoost.steps[0].cleared.length, boosterBase.flat().filter(gem => gem.color === colorTarget).length, 'colour booster clears one colour');
assert.equal(colorBoost.steps[0].activations[0].targetColor, colorTarget);
assert.equal(Logic.useBooster(boosterBase, 'laser', { row: 0, col: 0 }).valid, false);
assert.equal(Logic.useBooster(boosterBase, 'hammer', { row: 9, col: 0 }).reason, 'bounds');
assert.equal(Logic.CONFIG.boosterMax, 3);

// Panda-Pfote supports exactly the promised non-adjacent productive swap.
let remoteFixture = null;
for (let seed = 0; seed < 30 && !remoteFixture; seed++) {
  const board = Logic.createBoard({ random: Logic.seededRandom('remote-' + seed) });
  const positions = board.flatMap((row, r) => row.map((_gem, c) => ({ row: r, col: c })));
  for (let i = 0; i < positions.length && !remoteFixture; i++) {
    for (let j = i + 1; j < positions.length; j++) {
      if (!Logic.isAdjacent(positions[i], positions[j]) && Logic.isProductiveSwap(board, positions[i], positions[j], true)) {
        remoteFixture = { board, from: positions[i], to: positions[j] };
        break;
      }
    }
  }
}
assert.ok(remoteFixture, 'a productive non-adjacent Panda-Pfote fixture exists');
assert.equal(Logic.isProductiveSwap(remoteFixture.board, remoteFixture.from, remoteFixture.to, false), false);
const remoteTurn = Logic.resolveTurn(remoteFixture.board, remoteFixture.from, remoteFixture.to, { allowRemote: true, random: Logic.seededRandom('remote-refill') });
assert.equal(remoteTurn.valid, true);
assert.equal(remoteTurn.usedPower, true);
assert.ok(remoteTurn.cleared >= 3);

// Reshuffling preserves the exact gem multiset whenever the bounded shuffle succeeds.
const shuffleSource = Logic.createBoard({ random: Logic.seededRandom('shuffle-source') });
shuffleSource[0][0] = Logic.makeGem('jade', 'row');
shuffleSource[1][1] = Logic.makeGem('amber', 'bomb');
const shuffledResult = Logic.reshuffleBoard(shuffleSource, Logic.seededRandom('shuffle-order'));
assert.equal(shuffledResult.changed, true);
if (shuffledResult.preserved) assert.deepEqual(gemMultiset(shuffledResult.board), gemMultiset(shuffleSource));
assert.equal(Logic.findMatches(shuffledResult.board).cells.length, 0);
assert.ok(Logic.findValidMoves(shuffledResult.board).length > 0);

// The round is meaningfully balanced: unlike the minimum possible score, the
// target is not guaranteed, while ordinary deterministic play can still win.
function playFirstMoves(seed) {
  const random = Logic.seededRandom(seed);
  let board = Logic.createBoard({ random });
  let score = 0;
  for (let turn = 0; turn < Logic.CONFIG.moves; turn++) {
    const move = Logic.findValidMoves(board)[0];
    const result = Logic.resolveTurn(board, move.from, move.to, { random });
    score += result.score;
    board = result.board;
  }
  return score;
}
assert.ok(Logic.CONFIG.moves * 3 * 60 < Logic.CONFIG.target, 'the loss branch is mathematically reachable');
assert.ok(playFirstMoves('outcome-0') < Logic.CONFIG.target, 'deterministic ordinary play can lose');
assert.ok(playFirstMoves('outcome-5') >= Logic.CONFIG.target, 'deterministic ordinary play can win');

// Stress thousands of real turn resolutions: no residual match, dead board or mutation leak.
for (let seed = 0; seed < 120; seed++) {
  const random = Logic.seededRandom('stress-' + seed);
  let board = Logic.createBoard({ random });
  for (let turn = 0; turn < 10; turn++) {
    const moves = Logic.findValidMoves(board);
    assert.ok(moves.length, `seed ${seed}, turn ${turn}: valid move exists`);
    const before = Logic.boardSignature(board);
    const result = Logic.resolveTurn(board, moves[turn % moves.length].from, moves[turn % moves.length].to, { random });
    assert.equal(result.valid, true, `seed ${seed}, turn ${turn}: selected move resolves`);
    assert.equal(Logic.boardSignature(board), before, `seed ${seed}, turn ${turn}: input not mutated`);
    assert.equal(Logic.findMatches(result.board).cells.length, 0, `seed ${seed}, turn ${turn}: stable board`);
    assert.ok(Logic.findValidMoves(result.board).length, `seed ${seed}, turn ${turn}: playable board`);
    assert.ok(result.steps.length > 0 && result.steps.length <= 40, `seed ${seed}, turn ${turn}: bounded cascades`);
    board = result.board;
  }
}

// v2.9: Level-Reise (20 Kapitel-Level + Meister-Level 21+), Kristallfrost, Sterne, Truhen, Serien-Boni & Ränge.
assert.equal(Logic.LEVELS.length, 20);
assert.equal(Logic.CHAPTERS.length, 5);
assert.ok(Logic.STAR_CHESTS.length >= 5);
assert.ok(Logic.GARDEN_RANKS.length >= 5);
assert.ok(Logic.TROPHIES.length >= 6);
for (let id = 1; id <= 40; id++) {
  const lv = Logic.getLevel(id);
  assert.equal(lv.id, id);
  assert.ok(lv.moves >= 20 && lv.moves <= 30, `Level ${id}: sinnvolle Zugzahl`);
  assert.ok(lv.stars.length === 3 && lv.stars[0] < lv.stars[1] && lv.stars[1] < lv.stars[2], `Level ${id}: aufsteigende Stern-Schwellen`);
  assert.ok(lv.goals.length >= 1, `Level ${id}: mindestens ein Ziel`);
  const palette = Logic.GEM_TYPES.slice(0, lv.colorCount);
  const frostSum = lv.frostPattern ? Logic.countFrost(Logic.createFrostGrid(lv.frostPattern)) : 0;
  for (const goal of lv.goals) {
    if (goal.type === 'frost') assert.equal(goal.target, frostSum, `Level ${id}: Frostziel passt exakt zum Muster`);
    if (goal.type === 'collect') assert.ok(palette.includes(goal.color), `Level ${id}: Sammelfarbe ${goal.color} ist im Farbpool`);
  }
}

// Frost-Mechanik: 1-lagiger und 2-lagiger Frost wird schrittweise abgetragen ohne Eingabe-Mutation.
{
  const frostBoard = Logic.createBoard({ random: Logic.seededRandom('frost-unit') });
  const frostGrid = Logic.createFrostGrid('cross20');
  const beforeFrostCount = Logic.countFrost(frostGrid);
  assert.equal(beforeFrostCount, 20);
  assert.equal(frostGrid[3][3], 2, 'Zentrum von cross20 hat Doppelfrost');
  const hit1 = Logic.useBooster(frostBoard, 'hammer', { row: 3, col: 3 }, { random: Logic.seededRandom('f1'), frost: frostGrid });
  assert.equal(hit1.valid, true);
  assert.equal(frostGrid[3][3], 2, 'Eingabe-Frostgitter bleibt unverändert');
  assert.ok(hit1.frostBroken >= 1);
  assert.equal(hit1.frost[3][3], 1, 'Doppelfrost schrumpft auf einfachen Frost');
  const hit2 = Logic.useBooster(hit1.board, 'hammer', { row: 3, col: 3 }, { random: Logic.seededRandom('f2'), frost: hit1.frost });
  assert.equal(hit2.frost[3][3], 0, 'Zweiter Treffer bricht die verbleibende Frostschicht');
}

// Zielauswertung, Sterne, Serien-Boni, Truhen und Garten-Ränge.
{
  const lv3 = Logic.getLevel(3);
  const partial = Logic.evaluateGoals(lv3, { collected: {}, specialsTriggered: 0 }, 4000, 5);
  assert.equal(partial.allDone, false);
  assert.equal(partial.items[0].current, 7);
  const cleared = Logic.evaluateGoals(lv3, { collected: {}, specialsTriggered: 0 }, 9500, 0);
  assert.equal(cleared.allDone, true);
  assert.equal(Logic.computeStars(lv3, 4000, false), 0);
  assert.equal(Logic.computeStars(lv3, 6000, true), 1);
  assert.equal(Logic.computeStars(lv3, 9500, true), 2);
  assert.equal(Logic.computeStars(lv3, 14000, true), 3);

  const streakBoard = Logic.createBoard({ random: Logic.seededRandom('streak-test') });
  const perk3 = Logic.applyStreakPerks(streakBoard, 3, Logic.seededRandom('streak-rng'));
  assert.equal(perk3.startCharge, 3);
  assert.equal(perk3.placed.length, 2);
  assert.equal(Logic.getGardenRank(0).title, 'Bambus-Lehrling');
  assert.equal(Logic.getGardenRank(50).title, 'Juwelen-Großmeister');
  assert.equal(Logic.nextStarChest(6, []).ready, true);
  assert.equal(Logic.nextStarChest(6, ['chest-6']).ready, false);
}

// Static page contract: standalone, accessible, animated, audible and collection-linked.
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, 'styles.css'), 'utf8');
const game = fs.readFileSync(path.join(__dirname, 'game.js'), 'utf8');
assert.match(html, /<html lang="de">/);
assert.match(html, /<title>Des Pandas Juwelen/);
assert.match(html, /href="\.\.\/index\.html"/);
assert.match(html, /src="jewels-logic\.js" defer/);
assert.match(html, /src="game\.js" defer/);
assert.match(html, /id="board" class="board" role="grid"[^>]+aria-rowcount="8"[^>]+aria-colcount="8"/);
assert.match(html, /aria-live="polite"/);
assert.match(html, /role="dialog" aria-modal="true"/);
assert.match(html, /id="level-modal"/);
assert.match(html, /class="level-strip"/);
assert.match(html, /id="result-stars"/);
assert.match(html, /id="result-next-btn"/);
assert.match(html, /Panda-Pfote/);
assert.match(html, /id="board-effects" class="board-effects"/);
assert.match(html, /id="level-banner" class="level-banner" hidden/);
assert.doesNotMatch(html, /onclick=/);
assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
assert.match(css, /min-height: 2\.75rem/);
assert.match(css, /\.cell\.frost-1/);
assert.match(css, /\.cell\.frost-2/);
assert.match(html, /id="special-tip" class="special-tip" hidden/);
assert.match(html, /class="treasure-bag"/);
for (const booster of ['hammer', 'cross', 'color']) assert.match(html, new RegExp('class="bag-slot" data-booster="' + booster + '"'));
assert.match(html, /class="gem gem-sapphire special-row"/, 'legend shows a real line jewel');
assert.match(game, /des-pandas-juwelen-settings-v1/, 'settings key stays stable so saved high scores survive');
assert.match(game, /Logic\.useBooster/);
assert.match(game, /Logic\.evaluateGoals/);
assert.match(game, /Logic\.applyStreakPerks/);
for (const animation of ['jewel-swap', 'jewel-reject', 'jewel-crack', 'jewel-merge', 'jewel-fall', 'jewel-enter', 'special-born', 'jewel-victory', 'jewel-shuffle-out', 'prism-glow', 'board-shake', 'hint-nudge', 'bomb-throb', 'star-pop', 'frost-crack']) {
  assert.match(css, new RegExp('@keyframes ' + animation), `${animation} animation exists`);
}
assert.match(game, /AudioContext \|\| window\.webkitAudioContext/);
assert.match(game, /oscillator\.onended =/);
assert.match(game, /masterGain\.gain\.value = 0/);
assert.match(game, /rowElement\.setAttribute\('role', 'row'\)/);
assert.match(game, /addEventListener\('pointerdown'/);
assert.match(game, /setPointerCapture/);
assert.match(game, /preventDefault\(\)/);
assert.match(game, /waitForMotion/);
assert.match(game, /movement\.distance/);
assert.match(game, /state\.status = 'celebrating'/);
assert.match(game, /Logic\.createEmptyBoard\(Logic\.CONFIG\.rows, Logic\.CONFIG\.cols\)/);
assert.match(game, /window\.PandaJewels = Object\.freeze/);
assert.doesNotMatch(game, /\.innerHTML\s*=/);

// v3.1: Farbunterscheidbarkeit, Schliffe und Synchronisation zwischen CSS-Nachtpalette und GEM_HEX.
{
  const gemNames = ['jade', 'amber', 'ruby', 'sapphire', 'amethyst', 'pearl'];
  const rootBlock = (css.match(/:root\s*\{([\s\S]*?)\}/) || [])[1] || '';
  const nightBlock = (css.match(/html\[data-game-style="night"\]\s*\{([\s\S]*?)\}/) || [])[1] || '';
  const contrastBlock = (css.match(/html\[data-game-style="contrast"\]\s*\{([\s\S]*?)\}/) || [])[1] || '';
  assert.ok(rootBlock && nightBlock && contrastBlock, 'CSS theme token blocks exist for :root, night and contrast');

  const nightMid = {};
  for (const name of gemNames) {
    const tokenRe = new RegExp(`--gem-${name}-mid:\\s*(#[0-9a-fA-F]{6})\\s*;`);
    assert.match(rootBlock, tokenRe, `:root defines --gem-${name}-mid`);
    const nightMatch = nightBlock.match(tokenRe);
    assert.ok(nightMatch, `night defines --gem-${name}-mid`);
    assert.match(contrastBlock, tokenRe, `contrast defines --gem-${name}-mid`);
    nightMid[name] = nightMatch[1].toLowerCase();
  }

  const hexList = (game.match(/const GEM_HEX = Object\.freeze\(\{([\s\S]*?)\}\);/) || [])[1] || '';
  for (const name of gemNames) {
    const gemHexMatch = hexList.match(new RegExp(`${name}:\\s*'(#[0-9a-fA-F]{6})'`));
    assert.ok(gemHexMatch, `GEM_HEX defines ${name}`);
    assert.equal(gemHexMatch[1].toLowerCase(), nightMid[name], `GEM_HEX.${name} matches night --gem-${name}-mid`);
  }

  const cuts = new Set();
  for (const name of gemNames) {
    const rule = css.match(new RegExp(`\\.gem-${name}\\s*\\{([\\s\\S]*?)\\}`));
    assert.ok(rule, `.gem-${name} rule exists`);
    const clip = rule[1].match(/clip-path:\s*([^;]+);/);
    assert.ok(clip, `.gem-${name} defines its own clip-path cut`);
    cuts.add(clip[1].trim());
  }
  assert.equal(cuts.size, 6, 'all 6 gem types have distinct clip-path gemstone cuts');

  function hexToLinearRgb(hex) {
    return [1, 3, 5].map(i => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
  }
  function relativeLuminance(hex) {
    const [r, g, b] = hexToLinearRgb(hex);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function contrastRatio(hexA, hexB) {
    const l1 = relativeLuminance(hexA);
    const l2 = relativeLuminance(hexB);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  function rgbToOklab(hex) {
    const [r, g, b] = hexToLinearRgb(hex);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return {
      L: 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
      a: 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
      b: 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    };
  }
  for (const name of gemNames) {
    const cr = contrastRatio(nightMid[name], '#17202b');
    assert.ok(cr >= 3.5, `night ${name} (${nightMid[name]}) contrast on dark cell #17202b is ${cr.toFixed(2)} >= 3.5`);
  }
  let minPairDelta = Infinity;
  for (let i = 0; i < gemNames.length; i++) {
    for (let j = i + 1; j < gemNames.length; j++) {
      const o1 = rgbToOklab(nightMid[gemNames[i]]);
      const o2 = rgbToOklab(nightMid[gemNames[j]]);
      const delta = Math.hypot(o1.L - o2.L, o1.a - o2.a, o1.b - o2.b) * 100;
      if (delta < minPairDelta) minPairDelta = delta;
    }
  }
  assert.ok(minPairDelta >= 18, `minimum OKLab distance across all 6 night gems is ${minPairDelta.toFixed(1)} >= 18`);
}

for (const file of ['jewels-logic.js', 'game.js', 'styles.css', 'README.md']) {
  assert.ok(fs.existsSync(path.join(__dirname, file)), `${file} exists`);
}
assert.ok(fs.existsSync(path.join(__dirname, '..', 'index.html')), 'collection launcher exists');

console.log('panda jewels smoke ok (40 Level, Frost, Sterne, Truhen, Serien-Boni, Spezialsteine & Booster)');
