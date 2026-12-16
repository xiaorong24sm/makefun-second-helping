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
  /* the number chain, same on every screen: 6 x 8 = 48, 48 x 8 = 384 */
  SH.text(ctx,
    SH.TOTAL_COURSES + ' COURSES  ·  6 MENUS x 8  ·  ' + SH.TOTAL_SWAPS +
    ' SWAPS (8 PER COURSE)  ·  ' + SH.SWAP_KINDS.length + ' SWAP KINDS  ·  ' +
    SH.TOTAL_CARDS + ' RECIPE CARDS  ·  3 MODES',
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
  const demo = SH.buildCourse(37); /* Cheese Room, matches the cloth */
  ctx.save();
  ctx.translate(640, 300); ctx.scale(0.42, 0.42); ctx.translate(-640, -424);
  SH.drawSetting(ctx, demo, 'left', SH.PLATE.lx, t, G.reduced);
  SH.drawSetting(ctx, demo, 'right', SH.PLATE.rx, t, G.reduced);
  ctx.restore();

  SH.text(ctx, SH.TITLE, 640, 80, 84, '#fff8e8', 'center', 900);
  SH.text(ctx, SH.TAGLINE, 640, 134, 28, '#f2d492', 'center', 800);
  SH.chip(ctx, 'STEAM IS NEVER A SWAP · SPARE IT (-1 BITE)  ·  WRONG NAME = -8s',
    640, 180, '#c22f2f', '#ffffff', 17.5);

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
  SH.text(ctx, 'Click a mode to start at course ' + (next + 1) + ' of ' + SH.TOTAL_COURSES + '. Wrong click = the critic takes a bite. Hint = -' + SH.HINT_COST + ' pts (H).',
    640, 612, 19, '#fff8e8', 'center', 800);
  SH.addButton(ctx, 330, 632, 290, 40, 'COURSE ATLAS', () => G.show('atlas'), { size: 19 });
  SH.addButton(ctx, 660, 632, 290, 40, 'SWAP CODEX', () => G.show('codex'), { size: 19 });
  SH.specBar(ctx);
};

