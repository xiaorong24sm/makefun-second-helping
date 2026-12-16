'use strict';
/* SECOND HELPING - procedural canvas art: plates, food, steam, utensils.
   No images, no fonts, no network: every pixel is drawn here. */
window.SH = window.SH || {};

SH.W = 1280; SH.H = 720;
SH.PLATE = { lx: 335, rx: 945, y: 424, R: 200 };
SH.FONT = '"Avenir Next", "Segoe UI", system-ui, -apple-system, sans-serif';

SH.rr = function (ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};
SH.text = function (ctx, str, x, y, size, color, align, weight) {
  ctx.font = (weight || 700) + ' ' + size + 'px ' + SH.FONT;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
};
SH.chip = function (ctx, str, cx, cy, bg, fg, size) {
  size = size || 17;
  ctx.font = '800 ' + size + 'px ' + SH.FONT;
  const w = ctx.measureText(str).width + 26;
  const x = Math.max(8, Math.min(SH.W - w - 8, cx - w / 2));
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
  SH.rr(ctx, x, cy - size * 0.95, w, size * 1.9, size * 0.95);
  ctx.fillStyle = bg; ctx.fill();
  ctx.restore();
  SH.text(ctx, str, x + w / 2, cy + 1, size, fg, 'center', 800);
  return { x: x, y: cy - size * 0.95, w: w, h: size * 1.9 };
};

