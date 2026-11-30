/* =========================================================
   VIRUS.EXE — effets : sons chiptune (WebAudio) + particules
   Aucun fichier audio : tout est synthétisé.
   ========================================================= */
window.FX = (() => {
  'use strict';
  let ctx = null, master = null, noiseBuf = null;
  let enabled = true;
  try { enabled = JSON.parse(localStorage.getItem('vx_sound') ?? 'true'); } catch { /* ignore */ }

  function audio() {
    if (!enabled) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone({ f = 440, f2 = null, d = 0.08, type = 'square', vol = 0.05, delay = 0 }) {
    const c = audio(); if (!c) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.02);
  }
  function noise({ d = 0.15, vol = 0.05, delay = 0, hp = 800 }) {
    const c = audio(); if (!c) return;
    const t = c.currentTime + delay;
    const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
    s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d + 0.02);
  }

  const SFX = {
    hover()  { tone({ f: 1400, d: 0.03, type: 'triangle', vol: 0.025 }); },
    move()   { tone({ f: 300, f2: 900, d: 0.09, vol: 0.03 }); },
    step()   { tone({ f: 660, d: 0.025, type: 'square', vol: 0.018 }); },
    type()   { tone({ f: 1800 + Math.random() * 400, d: 0.012, type: 'square', vol: 0.008 }); },
    open()   { tone({ f: 520, d: 0.05, vol: 0.035 }); tone({ f: 780, d: 0.07, vol: 0.035, delay: 0.05 }); },
    close()  { tone({ f: 780, d: 0.05, vol: 0.03 }); tone({ f: 390, d: 0.07, vol: 0.03, delay: 0.05 }); },
    alarm()  { [0, 0.16].forEach((d) => tone({ f: 880, f2: 440, d: 0.14, type: 'sawtooth', vol: 0.04, delay: d })); },
    error()  { tone({ f: 200, d: 0.08, type: 'square', vol: 0.03 }); tone({ f: 150, d: 0.1, type: 'square', vol: 0.03, delay: 0.08 }); },
    deny()   { tone({ f: 140, d: 0.12, type: 'sawtooth', vol: 0.03 }); },
    boot()   { [262, 330, 392, 523].forEach((f, i) => tone({ f, d: 0.12, vol: 0.04, delay: i * 0.07 })); },
    infect() {
      noise({ d: 0.25, vol: 0.06, hp: 1200 });
      [880, 660, 440, 220].forEach((f, i) => tone({ f, d: 0.07, type: 'sawtooth', vol: 0.035, delay: 0.04 + i * 0.05 }));
    },
    pwned() {
      noise({ d: 0.6, vol: 0.07, hp: 300 });
      [110, 98, 87, 73].forEach((f, i) => tone({ f, f2: f * 0.7, d: 0.3, type: 'sawtooth', vol: 0.05, delay: i * 0.22 }));
      [523, 659, 784, 1047].forEach((f, i) => tone({ f, d: 0.12, vol: 0.04, delay: 1.1 + i * 0.09 }));
    }
  };

  function sfx(name) { if (enabled && SFX[name]) try { SFX[name](); } catch { /* audio indisponible */ } }
  // vraies fréquences DTMF du clavier téléphonique (deux sinus mélangés)
  const DTMF = { 1: [697, 1209], 2: [697, 1336], 3: [697, 1477], 4: [770, 1209], 5: [770, 1336], 6: [770, 1477],
    7: [852, 1209], 8: [852, 1336], 9: [852, 1477], '*': [941, 1209], 0: [941, 1336], '#': [941, 1477] };
  function dtmf(k) {
    if (!enabled || !DTMF[k]) return;
    try { DTMF[k].forEach((f) => tone({ f, d: 0.11, type: 'sine', vol: 0.05 })); } catch { /* ignore */ }
  }
  function setEnabled(v) {
    enabled = !!v;
    try { localStorage.setItem('vx_sound', JSON.stringify(enabled)); } catch { /* ignore */ }
    if (!enabled && ctx) ctx.suspend();
  }

  /* ---------- Particules pixel dans un groupe SVG ---------- */
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function burst(group, x, y, colors = ['#ff2e63', '#39ff14', '#ffffff'], n = 22) {
    if (reduced) return;
    const NS = 'http://www.w3.org/2000/svg';
    const parts = [];
    for (let i = 0; i < n; i++) {
      const r = document.createElementNS(NS, 'rect');
      const s = Math.random() < 0.3 ? 2 : 1;
      r.setAttribute('width', s); r.setAttribute('height', s);
      r.setAttribute('fill', colors[i % colors.length]);
      group.appendChild(r);
      const a = Math.random() * Math.PI * 2, v = 25 + Math.random() * 55;
      parts.push({ r, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20 });
    }
    let last = performance.now(), life = 0;
    (function tick(t) {
      const dt = Math.min(0.05, (t - last) / 1000); last = t; life += dt;
      for (const p of parts) {
        p.vy += 90 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        p.r.setAttribute('x', Math.round(p.x)); p.r.setAttribute('y', Math.round(p.y));
        p.r.setAttribute('opacity', Math.max(0, 1 - life / 0.8));
      }
      if (life < 0.8) requestAnimationFrame(tick); else parts.forEach((p) => p.r.remove());
    })(last);
  }

  return { sfx, dtmf, burst, setEnabled, get enabled() { return enabled; } };
})();
