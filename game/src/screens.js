'use strict';
/* SECOND HELPING - menu, atlas, codex and settlement screens.
   Buttons are drawn and registered in the same pass; main.js hit-tests them. */
window.SH = window.SH || {};

SH.buttons = [];
SH.addButton = function (ctx, x, y, w, h, label, action, opts) {
  opts = opts || {};
  SH.buttons.push({ x: x, y: y, w: w, h: h, action: action });
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
  SH.rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = opts.bg || '#fff8e8'; ctx.fill();
  ctx.restore();
  SH.rr(ctx, x, y, w, h, 14);
  ctx.strokeStyle = opts.border || '#8a5a1e'; ctx.lineWidth = 2.5; ctx.stroke();
  SH.text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 20, opts.fg || '#33302a', 'center', 900);
};

SH.specBar = function (ctx) {
  ctx.fillStyle = 'rgba(16,14,10,0.88)';
  ctx.fillRect(0, SH.H - 40, SH.W, 40);
  SH.text(ctx,
    '36 COURSES  ·  6 MENUS  ·  ' + SH.TOTAL_SWAPS + ' SWAPS  ·  12 SWAP KINDS  ·  108 RECIPE CARDS  ·  3 MODES',
    SH.W / 2, SH.H - 19, 19, '#f2d492', 'center', 900);
};

SH.panel = function (ctx, x, y, w, h, fill) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
  SH.rr(ctx, x, y, w, h, 22);
  ctx.fillStyle = fill || '#fff8e8'; ctx.fill();
  ctx.restore();
  SH.rr(ctx, x, y, w, h, 22);
  ctx.strokeStyle = 'rgba(138,90,30,0.55)'; ctx.lineWidth = 2.5; ctx.stroke();
};

function stampDots(ctx, stamps, x, y, r) {
  const cols = ['#1d7a3a', '#2e6b9e', '#a03d63'];
  const letters = ['C', 'N', 'F'];
  stamps.forEach((on, i) => {
    const cx = x + i * (r * 2 + 7);
    ctx.beginPath(); ctx.arc(cx, y, r, 0, Math.PI * 2);
    ctx.fillStyle = on ? cols[i] : 'rgba(0,0,0,0.12)';
    ctx.fill();
    ctx.strokeStyle = on ? '#fff8e8' : 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2; ctx.stroke();
    SH.text(ctx, letters[i], cx, y + 1, r * 1.05, on ? '#ffffff' : 'rgba(0,0,0,0.35)', 'center', 900);
  });
}
SH.stampDots = stampDots;

/* ---------------- main menu ---------------- */
SH.drawMenu = function (ctx, t) {
  const G = SH.G;
  SH.drawCloth(ctx, SH.MENUS[4]);
  /* two mini plates as a motif */
  const demo = SH.buildCourse(28);
  ctx.save();
  ctx.translate(640, 300); ctx.scale(0.42, 0.42); ctx.translate(-640, -424);
  SH.drawSetting(ctx, demo, 'left', SH.PLATE.lx, t, G.reduced);
  SH.drawSetting(ctx, demo, 'right', SH.PLATE.rx, t, G.reduced);
  ctx.restore();

  SH.text(ctx, SH.TITLE, 640, 86, 84, '#fff8e8', 'center', 900);
  SH.text(ctx, SH.TAGLINE, 640, 142, 27, '#f2d492', 'center', 800);
  SH.chip(ctx, 'STEAM MATCHES ON BOTH PLATES - SPARE IT, IT COSTS A BITE', 640, 186, '#c22f2f', '#ffffff', 18);

  const next = G.nextCourse();
  SH.MODES.forEach((mode, i) => {
    const x = 90 + i * 380, y = 452, w = 340, h = 128;
    SH.panel(ctx, x, y, w, h, G.mode === mode.id ? '#fff3cf' : '#fff8e8');
    SH.text(ctx, mode.name.toUpperCase(), x + w / 2, y + 32, 27, '#33302a', 'center', 900);
    /* wrap blurb by hand into two lines */
    const words = mode.blurb.split(' ');
    let line1 = '', line2 = '';
    words.forEach(wd => {
      if ((line1 + ' ' + wd).length <= 34 && !line2) line1 = (line1 + ' ' + wd).trim();
      else line2 = (line2 + ' ' + wd).trim();
    });
    SH.text(ctx, line1, x + w / 2, y + 64, 16.5, '#6b5b3e', 'center', 700);
    SH.text(ctx, line2, x + w / 2, y + 86, 16.5, '#6b5b3e', 'center', 700);
    SH.buttons.push({ x: x, y: y, w: w, h: h, action: () => G.startCourse(mode.id === 'banquet' ? 0 : next, mode.id) });
  });
  SH.text(ctx, 'Click a mode to start at course ' + (next + 1) + ' of 36. Wrong click = the critic takes a bite. Hint = -' + SH.HINT_COST + ' pts (H).',
    640, 612, 19, '#fff8e8', 'center', 800);
  SH.addButton(ctx, 330, 632, 290, 40, 'COURSE ATLAS', () => G.show('atlas'), { size: 19 });
  SH.addButton(ctx, 660, 632, 290, 40, 'SWAP CODEX', () => G.show('codex'), { size: 19 });
  SH.specBar(ctx);
};

