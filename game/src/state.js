// Game state: one shift at the smithy. A plain object plus the
// functions that change it; rendering and input only ever call these.
import { COMPOUNDS, FRAGMENTS, lookupWord, wordsWith } from "./words.js";
import { mulberry32, newBag, dealRack, drawReplacements } from "./deck.js";
import { applyCommissions, dealCommissions, isHot, rankFor, scoreWord } from "./forge.js";

export const SHIFT_SECONDS = 180;
export const MAX_HINTS = 3;

// A new shift. Seed picks the shuffle; no seed means a fresh random one.
export function newGame(seed) {
  const actualSeed = seed === undefined ? Math.floor(Math.random() * 2147483647) : seed;
  const random = mulberry32(actualSeed);
  const bag = newBag(random, FRAGMENTS);
  const game = {
    seed: actualSeed,
    random,
    bag,
    rack: dealRack(bag, random, FRAGMENTS),
    selected: [],
    score: 0,
    best: 0,
    timeLeft: SHIFT_SECONDS,
    phase: "menu", // menu | playing | paused | over
    streak: 0,
    bestStreak: 0,
    forged: 0,
    misses: 0,
    hintsLeft: MAX_HINTS,
    hintPair: null,
    lexicon: [],
    lastWord: null,
    lastParts: null,
    lastHot: false,
    lastPoints: 0,
    feedback: "Pick two fragments and forge them into a real word.",
    feedbackKind: "info",
    commissions: dealCommissions(random),
    justCompleted: [],
    rerolls: 0,
    muted: false,
  };
  // A rack with no forge at all is a dead rack: plant one real pair.
  ensurePair(game);
  return game;
}

export function startShift(game) {
  game.phase = "playing";
  game.feedback = "The shift has begun — forge away!";
  game.feedbackKind = "info";
}

// Is there any forge at all in this rack?
export function findPairInRack(game) {
  for (let i = 0; i < game.rack.length; i++) {
    for (let j = 0; j < game.rack.length; j++) {
      if (i === j) continue;
      if (lookupWord(game.rack[i], game.rack[j])) return [i, j];
    }
  }
  return null;
}

// Guarantee the rack always holds at least one forge: when a deal
// leaves none, plant a real pair in the last two slots. The pair is
// drawn at random from the book, so no two shifts plant the same one.
function ensurePair(game) {
  if (findPairInRack(game)) return;
  const words = Object.keys(COMPOUNDS);
  const word = words[Math.floor(game.random() * words.length)];
  game.rack[game.rack.length - 2] = COMPOUNDS[word][0];
  game.rack[game.rack.length - 1] = COMPOUNDS[word][1];
}

// A re-roll is free when the rack holds no forge at all; otherwise
// it costs 10 points (never below zero).
export function rerollCost(game) {
  return findPairInRack(game) ? 10 : 0;
}

export function reroll(game) {
  if (game.phase !== "playing") return false;
  const cost = rerollCost(game);
  if (game.score < cost) return false;
  game.score -= cost;
  game.rerolls += 1;
  const out = new Set();
  while (out.size < 3) out.add(Math.floor(game.random() * game.rack.length));
  const fresh = drawReplacements(game.bag, game.random, FRAGMENTS, 3);
  let k = 0;
  for (const idx of out) game.rack[idx] = fresh[k++];
  ensurePair(game);
  game.selected = [];
  game.hintPair = null;
  game.feedback = cost === 0
    ? "No forge in that rack — fresh metal, on the house."
    : "Three fresh fragments, 10 points. Look for the join!";
  game.feedbackKind = "info";
  return true;
}

// Toggle one rack tile. Two selected tiles forge at once.
export function selectTile(game, index) {
  if (game.phase !== "playing") return null;
  game.hintPair = null;
  const at = game.selected.indexOf(index);
  if (at !== -1) {
    game.selected.splice(at, 1);
    return null;
  }
  game.selected.push(index);
  if (game.selected.length === 2) {
    const result = forgeSelected(game);
    game.selected = [];
    return result;
  }
  return null;
}

// The forge itself: two selected tiles either join into a real word
// or clatter apart. Returns what happened, for sound and animation.
export function forgeSelected(game) {
  const [i, j] = game.selected;
  const first = game.rack[i];
  const second = game.rack[j];
  const word = lookupWord(first, second);
  if (!word) {
    game.streak = 0;
    game.misses += 1;
    const partners = wordsWith(first).filter((w) => COMPOUNDS[w][0] === first);
    const hint = partners.length > 0
      ? `${first} joins ${partners[0].slice(first.length)} — try a partner for ${first}.`
      : `${first} and ${second} never join. Try another pair.`;
    game.feedback = `No such word. ${hint}`;
    game.feedbackKind = "miss";
    return { ok: false, first, second };
  }
  const hot = isHot(first, game.lastParts) || isHot(second, game.lastParts);
  const points = scoreWord(word, hot);
  game.score += points;
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  game.forged += 1;
  game.lastWord = word;
  game.lastParts = [first, second];
  game.lastHot = hot;
  game.lastPoints = points;
  game.lexicon.push({ word, points, hot });
  // Consumed fragments are replaced by fresh ones from the bag.
  const fresh = drawReplacements(game.bag, game.random, FRAGMENTS, 2);
  game.rack[i] = fresh[0];
  game.rack[j] = fresh[1];
  ensurePair(game);
  const { bonus, completed } = applyCommissions(game.commissions, {
    word, streak: game.streak, hot,
  });
  game.justCompleted = completed;
  if (bonus > 0) game.score += bonus;
  game.feedback = hot
    ? `${word}! Still-hot metal — double points, ${points}!`
    : `${word}! Forged for ${points} points.`;
  if (bonus > 0) game.feedback += ` Commission done: +${bonus}!`;
  game.feedbackKind = "hit";
  return { ok: true, word, points, hot, bonus, completed };
}

// A hint highlights one real pair in the rack, or says there is none.
export function useHint(game) {
  if (game.phase !== "playing" || game.hintsLeft <= 0) return false;
  const pair = findPairInRack(game);
  if (!pair) {
    game.feedback = "No forge hiding in this rack — re-roll instead (it's free right now).";
    game.feedbackKind = "info";
    return false;
  }
  game.hintsLeft -= 1;
  game.hintPair = pair;
  game.feedback = `Hint: ${game.rack[pair[0]]} and ${game.rack[pair[1]]} join. (${game.hintsLeft} left)`;
  game.feedbackKind = "info";
  return true;
}

// One clock tick (seconds). Ends the shift at zero.
export function tick(game, seconds) {
  if (game.phase !== "playing") return;
  game.timeLeft = Math.max(0, game.timeLeft - seconds);
  if (game.timeLeft === 0) endShift(game);
}

export function endShift(game) {
  game.phase = "over";
  const rank = rankFor(game.score);
  game.rank = rank;
  game.feedback = `Shift over! ${game.score} points — ${rank.name}.`;
  game.feedbackKind = "info";
}

export function togglePause(game) {
  if (game.phase === "playing") game.phase = "paused";
  else if (game.phase === "paused") game.phase = "playing";
}