/* ---------------- atlas: 6 menus x 8 courses = 48 ---------------- */
SH.drawAtlas = function (ctx) {
  const G = SH.G;
  SH.drawCloth(ctx, SH.MENUS[3]);
  SH.text(ctx, 'COURSE ATLAS', 60, 48, 46, '#fff8e8', 'left', 900);
  const cards = G.cardCount();
  SH.chip(ctx, 'RECIPE CARDS  ' + cards + ' / ' + SH.TOTAL_CARDS, 1010, 48, '#a03d63', '#ffffff', 21);
  SH.text(ctx, '6 menus x 8 courses = 48, 8 swaps each.  Stamps:  C = Clean Plate   N = No Hints   F = Critic Fooled.  Click a course to play it in ' +
    SH.MODES.find(m => m.id === G.mode).name + '.', 60, 88, 17.5, '#f2d492', 'left', 700);

  SH.MENUS.forEach((menu, mi) => {
    const x = 46 + mi * 202, w = 188;
    SH.rr(ctx, x, 106, w, 40, 12);
    ctx.fillStyle = menu.cloth; ctx.fill();
    ctx.strokeStyle = menu.accent; ctx.lineWidth = 2.5; ctx.stroke();
    SH.text(ctx, menu.name.toUpperCase(), x + w / 2, 127, 19, '#ffffff', 'center', 900);
    /* menu stamp progress: earned of 24 (8 courses x 3 stamps) */
    let menuGot = 0;
    for (let c = 0; c < SH.COURSES_PER_MENU; c++) {
      menuGot += (G.save.stamps[mi * SH.COURSES_PER_MENU + c] || []).filter(Boolean).length;
    }
    SH.rr(ctx, x + 14, 138, w - 28, 6, 3);
    ctx.fillStyle = 'rgba(255,248,232,0.35)'; ctx.fill();
    if (menuGot) {
      SH.rr(ctx, x + 14, 138, (w - 28) * menuGot / 24, 6, 3);
      ctx.fillStyle = menu.accent; ctx.fill();
    }
    for (let c = 0; c < SH.COURSES_PER_MENU; c++) {
      const idx = mi * SH.COURSES_PER_MENU + c;
      const y = 154 + c * 57, h = 50;
      const unlocked = idx <= G.save.unlocked;
      const stamps = G.save.stamps[idx] || [false, false, false];
      SH.panel(ctx, x, y, w, h, unlocked ? '#fff8e8' : 'rgba(240,232,214,0.55)');
      SH.text(ctx, 'Course ' + (idx + 1), x + 12, y + 15, 17, unlocked ? '#33302a' : '#8a7a5c', 'left', 900);
      SH.text(ctx, SH.swapsForCourse(idx) + ' swaps', x + w - 10, y + 15, 14, '#8a5a1e', 'right', 800);
      stampDots(ctx, stamps, x + 22, y + 37, 9.5);
      /* progress bar: stamps earned of 3 */
      const got = stamps.filter(Boolean).length;
      SH.rr(ctx, x + 92, y + 32, 82, 10, 5);
      ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fill();
      if (got) {
        SH.rr(ctx, x + 92, y + 32, 82 * got / 3, 10, 5);
        ctx.fillStyle = '#1d7a3a'; ctx.fill();
      }
      if (!unlocked) SH.text(ctx, 'LOCKED', x + w - 34, y + 37, 13, '#8a7a5c', 'center', 900);
      if (unlocked) {
        SH.buttons.push({ x: x, y: y, w: w, h: h, action: () => G.startCourse(idx, G.mode) });
      }
    }
  });
  SH.addButton(ctx, 46, 622, 200, 40, 'BACK TO MENU', () => G.show('menu'), { size: 18 });
  SH.MODES.forEach((mode, i) => {
    SH.addButton(ctx, 560 + i * 222, 622, 208, 40, mode.name.toUpperCase(),
      () => { G.mode = mode.id; },
      { size: 16, bg: G.mode === mode.id ? '#f2d492' : '#fff8e8' });
  });
  SH.specBar(ctx);
};

