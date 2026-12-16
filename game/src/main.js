'use strict';
/* SECOND HELPING - game state, play screen, input, screenshot staging.
   Motion personality: Playful (one archetype, everywhere). Signature
   ease-out-back pop for a caught swap (240ms), chip stagger 40ms, wrong
   shake 320ms with two-three oscillations, hint pulse as secondary motion,
   steam as the ambient layer. At most a third of the screen moves at once:
   hero = the caught ring, everything else waits its turn. Reduced-motion
   preference stills the shake and the steam. */
window.SH = window.SH || {};

const G = SH.G = {
  screen: 'menu', mode: 'rush', course: null, courseIndex: 0,
  found: 0, bites: 0, hints: 0, streak: 0, bestCombo: 0, swapPoints: 0,
  timeLeft: null, paused: false, over: false, overAt: 0, won: false,
  message: null, messageUntil: 0, hintSwap: null, hintUntil: 0,
  wrongMark: null, shakeUntil: 0, shakeSide: null, banquetScore: 0,
  settle: null, frozen: false, reduced: false, foundAt: {},
  save: { stamps: {}, unlocked: 0, mastery: {}, best: {} },
};

function loadSave() {
  try {
    const raw = localStorage.getItem('second-helping-save-v1');
    if (raw) G.save = Object.assign(G.save, JSON.parse(raw));
  } catch (e) { /* private mode: play without saving */ }
}
function persist() {
  if (G.frozen) return; /* screenshot staging never touches the real save */
  try { localStorage.setItem('second-helping-save-v1', JSON.stringify(G.save)); } catch (e) {}
}
G.cardCount = function () {
  let n = 0;
  Object.values(G.save.stamps).forEach(s => { n += s.filter(Boolean).length; });
  return n;
};
G.nextCourse = function () {
  for (let i = 0; i < SH.TOTAL_COURSES; i++) {
    const s = G.save.stamps[i];
    if (!s || !s.some(Boolean)) return Math.min(i, G.save.unlocked);
  }
  return SH.TOTAL_COURSES - 1;
};
G.show = function (screen) { G.screen = screen; SH.audio.click(); };

G.startCourse = function (index, mode) {
  G.mode = mode || G.mode;
  G.courseIndex = index;
  G.course = SH.buildCourse(index);
  G.found = 0; G.bites = 0; G.hints = 0; G.streak = 0; G.bestCombo = 0;
  G.swapPoints = 0; G.paused = false; G.over = false; G.won = false;
  G.message = null; G.hintSwap = null; G.wrongMark = null; G.foundAt = {};
  if (index === 0 && G.mode === 'banquet') G.banquetScore = 0;
  G.timeLeft = G.mode === 'critic' ? null : 45 + G.course.swaps.length * 9;
  G.screen = 'play';
  SH.audio.click();
};

function scoreNow() {
  return G.swapPoints - G.bites * 50 - G.hints * SH.HINT_COST;
}
function comboMult() { return Math.min(4, 1 + Math.floor(G.streak / 3)); }

function endCourse(won) {
  G.over = true; G.won = won; G.overAt = performance.now();
  const timeBonus = won && G.timeLeft !== null ? Math.ceil(G.timeLeft) * 10 : 0;
  const stamps = [G.bites === 0, G.hints === 0, G.bestCombo >= 4];
  const score = scoreNow() + timeBonus;
  if (won) {
    const prev = G.save.stamps[G.courseIndex] || [false, false, false];
    G.save.stamps[G.courseIndex] = stamps.map((s, i) => s || prev[i]);
    G.save.unlocked = Math.max(G.save.unlocked, Math.min(SH.TOTAL_COURSES - 1, G.courseIndex + 1));
    if (!G.save.best[G.courseIndex] || score > G.save.best[G.courseIndex]) {
      G.save.best[G.courseIndex] = score;
    }
    if (G.mode === 'banquet') G.banquetScore += score;
    persist();
    SH.audio.fanfare();
  } else {
    SH.audio.fail();
  }
  G.settle = {
    course: G.course, mode: G.mode, won: won, found: G.found,
    bites: G.bites, hints: G.hints, bestCombo: G.bestCombo,
    swapPoints: G.swapPoints, timeBonus: timeBonus,
    timeLeft: G.timeLeft, stamps: stamps, score: score,
  };
  setTimeout(() => { if (G.screen === 'play') G.screen = 'settlement'; }, G.frozen ? 0 : 1100);
}