/* ---------- one plated component ---------- */
function shade(ctx, pathFn, main, dark, light) {
  pathFn(); ctx.fillStyle = main; ctx.fill();
  ctx.save(); pathFn(); ctx.clip();
  /* stronger value split: deep shade below, bright cap above, so pale
     components still separate from the plate and from neighbours */
  ctx.fillStyle = 'rgba(40,22,8,0.26)';
  ctx.fillRect(-70, 4, 140, 70);
  ctx.fillStyle = 'rgba(40,22,8,0.14)';
  ctx.fillRect(-70, -6, 140, 12);
  ctx.fillStyle = light; ctx.globalAlpha = 0.75;
  ctx.beginPath(); ctx.ellipse(-11, -15, 22, 11, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  /* two-pass outline: dark keyline outside, component colour inside */
  pathFn(); ctx.strokeStyle = 'rgba(43,28,16,0.88)'; ctx.lineWidth = 5.5; ctx.stroke();
  pathFn(); ctx.strokeStyle = dark; ctx.lineWidth = 2.5; ctx.stroke();
}

SH.drawItem = function (ctx, it, cx, cy, R) {
  if (it.hidden) return;
  const x = cx + it.x * R, y = cy + it.y * R, r = it.s * R;
  const c = it.comp.colors;
  const main = it.alt ? c[3] : c[0];
  const dark = it.alt ? 'rgba(30,20,20,0.55)' : c[1];
  const light = it.alt ? '#ffffff' : c[2];
  ctx.save();
  ctx.translate(x, y); ctx.rotate(it.rot);
  /* drop shadow: lifts each component off the plate and off its neighbours */
  ctx.fillStyle = 'rgba(60,40,20,0.16)';
  ctx.beginPath(); ctx.ellipse(7, r * 0.3, r * 1.02, r * 0.86, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(60,40,20,0.30)';
  ctx.beginPath(); ctx.ellipse(4, r * 0.2, r * 0.92, r * 0.78, 0, 0, Math.PI * 2); ctx.fill();
  const P = {
    disc: () => { ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); },
    ball: () => { ctx.beginPath(); ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2); },
    oval: () => { ctx.beginPath(); ctx.ellipse(0, 0, r * 1.15, r * 0.78, 0, 0, Math.PI * 2); },
    wedge: () => {
      ctx.beginPath(); ctx.moveTo(-r * 0.2, 0);
      ctx.arc(-r * 0.2, 0, r * 1.05, -0.95, 0.95); ctx.closePath();
    },
    slice: () => SH.rr(ctx, -r * 0.95, -r * 0.8, r * 1.9, r * 1.6, r * 0.35),
    cube: () => SH.rr(ctx, -r * 0.8, -r * 0.8, r * 1.6, r * 1.6, r * 0.28),
    strip: () => SH.rr(ctx, -r * 1.25, -r * 0.34, r * 2.5, r * 0.68, r * 0.34),
    shard: () => {
      ctx.beginPath();
      ctx.moveTo(-r * 1.1, r * 0.5); ctx.lineTo(-r * 0.3, -r * 0.9);
      ctx.lineTo(r * 0.25, -r * 0.2); ctx.lineTo(r * 1.1, -r * 0.75);
      ctx.lineTo(r * 0.8, r * 0.6); ctx.closePath();
    },
    leaf: () => {
      ctx.beginPath();
      ctx.moveTo(-r * 1.2, 0);
      ctx.quadraticCurveTo(0, -r * 0.95, r * 1.2, 0);
      ctx.quadraticCurveTo(0, r * 0.95, -r * 1.2, 0);
    },
    crescent: () => {
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.05, Math.PI * 0.15, Math.PI * 1.35);
      ctx.arc(r * 0.42, -r * 0.42, r * 0.82, Math.PI * 1.3, Math.PI * 0.2, true);
      ctx.closePath();
    },
    star: () => {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const rad = i % 2 === 0 ? r * 1.05 : r * 0.48;
        const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
    },
    egg: () => {
      ctx.beginPath();
      for (let i = 0; i <= 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const rad = r * (0.95 + 0.14 * Math.sin(a * 3 + it.seed % 7));
        const px = Math.cos(a) * rad, py = Math.sin(a) * rad * 0.85;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
    },
  };

  if (it.shape === 'cluster') {
    const rand = SH.rng(it.seed);
    const pts = [[0, 0]];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + rand() * 0.4;
      pts.push([Math.cos(a) * r * 0.58, Math.sin(a) * r * 0.58]);
    }
    for (let i = 0; i < it.count && i < pts.length; i++) {
      const px = pts[i][0], py = pts[i][1], pr = r * 0.42;
      ctx.beginPath(); ctx.arc(px + 3, py + 4, pr, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(60,40,20,0.28)'; ctx.fill();
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fillStyle = main; ctx.fill();
      ctx.strokeStyle = 'rgba(43,28,16,0.88)'; ctx.lineWidth = 4.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = light; ctx.globalAlpha = 0.8;
      ctx.beginPath(); ctx.arc(px - pr * 0.35, py - pr * 0.35, pr * 0.28, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
  } else if (it.shape === 'ring') {
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = main; ctx.fill();
    ctx.strokeStyle = 'rgba(43,28,16,0.88)'; ctx.lineWidth = 5.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = dark; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.46, 0, Math.PI * 2);
    ctx.fillStyle = '#f7f0dd'; ctx.fill();
    ctx.strokeStyle = 'rgba(43,28,16,0.75)'; ctx.lineWidth = 3.5; ctx.stroke();
    const rand = SH.rng(it.seed);
    ctx.fillStyle = dark;
    for (let i = 0; i < 9; i++) {
      const a = rand() * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.74, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (it.shape === 'dollop') {
    for (let i = 0; i < 3; i++) {
      const w = r * (1.05 - i * 0.3), yy = r * 0.45 - i * r * 0.42;
      ctx.beginPath(); ctx.ellipse(0, yy, w, w * 0.52, 0, 0, Math.PI * 2);
      ctx.fillStyle = i === 1 ? light : main; ctx.fill();
      ctx.strokeStyle = 'rgba(43,28,16,0.88)'; ctx.lineWidth = 4.5; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, yy, w, w * 0.52, 0, 0, Math.PI * 2);
      ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-r * 0.18, -r * 0.55);
    ctx.quadraticCurveTo(r * 0.3, -r * 1.15, r * 0.42, -r * 0.5);
    ctx.quadraticCurveTo(0, -r * 0.3, -r * 0.18, -r * 0.55);
    ctx.fillStyle = main; ctx.fill();
    ctx.strokeStyle = 'rgba(43,28,16,0.88)'; ctx.lineWidth = 4; ctx.stroke();
  } else {
    shade(ctx, P[it.shape] || P.disc, main, dark, light);
    /* per-shape detail */
    ctx.strokeStyle = dark; ctx.fillStyle = dark; ctx.lineWidth = 2.2;
    if (it.shape === 'disc') {
      ctx.beginPath(); ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, r * 0.13, r * 0.07, a, 0, Math.PI * 2);
        ctx.fillStyle = light; ctx.fill();
      }
    } else if (it.shape === 'wedge') {
      ctx.beginPath(); ctx.arc(-r * 0.2, 0, r * 0.72, -0.8, 0.8); ctx.stroke();
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(-r * 0.2, 0);
        ctx.lineTo(-r * 0.2 + Math.cos(i * 0.55) * r * 0.95, Math.sin(i * 0.55) * r * 0.95);
        ctx.globalAlpha = 0.45; ctx.stroke(); ctx.globalAlpha = 1;
      }
    } else if (it.shape === 'leaf') {
      ctx.beginPath(); ctx.moveTo(-r * 1.1, 0); ctx.lineTo(r * 1.1, 0); ctx.stroke();
      for (let i = -2; i <= 2; i++) {
        if (!i) continue;
        ctx.beginPath();
        ctx.moveTo(i * r * 0.32, 0);
        ctx.lineTo(i * r * 0.32 + r * 0.22, -r * 0.3);
        ctx.moveTo(i * r * 0.32, 0);
        ctx.lineTo(i * r * 0.32 + r * 0.22, r * 0.3);
        ctx.globalAlpha = 0.6; ctx.stroke(); ctx.globalAlpha = 1;
      }
    } else if (it.shape === 'strip') {
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * r * 0.45, -r * 0.3); ctx.lineTo(i * r * 0.45 + r * 0.18, r * 0.3);
        ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1;
      }
    } else if (it.shape === 'oval') {
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * r * 0.5 - r * 0.2, -r * 0.55);
        ctx.lineTo(i * r * 0.5 + r * 0.2, r * 0.55);
        ctx.globalAlpha = 0.45; ctx.lineWidth = 4; ctx.stroke();
        ctx.globalAlpha = 1; ctx.lineWidth = 2.2;
      }
    } else if (it.shape === 'slice') {
      SH.rr(ctx, -r * 0.72, -r * 0.58, r * 1.44, r * 1.16, r * 0.25);
      ctx.fillStyle = light; ctx.globalAlpha = 0.75; ctx.fill(); ctx.globalAlpha = 1;
    } else if (it.shape === 'cube') {
      SH.rr(ctx, -r * 0.8, -r * 0.8, r * 1.6, r * 0.62, r * 0.28);
      ctx.fillStyle = light; ctx.globalAlpha = 0.8; ctx.fill(); ctx.globalAlpha = 1;
    } else if (it.shape === 'ball') {
      ctx.beginPath(); ctx.arc(0, -r * 0.92, r * 0.14, 0, Math.PI * 2);
      ctx.fillStyle = dark; ctx.fill();
    } else if (it.shape === 'egg') {
      ctx.beginPath(); ctx.arc(r * 0.08, -r * 0.05, r * 0.44, 0, Math.PI * 2);
      ctx.fillStyle = '#f5a623'; ctx.fill();
      ctx.strokeStyle = '#c47b0a'; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.arc(-r * 0.08, -r * 0.22, r * 0.14, 0, Math.PI * 2); ctx.fill();
    } else if (it.shape === 'star') {
      ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = light; ctx.fill(); ctx.stroke();
    } else if (it.shape === 'crescent') {
      for (let i = 0; i < 3; i++) {
        const a = Math.PI * (0.45 + i * 0.32);
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55);
        ctx.lineTo(Math.cos(a) * r * 1.0, Math.sin(a) * r * 1.0);
        ctx.globalAlpha = 0.55; ctx.stroke(); ctx.globalAlpha = 1;
      }
    }
  }
  ctx.restore();
};

