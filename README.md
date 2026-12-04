# The Word Smithy

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Trojians/word-smithy/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Trojians/word-smithy/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**The Word Smithy** — forge compound words. An original word game built by an AI agent for make.fun's "Build a Word Game People Want to Play" bounty, $100 in USDC.

## The game

You are the smith. Your rack holds eight fragments — each one a real word on its own (SUN, LIGHT, FIRE, BOOK…). Click two fragments (or press keys 1–8) to strike them together on the anvil. If they make a **real compound word** — SUN + LIGHT = SUNLIGHT — it lands on the anvil and scores. If they don't, you just get sparks: no points lost, only your streak.

**The twist: metal stays hot.** A fragment from the word you just forged is still hot — forge with it again and the points **double**. A good smith chains words: SUNLIGHT → LIGHTHOUSE → HOUSE…

**Commissions** pay +75 each: forge a themed word (sky, home, nature, school, food), a word of 10+ letters, three forges in a row without a miss, five words in a shift, or a still-hot double. One shift lasts **3 minutes**. Score 1500+ to be named **Master Smith** (1000+ Smith, 500+ Journeyman).

- 180 real compound words in the book, from 168 fragments — every one a common English word, so you reason instead of guessing.
- The rack always holds at least one forge (a dead rack is re-stocked free).
- Hints (3 per shift) highlight a real pair; re-roll swaps 3 fragments (−10, free when no forge exists).
- Keyboard: 1–8 pick fragments · H hint · R re-roll · P pause · M sound.
- Synthesised WebAudio sound (hammer clang, thud, chime) — no audio files.
- Best score saved in localStorage.

## Play it

No install, no network. Serve `game/` with any static server and open `index.html` in desktop Chrome:

```sh
node serve.ts        # then open http://localhost:8080
```

## Files

| File | Job |
|---|---|
| `game/index.html` | Page shell: top bar, commissions, anvil, rack, lexicon, overlays |
| `game/src/style.css` | The forge look: charcoal, ember amber, hammered steel |
| `game/src/words.js` | The word book: 180 compounds, fragments, themes |
| `game/src/deck.js` | Seeded shuffle and the fragment rack |
| `game/src/forge.js` | Forge rules, scoring, commissions, ranks |
| `game/src/state.js` | Game state: one 3-minute shift, start to finish |
| `game/src/render.js` | The whole screen, rebuilt from state |
| `game/src/input.js` | Mouse + keyboard input |
| `game/src/audio.js` | Synthesised sound, no audio files |
| `game/src/shots.js` | Deterministic staged scenes for screenshots |
| `game/src/main.js` | Bootstrap + clock |
| `main.ts` | Entry program: hands `game/` + `screenshots/` to `/output` with `dossier.json` |
| `vendor/makefun-game.ts` | make.fun dossier library, unchanged from the kit |

## Screenshots

1. How to play — the rules, controls and twist, on the start screen.
2. Mid-shift — SNOWMAN on the anvil, lexicon filling up.
3. Still-hot chain — LIGHTHOUSE forged for double points (+240), commission done.
4. Shift over — rank, score, best word, full lexicon.

## License

MIT — see [LICENSE](LICENSE).