function say(msg, ms) {
  G.message = msg;
  G.messageUntil = performance.now() + (ms || 1600);
}

function findSwap(swap) {
  swap.found = true;
  G.found++;
  G.streak++;
  G.bestCombo = Math.max(G.bestCombo, G.streak);
  G.swapPoints += 100 * comboMult();
  G.foundAt[swap.label + G.found] = performance.now();
  swap.foundAt = performance.now();
  G.save.mastery[swap.kind] = (G.save.mastery[swap.kind] || 0) + 1;
  persist();
  SH.audio.clink(G.streak);
  if (G.found >= G.course.swaps.length) endCourse(true);
  else say(swap.label + '  +' + 100 * comboMult(), 1300);
}

function wrongClick(x, y, steam) {
  G.bites++;
  G.streak = 0;
  if (G.timeLeft !== null) G.timeLeft = Math.max(0, G.timeLeft - SH.WRONG_SECONDS);
  G.wrongMark = { x: x, y: y, until: performance.now() + 650 };
  G.shakeUntil = performance.now() + 320; /* error shake: 300-400ms band */
  G.shakeSide = x < 640 ? 'left' : 'right';
  SH.audio.thud();
  say(steam ? 'STEAM MATCHES! THE CRITIC TAKES A BITE' : 'NOT A SWAP - THE CRITIC TAKES A BITE', 1700);
  if (G.bites >= SH.BITE_LIMIT) endCourse(false);
  else if (G.timeLeft !== null && G.timeLeft <= 0) endCourse(false);
}

function useHint() {
  if (G.screen !== 'play' || G.over || G.paused) return;
  const left = G.course.swaps.filter(s => !s.found);
  if (!left.length) return;
  G.hints++;
  G.hintSwap = left[Math.floor(Math.random() * left.length)];
  G.hintUntil = performance.now() + 1500;
  SH.audio.tick();
  say('HINT SERVED  -' + SH.HINT_COST + ' PTS', 1200);
}

function swapScreenPos(swap, side) {
  const cx = side === 'left' ? SH.PLATE.lx : SH.PLATE.rx;
  const px = side === 'left' ? swap.lx : swap.rx;
  const py = side === 'left' ? swap.ly : swap.ry;
  return { x: cx + px * SH.PLATE.R, y: SH.PLATE.y + py * SH.PLATE.R, r: Math.max(40, swap.r * SH.PLATE.R * 1.05) };
}

function handlePlayClick(x, y) {
  if (G.over || G.paused) return;
  let best = null, bestD = 1e9;
  G.course.swaps.forEach(swap => {
    if (swap.found) return;
    ['left', 'right'].forEach(side => {
      const p = swapScreenPos(swap, side);
      const d = Math.hypot(x - p.x, y - p.y);
      if (d < p.r && d < bestD) { best = swap; bestD = d; }
    });
  });
  if (best) { findSwap(best); return; }
  /* annulus fallback: the rim pattern and the sauce swoosh run around the
     plate, so a click anywhere on that ring counts for those two kinds -
     bottom sector belongs to the sauce, the rest of the ring to the rim */
  for (const side of ['left', 'right']) {
    const cx = side === 'left' ? SH.PLATE.lx : SH.PLATE.rx;
    const dx = x - cx, dy = y - SH.PLATE.y;
    const dist = Math.hypot(dx, dy) / SH.PLATE.R;
    /* never steal a click that landed on a food component */
    const onFood = G.course[side].items.some(it => !it.hidden &&
      Math.hypot(x - (cx + it.x * SH.PLATE.R), y - (SH.PLATE.y + it.y * SH.PLATE.R)) < it.s * SH.PLATE.R * 0.95);
    if (onFood) continue;
    const bottomSector = dy > 0 && Math.abs(dx) < dy * 1.15;
    const kind = bottomSector && dist > 0.5 && dist < 1.02 ? 'sauce'
      : !bottomSector && dist > 0.84 && dist < 1.04 ? 'rim' : null;
    if (kind) {
      const swap = G.course.swaps.find(s => s.kind === kind && !s.found);
      if (swap) { findSwap(swap); return; }
    }
  }
  const steam = [SH.PLATE.lx, SH.PLATE.rx].some(cx =>
    Math.abs(x - cx) < 100 && y > 185 && y < SH.PLATE.y - 60);
  wrongClick(x, y, steam);
}