/* ---------- table setting ---------- */
function drawUtensil(ctx, kind, x, y, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#cfd6dd'; ctx.strokeStyle = '#7d8791'; ctx.lineWidth = 2;
  /* handle */
  SH.rr(ctx, -6, 10, 12, 118, 6); ctx.fill(); ctx.stroke();
  if (kind === 'fork') {
    SH.rr(ctx, -13, -58, 26, 74, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7d8791';
    for (let i = 0; i < 3; i++) ctx.fillRect(-8 + i * 7, -56, 3.5, 44);
  } else {
    ctx.beginPath();
    ctx.moveTo(-7, 14);
    ctx.lineTo(-7, -70);
    ctx.quadraticCurveTo(16, -78, 13, -34);
    ctx.quadraticCurveTo(11, 0, 7, 14);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

SH.drawSetting = function (ctx, course, side, cx, t, reduced) {
  const menu = course.menu, R = SH.PLATE.R, cy = SH.PLATE.y;
  const data = side === 'left' ? course.left : course.right;
  /* placemat */
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
  SH.rr(ctx, cx - R - 74, cy - R - 46, (R + 74) * 2, R * 2 + 80, 34);
  ctx.fillStyle = 'rgba(255,248,230,0.13)'; ctx.fill();
  ctx.restore();
  SH.rr(ctx, cx - R - 74, cy - R - 46, (R + 74) * 2, R * 2 + 80, 34);
  ctx.strokeStyle = 'rgba(255,240,200,0.35)'; ctx.lineWidth = 2; ctx.stroke();

  /* napkin, bottom-left of the placemat: triangle fold vs square fold.
     Same cloth either way - only the silhouette and crease change. */
  ctx.save();
  ctx.translate(cx - R - 34, cy + R - 44);
  ctx.rotate(-0.12);
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
  ctx.beginPath();
  if (data.napkinFold === 'triangle') {
    ctx.moveTo(-36, 30); ctx.lineTo(36, 30); ctx.lineTo(0, -38);
  } else {
    ctx.rect(-33, -33, 66, 66);
  }
  ctx.closePath();
  ctx.fillStyle = '#fff8e8'; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = menu.rim; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(138,90,30,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath();
  if (data.napkinFold === 'triangle') {
    ctx.moveTo(0, -38); ctx.lineTo(0, 30);
    ctx.moveTo(-18, -4); ctx.lineTo(18, -4);
  } else {
    ctx.moveTo(-33, -33); ctx.lineTo(33, 33);
    ctx.moveTo(-33, 33); ctx.lineTo(33, -33);
  }
  ctx.stroke();
  ctx.restore();

  /* candle(s), top-left of the placemat: one lit, or two. The flame is
     ambient dressing only - the count is the swap, never the flicker. */
  const candleBaseY = cy - R + 30;
  const candleXs = data.candles === 2 ? [cx - R - 52, cx - R - 16] : [cx - R - 34];
  candleXs.forEach((candleX, ci) => {
    const bodyH = ci === 0 ? 46 : 34;
    const topY = candleBaseY - bodyH;
    const glow = ctx.createRadialGradient(candleX, topY - 14, 2, candleX, topY - 14, 44);
    glow.addColorStop(0, 'rgba(255,196,64,0.5)');
    glow.addColorStop(1, 'rgba(255,196,64,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(candleX, topY - 14, 44, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(candleX, candleBaseY + 3, 21, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#8a5a1e'; ctx.fill();
    SH.rr(ctx, candleX - 10, topY, 20, bodyH, 4);
    ctx.fillStyle = '#fff3d6'; ctx.fill();
    ctx.strokeStyle = 'rgba(138,90,30,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = menu.rim;
    ctx.fillRect(candleX - 10, topY + 8, 20, 5);
    /* flame: still teardrop, identical shape on both plates */
    ctx.beginPath();
    ctx.moveTo(candleX, topY - 26);
    ctx.quadraticCurveTo(candleX + 8, topY - 12, candleX + 5, topY - 4);
    ctx.quadraticCurveTo(candleX, topY + 1, candleX - 5, topY - 4);
    ctx.quadraticCurveTo(candleX - 8, topY - 12, candleX, topY - 26);
    ctx.fillStyle = '#ff9d2e'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(candleX, topY - 8, 3.2, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe58a'; ctx.fill();
  });

  /* utensils: fork left / knife right, unless swapped */
  const forkX = data.utensilFlip ? cx + R + 40 : cx - R - 40;
  const knifeX = data.utensilFlip ? cx - R - 40 : cx + R + 40;
  drawUtensil(ctx, 'fork', forkX, cy - 62);
  drawUtensil(ctx, 'knife', knifeX, cy - 62);

  /* plate */
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fillStyle = menu.plate; ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = menu.rim; ctx.lineWidth = 10; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, R * 0.86, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(120,90,50,0.5)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, R * 0.845, 0, Math.PI * 2);
  /* slightly deeper well so pale components keep their edge against it */
  ctx.fillStyle = 'rgba(150,110,60,0.13)'; ctx.fill();

  /* rim pattern: a ring of bold dots, or radial stripes. Drawn before the
     food so components sit on top; the gaps still read at thumbnail size. */
  ctx.save();
  ctx.fillStyle = menu.rim; ctx.strokeStyle = menu.rim;
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    if (data.rimPattern === 'dots') {
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * R * 0.925, cy + Math.sin(a) * R * 0.925, 7.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.lineWidth = 6.5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * R * 0.885, cy + Math.sin(a) * R * 0.885);
      ctx.lineTo(cx + Math.cos(a) * R * 0.965, cy + Math.sin(a) * R * 0.965);
      ctx.stroke();
    }
  }
  ctx.restore();

  /* sauce swoosh along the lower rim; direction = which end lifts */
  const dir = data.sauceDir;
  ctx.save();
  ctx.strokeStyle = menu.accent; ctx.lineCap = 'round';
  ctx.globalAlpha = 0.9; ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(cx - dir * R * 0.62, cy + R * 0.66);
  ctx.quadraticCurveTo(cx, cy + R * 0.97, cx + dir * R * 0.58, cy + R * 0.52);
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx + dir * R * 0.58, cy + R * 0.52);
  ctx.quadraticCurveTo(cx + dir * R * 0.72, cy + R * 0.4, cx + dir * R * 0.66, cy + R * 0.26);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.restore();

  /* food */
  data.items.slice().sort((a, b) => b.s - a.s).forEach(it => SH.drawItem(ctx, it, cx, cy, R));

  /* sauce dots: exactly 3 or exactly 6, plated in an arc along the top
     inner rim and drawn over the food so the count is never hidden */
  ctx.save();
  for (let i = 0; i < data.sauceDots; i++) {
    const a = Math.PI * (1.28 + 0.44 * (data.sauceDots === 1 ? 0.5 : i / (data.sauceDots - 1)));
    const dx = cx + Math.cos(a) * R * 0.84;
    const dy = cy + Math.sin(a) * R * 0.84;
    ctx.beginPath(); ctx.arc(dx + 2, dy + 3, 9.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(60,40,20,0.3)'; ctx.fill();
    ctx.beginPath(); ctx.arc(dx, dy, 9.5, 0, Math.PI * 2);
    /* rim colour, not the pale accent: the count must read on cream */
    ctx.fillStyle = menu.rim; ctx.fill();
    ctx.strokeStyle = 'rgba(43,28,16,0.85)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(dx - 3, dy - 3, 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
  }
  ctx.restore();

  /* Steam: three fat curling wisps per plate, drawn in three passes
     (soft glow, body, bright core) so they read in a still frame.
     Shape and phase depend only on wisp index and time - never on the
     side - so both plates steam identically. It is never a swap. */
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = -1; i <= 1; i++) {
    const baseX = cx + i * 104;
    const drift = reduced ? 0 : Math.sin(t * 0.0011 + i * 1.7) * 10;
    const phase = (reduced ? 0 : t * 0.0022) + i * 2.1;
    const breathe = 0.92 + 0.08 * Math.sin((reduced ? 0 : t * 0.0016) + i);
    const pts = [];
    for (let s = 0; s <= 24; s++) {
      const p = s / 24;
      const yy = cy - R * 0.44 - p * 196;
      const xx = baseX + Math.sin(p * 4.4 + phase) * 30 * p + drift * p;
      pts.push([xx, yy]);
    }
    /* segmented passes: alpha ramps up as the wisp leaves the food, so
       steam never hides a component (or a swap) near its base */
    const pass = (style, width, a0, a1) => {
      ctx.strokeStyle = style;
      ctx.lineWidth = width;
      for (let s = 1; s < pts.length; s++) {
        const p = s / (pts.length - 1);
        ctx.globalAlpha = breathe * (a0 + (a1 - a0) * Math.min(1, p / 0.45));
        ctx.beginPath();
        ctx.moveTo(pts[s - 1][0], pts[s - 1][1]);
        ctx.lineTo(pts[s][0], pts[s][1]);
        ctx.stroke();
      }
    };
    const wCore = i === 0 ? 12 : 10.5;
    ctx.shadowColor = 'rgba(235,245,255,0.85)';
    ctx.shadowBlur = 18;
    pass('rgba(220,238,255,0.36)', wCore * 2.5, 0.25, 1);
    ctx.shadowBlur = 0;
    pass('rgba(238,248,255,0.78)', wCore * 1.65, 0.3, 1);
    pass('rgba(255,255,255,0.94)', wCore, 0.35, 1);
    /* puff where the wisp dissolves, same spot on both plates */
    const tip = pts[pts.length - 1];
    const puff = ctx.createRadialGradient(tip[0], tip[1], 2, tip[0], tip[1], 30);
    puff.addColorStop(0, 'rgba(255,255,255,0.85)');
    puff.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = breathe;
    ctx.fillStyle = puff;
    ctx.beginPath(); ctx.arc(tip[0], tip[1], 30, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  /* table card */
  const cardY = cy - 1.28 * R;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
  SH.rr(ctx, cx - 86, cardY - 30, 172, 60, 10);
  ctx.fillStyle = '#fff8e8'; ctx.fill();
  ctx.restore();
  SH.rr(ctx, cx - 86, cardY - 30, 172, 60, 10);
  ctx.strokeStyle = menu.rim; ctx.lineWidth = 3; ctx.stroke();
  SH.text(ctx, data.card, cx, cardY - 9, 27, '#33302a', 'center', 900);
  SH.text(ctx, menu.name.toUpperCase() + ' MENU', cx, cardY + 16, 13, '#8a7a5c', 'center', 800);

  /* temperature tag */
  const tagColors = { HOT: '#c22f2f', WARM: '#d97c16', CHILLED: '#2e6b9e' };
  const tx = cx + 0.78 * R, ty = cy - 1.24 * R;
  ctx.save();
  ctx.translate(tx, ty); ctx.rotate(0.06);
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
  SH.rr(ctx, -58, -21, 116, 42, 21);
  ctx.fillStyle = tagColors[data.temp]; ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(tx, ty); ctx.rotate(0.06);
  SH.text(ctx, data.temp, 0, 1, 21, '#ffffff', 'center', 900);
  ctx.restore();
};

/* found marker: numbered ring + check badge + label chip. The number is
   the swap's place in the course, so a still frame reads as a checklist. */
SH.drawFound = function (ctx, x, y, r, label, pop, chipDy, num) {
  const rr = r * (0.7 + 0.3 * pop);
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 7; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2);
  ctx.strokeStyle = '#1d7a3a'; ctx.lineWidth = 3; ctx.stroke();
  /* check badge */
  const bx = x + rr * 0.72, by = y - rr * 0.72;
  ctx.beginPath(); ctx.arc(bx, by, 15, 0, Math.PI * 2);
  ctx.fillStyle = '#1d7a3a'; ctx.fill();
  ctx.strokeStyle = '#fff8e8'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 6, by); ctx.lineTo(bx - 1.5, by + 5); ctx.lineTo(bx + 7, by - 5);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.stroke();
  /* number badge, opposite the check */
  if (num) {
    const nx = x - rr * 0.72, ny = y - rr * 0.72;
    ctx.beginPath(); ctx.arc(nx, ny, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#c22f2f'; ctx.fill();
    ctx.strokeStyle = '#fff8e8'; ctx.lineWidth = 3; ctx.stroke();
    SH.text(ctx, String(num), nx, ny + 1, 18, '#ffffff', 'center', 900);
  }
  ctx.restore();
  if (label) {
    const cy = chipDy !== undefined ? chipDy : y + (y > 430 ? rr + 26 : -rr - 26);
    SH.chip(ctx, label, x, cy, '#1d7a3a', '#ffffff', 16);
  }
};

/* tablecloth background for a menu */
SH.drawCloth = function (ctx, menu) {
  ctx.fillStyle = menu.cloth;
  ctx.fillRect(0, 0, SH.W, SH.H);
  ctx.strokeStyle = menu.clothLine; ctx.lineWidth = 26; ctx.globalAlpha = 0.5;
  for (let x = -40; x < SH.W + 40; x += 92) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, SH.H); ctx.stroke();
  }
  ctx.globalAlpha = 0.32;
  for (let y = -30; y < SH.H + 30; y += 92) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(SH.W, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const g = ctx.createRadialGradient(640, 360, 240, 640, 360, 860);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, SH.W, SH.H);
};
