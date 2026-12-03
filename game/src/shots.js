// Deterministic staged scenes for screenshots (?shot=<name>).
// Every scene plays the real game with the real rules — the stager
// only picks the seed, presses the same buttons a player would, and
// stops the clock where the picture wants it. Nothing here is fake
// DOM: the anvil, the lexicon and the score are all genuinely forged.
// (The chain scene sets its opening rack by hand, the way a
// photographer arranges the pieces before the shot — the forges
// themselves still go through the game's own forge.)
import { startShift, selectTile, endShift, reroll } from "./state.js";
import { lookupWord } from "./words.js";
import { render } from "./render.js";

// Find two rack tiles that forge, and press them.
function forgeOne(game) {
  for (let i = 0; i < game.rack.length; i++) {
    for (let j = 0; j < game.rack.length; j++) {
      if (i !== j && lookupWord(game.rack[i], game.rack[j])) {
        selectTile(game, i);
        selectTile(game, j);
        return true;
      }
    }
  }
  return false;
}

// Forge one word, re-rolling the rack (free when it holds no forge)
// until one appears.
function forgeAny(game) {
  for (let tries = 0; tries < 4; tries++) {
    if (forgeOne(game)) return true;
    reroll(game);
  }
  return false;
}

function stageHowto(game) {
  // The menu overlay already is the how-to screen: title, rules,
  // controls and the twist. Just render it.
  render(game);
}

function stageForge(game) {
  startShift(game);
  forgeAny(game);
  forgeAny(game);
  game.timeLeft = 142;
  render(game);
}

function stageChain(game) {
  startShift(game);
  // Arranged opening rack: SUN+LIGHT, then LIGHT (still hot) +HOUSE.
  game.rack = ["SUN", "LIGHT", "HOUSE", "FIRE", "WORK", "SHOP", "BOOK", "MARK"];
  game.selected = [];
  selectTile(game, 0); // SUN
  selectTile(game, 1); // LIGHT -> SUNLIGHT
  // Arrange the follow-up: LIGHT returns to the rack, still hot, and
  // HOUSE is still waiting at its slot — the staged chain.
  game.rack[0] = "LIGHT";
  const lightAt = game.rack.indexOf("LIGHT");
  const houseAt = game.rack.indexOf("HOUSE");
  if (lightAt !== -1 && houseAt !== -1) {
    selectTile(game, lightAt); // LIGHT, still hot
    selectTile(game, houseAt); // HOUSE -> LIGHTHOUSE, doubled
  }
  forgeAny(game);
  game.timeLeft = 96;
  render(game);
}

function stageFinale(game) {
  startShift(game);
  for (let i = 0; i < 8; i++) forgeAny(game);
  game.timeLeft = 0;
  endShift(game);
  render(game);
}

export function stageShot(name, game) {
  switch (name) {
    case "forge":
      stageForge(game);
      break;
    case "chain":
      stageChain(game);
      break;
    case "finale":
      stageFinale(game);
      break;
    case "howto":
    default:
      stageHowto(game);
      break;
  }
}