/* ---------------- atlas: 6 menus x 6 courses ---------------- */
SH.drawAtlas = function (ctx) {
  const G = SH.G;
  SH.drawCloth(ctx, SH.MENUS[3]);
  SH.text(ctx, 'COURSE ATLAS', 60, 52, 46, '#fff8e8', 'left', 900);
  const cards = G.cardCount();
  SH.chip(ctx, 'RECIPE CARDS  ' + cards + ' / 108', 1010, 52, '#a03d63', '#ffffff', 21);
  SH.text(ctx, 'Stamps:  C = Clean Plate   N = No Hints   F = Critic Fooled.  Click an unlocked course to play it in ' +
    SH.MODES.find(m => m.id === G.mode).name + '.', 60, 94, 18, '#f2d492', 'left', 700);

  SH.MENUS.forEach((menu, mi) => {
    const x = 46 + mi * 202, w = 188;
    SH.rr(ctx, x, 118, w, 44, 12);
    ctx.fillStyle = menu.cloth; ctx.fill();
    ctx.strokeStyle = menu.accent; ctx.lineWidth = 2.5; ctx.stroke();
    SH.text(ctx, menu.name.toUpperCase(), x + w / 2, 141, 19, '#ffffff', 'center', 900);
    for (let c = 0; c < 6; c++) {
      const idx = mi * 6 + c;
      const y = 172 + c * 76, h = 66;
      const unlocked = idx <= G.save.unlocked;
      const stamps = G.save.stamps[idx] || [false, false, false];
        SH.panel(ctx, x, y, w, h, unlocked ? '#fff8e8' : 'rgba(240,232,214,0.55)');
      SH.text(ctx, 'Course ' + (idx + 1), x + 14, y + 19, 18, unlocked ? '#33302a' : '#8a7a5c', 'left', 900);
      SH.text(ctx, SH.swapsForCourse(idx) + ' swaps', x + w - 12, y + 19, 15, '#8a5a1e', 'right', 800);
      stampDots(ctx, stamps, x + 24, y + 46, 11);
      /* progress bar: stamps earned of 3 */
      const got = stamps.filter(Boolean).length;
      SH.rr(ctx, x + 96, y + 40, 78, 11, 5.5);
      ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fill();
      if (got) {
        SH.rr(ctx, x + 96, y + 40, 78 * got / 3, 11, 5.5);
        ctx.fillStyle = '#1d7a3a'; ctx.fill();
      }
      if (!unlocked) SH.text(ctx, 'LOCKED', x + w / 2, y + 46, 15, '#8a7a5c', 'center', 900);
      if (unlocked) {
        SH.buttons.push({ x: x, y: y, w: w, h: h, action: () => G.startCourse(idx, G.mode) });
      }
    }
  });
  SH.addButton(ctx, 46, 636, 200, 40, 'BACK TO MENU', () => G.show('menu'), { size: 18 });
  SH.MODES.forEach((mode, i) => {
    SH.addButton(ctx, 560 + i * 222, 636, 208, 40, mode.name.toUpperCase(),
      () => { G.mode = mode.id; },
      { size: 16, bg: G.mode === mode.id ? '#f2d492' : '#fff8e8' });
  });
  SH.specBar(ctx);
};