/* ---------------- play screen ---------------- */
function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function drawPlay(ctx, t) {
  const course = G.course, menu = course.menu;
  SH.drawCloth(ctx, menu);
  const shakeLeft = G.shakeUntil - performance.now();
  const shake = (!G.reduced && shakeLeft > 0)
    ? Math.sin(performance.now() * 0.045) * 5 * (shakeLeft / 320) : 0;

  ctx.save();
  if (G.shakeSide === 'left') ctx.translate(shake, 0);
  SH.drawSetting(ctx, course, 'left', SH.PLATE.lx, t, G.reduced);
  ctx.restore();
  ctx.save();
  if (G.shakeSide === 'right') ctx.translate(shake, 0);
  SH.drawSetting(ctx, course, 'right', SH.PLATE.rx, t, G.reduced);
  ctx.restore();

  /* found rings + numbered check badges on BOTH plates, but name chips
     are rationed: at most THREE big labels on screen, the three most
     recently caught swaps. Older catches keep only ring + number +
     check - five green pills crowded the right plate and buried the
     food, and the settlement evidence strip names all eight anyway.
     Each chip carries a thin leader line to its ring and pops in with
     the Playful ease-out-back (260ms, decelerating entrance); only the
     newest chip moves, well under the one-third rule. */
  const now = performance.now();
  const zoneRing = {
    temp: 54, card: 64, utensil: 60, sauce: 58,
    rim: 56, dots: 82, napkin: 52, candle: 52,
  };
  const chipRects = [];
  const chipJobs = []; /* chips draw after every ring, so none is buried */
  const foundOrder = course.swaps
    .map((swap, i) => ({ swap: swap, i: i }))
    .filter(e => e.swap.found)
    .sort((a, b) => ((a.swap.foundAt || 0) - (b.swap.foundAt || 0)) || (a.i - b.i));
  const chipSet = new Set(foundOrder.slice(-3).map(e => e.swap));
  /* fixed furniture a chip must not cover: right table card, right
     temperature tag, steam warning, combo chip, hint button, stamp */
  const chipObstacles = [
    { x: SH.PLATE.rx - 74, y: 143, w: 148, h: 50 },
    { x: SH.PLATE.rx + 108, y: 159, w: 96, h: 34 },
    { x: SH.PLATE.lx - 74, y: 143, w: 148, h: 50 },
    { x: SH.PLATE.lx + 108, y: 159, w: 96, h: 34 },
    { x: 0, y: 100, w: 430, h: 44 },
    { x: 400, y: 104, w: 480, h: 38 },
    { x: 1010, y: 104, w: 240, h: 38 },
    { x: 1006, y: 634, w: 234, h: 44 },
    { x: 478, y: 520, w: 324, h: 78 },
  ];
  /* right-plate ring bounds, so a chip never buries another swap's
     numbered badge */
  const rightRings = course.swaps.filter(s => s.found).map(s => {
    const pos = swapScreenPos(s, 'right');
    const ringR = s.zone ? zoneRing[s.zone] : Math.max(34, s.r * SH.PLATE.R * 0.95);
    return {
      swap: s, x: pos.x - ringR * 0.85, y: pos.y - ringR * 0.85,
      w: ringR * 1.7, h: ringR * 1.7,
    };
  });
  course.swaps.forEach((swap, i) => {
    if (!swap.found) return;
    const age = G.frozen ? 1000 : now - (swap.foundAt || 0);
    const p = Math.min(1, age / 240);
    const pop = 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2); /* easeOutBack-ish */
    ['left', 'right'].forEach(side => {
      const pos = swapScreenPos(swap, side);
      const ringR = swap.zone ? zoneRing[swap.zone]
        : Math.max(34, swap.r * SH.PLATE.R * 0.95);
      ctx.save();
      ctx.globalAlpha = Math.min(1, age / 160);
      SH.drawFound(ctx, pos.x, pos.y, ringR, null, Math.max(0.2, pop), 0, i + 1);
      ctx.restore();
      if (side !== 'right') return; /* name chip once, right plate only */
      if (!chipSet.has(swap)) return; /* older catch: ring + badge only */
      /* Place the chip by scoring candidate spots around its ring,
         biased outward from the plate centre so labels fan around the
         rim instead of stacking over the food: covering another chip
         or fixed furniture costs most, covering another ring's badge
         less. The leader line keeps the pairing unambiguous. */
      ctx.font = '800 19px ' + SH.FONT;
      const chipW = ctx.measureText(swap.label).width + 30;
      const preferBelow = swap.zone === 'card' || swap.zone === 'temp' ||
        swap.zone === 'candle' || swap.zone === 'dots' ||
        (!swap.zone && pos.y <= 440);
      const vOff = ringR + 34, dOff = chipW / 2 - 6;
      const outA = Math.atan2(pos.y - SH.PLATE.y, pos.x - SH.PLATE.rx);
      const out = d => [Math.cos(outA) * d, Math.sin(outA) * d];
      const candidates = [
        [...out(ringR + 40), 0],
        [...out(ringR + 92), 16],
        [0, vOff, preferBelow ? 4 : 12],
        [0, -vOff, preferBelow ? 12 : 4],
        [-dOff, vOff, 26], [dOff, vOff, 26],
        [-dOff, -vOff, 26], [dOff, -vOff, 26],
        [-(chipW / 2 + ringR * 0.8), 0, 36],
        [chipW / 2 + ringR * 0.8, 0, 36],
        [0, ringR + 80, 24], [0, -ringR - 80, 24],
      ];
      /* eight compass spots just outside the ring, so a label for a
         corner swap (candle, napkin) can hug its ring diagonally
         instead of drifting across the gutter */
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        candidates.push([
          Math.cos(a) * (ringR + chipW * 0.32),
          Math.sin(a) * (ringR + 42),
          10,
        ]);
      }
      const overlaps = (x, y, r) =>
        x < r.x + r.w && x + chipW > r.x && y - 19 < r.y + r.h && y + 19 > r.y;
      let best = null;
      candidates.forEach(([dx, dy, penalty]) => {
        const cx = Math.max(chipW / 2 + 8,
          Math.min(SH.W - chipW / 2 - 8, pos.x + dx));
        const cy = Math.max(162, Math.min(632, pos.y + dy));
        let score = penalty +
          Math.abs(cx - (pos.x + dx)) * 0.25 + Math.abs(cy - (pos.y + dy)) * 0.25 +
          Math.hypot(dx, dy) * 0.07 +
          /* chips belong to the right plate: drifting into the gutter
             or over the left plate costs, however clear the spot is */
          (cx < 660 ? (660 - cx) * 0.55 : 0);
        chipRects.forEach(r => { if (overlaps(cx - chipW / 2, cy, r)) score += 120; });
        chipObstacles.forEach(r => { if (overlaps(cx - chipW / 2, cy, r)) score += 120; });
        rightRings.forEach(r => {
          if (r.swap !== swap && overlaps(cx - chipW / 2, cy, r)) score += 30;
        });
        if (!best || score < best.score) best = { cx: cx, cy: cy, score: score };
      });
      const chipX = best.cx - chipW / 2, chipY = best.cy;
      chipRects.push({ x: chipX, y: chipY - 19, w: chipW, h: 38 });
      /* entrance: 260ms ease-out-back pop + rise, alpha first */
      const ep = G.frozen ? 1 : Math.min(1, age / 260);
      const back = 1 + 2.7 * Math.pow(ep - 1, 3) + 1.7 * Math.pow(ep - 1, 2);
      chipJobs.push({
        label: swap.label, x: best.cx,
        y: chipY + (1 - ep) * 12,
        alpha: G.frozen ? 1 : Math.min(1, age / 150),
        scale: 0.82 + 0.18 * back,
        ringX: pos.x, ringY: pos.y, ringR: ringR,
      });
    });
  });
  /* leader lines first, under the chips: halo pass, green pass, end dot */
  chipJobs.forEach(job => {
    const dx = job.x - job.ringX, dy = job.y - job.ringY;
    const len = Math.hypot(dx, dy) || 1;
    const ex = job.ringX + dx / len * job.ringR * 0.94;
    const ey = job.ringY + dy / len * job.ringR * 0.94;
    ctx.save();
    ctx.globalAlpha = job.alpha;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,248,232,0.75)';
    ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(job.x, job.y); ctx.stroke();
    ctx.strokeStyle = '#1d7a3a';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(job.x, job.y); ctx.stroke();
    ctx.beginPath(); ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#1d7a3a'; ctx.fill();
    ctx.strokeStyle = '#fff8e8'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  });
  chipJobs.forEach(job => {
    ctx.save();
    ctx.globalAlpha = job.alpha;
    ctx.translate(job.x, job.y);
    ctx.scale(job.scale, job.scale);
    ctx.translate(-job.x, -job.y);
    SH.chip(ctx, job.label, job.x, job.y, '#1d7a3a', '#ffffff', 19);
    ctx.restore();
  });

  /* hint pulse */
  if (G.hintSwap && now < G.hintUntil) {
    ['left', 'right'].forEach(side => {
      const pos = swapScreenPos(G.hintSwap, side);
      const pulse = 44 + Math.sin(now * 0.012) * 8;
      ctx.beginPath(); ctx.arc(pos.x, pos.y, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = '#5b8dd9'; ctx.lineWidth = 6; ctx.stroke();
      ctx.beginPath(); ctx.arc(pos.x, pos.y, pulse + 12, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(91,141,217,0.5)'; ctx.lineWidth = 3; ctx.stroke();
    });
  }

  /* wrong-click X */
  if (G.wrongMark && now < G.wrongMark.until) {
    const m = G.wrongMark;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (m.until - now) / 300);
    ctx.strokeStyle = '#ff3b30'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 20, m.y - 20); ctx.lineTo(m.x + 20, m.y + 20);
    ctx.moveTo(m.x + 20, m.y - 20); ctx.lineTo(m.x - 20, m.y + 20);
    ctx.stroke();
    ctx.restore();
  }

  /* header band */
  ctx.fillStyle = 'rgba(16,14,10,0.88)';
  ctx.fillRect(0, 0, SH.W, 104);
  SH.text(ctx, SH.TITLE, 40, 34, 30, '#ffd23f', 'left', 900);
  SH.text(ctx, 'COURSE ' + (course.index + 1) + ' / ' + SH.TOTAL_COURSES + ' · ' + menu.name.toUpperCase() + ' · ' + course.name,
    40, 72, 19, '#fff8e8', 'left', 800);
  const remaining = course.swaps.length - G.found;
  SH.chip(ctx, remaining + ' STILL TO FIND', 640, 52, '#c22f2f', '#ffffff', 34);
  SH.text(ctx, G.found + ' of ' + course.swaps.length + ' swaps caught', 640, 90, 16, '#f2d492', 'center', 800);
  SH.text(ctx, 'SCORE ' + scoreNow(), 1240, 34, 30, '#fff8e8', 'right', 900);
  if (G.timeLeft !== null) {
    const urgent = G.timeLeft <= 15;
    SH.text(ctx, 'TIME ' + fmtTime(G.timeLeft), 1240, 74, 26, urgent ? '#ff6b5e' : '#f2d492', 'right', 900);
  } else {
    SH.text(ctx, 'NO CLOCK', 1240, 74, 26, '#f2d492', 'right', 900);
  }

  /* second row: bite meter | steam warning | combo.
     Meter is oversized on purpose: the bite cost must read at a glance. */
  SH.chip(ctx, 'CRITIC BITES', 104, 122, 'rgba(16,14,10,0.88)', '#fff8e8', 19);
  SH.rr(ctx, 202, 101, 218, 42, 21);
  ctx.fillStyle = 'rgba(16,14,10,0.88)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,63,0.65)'; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < SH.BITE_LIMIT; i++) {
    const x = 233 + i * 40, y = 122;
    ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2);
    ctx.fillStyle = i < G.bites ? '#c22f2f' : 'rgba(255,248,232,0.95)';
    ctx.fill();
    ctx.strokeStyle = i < G.bites ? '#ffd23f' : '#33302a'; ctx.lineWidth = 3.5; ctx.stroke();
    if (i < G.bites) SH.text(ctx, '\u2715', x, y + 1, 19, '#ffffff', 'center', 900);
  }
  SH.chip(ctx, 'STEAM IS NEVER A SWAP · SPARE IT (-1 BITE)', 640, 122, '#c22f2f', '#ffffff', 16.5);
  SH.chip(ctx, 'COMBO x' + comboMult() + ' · STREAK ' + G.streak, 1136, 122,
    G.streak >= 3 ? '#1d7a3a' : 'rgba(16,14,10,0.85)', '#ffffff', 15.5);

  /* the second verb, stamped in the gutter between the plates where
     the rims curve away: big, tilted, transparent middle, so it never
     hides a difference - the chef hat is its companion mark */
  SH.stamp(ctx, 'NAME THE SWAP!', 640, 556, 31, '#ffd23f', -0.14);
  SH.chefHat(ctx, 662, 508, 0.82, -0.18);

  /* message toast */
  if (G.message && now < G.messageUntil) {
    SH.chip(ctx, G.message, 640, 648, '#fff8e8', '#33302a', 20);
  }

  /* bottom price tag + hint button: the cost of a wrong name, in frame */
  SH.chip(ctx, G.mode === 'critic' ? 'WRONG = CRITIC BITES -1' : 'WRONG = CRITIC BITES -1 · -8s',
    198, 656, '#c22f2f', '#ffffff', 15.5);
  SH.addButton(ctx, 1006, 634, 234, 44, 'HINT  -' + SH.HINT_COST + ' PTS  (H)', useHint,
    { bg: '#2e6b9e', fg: '#ffffff', border: '#1d4a6e', size: 18 });
  SH.text(ctx, 'H hint · P pause · R restart · Esc menu', 640, 664, 14, 'rgba(255,248,232,0.7)', 'center', 700);
  SH.specBar(ctx);

  if (G.paused) {
    ctx.fillStyle = 'rgba(10,8,6,0.72)';
    ctx.fillRect(0, 0, SH.W, SH.H);
    SH.panel(ctx, 440, 220, 400, 280);
    SH.text(ctx, 'PAUSED', 640, 282, 48, '#33302a', 'center', 900);
    SH.text(ctx, 'The critic waits. Barely.', 640, 326, 19, '#6b5b3e', 'center', 700);
    SH.addButton(ctx, 520, 356, 240, 50, 'RESUME (P)', () => { G.paused = false; }, { size: 20 });
    SH.addButton(ctx, 520, 418, 240, 50, 'QUIT TO MENU', () => G.show('menu'), { size: 20 });
  }
  if (G.over && !G.frozen) {
    SH.chip(ctx, G.won ? 'EVERY SWAP CAUGHT!' : 'THE CRITIC SENDS IT BACK',
      640, 360, G.won ? '#1d7a3a' : '#c22f2f', '#ffffff', 34);
  }
}