/* ---------------- codex: the 16 swap kinds ---------------- */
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
  const lx = x - 46, rx = x + 46, r = 34;
  miniPlate(ctx, lx, y, r); miniPlate(ctx, rx, y, r);
  const draw = (it, cx) => SH.drawItem(ctx, it, cx, y, 104);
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
    /* slightly smaller and lower so the grape stem clears the card title */
    SH.drawItem(ctx, fakeItem(4, 'GRAPES', { count: 4, s: 0.31 }), lx, y + 7, 104);
    SH.drawItem(ctx, fakeItem(4, 'GRAPES', { count: 8, s: 0.31 }), rx, y + 7, 104);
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
  } else if (kind === 'rim') {
    [['dots', lx], ['stripes', rx]].forEach(([pattern, cx]) => {
      ctx.fillStyle = '#c8553d'; ctx.strokeStyle = '#c8553d';
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        if (pattern === 'dots') {
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * 27, y + Math.sin(a) * 27, 3.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.lineWidth = 3; ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * 22, y + Math.sin(a) * 22);
          ctx.lineTo(cx + Math.cos(a) * 31, y + Math.sin(a) * 31);
          ctx.stroke();
        }
      }
    });
  } else if (kind === 'dots') {
    [[3, lx], [6, rx]].forEach(([n, cx]) => {
      for (let i = 0; i < n; i++) {
        const a = Math.PI * (1.28 + 0.44 * (i / (n - 1)));
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 24, y + Math.sin(a) * 24, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#e4572e'; ctx.fill();
        ctx.strokeStyle = 'rgba(43,28,16,0.85)'; ctx.lineWidth = 1.8; ctx.stroke();
      }
      SH.text(ctx, String(n), cx, y + 12, 17, '#33302a', 'center', 900);
    });
  } else if (kind === 'napkin') {
    [['triangle', lx], ['square', rx]].forEach(([fold, cx]) => {
      ctx.save();
      ctx.translate(cx, y); ctx.rotate(-0.12);
      ctx.beginPath();
      if (fold === 'triangle') {
        ctx.moveTo(-22, 18); ctx.lineTo(22, 18); ctx.lineTo(0, -23);
      } else {
        ctx.rect(-20, -20, 40, 40);
      }
      ctx.closePath();
      ctx.fillStyle = '#fff8e8'; ctx.fill();
      ctx.strokeStyle = '#c8553d'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.strokeStyle = 'rgba(138,90,30,0.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (fold === 'triangle') { ctx.moveTo(0, -23); ctx.lineTo(0, 18); }
      else { ctx.moveTo(-20, -20); ctx.lineTo(20, 20); ctx.moveTo(-20, 20); ctx.lineTo(20, -20); }
      ctx.stroke();
      ctx.restore();
    });
  } else if (kind === 'candle') {
    [[1, lx], [2, rx]].forEach(([n, cx]) => {
      const xs = n === 2 ? [cx - 13, cx + 13] : [cx];
      xs.forEach((candleX, ci) => {
        const bodyH = ci === 0 ? 30 : 22, baseY = y + 24, topY = baseY - bodyH;
        ctx.beginPath(); ctx.ellipse(candleX, baseY + 2, 13, 4, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#8a5a1e'; ctx.fill();
        SH.rr(ctx, candleX - 7, topY, 14, bodyH, 3);
        ctx.fillStyle = '#fff3d6'; ctx.fill();
        ctx.strokeStyle = 'rgba(138,90,30,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(candleX, topY - 17);
        ctx.quadraticCurveTo(candleX + 6, topY - 7, candleX + 3.5, topY - 2);
        ctx.quadraticCurveTo(candleX, topY + 1, candleX - 3.5, topY - 2);
        ctx.quadraticCurveTo(candleX - 6, topY - 7, candleX, topY - 17);
        ctx.fillStyle = '#ff9d2e'; ctx.fill();
      });
    });
  }
  SH.text(ctx, '>', x, y + 1, 24, '#8a5a1e', 'center', 900);
}