/* ---------------- codex: the 12 swap kinds ---------------- */
function fakeItem(menuIdx, compName, patch) {
  const comp = SH.MENUS[menuIdx].items.find(c => c.name === compName) || SH.MENUS[menuIdx].items[0];
  return Object.assign({
    comp: comp, name: comp.name, shape: comp.shape, x: 0, y: 0, s: 0.26,
    rot: -0.4, count: 6, seed: 4242, alt: false, hidden: false,
  }, patch || {});
}
function miniPlate(ctx, cx, cy, r) {
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#fbf6e9'; ctx.fill();
  ctx.strokeStyle = '#b98d3e'; ctx.lineWidth = 3; ctx.stroke();
}
function codexPair(ctx, kind, x, y) {
  /* before (left) vs after (right) icons centered on x,y */
  const lx = x - 52, rx = x + 52, r = 40;
  miniPlate(ctx, lx, y, r); miniPlate(ctx, rx, y, r);
  const draw = (it, cx) => SH.drawItem(ctx, it, cx, y, 118);
  if (kind === 'missing') { draw(fakeItem(3, 'BASIL LEAF'), lx); }
  else if (kind === 'extra') { draw(fakeItem(4, 'OLIVE'), rx); }
  else if (kind === 'recolor') { draw(fakeItem(3, 'BASIL LEAF'), lx); draw(fakeItem(3, 'BASIL LEAF', { alt: true }), rx); }
  else if (kind === 'resized') { draw(fakeItem(4, 'OLIVE', { s: 0.17 }), lx); draw(fakeItem(4, 'OLIVE', { s: 0.36 }), rx); }
  else if (kind === 'moved') {
    draw(fakeItem(0, 'PLUM HALF', { x: -0.13, y: -0.09 }), lx);
    draw(fakeItem(0, 'PLUM HALF', { x: 0.14, y: 0.11 }), rx);
  } else if (kind === 'rotated') {
    draw(fakeItem(3, 'CARROT', { rot: -0.25 }), lx);
    draw(fakeItem(3, 'CARROT', { rot: 1.25 }), rx);
  } else if (kind === 'count') {
    draw(fakeItem(4, 'GRAPES', { count: 4, s: 0.34 }), lx);
    draw(fakeItem(4, 'GRAPES', { count: 8, s: 0.34 }), rx);
  } else if (kind === 'sauce') {
    [1, -1].forEach((dir, i) => {
      const cx = i ? rx : lx;
      ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - dir * 24, y + 16);
      ctx.quadraticCurveTo(cx, y + 34, cx + dir * 22, y + 4);
      ctx.stroke();
    });
  } else if (kind === 'label') {
    [[lx, 'TABLE 12'], [rx, 'TABLE 21']].forEach(([cx, s]) => {
      SH.rr(ctx, cx - 36, y - 17, 72, 34, 6);
      ctx.fillStyle = '#fff8e8'; ctx.fill();
      ctx.strokeStyle = '#8a5a1e'; ctx.lineWidth = 2; ctx.stroke();
      SH.text(ctx, s, cx, y + 1, 14, '#33302a', 'center', 900);
    });
  } else if (kind === 'utensil') {
    [[lx, false], [rx, true]].forEach(([cx, flip]) => {
      SH.text(ctx, flip ? 'K  F' : 'F  K', cx, y + 1, 26, '#5c6670', 'center', 900);
    });
  } else if (kind === 'garnish') {
    draw(fakeItem(3, 'BASIL LEAF'), lx);
    draw(fakeItem(3, 'BASIL LEAF', { shape: 'star' }), rx);
  } else if (kind === 'temp') {
    [[lx, 'HOT', '#c22f2f'], [rx, 'WARM', '#d97c16']].forEach(([cx, s, col]) => {
      SH.rr(ctx, cx - 34, y - 16, 68, 32, 16);
      ctx.fillStyle = col; ctx.fill();
      SH.text(ctx, s, cx, y + 1, 16, '#ffffff', 'center', 900);
    });
  }
  SH.text(ctx, '>', x, y + 1, 24, '#8a5a1e', 'center', 900);
}

