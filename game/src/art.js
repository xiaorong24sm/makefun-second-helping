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
    /* fruit piles get a stem so they never read as plain blobs; the stem
       is dressing, never part of the count */
    if (it.name === 'GRAPES' || it.name === 'CHERRIES' || it.name === 'BERRIES' ||
        it.name === 'BLUEBERRIES') {
      ctx.strokeStyle = '#5c4020'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.55);
      ctx.quadraticCurveTo(r * 0.08, -r * 0.85, r * 0.3, -r * 0.98);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(r * 0.47, -r * 0.9, r * 0.27, r * 0.13, 0.5, 0, Math.PI * 2);
      ctx.fillStyle = '#3f8f4e'; ctx.fill();
      ctx.strokeStyle = 'rgba(43,28,16,0.8)'; ctx.lineWidth = 2.5; ctx.stroke();
    }
    for (let i = 0; i < it.count && i < pts.length; i++) {
      const px = pts[i][0], py = pts[i][1], pr = r * 0.42;
      ctx.beginPath(); ctx.arc(px + 3, py + 4, pr, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(60,40,20,0.28)'; ctx.fill();
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fillStyle = main; ctx.fill();
      /* shaded lower crescent inside each berry: roundness at thumbnail size */
      ctx.save();
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = 'rgba(30,16,8,0.30)';
      ctx.beginPath(); ctx.ellipse(px, py + pr * 0.78, pr * 0.95, pr * 0.55, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(43,28,16,0.88)'; ctx.lineWidth = 4.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.arc(px - pr * 0.36, py - pr * 0.38, pr * 0.26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = light; ctx.globalAlpha = 0.55;
      ctx.beginPath(); ctx.arc(px - pr * 0.2, py - pr * 0.22, pr * 0.42, 0, Math.PI * 2); ctx.fill();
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
    if (it.name === 'CUCUMBER') {
      /* pale seed ovals in the middle: a slice, not a plain ring */
      ctx.fillStyle = '#eef7e2';
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * r * 0.24, Math.sin(a) * r * 0.24,
          r * 0.11, r * 0.06, a, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      /* onion ring: a second crisp ring inside the first */
      ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.strokeStyle = dark; ctx.lineWidth = 3; ctx.globalAlpha = 0.65;
      ctx.stroke(); ctx.globalAlpha = 1;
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
    if (it.name === 'HONEY') {
      /* one slow drip down the side, amber on amber but outlined */
      ctx.beginPath();
      ctx.moveTo(r * 0.62, -r * 0.1);
      ctx.quadraticCurveTo(r * 0.92, r * 0.35, r * 0.78, r * 0.72);
      ctx.quadraticCurveTo(r * 0.62, r * 0.95, r * 0.5, r * 0.66);
      ctx.quadraticCurveTo(r * 0.44, r * 0.3, r * 0.62, -r * 0.1);
      ctx.fillStyle = main; ctx.fill();
      ctx.strokeStyle = 'rgba(43,28,16,0.88)'; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.arc(r * 0.66, r * 0.55, r * 0.09, 0, Math.PI * 2); ctx.fill();
    } else if (it.name === 'JAM') {
      ctx.fillStyle = 'rgba(255,220,225,0.9)';
      [[-0.4, 0.35], [0.05, 0.55], [0.45, 0.3], [-0.15, 0.05], [0.3, -0.15]]
        .forEach(([fx, fy]) => {
          ctx.beginPath(); ctx.arc(fx * r, fy * r, r * 0.07, 0, Math.PI * 2); ctx.fill();
        });
    } else {
      /* cream swirl line */
      ctx.beginPath();
      ctx.arc(0, r * 0.05, r * 0.55, Math.PI * 0.15, Math.PI * 1.25);
      ctx.strokeStyle = 'rgba(160,140,110,0.8)'; ctx.lineWidth = 3; ctx.stroke();
    }
  } else {
    shade(ctx, P[it.shape] || P.disc, main, dark, light);
    /* per-shape detail: every component carries one unmistakable mark -
       holes, hex cells, a pit, seeds, veins - so no two types read as
       same-colour blobs at thumbnail size */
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
      if (it.name === 'TOMATO') {
        ctx.strokeStyle = dark; ctx.lineWidth = 2.6; ctx.globalAlpha = 0.7;
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85);
          ctx.lineTo(-Math.cos(a) * r * 0.85, -Math.sin(a) * r * 0.85);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else if (it.name === 'MUSHROOM') {
        ctx.strokeStyle = dark; ctx.lineWidth = 2.6; ctx.globalAlpha = 0.75;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.arc(0, -r * 0.15, Math.abs(i) * r * 0.22 + r * 0.18,
            Math.PI * 0.15, Math.PI * 0.85);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    } else if (it.shape === 'wedge') {
      if (it.name === 'CHEESE WEDGE') {
        /* dark rind along the curved edge, then three holes */
        ctx.beginPath(); ctx.arc(-r * 0.2, 0, r * 0.94, -0.92, 0.92);
        ctx.strokeStyle = '#8a5a10'; ctx.lineWidth = r * 0.2; ctx.stroke();
        [[0.28, -0.36, 0.16], [0.52, 0.3, 0.13], [-0.02, 0.34, 0.11], [0.62, -0.12, 0.09]]
          .forEach(([fx, fy, fr]) => {
            ctx.beginPath(); ctx.arc(fx * r, fy * r, fr * r, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(146,96,10,0.6)'; ctx.fill();
            ctx.strokeStyle = 'rgba(255,240,190,0.9)'; ctx.lineWidth = 2; ctx.stroke();
          });
      } else if (it.name === 'STRAWBERRY') {
        ctx.fillStyle = 'rgba(255,240,220,0.95)';
        [[-0.3, -0.3], [0.15, -0.45], [0.55, -0.2], [-0.05, 0.05], [0.4, 0.25],
         [-0.35, 0.35], [0.1, 0.5]].forEach(([fx, fy]) => {
          ctx.beginPath();
          ctx.ellipse(fx * r, fy * r, r * 0.055, r * 0.09, 0.4, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.beginPath(); ctx.arc(-r * 0.2, 0, r * 0.94, -0.92, 0.92);
        ctx.strokeStyle = 'rgba(126,22,22,0.55)'; ctx.lineWidth = r * 0.12; ctx.stroke();
      } else {
        /* apple / pear slice: coloured skin on the curve, core + pips */
        ctx.beginPath(); ctx.arc(-r * 0.2, 0, r * 0.95, -0.93, 0.93);
        ctx.strokeStyle = it.name === 'APPLE SLICE' ? '#c22f2f' : '#5d8a3c';
        ctx.lineWidth = r * 0.17; ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(r * 0.05, 0, r * 0.2, r * 0.3, 0, 0, Math.PI * 2);
        ctx.fillStyle = light; ctx.globalAlpha = 0.9; ctx.fill(); ctx.globalAlpha = 1;
        ctx.fillStyle = '#5c4020';
        [[0.0, -0.1], [0.1, 0.1]].forEach(([fx, fy]) => {
          ctx.beginPath();
          ctx.ellipse(fx * r, fy * r, r * 0.05, r * 0.09, 0.3, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    } else if (it.shape === 'leaf') {
      /* stem, then a pale centre vein over a dark one, side veins bold */
      ctx.strokeStyle = dark; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-r * 1.45, r * 0.12); ctx.lineTo(-r * 1.05, 0); ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-r * 1.1, 0); ctx.lineTo(r * 1.1, 0); ctx.stroke();
      ctx.strokeStyle = light; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-r * 1.05, -1.5); ctx.lineTo(r * 1.05, -1.5); ctx.stroke();
      ctx.strokeStyle = dark; ctx.lineWidth = 2.6;
      for (let i = -2; i <= 2; i++) {
        if (!i) continue;
        ctx.beginPath();
        ctx.moveTo(i * r * 0.32, 0);
        ctx.lineTo(i * r * 0.32 + r * 0.24, -r * 0.32);
        ctx.moveTo(i * r * 0.32, 0);
        ctx.lineTo(i * r * 0.32 + r * 0.24, r * 0.32);
        ctx.globalAlpha = 0.8; ctx.stroke(); ctx.globalAlpha = 1;
      }
    } else if (it.shape === 'strip') {
      if (it.name === 'CORN') {
        /* kernel grid: alternating pale and deep dots in two rows */
        for (let i = 0; i < 7; i++) {
          for (let j = 0; j < 2; j++) {
            ctx.beginPath();
            ctx.arc(-r * 1.02 + i * r * 0.34, (j ? 1 : -1) * r * 0.16, r * 0.11, 0, Math.PI * 2);
            ctx.fillStyle = (i + j) % 2 ? light : dark;
            ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1;
          }
        }
      } else if (it.name === 'WAFER') {
        ctx.strokeStyle = dark; ctx.lineWidth = 2.2; ctx.globalAlpha = 0.65;
        for (let i = -3; i <= 3; i++) {
          ctx.beginPath();
          ctx.moveTo(i * r * 0.36 - r * 0.2, -r * 0.32);
          ctx.lineTo(i * r * 0.36 + r * 0.2, r * 0.32);
          ctx.moveTo(i * r * 0.36 + r * 0.2, -r * 0.32);
          ctx.lineTo(i * r * 0.36 - r * 0.2, r * 0.32);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else {
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(i * r * 0.45, -r * 0.3); ctx.lineTo(i * r * 0.45 + r * 0.18, r * 0.3);
          ctx.globalAlpha = 0.65; ctx.lineWidth = 3; ctx.stroke();
          ctx.globalAlpha = 1; ctx.lineWidth = 2.2;
        }
        if (it.name === 'PEPPER STRIP') {
          ctx.beginPath();
          ctx.moveTo(-r * 1.05, -r * 0.13); ctx.lineTo(r * 1.05, -r * 0.13);
          ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3.5; ctx.stroke();
        }
      }
    } else if (it.shape === 'oval') {
      if (it.name === 'FIG HALF') {
        /* pale seeded heart inside the dark skin */
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.72, r * 0.44, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#e8b7c8'; ctx.fill();
        ctx.strokeStyle = dark; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = '#a03d63';
        [[-0.4, -0.12], [-0.12, 0.14], [0.18, -0.16], [0.45, 0.1], [0.02, -0.02],
         [-0.28, 0.2], [0.34, -0.24]].forEach(([fx, fy]) => {
          ctx.beginPath(); ctx.arc(fx * r, fy * r, r * 0.055, 0, Math.PI * 2); ctx.fill();
        });
      } else if (it.name === 'PLUM HALF') {
        ctx.beginPath();
        ctx.ellipse(r * 0.08, 0, r * 0.34, r * 0.24, 0.3, 0, Math.PI * 2);
        ctx.fillStyle = '#d9b978'; ctx.fill();
        ctx.strokeStyle = dark; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-r * 0.95, -r * 0.3);
        ctx.quadraticCurveTo(-r * 0.4, 0, -r * 0.95, r * 0.3);
        ctx.strokeStyle = light; ctx.lineWidth = 3; ctx.globalAlpha = 0.8;
        ctx.stroke(); ctx.globalAlpha = 1;
      } else {
        /* steak: grill marks plus a pale fat edge */
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(i * r * 0.5 - r * 0.2, -r * 0.55);
          ctx.lineTo(i * r * 0.5 + r * 0.2, r * 0.55);
          ctx.globalAlpha = 0.6; ctx.lineWidth = 5; ctx.stroke();
          ctx.globalAlpha = 1; ctx.lineWidth = 2.2;
        }
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.02, r * 0.66, 0, Math.PI * 0.1, Math.PI * 0.75);
        ctx.strokeStyle = '#e8d3ae'; ctx.lineWidth = r * 0.14; ctx.stroke();
      }
    } else if (it.shape === 'slice') {
      SH.rr(ctx, -r * 0.72, -r * 0.58, r * 1.44, r * 1.16, r * 0.25);
      ctx.fillStyle = light; ctx.globalAlpha = 0.6; ctx.fill(); ctx.globalAlpha = 1;
      if (it.name === 'CRACKER') {
        /* baked hole grid + salt specks */
        ctx.fillStyle = 'rgba(120,82,30,0.75)';
        for (let i = -1; i <= 1; i++) {
          for (let j = -1; j <= 1; j++) {
            ctx.beginPath();
            ctx.arc(i * r * 0.5, j * r * 0.42, r * 0.075, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        [[-0.7, -0.6], [0.25, -0.62], [0.72, 0.55], [-0.3, 0.62]].forEach(([fx, fy]) => {
          ctx.fillRect(fx * r, fy * r, 3.5, 3.5);
        });
      } else {
        /* toast crust frame inside the outline */
        SH.rr(ctx, -r * 0.8, -r * 0.66, r * 1.6, r * 1.32, r * 0.28);
        ctx.strokeStyle = dark; ctx.lineWidth = r * 0.13; ctx.globalAlpha = 0.8;
        ctx.stroke(); ctx.globalAlpha = 1;
      }
    } else if (it.shape === 'cube') {
      if (it.name === 'HONEYCOMB') {
        /* amber hex cells, clipped to the cube */
        ctx.save();
        SH.rr(ctx, -r * 0.8, -r * 0.8, r * 1.6, r * 1.6, r * 0.28);
        ctx.clip();
        const hr = r * 0.34;
        for (let row = -1; row <= 1; row++) {
          for (let col = -1; col <= 1; col++) {
            const hx = col * hr * 1.78 + (row % 2 ? hr * 0.89 : 0);
            const hy = row * hr * 1.54;
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
              const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
              const px = hx + Math.cos(a) * hr, py = hy + Math.sin(a) * hr;
              if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fillStyle = (row + col) % 2 ? 'rgba(255,210,122,0.55)' : 'rgba(185,111,20,0.35)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(122,72,10,0.85)'; ctx.lineWidth = 2.6; ctx.stroke();
          }
        }
        ctx.restore();
      } else if (it.name === 'WALNUT') {
        ctx.strokeStyle = dark; ctx.lineWidth = 3; ctx.globalAlpha = 0.85;
        [-0.45, 0, 0.45].forEach(fx => {
          ctx.beginPath();
          ctx.moveTo(fx * r, -r * 0.7);
          ctx.bezierCurveTo((fx - 0.22) * r, -r * 0.25, (fx + 0.22) * r, r * 0.25, fx * r, r * 0.7);
          ctx.stroke();
        });
        ctx.globalAlpha = 1;
      } else {
        /* butter pat: pale top, one score line, a melt drip */
        SH.rr(ctx, -r * 0.8, -r * 0.8, r * 1.6, r * 0.62, r * 0.28);
        ctx.fillStyle = light; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.moveTo(-r * 0.55, -r * 0.5); ctx.lineTo(r * 0.55, -r * 0.5);
        ctx.strokeStyle = dark; ctx.lineWidth = 2.6; ctx.globalAlpha = 0.7;
        ctx.stroke(); ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.ellipse(r * 0.55, r * 0.62, r * 0.16, r * 0.26, 0, 0, Math.PI * 2);
        ctx.fillStyle = main; ctx.fill();
        ctx.strokeStyle = 'rgba(43,28,16,0.7)'; ctx.lineWidth = 2.5; ctx.stroke();
      }
    } else if (it.shape === 'ball') {
      if (it.name === 'OLIVE') {
        /* dark pit dot in a pale ring, off-centre highlight from shade() */
        ctx.beginPath(); ctx.arc(r * 0.12, r * 0.1, r * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = light; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(r * 0.12, r * 0.1, r * 0.17, 0, Math.PI * 2);
        ctx.fillStyle = '#2c1c10'; ctx.fill();
      } else if (it.name === 'RADISH') {
        /* white root half + tail, pink shoulder stays on top */
        ctx.save();
        P.ball(); ctx.clip();
        ctx.fillStyle = '#fff6f0';
        ctx.fillRect(-r, r * 0.18, r * 2, r);
        ctx.restore();
        P.ball();
        ctx.strokeStyle = 'rgba(43,28,16,0.88)'; ctx.lineWidth = 4; ctx.stroke();
        ctx.strokeStyle = '#e8d8cc'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, r * 0.88);
        ctx.quadraticCurveTo(r * 0.12, r * 1.2, -r * 0.05, r * 1.42);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.92, r * 0.3, r * 0.14, -0.3, 0, Math.PI * 2);
        ctx.fillStyle = '#3f8f4e'; ctx.fill();
        ctx.strokeStyle = 'rgba(43,28,16,0.8)'; ctx.lineWidth = 2.5; ctx.stroke();
      } else {
        /* scoop: drip scallops along the lower edge */
        ctx.fillStyle = main;
        [-0.55, -0.18, 0.2, 0.56].forEach((fx, i) => {
          ctx.beginPath();
          ctx.ellipse(fx * r, r * (0.8 + (i % 2) * 0.1), r * 0.17, r * 0.24, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(43,28,16,0.75)'; ctx.lineWidth = 3; ctx.stroke();
        });
        ctx.beginPath(); ctx.arc(0, -r * 0.92, r * 0.14, 0, Math.PI * 2);
        ctx.fillStyle = dark; ctx.fill();
      }
    } else if (it.shape === 'egg') {
      ctx.beginPath(); ctx.arc(r * 0.08, -r * 0.05, r * 0.44, 0, Math.PI * 2);
      ctx.fillStyle = '#f5a623'; ctx.fill();
      ctx.strokeStyle = '#c47b0a'; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.arc(-r * 0.08, -r * 0.22, r * 0.14, 0, Math.PI * 2); ctx.fill();
    } else if (it.shape === 'star') {
      /* inner star echo + seed centre: garnish, not a plain blob */
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const rad = (i % 2 === 0 ? r * 0.62 : r * 0.3);
        const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = dark; ctx.lineWidth = 2.6; ctx.globalAlpha = 0.75;
      ctx.stroke(); ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
      ctx.fillStyle = light; ctx.fill();
      ctx.strokeStyle = dark; ctx.lineWidth = 2.2; ctx.stroke();
    } else if (it.shape === 'crescent') {
      for (let i = 0; i < 3; i++) {
        const a = Math.PI * (0.45 + i * 0.32);
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55);
        ctx.lineTo(Math.cos(a) * r * 1.0, Math.sin(a) * r * 1.0);
        ctx.globalAlpha = 0.7; ctx.lineWidth = 3.2; ctx.stroke();
        ctx.globalAlpha = 1; ctx.lineWidth = 2.2;
      }
      if (it.name === 'CHILI') {
        /* green stem curl at the thick end */
        ctx.strokeStyle = '#2f7d38'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(r * 0.62, -r * 0.78);
        ctx.quadraticCurveTo(r * 0.95, -r * 1.05, r * 0.8, -r * 1.3);
        ctx.stroke();
      }
    } else if (it.shape === 'shard') {
      /* chocolate snap lines */
      ctx.strokeStyle = light; ctx.lineWidth = 2.6; ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, r * 0.35); ctx.lineTo(-r * 0.1, -r * 0.55);
      ctx.lineTo(r * 0.55, -r * 0.35);
      ctx.moveTo(-r * 0.1, -r * 0.55); ctx.lineTo(r * 0.15, r * 0.4);
      ctx.stroke(); ctx.globalAlpha = 1;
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

  /* Steam: two thin translucent wisps per plate, drawn in three passes
     (soft glow, body, bright core) at low alpha so the food, the rings
     and the name chips stay readable through it. Shape and phase depend
     only on wisp index and time - never on the side - so both plates
     steam identically. It is never a swap. Ambient layer: the slowest
     motion on screen, and still under prefers-reduced-motion. */
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = -1; i <= 1; i += 2) {
    const baseX = cx + i * 92;
    const drift = reduced ? 0 : Math.sin(t * 0.0009 + i * 1.7) * 7;
    const phase = (reduced ? 0 : t * 0.0016) + i * 2.1;
    const breathe = 0.9 + 0.1 * Math.sin((reduced ? 0 : t * 0.0012) + i);
    const pts = [];
    for (let s = 0; s <= 24; s++) {
      const p = s / 24;
      const yy = cy - R * 0.44 - p * 146;
      const xx = baseX + Math.sin(p * 3.6 + phase) * 17 * p + drift * p;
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
    const wCore = 6;
    ctx.shadowColor = 'rgba(235,245,255,0.45)';
    ctx.shadowBlur = 8;
    pass('rgba(220,238,255,0.14)', wCore * 2.5, 0.3, 1);
    ctx.shadowBlur = 0;
    pass('rgba(238,248,255,0.30)', wCore * 1.65, 0.35, 1);
    pass('rgba(255,255,255,0.40)', wCore, 0.4, 1);
    /* puff where the wisp dissolves, same spot on both plates */
    const tip = pts[pts.length - 1];
    const puff = ctx.createRadialGradient(tip[0], tip[1], 2, tip[0], tip[1], 18);
    puff.addColorStop(0, 'rgba(255,255,255,0.38)');
    puff.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = breathe;
    ctx.fillStyle = puff;
    ctx.beginPath(); ctx.arc(tip[0], tip[1], 18, 0, Math.PI * 2); ctx.fill();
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
