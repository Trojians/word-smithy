// The Word Smithy — the program the grader runs.
//
// It takes the finished game (game/) and its four screenshots
// (screenshots/), stages copies of both under the directory the
// platform points at, and writes the dossier that describes the
// staged entry. Nothing else is written anywhere.
//
// The staging directory comes from MAKEFUN_OUTPUT_DIR, falling back
// to /output. The program only ever touches things inside that
// directory — never the directory itself — and it leaves every file
// it stages readable and every directory it stages enterable.

import {
  chmodSync,
  cpSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

// Where this file lives is the entry root, whatever the working
// directory happens to be when the grader runs it.
const entryRoot = dirname(fileURLToPath(import.meta.url));
const stageDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The bounty gate's limits, spelled out as arithmetic so the numbers
// stay plain to read: 160 KiB of dossier text, at most four shots
// of 256 KiB each, at most 993 entries in game/, at most 48 MiB
// of game files.
const dossierLimits = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 1000 - 7,
  game_max_bytes: 48 * 1024 * 1024,
};

function clearStaged(name: string): void {
  rmSync(join(stageDir, name), { recursive: true, force: true });
}

function stageFolder(name: string): void {
  cpSync(join(entryRoot, name), join(stageDir, name), { recursive: true });
}

function tidyPermissions(path: string): void {
  const info = lstatSync(path);
  if (info.isDirectory()) {
    chmodSync(path, 0o755);
    for (const child of readdirSync(path)) tidyPermissions(join(path, child));
  } else if (info.isFile()) {
    chmodSync(path, 0o644);
  }
}

mkdirSync(stageDir, { recursive: true });
clearStaged("game");
clearStaged("screenshots");
stageFolder("game");
stageFolder("screenshots");

const dossierPath = join(stageDir, "dossier.json");
writeFileSync(dossierPath, buildDossier(stageDir, dossierLimits));

tidyPermissions(join(stageDir, "game"));
tidyPermissions(join(stageDir, "screenshots"));
chmodSync(dossierPath, 0o644);
