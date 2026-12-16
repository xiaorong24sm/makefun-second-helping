'use strict';
/* SECOND HELPING - tiny WebAudio kitchen sounds. No audio files. */
window.SH = window.SH || {};

SH.audio = (function () {
  let ctx = null;
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, gain, slideTo, delay) {
    const ac = ensure(); if (!ac) return;
    const t0 = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(gain || 0.12, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(ac.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }
  function noise(dur, gain, filterFreq, delay) {
    const ac = ensure(); if (!ac) return;
    const t0 = ac.currentTime + (delay || 0);
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource(); src.buffer = buf;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filterFreq;
    const g = ac.createGain(); g.gain.value = gain;
    src.connect(f); f.connect(g); g.connect(ac.destination);
    src.start(t0);
  }
  return {
    unlock: function () { ensure(); },
    clink: function (combo) { /* fork on porcelain, pitch climbs with streak */
      const base = 1560 + Math.min(combo || 0, 8) * 90;
      tone(base, 0.16, 'sine', 0.10);
      tone(base * 1.5, 0.1, 'sine', 0.05, null, 0.015);
      noise(0.03, 0.03, 6000);
    },
    thud: function () { /* the critic takes a bite */
      tone(120, 0.22, 'sine', 0.22, 55);
      noise(0.14, 0.12, 500);
    },
    tick: function () { /* paper ticket for a hint */
      noise(0.05, 0.08, 3500);
      tone(880, 0.06, 'triangle', 0.05, null, 0.03);
    },
    fanfare: function () {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.11, null, i * 0.11));
    },
    fail: function () {
      [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, null, i * 0.16));
    },
    click: function () { tone(660, 0.05, 'triangle', 0.05); },
  };
})();
