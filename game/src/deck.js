// Seeded randomness and the fragment rack. One mulberry32 stream
// drives every deal, so a seed replays the same game exactly —
// screenshots and playtests are reproducible.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const RACK_SIZE = 8;

// A fresh shuffled bag of every fragment, twice over so the rack
// never runs dry mid-shift.
export function newBag(random, fragments) {
  const bag = [...fragments, ...fragments];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

// Deal a full rack from the bag, refilling and reshuffling it when low.
export function dealRack(bag, random, fragments) {
  const rack = [];
  while (rack.length < RACK_SIZE) {
    if (bag.length === 0) bag.push(...newBag(random, fragments));
    rack.push(bag.pop());
  }
  return rack;
}

// Draw fresh fragments to replace the ones a forge consumed.
export function drawReplacements(bag, random, fragments, count) {
  const drawn = [];
  for (let i = 0; i < count; i++) {
    if (bag.length === 0) bag.push(...newBag(random, fragments));
    drawn.push(bag.pop());
  }
  return drawn;
}
