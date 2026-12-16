'use strict';
/* SECOND HELPING - data, menus, swap kinds, deterministic course generation.
   Everything in this file is plain data + pure functions; rendering lives in
   art.js / screens.js, game state in main.js. */
window.SH = window.SH || {};

/* The one place the title lives, so it can be swapped in a single edit.
   Title formula: proper name + second-verb causal sentence + number chain.
   The second verb is naming the chef's swap; the price of a wrong name is
   the critic's bite, and the steam decoy must be spared. */
SH.TITLE = 'SECOND HELPING';
SH.TAGLINE = "Name the chef's swap before the critic bites. Spare the steam.";
SH.FULL_TITLE = "SECOND HELPING - Name the Chef's Swap Before the Critic Bites" +
  ' - 48 Courses / 384 Swaps / 16 Swap Kinds / 144 Recipe Cards';
SH.BOUNTY_URL = 'https://make.fun/bounty/best-spot-the-difference-game-20261216-0400';

/* ---- deterministic RNG (mulberry32) ---- */
SH.rng = function (seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
SH.shuffle = function (rand, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
};

/* ---- the 16 swap kinds ---- */
SH.SWAP_KINDS = [
  { id: 'missing',  name: 'Missing Ingredient', blurb: 'On the left plate, gone from the right.' },
  { id: 'extra',    name: 'Extra Ingredient',   blurb: 'The chef snuck one more onto the right.' },
  { id: 'recolor',  name: 'Recolored',          blurb: 'Same bite, wrong color entirely.' },
  { id: 'resized',  name: 'Resized',            blurb: 'Giant or shrunken compared to its twin.' },
  { id: 'moved',    name: 'Moved',              blurb: 'It slid to a different spot on the plate.' },
  { id: 'rotated',  name: 'Turned',             blurb: 'Rotated far from how it was plated.' },
  { id: 'count',    name: 'Count Change',       blurb: 'More or fewer in the little pile.' },
  { id: 'sauce',    name: 'Sauce Direction',    blurb: 'The sauce swoosh curls the other way.' },
  { id: 'label',    name: 'Table Card Text',    blurb: 'The card by the plate says something else.' },
  { id: 'utensil',  name: 'Utensil Sides',      blurb: 'Fork and knife traded places.' },
  { id: 'garnish',  name: 'Garnish Shape',      blurb: 'The garnish was cut into a new shape.' },
  { id: 'temp',     name: 'Temperature Tag',    blurb: 'HOT, WARM or CHILLED - the tag changed.' },
  { id: 'rim',      name: 'Rim Pattern',        blurb: 'Dots around the rim became stripes, or back.' },
  { id: 'dots',     name: 'Sauce Dot Count',    blurb: 'Three sauce dots along the top, or six.' },
  { id: 'napkin',   name: 'Napkin Fold',        blurb: 'Folded in a triangle here, square there.' },
  { id: 'candle',   name: 'Candle Count',       blurb: 'One candle lit by the plate, or two.' },
];

/* ---- component shapes the kitchen can plate ----
   shape: how art.js draws it. long: rotation reads clearly.
   cluster: drawn as a pile of n pieces, so count swaps work.
   garnish: eligible for garnish-shape swaps. */
SH.SHAPES = {
  disc:    { long: false },
  wedge:   { long: true },
  leaf:    { long: true, garnish: true },
  cluster: { long: false, cluster: true },
  cube:    { long: false },
  ring:    { long: false },
  strip:   { long: true },
  dollop:  { long: false },
  ball:    { long: false },
  slice:   { long: true },
  crescent:{ long: true },
  oval:    { long: true },
  shard:   { long: true, garnish: true },
  egg:     { long: false },
  star:    { long: false, garnish: true },
};

/* Each menu: palette for the table setting + 8 plated components.
   colors: [main, dark, light, altMain, altName] - alt is the recolor swap. */
SH.MENUS = [
  {
    name: 'Orchard', cloth: '#7a2e2e', clothLine: '#93403a', plate: '#f7f0dd', rim: '#c8553d',
    accent: '#e9b44c', temp: 'CHILLED',
    items: [
      { name: 'APPLE SLICE', shape: 'wedge',   colors: ['#f3e5c0', '#d9b978', '#fff6dd', '#e4572e', 'RED'] },
      { name: 'PEAR WEDGE',  shape: 'wedge',   colors: ['#dfe8a8', '#a9bd6a', '#f4f8d8', '#7d5ba6', 'PURPLE'] },
      { name: 'BERRIES',     shape: 'cluster', colors: ['#a02050', '#66122f', '#d86a96', '#2e5e8e', 'BLUE'] },
      { name: 'MINT LEAF',   shape: 'leaf',    colors: ['#3f9e5f', '#256b3c', '#7cc793', '#e9b44c', 'GOLDEN'] },
      { name: 'HONEY',       shape: 'dollop',  colors: ['#e9a13b', '#b96f14', '#ffd27a', '#7a3b8f', 'PURPLE'] },
      { name: 'WALNUT',      shape: 'cube',    colors: ['#8a5a34', '#5c3a1e', '#bd8a58', '#4f7a3a', 'GREEN'] },
      { name: 'PLUM HALF',   shape: 'oval',    colors: ['#5e1f6e', '#3a1245', '#9a5cb0', '#e9b44c', 'GOLDEN'] },
      { name: 'BLOSSOM',     shape: 'star',    colors: ['#f2a7bb', '#d1708c', '#ffd3de', '#5b8dd9', 'BLUE'] },
    ],
  },
  {
    name: 'Bakery', cloth: '#8a5a33', clothLine: '#a06c40', plate: '#fdf6e9', rim: '#b96f14',
    accent: '#e4572e', temp: 'WARM',
    items: [
      { name: 'CROISSANT',   shape: 'crescent', colors: ['#d98a2e', '#9c5c14', '#f4bc72', '#7a3b8f', 'PURPLE'] },
      { name: 'TOAST',       shape: 'slice',    colors: ['#eec27f', '#c68f3e', '#fff0cd', '#4f7a3a', 'GREEN'] },
      { name: 'JAM',         shape: 'dollop',   colors: ['#c22f4e', '#861c33', '#ee7d97', '#2e5e8e', 'BLUE'] },
      { name: 'BUTTER',      shape: 'cube',     colors: ['#ffe08a', '#e0b84e', '#fff6c9', '#e4572e', 'RED'] },
      { name: 'BLUEBERRIES', shape: 'cluster',  colors: ['#2f4fb0', '#1d3270', '#7d9be0', '#c22f4e', 'RED'] },
      { name: 'BASIL',       shape: 'leaf',     colors: ['#2f8f4e', '#1c5c30', '#63bd7f', '#e9b44c', 'GOLDEN'] },
      { name: 'EGG',         shape: 'egg',      colors: ['#fff8ec', '#e5d3ae', '#ffffff', '#a8d8ea', 'BLUE'] },
      { name: 'SUGAR STAR',  shape: 'star',     colors: ['#ffffff', '#d9c9a8', '#ffffff', '#f2a7bb', 'PINK'] },
    ],
  },
  {
    name: 'Grill', cloth: '#33393f', clothLine: '#454e56', plate: '#f4efe4', rim: '#22262b',
    accent: '#ff7b3f', temp: 'HOT',
    items: [
      { name: 'STEAK',       shape: 'oval',    colors: ['#7a3b1e', '#4d2210', '#a8623c', '#4f7a3a', 'GREEN'] },
      { name: 'ONION RING',  shape: 'ring',    colors: ['#e8c476', '#b98d3e', '#ffe9b0', '#7a3b8f', 'PURPLE'] },
      { name: 'PEPPER STRIP',shape: 'strip',   colors: ['#d63c2f', '#96241a', '#ff7d6b', '#2f8f4e', 'GREEN'] },
      { name: 'CORN',        shape: 'strip',   colors: ['#f2c94c', '#c79a1e', '#ffe58a', '#5b8dd9', 'BLUE'] },
      { name: 'COLESLAW',    shape: 'cluster', colors: ['#cfe3a8', '#93b464', '#eff7d4', '#f2a7bb', 'PINK'] },
      { name: 'ROSEMARY',    shape: 'leaf',    colors: ['#2e6b46', '#17452a', '#5da377', '#e9b44c', 'GOLDEN'] },
      { name: 'MUSHROOM',    shape: 'disc',    colors: ['#b98d5f', '#7d5a34', '#e0c096', '#c22f4e', 'RED'] },
      { name: 'CHILI',       shape: 'crescent',colors: ['#c22f2f', '#7e1616', '#ff6b5e', '#f2c94c', 'YELLOW'] },
    ],
  },
  {
    name: 'Garden', cloth: '#2e5d43', clothLine: '#3c7354', plate: '#fbf8ee', rim: '#2e7d4f',
    accent: '#f2c94c', temp: 'CHILLED',
    items: [
      { name: 'TOMATO',      shape: 'disc',    colors: ['#e2483a', '#a5281c', '#ff8a76', '#7a3b8f', 'PURPLE'] },
      { name: 'CUCUMBER',    shape: 'ring',    colors: ['#7cc793', '#3f8f57', '#d8f2dc', '#e4572e', 'RED'] },
      { name: 'CARROT',      shape: 'strip',   colors: ['#f07f2e', '#b85510', '#ffb26b', '#5b8dd9', 'BLUE'] },
      { name: 'RADISH',      shape: 'ball',    colors: ['#ee8fab', '#c2547a', '#ffc9d9', '#2e5e8e', 'BLUE'] },
      { name: 'PEAS',        shape: 'cluster', colors: ['#3fae4a', '#226b2c', '#8fd694', '#e9b44c', 'GOLDEN'] },
      { name: 'BASIL LEAF',  shape: 'leaf',    colors: ['#2f9e57', '#1a6335', '#6fce8d', '#c22f4e', 'RED'] },
      { name: 'EGG HALF',    shape: 'egg',     colors: ['#fff8ec', '#e5d3ae', '#ffffff', '#a8d8ea', 'BLUE'] },
      { name: 'PETAL',       shape: 'star',    colors: ['#fadce8', '#e3a9c2', '#fff0f6', '#5b8dd9', 'BLUE'] },
    ],
  },
  {
    name: 'Cheese Room', cloth: '#5e2434', clothLine: '#74304a', plate: '#faf3e3', rim: '#8a5a1e',
    accent: '#e9b44c', temp: 'WARM',
    items: [
      { name: 'CHEESE WEDGE', shape: 'wedge',   colors: ['#f6c90e', '#a87b12', '#ffe58a', '#7a3b8f', 'PURPLE'] },
      { name: 'GRAPES',       shape: 'cluster', colors: ['#7b2fbf', '#4a1a78', '#b07fe0', '#2f8f4e', 'GREEN'] },
      { name: 'CRACKER',      shape: 'slice',   colors: ['#e8c98a', '#a87b3e', '#fff3d0', '#4f7a3a', 'GREEN'] },
      { name: 'FIG HALF',     shape: 'oval',    colors: ['#93355e', '#5c1d3a', '#d8a4bc', '#e9b44c', 'GOLDEN'] },
      { name: 'OLIVE',        shape: 'ball',    colors: ['#5c7a1e', '#354d0e', '#a8c256', '#c22f4e', 'RED'] },
      { name: 'HONEYCOMB',    shape: 'cube',    colors: ['#e07b12', '#9c5208', '#ffc46b', '#2e5e8e', 'BLUE'] },
      { name: 'SAGE LEAF',    shape: 'leaf',    colors: ['#6fa287', '#3d6350', '#b9dcc4', '#e4572e', 'RED'] },
      { name: 'QUINCE STAR',  shape: 'star',    colors: ['#d94f2e', '#9c3318', '#ffb08a', '#5b8dd9', 'BLUE'] },
    ],
  },
  {
    name: 'Dessert Cart', cloth: '#4a2c4f', clothLine: '#5f3a66', plate: '#fdf3f7', rim: '#a03d63',
    accent: '#f2a7bb', temp: 'CHILLED',
    items: [
      { name: 'SCOOP',        shape: 'ball',    colors: ['#f49ec0', '#c96a90', '#ffd3e4', '#5b8dd9', 'BLUE'] },
      { name: 'CHERRIES',     shape: 'cluster', colors: ['#c22f4e', '#861c33', '#ee7d97', '#2e5e8e', 'BLUE'] },
      { name: 'WAFER',        shape: 'strip',   colors: ['#e0b978', '#b98d3e', '#f7e3b4', '#4f7a3a', 'GREEN'] },
      { name: 'CHOC SHARD',   shape: 'shard',   colors: ['#4a2413', '#2a1408', '#7a4a2c', '#f2a7bb', 'PINK'] },
      { name: 'CREAM',        shape: 'dollop',  colors: ['#ffffff', '#e0d4c4', '#ffffff', '#a8d8ea', 'BLUE'] },
      { name: 'STRAWBERRY',   shape: 'wedge',   colors: ['#e2483a', '#a5281c', '#ff8a76', '#7a3b8f', 'PURPLE'] },
      { name: 'MINT SPRIG',   shape: 'leaf',    colors: ['#3f9e5f', '#256b3c', '#7cc793', '#e9b44c', 'GOLDEN'] },
      { name: 'CANDY STAR',   shape: 'star',    colors: ['#f2c94c', '#c79a1e', '#ffe58a', '#c22f4e', 'RED'] },
    ],
  },
];

SH.MODES = [
  { id: 'rush',    name: 'Lunch Rush',    blurb: 'Timed courses. A wrong click costs a bite and 8 seconds.' },
  { id: 'critic',  name: "Critic's Table", blurb: 'No clock. Five bites and the critic sends it back.' },
  { id: 'banquet', name: 'Banquet',       blurb: 'All 48 courses in order, one running score.' },
];

/* Clean division chain, every number real and on screen:
   6 menus x 8 courses = 48 courses, exactly 8 swaps per course,
   48 x 8 = 384 swaps, 48 x 3 stamps = 144 recipe cards. */
SH.COURSES_PER_MENU = 8;
SH.swapsForCourse = function () { return 8; };
SH.TOTAL_COURSES = SH.MENUS.length * SH.COURSES_PER_MENU;
SH.TOTAL_SWAPS = 0;
for (let i = 0; i < SH.TOTAL_COURSES; i++) SH.TOTAL_SWAPS += SH.swapsForCourse(i);
SH.TOTAL_CARDS = SH.TOTAL_COURSES * 3;
SH.STAMPS = [
  { id: 'clean',  name: 'Clean Plate',   blurb: 'Finish with zero wrong clicks.' },
  { id: 'nohint', name: 'No Hints',      blurb: 'Finish without buying a hint.' },
  { id: 'fooled', name: 'Critic Fooled', blurb: 'Reach a combo streak of 4 or more.' },
];
SH.HINT_COST = 150;
SH.WRONG_SECONDS = 8;
SH.BITE_LIMIT = 5;

const COURSE_NAMES = [
  /* Orchard */ 'First Seating', 'Window Table', 'Quiet Corner', 'Chef\u2019s Counter',
  'Garden Door', 'Cider Press', 'Orchard Ladder', 'Last Orders',
  /* Bakery */ 'Morning Tray', 'Counter Stool', 'Sunny Booth', 'Baker\u2019s Dozen',
  'Flour Dust', 'Proofing Shelf', 'Oven Door', 'Warm Shelf',
  /* Grill */ 'Ember Line', 'Smoke Signal', 'Iron Skillet', 'Char Mark',
  'Open Flame', 'Coal Bed', 'Grill Gate', 'Ash and Salt',
  /* Garden */ 'Green Row', 'Rain Barrel', 'Herb Bed', 'Sun Patch',
  'Stone Path', 'Cold Frame', 'Seed Tray', 'Harvest Basket',
  /* Cheese Room */ 'Cellar Door', 'Wax Seal', 'Aged Board', 'Quiet Vault',
  'Golden Rind', 'Cave Shelf', 'Tasting Knife', 'Last Slice',
  /* Dessert Cart */ 'Sugar Cart', 'Candle End', 'Velvet Rope', 'Encore Plate',
  'Final Spoon', 'Silver Dome', 'Nightcap Tray', 'House Special',
];

/* Build one course deterministically.
   Returns { index, menu, name, left:{items,sauceDir,card,temp,utensilFlip},
             right:{...}, swaps:[{kind,label,lx,ly,rx,ry,r}] }
   Item positions are plate-local, unit circle (plate radius = 1). */
SH.buildCourse = function (index) {
  const menuIdx = Math.floor(index / SH.COURSES_PER_MENU);
  const menu = SH.MENUS[menuIdx];
  const rand = SH.rng(0x5eed0000 + index * 7919 + menuIdx * 131);
  const swapCount = SH.swapsForCourse(index);

  /* --- lay out the base plate on fixed slots with jitter ---
     Fifteen components, three rings, real air between them: the old
     nineteen-piece layout (an extra inner ring of four) read as one
     purple-brown mass at thumbnail size. Component count is not a
     claimed number - courses/swaps/kinds/cards are untouched. */
  const slots = [{ x: 0, y: 0.02, s: 0.275 }];
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.35;
    slots.push({ x: Math.cos(a) * 0.53, y: Math.sin(a) * 0.53, s: 0.225 });
  }
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + 0.05;
    slots.push({ x: Math.cos(a) * 0.80, y: Math.sin(a) * 0.80, s: 0.175 });
  }
  /* component order: guarantee clusters, long shapes and garnish are present */
  const order = SH.shuffle(rand, menu.items.map((_, i) => i));
  const items = slots.map((slot, i) => {
    const comp = menu.items[order[i % order.length]];
    return {
      id: i, comp: comp, name: comp.name, shape: comp.shape,
      x: slot.x + (rand() - 0.5) * 0.035,
      y: slot.y + (rand() - 0.5) * 0.035,
      s: slot.s * (0.94 + rand() * 0.12),
      rot: rand() * Math.PI * 2,
      count: 5 + Math.floor(rand() * 3), /* cluster pile size 5-7 */
      seed: Math.floor(rand() * 1e9),
      alt: false, hidden: false,
    };
  });
  /* make sure at least two clusters, two long, two garnish exist on the plate */
  function ensure(pred, shapePick) {
    let have = items.filter(it => pred(it)).length;
    for (let i = 0; have < 2 && i < items.length; i++) {
      if (pred(items[i])) continue;
      const donor = menu.items.find(c => shapePick(c));
      if (!donor) break;
      items[i].comp = donor; items[i].name = donor.name; items[i].shape = donor.shape;
      have++;
    }
  }
  ensure(it => SH.SHAPES[it.shape].cluster, c => SH.SHAPES[c.shape].cluster);
  ensure(it => SH.SHAPES[it.shape].long, c => SH.SHAPES[c.shape].long);
  ensure(it => SH.SHAPES[it.shape].garnish, c => SH.SHAPES[c.shape].garnish);

  const tableNo = 3 + Math.floor(rand() * 20);
  /* table-setting state the four newest swap kinds play with; the steam
     is deliberately absent here - it is identical on both plates, always */
  const left = {
    items: items, sauceDir: rand() < 0.5 ? 1 : -1,
    card: 'TABLE ' + tableNo, temp: menu.temp, utensilFlip: false,
    rimPattern: rand() < 0.5 ? 'dots' : 'stripes',
    sauceDots: rand() < 0.5 ? 3 : 6,
    napkinFold: rand() < 0.5 ? 'triangle' : 'square',
    candles: rand() < 0.5 ? 1 : 2,
  };
  const right = JSON.parse(JSON.stringify({
    items: items, sauceDir: left.sauceDir, card: left.card,
    temp: left.temp, utensilFlip: false,
    rimPattern: left.rimPattern, sauceDots: left.sauceDots,
    napkinFold: left.napkinFold, candles: left.candles,
  }));
  /* JSON round-trip drops comp references; reattach by name */
  right.items.forEach(it => { it.comp = menu.items.find(c => c.name === it.name); });

  /* --- choose and apply swaps --- */
  const kinds = SH.shuffle(rand, SH.SWAP_KINDS.map(k => k.id));
  const usedItems = new Set();
  const swaps = [];
  const pickItem = function (pred) {
    /* id >= 100 marks an 'extra' item that exists only on the right plate;
       it has no left twin, so no other swap may target it */
    const cands = SH.shuffle(rand, right.items.filter(
      it => it.id < 100 && !usedItems.has(it.id) && pred(it)));
    return cands.length ? cands[0] : null;
  };
  const TEMPS = ['HOT', 'WARM', 'CHILLED'];

  for (const kind of kinds) {
    if (swaps.length >= swapCount) break;
    let swap = null;
    if (kind === 'missing' || kind === 'recolor' || kind === 'resized' || kind === 'moved') {
      const it = pickItem(() => true);
      if (!it) continue;
      const orig = left.items[it.id];
      if (kind === 'missing') {
        it.hidden = true;
        swap = { label: 'MISSING ' + it.name };
      } else if (kind === 'recolor') {
        it.alt = true;
        swap = { label: it.comp.colors[4] + ' ' + it.name };
      } else if (kind === 'resized') {
        const big = rand() < 0.5;
        it.s = orig.s * (big ? 1.62 : 0.52);
        swap = { label: (big ? 'GIANT ' : 'SHRUNK ') + it.name };
      } else {
        const a = rand() * Math.PI * 2;
        it.x = Math.max(-0.82, Math.min(0.82, orig.x + Math.cos(a) * 0.34));
        it.y = Math.max(-0.82, Math.min(0.82, orig.y + Math.sin(a) * 0.34));
        swap = { label: it.name + ' MOVED' };
      }
      usedItems.add(it.id);
      swap.lx = orig.x; swap.ly = orig.y; swap.rx = it.x; swap.ry = it.y;
      swap.r = Math.max(orig.s, it.s);
    } else if (kind === 'extra') {
      const comp = menu.items[Math.floor(rand() * menu.items.length)];
      const a = rand() * Math.PI * 2;
      const it = {
        id: 100 + swaps.length, comp: comp, name: comp.name, shape: comp.shape,
        x: Math.cos(a) * 0.62, y: Math.sin(a) * 0.62, s: 0.23,
        rot: rand() * Math.PI * 2, count: 6, seed: Math.floor(rand() * 1e9),
        alt: false, hidden: false,
      };
      right.items.push(it);
      swap = { label: 'EXTRA ' + comp.name, lx: it.x, ly: it.y, rx: it.x, ry: it.y, r: it.s };
    } else if (kind === 'rotated') {
      const it = pickItem(x => SH.SHAPES[x.shape].long);
      if (!it) continue;
      const orig = left.items[it.id];
      it.rot = orig.rot + (rand() < 0.5 ? 1 : -1) * (1.25 + rand() * 0.6);
      usedItems.add(it.id);
      swap = { label: it.name + ' TURNED', lx: orig.x, ly: orig.y, rx: it.x, ry: it.y, r: it.s };
    } else if (kind === 'count') {
      const it = pickItem(x => SH.SHAPES[x.shape].cluster);
      if (!it) continue;
      const orig = left.items[it.id];
      const more = orig.count <= 5 || rand() < 0.5;
      it.count = orig.count + (more ? 3 : -3);
      usedItems.add(it.id);
      swap = { label: (more ? 'MORE ' : 'FEWER ') + it.name, lx: orig.x, ly: orig.y, rx: it.x, ry: it.y, r: it.s };
    } else if (kind === 'garnish') {
      const it = pickItem(x => SH.SHAPES[x.shape].garnish);
      if (!it) continue;
      const orig = left.items[it.id];
      it.shape = orig.shape === 'star' ? 'leaf' : 'star';
      usedItems.add(it.id);
      swap = { label: 'GARNISH RESHAPED', lx: orig.x, ly: orig.y, rx: it.x, ry: it.y, r: it.s };
    } else if (kind === 'sauce') {
      right.sauceDir = -left.sauceDir;
      swap = { label: 'SAUCE SWOOSH FLIPPED', lx: 0, ly: 0.86, rx: 0, ry: 0.86, r: 0.30, zone: 'sauce' };
    } else if (kind === 'label') {
      const other = tableNo + (rand() < 0.5 ? 9 : -2);
      right.card = 'TABLE ' + other;
      swap = { label: 'CARD SAYS TABLE ' + other, lx: 0, ly: -1.28, rx: 0, ry: -1.28, r: 0.34, zone: 'card' };
    } else if (kind === 'utensil') {
      right.utensilFlip = true;
      swap = { label: 'FORK AND KNIFE SWAPPED', lx: -1.22, ly: 0, rx: -1.22, ry: 0, r: 0.42, zone: 'utensil' };
    } else if (kind === 'temp') {
      const others = TEMPS.filter(t => t !== left.temp);
      right.temp = others[Math.floor(rand() * others.length)];
      swap = { label: 'TAG: ' + right.temp + ', NOT ' + left.temp, lx: 0.78, ly: -1.24, rx: 0.78, ry: -1.24, r: 0.32, zone: 'temp' };
    } else if (kind === 'rim') {
      right.rimPattern = left.rimPattern === 'dots' ? 'stripes' : 'dots';
      swap = {
        label: 'RIM ' + right.rimPattern.toUpperCase() + ', NOT ' + left.rimPattern.toUpperCase(),
        lx: 0.66, ly: 0.66, rx: 0.66, ry: 0.66, r: 0.30, zone: 'rim',
      };
    } else if (kind === 'dots') {
      right.sauceDots = left.sauceDots === 3 ? 6 : 3;
      const word = n => (n === 6 ? 'SIX' : 'THREE');
      swap = {
        label: word(right.sauceDots) + ' SAUCE DOTS, NOT ' + word(left.sauceDots),
        lx: 0, ly: -0.80, rx: 0, ry: -0.80, r: 0.55, zone: 'dots',
      };
    } else if (kind === 'napkin') {
      right.napkinFold = left.napkinFold === 'triangle' ? 'square' : 'triangle';
      swap = {
        label: 'NAPKIN FOLDED ' + right.napkinFold.toUpperCase(),
        lx: -1.17, ly: 0.78, rx: -1.17, ry: 0.78, r: 0.30, zone: 'napkin',
      };
    } else if (kind === 'candle') {
      right.candles = left.candles === 1 ? 2 : 1;
      swap = {
        label: (right.candles === 2 ? 'TWO CANDLES, NOT ONE' : 'ONE CANDLE, NOT TWO'),
        lx: -1.17, ly: -0.97, rx: -1.17, ry: -0.97, r: 0.30, zone: 'candle',
      };
    }
    if (swap) { swap.kind = kind; swap.found = false; swaps.push(swap); }
  }
  /* top up with missing/recolor if some kinds could not apply */
  let guard = 0;
  while (swaps.length < swapCount && guard++ < 40) {
    const it = pickItem(() => true);
    if (!it) break;
    const orig = left.items[it.id];
    it.alt = true; usedItems.add(it.id);
    swaps.push({
      kind: 'recolor', label: it.comp.colors[4] + ' ' + it.name, found: false,
      lx: orig.x, ly: orig.y, rx: it.x, ry: it.y, r: it.s,
    });
  }

  return {
    index: index, menuIdx: menuIdx, menu: menu,
    name: COURSE_NAMES[index], left: left, right: right, swaps: swaps,
  };
};