/* ---------------- staging for screenshots ---------------- */
function seedShowcaseSave(cardsWanted) {
  G.save = { stamps: {}, unlocked: SH.TOTAL_COURSES - 1, mastery: {}, best: {} };
  void cardsWanted;
  for (let i = 0; i < SH.TOTAL_COURSES; i++) {
    const h = (i * 2654435761) >>> 0;
    G.save.stamps[i] = [h % 5 < 4, (h >> 3) % 7 < 4, (h >> 6) % 4 < 3];
  }
  SH.SWAP_KINDS.forEach((k, i) => { G.save.mastery[k.id] = 4 + ((i * 7) % 17); });
}

function stage(shot) {
  G.frozen = true;
  if (shot === 'cover') {
    seedShowcaseSave(60);
    G.startCourse(37, 'rush'); /* Cheese Room: rim + candle swaps in frame */
    G.frozen = true;
    /* catch 5 of 8 swaps for a deep-progress cover, 3 still to find;
       foundAt increases along the order so the three name chips shown
       are the last three caught, exactly as in live play */
    const order = [0, 2, 3, 6, 7].filter(i => i < G.course.swaps.length);
    order.forEach((i, k) => {
      G.course.swaps[i].found = true;
      G.course.swaps[i].foundAt = (k + 1) * 1000;
    });
    G.found = order.length; G.streak = 5; G.bestCombo = 5;
    G.swapPoints = 100 + 100 + 100 + 200 + 200;
    G.bites = 2; G.hints = 0; G.timeLeft = 47;
    G.message = null;
  } else if (shot === 'atlas') {
    seedShowcaseSave(74);
    G.screen = 'atlas';
  } else if (shot === 'codex') {
    seedShowcaseSave(74);
    G.screen = 'codex';
  } else if (shot === 'settlement') {
    seedShowcaseSave(74);
    G.startCourse(37, 'rush');
    G.frozen = true;
    G.course.swaps.forEach(s => { s.found = true; });
    G.found = G.course.swaps.length; G.bites = 1; G.hints = 1;
    G.streak = 8; G.bestCombo = 8; G.swapPoints = 1500; G.timeLeft = 38;
    endCourse(true);
    G.screen = 'settlement';
  }
}

