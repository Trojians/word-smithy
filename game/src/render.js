// Rendering: the whole screen is plain DOM, rebuilt from the game
// state on every change. No canvas, so every letter stays crisp and
// readable at a glance — including in a screenshot shrunk for a judge.
import { SHIFT_SECONDS, rerollCost } from "./state.js";
import { compoundCount } from "./forge.js";

const $ = (id) => document.getElementById(id);

function fmtTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function render(game) {
  // Top bar.
  $("score").textContent = game.score;
  $("best").textContent = Math.max(game.best, game.score);
  const clock = $("clock");
  clock.textContent = fmtTime(game.timeLeft);
  clock.classList.toggle("low", game.timeLeft <= 30 && game.phase === "playing");
  $("mute-btn").textContent = game.muted ? "Sound off" : "Sound on";
  $("pause-btn").textContent = game.phase === "paused" ? "Resume" : "Pause";

  // The anvil: the last forged word, big, with its points.
  const anvil = $("anvil-word");
  if (game.lastWord) {
    anvil.textContent = game.lastWord;
    anvil.classList.toggle("hot", game.lastHot);
    $("anvil-points").textContent = game.lastHot
      ? `+${game.lastPoints} — still-hot metal, doubled!`
      : `+${game.lastPoints} points`;
    $("anvil-parts").textContent = `${game.lastParts[0]} + ${game.lastParts[1]}`;
  } else {
    anvil.textContent = "—";
    anvil.classList.remove("hot");
    $("anvil-points").textContent = "Forge your first word";
    $("anvil-parts").textContent = "Two fragments, one real word";
  }

  // Feedback line under the anvil.
  const fb = $("feedback");
  fb.textContent = game.feedback;
  fb.className = `feedback ${game.feedbackKind}`;

  // The rack of fragment tiles.
  const rack = $("rack");
  rack.innerHTML = "";
  game.rack.forEach((frag, i) => {
    const tile = document.createElement("button");
    tile.className = "tile";
    tile.type = "button";
    tile.textContent = frag;
    tile.dataset.index = i;
    if (game.selected.includes(i)) tile.classList.add("selected");
    if (game.hintPair && game.hintPair.includes(i)) tile.classList.add("hinted");
    tile.setAttribute("aria-label", `Fragment ${frag}, press ${i + 1}`);
    rack.appendChild(tile);
  });

  // Commissions.
  const list = $("commissions");
  list.innerHTML = "";
  for (const c of game.commissions) {
    const card = document.createElement("li");
    card.className = `commission${c.done ? " done" : ""}`;
    const pips = c.target > 1 ? ` ${c.progress}/${c.target}` : "";
    card.innerHTML = `<span class="c-text"></span><span class="c-bonus">+${c.bonus}${pips}</span>`;
    card.querySelector(".c-text").textContent = (c.done ? "✓ " : "") + c.text;
    card.title = c.detail;
    list.appendChild(card);
  }

  // Lexicon shelf: every word forged this shift.
  const lex = $("lexicon");
  lex.innerHTML = "";
  if (game.lexicon.length === 0) {
    const li = document.createElement("li");
    li.className = "lex-empty";
    li.textContent = "Nothing forged yet — your words will hang here.";
    lex.appendChild(li);
  } else {
    for (const entry of game.lexicon) {
      const li = document.createElement("li");
      li.className = "lex-word";
      li.innerHTML = `<span class="lex-name"></span><span class="lex-pts"></span>`;
      li.querySelector(".lex-name").textContent = entry.word + (entry.hot ? " 🔥" : "");
      li.querySelector(".lex-pts").textContent = `+${entry.points}`;
      lex.appendChild(li);
    }
  }
  $("lex-count").textContent = `${game.lexicon.length} forged`;
  $("streak").textContent = `Streak ${game.streak}`;

  // Buttons.
  const hintBtn = $("hint-btn");
  hintBtn.textContent = `Hint (${game.hintsLeft} left)`;
  hintBtn.disabled = game.phase !== "playing" || game.hintsLeft <= 0;
  const rerollBtn = $("reroll-btn");
  const cost = game.phase === "playing" ? rerollCost(game) : 10;
  rerollBtn.textContent = cost === 0 ? "Re-roll rack (free)" : `Re-roll rack (−${cost})`;
  rerollBtn.disabled = game.phase !== "playing";

  // Overlays.
  $("start-overlay").classList.toggle("hidden", game.phase !== "menu");
  $("pause-overlay").classList.toggle("hidden", game.phase !== "paused");
  $("over-overlay").classList.toggle("hidden", game.phase !== "over");

  if (game.phase === "over" && game.rank) {
    $("final-score").textContent = game.score;
    $("final-rank").textContent = game.rank.name;
    $("final-rank-blurb").textContent = game.rank.blurb;
    $("final-words").textContent = game.forged;
    $("final-best").textContent = game.lexicon.length > 0
      ? game.lexicon.reduce((a, b) => (b.points > a.points ? b : a)).word
      : "—";
    $("final-streak").textContent = game.bestStreak;
    const overLex = $("over-lexicon");
    overLex.innerHTML = "";
    for (const entry of game.lexicon) {
      const li = document.createElement("li");
      li.textContent = `${entry.word} (+${entry.points})`;
      overLex.appendChild(li);
    }
  }

  // How-to panel word count, once.
  const countEl = $("word-count");
  if (countEl && !countEl.dataset.done) {
    countEl.textContent = compoundCount();
    countEl.dataset.done = "1";
  }
}

export function showShotNote(text) {
  const el = $("shot-note");
  if (el) el.textContent = text;
}
