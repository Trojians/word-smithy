// Bootstrap: build one shift, bind input, run the clock. With
// ?shot=<name>&seed=<n> in the URL, stage a deterministic scene for
// screenshots instead of waiting for a player.
import { newGame, startShift, tick } from "./state.js";
import { render } from "./render.js";
import { bindInput } from "./input.js";
import { loadMuted, playFanfare, playTick, setMuted } from "./audio.js";
import { stageShot } from "./shots.js";

const params = new URLSearchParams(location.search);
const seedParam = params.get("seed");
const seed = seedParam === null ? undefined : Number(seedParam) || 0;

let game = newGame(seed);
try {
  game.best = Number(localStorage.getItem("word-smithy-best") || 0);
} catch { /* no storage: best stays 0 */ }
game.muted = loadMuted();
setMuted(game.muted);

function restart() {
  const best = Math.max(game.best, game.score);
  try {
    localStorage.setItem("word-smithy-best", String(best));
  } catch { /* ignore */ }
  game = newGame();
  game.best = best;
  game.muted = loadMuted();
  render(game);
}

bindInput(game, {
  onRestart: restart,
  onMute: () => {},
});

const shot = params.get("shot");
if (shot) {
  stageShot(shot, game);
} else {
  render(game);
}

// One-second clock. Ticks and ends the shift; the fanfare plays
// once, the moment the shift ends.
setInterval(() => {
  if (game.phase !== "playing") return;
  const wasOver = game.phase === "over";
  tick(game, 1);
  if (game.timeLeft <= 10 && game.timeLeft > 0) playTick();
  if (game.phase === "over" && !wasOver) {
    playFanfare();
    try {
      const best = Math.max(game.best, game.score);
      localStorage.setItem("word-smithy-best", String(best));
      game.best = best;
    } catch { /* ignore */ }
  }
  render(game);
}, 1000);

// For playtests and the shot stager: the live game object.
window.__smithy = { get game() { return game; }, restart };