SH.drawCodex = function (ctx) {
  const G = SH.G;
  SH.drawCloth(ctx, SH.MENUS[0]);
  SH.text(ctx, 'SWAP CODEX', 60, 48, 46, '#fff8e8', 'left', 900);
  SH.text(ctx, 'The sixteen tricks the chef plays - name each one before the critic bites. Mastery fills as you catch each kind.',
    60, 88, 18, '#f2d492', 'left', 700);
  SH.chip(ctx, 'RECIPE CARDS  ' + G.cardCount() + ' / ' + SH.TOTAL_CARDS, 1010, 48, '#a03d63', '#ffffff', 21);
  SH.SWAP_KINDS.forEach((kind, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 46 + col * 302, y = 106 + row * 128, w = 288, h = 118;
    SH.panel(ctx, x, y, w, h);
    SH.text(ctx, (i + 1) + '. ' + kind.name.toUpperCase(), x + w / 2, y + 19, 17.5, '#33302a', 'center', 900);
    codexPair(ctx, kind.id, x + w / 2, y + 57);
    let blurbSize = 14.5;
    ctx.font = '700 ' + blurbSize + 'px ' + SH.FONT;
    while (ctx.measureText(kind.blurb).width > w - 24 && blurbSize > 11) {
      blurbSize -= 0.5;
      ctx.font = '700 ' + blurbSize + 'px ' + SH.FONT;
    }
    SH.text(ctx, kind.blurb, x + w / 2, y + 97, blurbSize, '#6b5b3e', 'center', 700);
    const mastery = Math.min(1, (G.save.mastery[kind.id] || 0) / 20);
    SH.rr(ctx, x + 24, y + 107, w - 48, 7, 3.5);
    ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fill();
    if (mastery > 0) {
      SH.rr(ctx, x + 24, y + 107, (w - 48) * mastery, 7, 3.5);
      ctx.fillStyle = '#1d7a3a'; ctx.fill();
    }
  });
  SH.addButton(ctx, 46, 626, 200, 40, 'BACK TO MENU', () => G.show('menu'), { size: 18 });
  SH.chip(ctx, 'STEAM IS NEVER A SWAP · SPARE IT (-1 BITE)', 800, 646, '#c22f2f', '#ffffff', 16.5);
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
  SH.text(ctx, 'Course ' + (course.index + 1) + ' of ' + SH.TOTAL_COURSES + ' - ' + course.menu.name + ' - ' + course.name +
    '  ·  ' + SH.MODES.find(m => m.id === s.mode).name, 640, 126, 22, '#fff8e8', 'center', 800);

  /* ledger */
  SH.panel(ctx, 120, 158, 600, 344);
  SH.text(ctx, 'THE BILL', 160, 190, 24, '#8a5a1e', 'left', 900);
  const lines = [
    ['Swaps caught', s.found + ' / ' + course.swaps.length, '+' + s.swapPoints],
    ['Best combo streak', 'x' + s.bestCombo, ''],
    ['Bites the critic took', String(s.bites), s.bites ? '-' + s.bites * 50 : '0'],
    ['Hints bought', String(s.hints), s.hints ? '-' + s.hints * SH.HINT_COST : '0'],
    ['Time bonus', s.timeLeft !== null ? Math.ceil(s.timeLeft) + 's left x 10' : 'no clock', '+' + s.timeBonus],
  ];
  lines.forEach((ln, i) => {
    const y = 232 + i * 44;
    SH.text(ctx, ln[0], 160, y, 21, '#33302a', 'left', 800);
    SH.text(ctx, ln[1], 500, y, 21, '#6b5b3e', 'right', 700);
    SH.text(ctx, ln[2], 680, y, 21, ln[2].startsWith('-') ? '#c22f2f' : '#1d7a3a', 'right', 900);
    ctx.strokeStyle = 'rgba(138,90,30,0.3)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(160, y + 24); ctx.lineTo(680, y + 24); ctx.stroke();
  });
  SH.text(ctx, 'COURSE SCORE', 160, 468, 26, '#33302a', 'left', 900);
  SH.text(ctx, String(s.score), 680, 468, 38, '#33302a', 'right', 900);
  if (s.mode === 'banquet') {
    SH.text(ctx, 'Banquet running total: ' + G.banquetScore, 160, 440, 19, '#6b5b3e', 'left', 800);
  }

  /* stamps + menu completion */
  SH.panel(ctx, 756, 158, 404, 344);
  SH.text(ctx, 'RECIPE CARDS EARNED', 958, 190, 22, '#8a5a1e', 'center', 900);
  SH.STAMPS.forEach((stamp, i) => {
    const y = 238 + i * 56;
    const on = s.won && s.stamps[i];
    ctx.beginPath(); ctx.arc(816, y, 24, 0, Math.PI * 2);
    ctx.fillStyle = on ? ['#1d7a3a', '#2e6b9e', '#a03d63'][i] : 'rgba(0,0,0,0.12)';
    ctx.fill();
    ctx.strokeStyle = '#fff8e8'; ctx.lineWidth = 3; ctx.stroke();
    SH.text(ctx, on ? '\u2713' : '-', 816, y + 1, 24, on ? '#ffffff' : 'rgba(0,0,0,0.35)', 'center', 900);
    SH.text(ctx, stamp.name, 856, y - 11, 21, '#33302a', 'left', 900);
    SH.text(ctx, stamp.blurb, 856, y + 13, 15, '#6b5b3e', 'left', 700);
  });
  /* the box count as a headline number, not a footnote: big count,
     one overall progress bar, then the six menu bars - the panel
     bottom used to sit empty under a single small line */
  SH.text(ctx, G.cardCount() + ' / ' + SH.TOTAL_CARDS, 958, 408, 40, '#33302a', 'center', 900);
  SH.text(ctx, 'RECIPE CARDS IN THE BOX', 958, 438, 14, '#8a7a5c', 'center', 800);
  SH.rr(ctx, 796, 450, 324, 14, 7);
  ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fill();
  if (G.cardCount()) {
    SH.rr(ctx, 796, 450, 324 * G.cardCount() / SH.TOTAL_CARDS, 14, 7);
    ctx.fillStyle = '#a03d63'; ctx.fill();
  }
  SH.MENUS.forEach((menu, mi) => {
    const x = 786 + mi * 60;
    let got = 0;
    for (let c = 0; c < SH.COURSES_PER_MENU; c++) {
      got += (G.save.stamps[mi * SH.COURSES_PER_MENU + c] || []).filter(Boolean).length;
    }
    SH.rr(ctx, x, 472, 48, 10, 5);
    ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fill();
    if (got) {
      SH.rr(ctx, x, 472, 48 * got / 24, 10, 5);
      ctx.fillStyle = menu.accent; ctx.fill();
    }
    SH.text(ctx, menu.name.split(' ')[0], x + 24, 492, 11.5, '#6b5b3e', 'center', 800);
  });
  /* verdict stamp in the ledger's empty top-right, only when earned */
  if (s.won && s.stamps[2]) SH.stamp(ctx, 'FOOLED!', 598, 192, 27, '#c22f2f', -0.16);

  /* the evidence: every swap named, numbered, checked - visual proof the
     bill was earned, not just two text panels */
  SH.panel(ctx, 120, 510, 1040, 102);
  SH.text(ctx, 'THE EVIDENCE - ' + s.found + ' OF ' + course.swaps.length + ' SWAPS NAMED',
    640, 530, 19, '#8a5a1e', 'center', 900);
  course.swaps.forEach((swap, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 140 + col * 256, y = 558 + row * 36, w = 244, h = 32;
    SH.rr(ctx, x, y - h / 2, w, h, 16);
    ctx.fillStyle = swap.found ? '#1d7a3a' : 'rgba(0,0,0,0.14)';
    ctx.fill();
    ctx.strokeStyle = swap.found ? '#145c2a' : 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2; ctx.stroke();
    /* number badge, same red as the ring badges in play */
    ctx.beginPath(); ctx.arc(x + 18, y, 12, 0, Math.PI * 2);
    ctx.fillStyle = swap.found ? '#c22f2f' : 'rgba(0,0,0,0.3)';
    ctx.fill();
    ctx.strokeStyle = '#fff8e8'; ctx.lineWidth = 2; ctx.stroke();
    SH.text(ctx, String(i + 1), x + 18, y + 1, 15, '#ffffff', 'center', 900);
    let labelSize = 16.5;
    ctx.font = '800 ' + labelSize + 'px ' + SH.FONT;
    while (ctx.measureText(swap.label).width > w - 68 && labelSize > 11.5) {
      labelSize -= 0.5;
      ctx.font = '800 ' + labelSize + 'px ' + SH.FONT;
    }
    SH.text(ctx, swap.label, x + 37, y + 1, labelSize,
      swap.found ? '#ffffff' : 'rgba(51,48,42,0.55)', 'left', 800);
    SH.text(ctx, swap.found ? '\u2713' : '\u2715', x + w - 17, y + 1, 18,
      swap.found ? '#ffd23f' : '#c22f2f', 'center', 900);
  });

  if (s.won && course.index < SH.TOTAL_COURSES - 1) {
    SH.addButton(ctx, 330, 616, 300, 48, 'NEXT COURSE >', () => G.startCourse(course.index + 1, s.mode),
      { bg: '#1d7a3a', fg: '#ffffff', border: '#145c2a', size: 22 });
  } else if (!s.won) {
    SH.addButton(ctx, 330, 616, 300, 48, 'TRY AGAIN', () => G.startCourse(course.index, s.mode),
      { bg: '#c22f2f', fg: '#ffffff', border: '#8e1f1f', size: 22 });
  } else {
    SH.addButton(ctx, 330, 616, 300, 48, 'FULL BANQUET DONE', () => G.show('atlas'),
      { bg: '#1d7a3a', fg: '#ffffff', border: '#145c2a', size: 20 });
  }
  SH.addButton(ctx, 660, 616, 300, 48, 'ATLAS', () => G.show('atlas'), { size: 22 });
  SH.specBar(ctx);
};