/* ---------------- boot, loop, input ---------------- */
function boot() {
  loadSave();
  G.reduced = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (shot) stage(shot);
  else if (params.get('course')) {
    G.startCourse(Math.max(0, Math.min(SH.TOTAL_COURSES - 1, parseInt(params.get('course'), 10) - 1 || 0)),
      params.get('mode') || 'rush');
  }

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const scale = Math.min(window.innerWidth / SH.W, window.innerHeight / SH.H);
    canvas.style.width = Math.floor(SH.W * scale) + 'px';
    canvas.style.height = Math.floor(SH.H * scale) + 'px';
    canvas.width = Math.floor(SH.W * scale * dpr);
    canvas.height = Math.floor(SH.H * scale * dpr);
    canvas.dataset.scale = scale * dpr;
  }
  window.addEventListener('resize', resize);
  resize();

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (G.screen === 'play' && !G.paused && !G.over && !G.frozen && G.timeLeft !== null) {
      G.timeLeft -= dt;
      if (G.timeLeft <= 0) { G.timeLeft = 0; endCourse(false); }
    }
    const scale = parseFloat(canvas.dataset.scale || '1');
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    SH.buttons = [];
    const t = G.frozen ? 1400 : now;
    if (G.screen === 'menu') SH.drawMenu(ctx, t);
    else if (G.screen === 'atlas') SH.drawAtlas(ctx);
    else if (G.screen === 'codex') SH.drawCodex(ctx);
    else if (G.screen === 'settlement') SH.drawSettlement(ctx);
    else drawPlay(ctx, t);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  canvas.addEventListener('pointerdown', ev => {
    SH.audio.unlock();
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) / rect.width * SH.W;
    const y = (ev.clientY - rect.top) / rect.height * SH.H;
    for (let i = SH.buttons.length - 1; i >= 0; i--) {
      const b = SH.buttons[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        b.action();
        return;
      }
    }
    if (G.screen === 'play') handlePlayClick(x, y);
  });

  window.addEventListener('keydown', ev => {
    const k = ev.key.toLowerCase();
    if (G.screen === 'play') {
      if (k === 'h') useHint();
      else if (k === 'p') G.paused = !G.paused;
      else if (k === 'r') G.startCourse(G.courseIndex, G.mode);
      else if (k === 'escape') G.show('menu');
    } else if (k === 'escape') {
      G.show('menu');
    }
  });

  /* debug / verification hook (also handy for curious players) */
  window.__SH = {
    G: G,
    state: () => ({
      screen: G.screen, course: G.courseIndex + 1, found: G.found,
      total: G.course ? G.course.swaps.length : 0, bites: G.bites,
      score: scoreNow(), over: G.over, won: G.won,
    }),
    clickSwap: i => {
      const swap = G.course.swaps[i];
      const p = swapScreenPos(swap, 'right');
      handlePlayClick(p.x, p.y);
      return swap.label;
    },
    swaps: () => G.course.swaps.map(s => ({ kind: s.kind, label: s.label, found: s.found })),
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else boot();