SH.drawCodex = function (ctx) {
  const G = SH.G;
  SH.drawCloth(ctx, SH.MENUS[0]);
  SH.text(ctx, 'SWAP CODEX', 60, 52, 46, '#fff8e8', 'left', 900);
  SH.text(ctx, 'The twelve tricks the chef plays. Mastery fills as you catch each kind.', 60, 94, 19, '#f2d492', 'left', 700);
  SH.chip(ctx, 'RECIPE CARDS  ' + G.cardCount() + ' / 108', 1010, 52, '#a03d63', '#ffffff', 21);
  SH.SWAP_KINDS.forEach((kind, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 46 + col * 302, y = 122 + row * 168, w = 288, h = 154;
    SH.panel(ctx, x, y, w, h);
    SH.text(ctx, (i + 1) + '. ' + kind.name.toUpperCase(), x + w / 2, y + 24, 19, '#33302a', 'center', 900);
    codexPair(ctx, kind.id, x + w / 2, y + 76);
    let blurbSize = 15;
    ctx.font = '700 ' + blurbSize + 'px ' + SH.FONT;
    while (ctx.measureText(kind.blurb).width > w - 28 && blurbSize > 11) {
      blurbSize -= 0.5;
      ctx.font = '700 ' + blurbSize + 'px ' + SH.FONT;
    }
    SH.text(ctx, kind.blurb, x + w / 2, y + 124, blurbSize, '#6b5b3e', 'center', 700);
    const mastery = Math.min(1, (G.save.mastery[kind.id] || 0) / 20);
    SH.rr(ctx, x + 24, y + 136, w - 48, 9, 4.5);
    ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fill();
    if (mastery > 0) {
      SH.rr(ctx, x + 24, y + 136, (w - 48) * mastery, 9, 4.5);
      ctx.fillStyle = '#1d7a3a'; ctx.fill();
    }
  });
  SH.addButton(ctx, 46, 636, 200, 40, 'BACK TO MENU', () => G.show('menu'), { size: 18 });
  SH.text(ctx, 'Steam is never a swap. It rises the same over both plates, and clicking it costs a bite.',
    760, 657, 18, '#fff8e8', 'center', 800);
  SH.specBar(ctx);
};

