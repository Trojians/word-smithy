// Input: mouse clicks on tiles and buttons, plus the keyboard.
// Every action goes through the state functions and then re-renders,
// so a click and a keypress can never disagree about the game.
import { selectTile, useHint, reroll, togglePause, startShift } from "./state.js";
import { render } from "./render.js";
import { playClang, playThud, playChime, playClick, setMuted } from "./audio.js";

export function bindInput(game, hooks) {
  // hooks: { onRestart(newGame), onMute(muted) }
  const rack = document.getElementById("rack");
  rack.addEventListener("click", (event) => {
    const tile = event.target.closest(".tile");
    if (!tile) return;
    const result = selectTile(game, Number(tile.dataset.index));
    afterAction(game, result);
  });

  document.getElementById("hint-btn").addEventListener("click", () => {
    if (useHint(game)) playClick();
    render(game);
  });

  document.getElementById("reroll-btn").addEventListener("click", () => {
    if (reroll(game)) playClick();
    render(game);
  });

  document.getElementById("pause-btn").addEventListener("click", () => {
    togglePause(game);
    playClick();
    render(game);
  });

  document.getElementById("resume-btn").addEventListener("click", () => {
    togglePause(game);
    playClick();
    render(game);
  });

  document.getElementById("mute-btn").addEventListener("click", () => {
    game.muted = !game.muted;
    setMuted(game.muted);
    hooks.onMute(game.muted);
    render(game);
  });

  document.getElementById("start-btn").addEventListener("click", () => {
    startShift(game);
    playClick();
    render(game);
  });

  document.getElementById("again-btn").addEventListener("click", () => {
    hooks.onRestart();
  });

  document.getElementById("howto-btn").addEventListener("click", () => {
    // Show the rules again without ending the shift: pause first.
    if (game.phase === "playing") togglePause(game);
    document.getElementById("start-overlay").classList.remove("hidden");
    document.getElementById("pause-overlay").classList.add("hidden");
    document.getElementById("start-btn").textContent = "Back to the forge";
  });

  document.addEventListener("keydown", (event) => {
    if (game.phase === "menu" && (event.key === "Enter" || event.key === " ")) {
      startShift(game);
      playClick();
      render(game);
      return;
    }
    if (event.key === "m" || event.key === "M") {
      game.muted = !game.muted;
      setMuted(game.muted);
      hooks.onMute(game.muted);
      render(game);
      return;
    }
    if (event.key === "p" || event.key === "P" || event.key === "Escape") {
      if (game.phase === "playing" || game.phase === "paused") {
        togglePause(game);
        playClick();
        render(game);
      }
      return;
    }
    if (game.phase !== "playing") return;
    if (event.key >= "1" && event.key <= "8") {
      const result = selectTile(game, Number(event.key) - 1);
      afterAction(game, result);
    } else if (event.key === "h" || event.key === "H") {
      if (useHint(game)) playClick();
      render(game);
    } else if (event.key === "r" || event.key === "R") {
      if (reroll(game)) playClick();
      render(game);
    }
  });

  function afterAction(game, result) {
    if (!result) {
      render(game);
      return;
    }
    if (result.ok) {
      playClang();
      if (result.completed && result.completed.length > 0) playChime();
    } else {
      playThud();
    }
    render(game);
  }
}
