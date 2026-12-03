// The forge rules: what two fragments make, what a word is worth,
// and the commissions (jobs) that pay a bonus. Pure functions over
// the word list — no DOM, no state — so the same rules run in the
// game, in the screenshots and in tests.
import { COMPOUNDS, THEMES, lookupWord } from "./words.js";

export { lookupWord };

// A fragment is "still hot" when it was part of the word just forged:
// forging with hot metal doubles the word's points.
export function isHot(fragment, lastParts) {
  return lastParts ? lastParts.includes(fragment) : false;
}

// Points for a forged word. Base is 10 per letter; a word of 10+
// letters earns a +20 long-word bonus; hot metal doubles the total.
export function scoreWord(word, hot) {
  let points = word.length * 10;
  if (word.length >= 10) points += 20;
  if (hot) points *= 2;
  return points;
}

// Ranks for the end of a shift, by final score.
export function rankFor(score) {
  if (score >= 1500) return { name: "Master Smith", blurb: "The anvil sings your name." };
  if (score >= 1000) return { name: "Smith", blurb: "Fine work — the forge respects you." };
  if (score >= 500) return { name: "Journeyman", blurb: "Steady hands, honest words." };
  return { name: "Apprentice", blurb: "Every master was once an apprentice." };
}

// Commission kinds. A commission is a job card: do the thing, take
// the bonus, and a new job arrives.
export function makeCommission(kind, arg, random) {
  switch (kind) {
    case "theme": {
      const theme = THEMES[arg];
      return {
        kind, arg,
        text: `Forge a ${theme.label} word`,
        detail: "Any word about " + theme.label,
        target: 1, progress: 0, bonus: 75, done: false,
      };
    }
    case "long":
      return { kind, text: "Forge a word of 10+ letters", detail: "Long words pay a bonus too", target: 1, progress: 0, bonus: 75, done: false };
    case "streak":
      return { kind, text: "Forge 3 in a row, no misses", detail: "A miss resets the streak", target: 3, progress: 0, bonus: 75, done: false };
    case "five":
      return { kind, text: "Forge 5 words this shift", detail: "Any five words", target: 5, progress: 0, bonus: 75, done: false };
    case "hot":
      return { kind, text: "Forge with still-hot metal (x2)", detail: "Use a fragment from your last word", target: 1, progress: 0, bonus: 75, done: false };
    default:
      return { kind: "five", text: "Forge 5 words this shift", detail: "Any five words", target: 5, progress: 0, bonus: 75, done: false };
  }
}

// Pick three different commissions: one themed, two from the rest.
export function dealCommissions(random) {
  const themeKeys = Object.keys(THEMES);
  const theme = themeKeys[Math.floor(random() * themeKeys.length)];
  const rest = ["long", "streak", "five", "hot"];
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [
    makeCommission("theme", theme, random),
    makeCommission(rest[0], null, random),
    makeCommission(rest[1], null, random),
  ];
}

// How a forged (or missed) word moves each commission. Returns the
// bonus points earned by commissions this forge completes.
export function applyCommissions(commissions, forged) {
  let bonus = 0;
  const completed = [];
  for (const c of commissions) {
    if (c.done) continue;
    if (c.kind === "theme") {
      if (forged.word && THEMES[c.arg].words.includes(forged.word)) c.progress = 1;
    } else if (c.kind === "long") {
      if (forged.word && forged.word.length >= 10) c.progress = 1;
    } else if (c.kind === "streak") {
      c.progress = forged.word ? forged.streak : 0;
    } else if (c.kind === "five") {
      if (forged.word) c.progress += 1;
    } else if (c.kind === "hot") {
      if (forged.word && forged.hot) c.progress = 1;
    }
    if (c.progress >= c.target) {
      c.done = true;
      bonus += c.bonus;
      completed.push(c);
    }
  }
  return { bonus, completed };
}

// Number of distinct compounds in the book, for the how-to panel.
export function compoundCount() {
  return Object.keys(COMPOUNDS).length;
}