/* ---------------- settlement ---------------- */
SH.drawSettlement = function (ctx) {
  const G = SH.G, s = G.settle;
  if (!s) return;
  const course = s.course;
  SH.drawCloth(ctx, course.menu);
  const verdict = s.won ? (s.stamps[2] ? 'CRITIC FOOLED' : 'PLATE CLEARED') : 'SENT BACK';
  SH.text(ctx, verdict, 640, 74, 76, s.won ? '#ffd23f' : '#ff8a76', 'center', 900);
  SH.text(ctx, 'Course ' + (course.index + 1) + ' of 36 - ' + course.menu.name + ' - ' + course.name +
    '  ·  ' + SH.MODES.find(m => m.id === s.mode).name, 640, 126, 22, '#fff8e8', 'center', 800);

  /* ledger */
  SH.panel(ctx, 120, 162, 600, 372);
  SH.text(ctx, 'THE BILL', 160, 198, 24, '#8a5a1e', 'left', 900);
  const lines = [
    ['Swaps caught', s.found + ' / ' + course.swaps.length, '+' + s.swapPoints],
    ['Best combo streak', 'x' + s.bestCombo, ''],
    ['Bites the critic took', String(s.bites), s.bites ? '-' + s.bites * 50 : '0'],
    ['Hints bought', String(s.hints), s.hints ? '-' + s.hints * SH.HINT_COST : '0'],
    ['Time bonus', s.timeLeft !== null ? Math.ceil(s.timeLeft) + 's left x 10' : 'no clock', '+' + s.timeBonus],
  ];
  lines.forEach((ln, i) => {
    const y = 244 + i * 48;
    SH.text(ctx, ln[0], 160, y, 21, '#33302a', 'left', 800);
    SH.text(ctx, ln[1], 500, y, 21, '#6b5b3e', 'right', 700);
    SH.text(ctx, ln[2], 680, y, 21, ln[2].startsWith('-') ? '#c22f2f' : '#1d7a3a', 'right', 900);
    ctx.strokeStyle = 'rgba(138,90,30,0.3)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(160, y + 24); ctx.lineTo(680, y + 24); ctx.stroke();
  });
  SH.text(ctx, 'COURSE SCORE', 160, 496, 26, '#33302a', 'left', 900);
  SH.text(ctx, String(s.score), 680, 496, 38, '#33302a', 'right', 900);
  if (s.mode === 'banquet') {
    SH.text(ctx, 'Banquet running total: ' + G.banquetScore, 160, 452, 19, '#6b5b3e', 'left', 800);
  }

  /* stamps + menu completion */
  SH.panel(ctx, 756, 162, 404, 372);
  SH.text(ctx, 'RECIPE CARDS EARNED', 958, 198, 22, '#8a5a1e', 'center', 900);
  SH.STAMPS.forEach((stamp, i) => {
    const y = 248 + i * 62;
    const on = s.won && s.stamps[i];
    ctx.beginPath(); ctx.arc(816, y, 24, 0, Math.PI * 2);
    ctx.fillStyle = on ? ['#1d7a3a', '#2e6b9e', '#a03d63'][i] : 'rgba(0,0,0,0.12)';
    ctx.fill();
    ctx.strokeStyle = '#fff8e8'; ctx.lineWidth = 3; ctx.stroke();
    SH.text(ctx, on ? '\u2713' : '-', 816, y + 1, 24, on ? '#ffffff' : 'rgba(0,0,0,0.35)', 'center', 900);
    SH.text(ctx, stamp.name, 856, y - 11, 21, '#33302a', 'left', 900);
    SH.text(ctx, stamp.blurb, 856, y + 13, 15, '#6b5b3e', 'left', 700);
  });
  SH.text(ctx, 'Cards in the box: ' + G.cardCount() + ' / 108', 958, 446, 20, '#33302a', 'center', 900);
  SH.MENUS.forEach((menu, mi) => {
    const y = 478 + mi * 0; /* single summary row below */
    void y;
    const x = 786 + mi * 60;
    let got = 0;
    for (let c = 0; c < 6; c++) got += (G.save.stamps[mi * 6 + c] || []).filter(Boolean).length;
    SH.rr(ctx, x, 472, 48, 12, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fill();
    if (got) {
      SH.rr(ctx, x, 472, 48 * got / 18, 12, 6);
      ctx.fillStyle = menu.accent; ctx.fill();
    }
    SH.text(ctx, menu.name.split(' ')[0], x + 24, 500, 12.5, '#6b5b3e', 'center', 800);
  });

  if (s.won && course.index < 35) {
    SH.addButton(ctx, 330, 572, 300, 54, 'NEXT COURSE >', () => G.startCourse(course.index + 1, s.mode),
      { bg: '#1d7a3a', fg: '#ffffff', border: '#145c2a', size: 22 });
  } else if (!s.won) {
    SH.addButton(ctx, 330, 572, 300, 54, 'TRY AGAIN', () => G.startCourse(course.index, s.mode),
      { bg: '#c22f2f', fg: '#ffffff', border: '#8e1f1f', size: 22 });
  } else {
    SH.addButton(ctx, 330, 572, 300, 54, 'FULL BANQUET DONE', () => G.show('atlas'),
      { bg: '#1d7a3a', fg: '#ffffff', border: '#145c2a', size: 20 });
  }
  SH.addButton(ctx, 660, 572, 300, 54, 'ATLAS', () => G.show('atlas'), { size: 22 });
  SH.specBar(ctx);
};
