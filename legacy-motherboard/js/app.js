/* =========================================================
   VIRUS.EXE — moteur : carte mère SVG, virus, navigation
   Repère : viewBox 320 x 200, 1 unité = 1 pixel « logique »
   ========================================================= */
(() => {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const $ = (s) => document.querySelector(s);
  const svg = $('#board');

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  // la police pixel dessine mal les majuscules accentuées sur la carte
  const noAccents = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
  const R = (p, x, y, w, h, fill, extra = {}) => el('rect', { x, y, width: w, height: h, fill, ...extra }, p);
  const T = (p, x, y, txt, size, cls, extra = {}) => {
    const t = el('text', { x, y, 'font-size': size, class: cls, ...extra }, p);
    t.textContent = txt;
    return t;
  };

  /* ---------- Palette ---------- */
  const C = {
    pcb: '#0b3a1d', pcb2: '#0e4524', copper: '#c9963b', copperDim: '#6f5424',
    pad: '#e2b65a', chip: '#151515', chipEdge: '#2b2b2b', pin: '#b9b9b9',
    silver: '#9aa4a8', silver2: '#c3cbcf', neon: '#39ff14', red: '#ff2e63'
  };

  /* ---------- Graphe des pistes (noeuds + arêtes) ---------- */
  const BUS = 118;
  const NODES = {
    io: [36, 60],   b36: [36, BUS],
    bios: [60, 44], b60: [60, BUS],
    gpu: [80, 134], b80: [80, BUS],
    cmos: [104, 80], b104: [104, BUS],
    cpu: [150, 96], b150: [150, BUS],
    ssd: [196, 140], b196: [196, BUS],
    ram: [226, 108], b226: [226, BUS],
    nic: [268, 134], b268: [268, BUS],
    tpm: [288, 58], b288: [288, BUS]
  };
  const busOrder = ['b36', 'b60', 'b80', 'b104', 'b150', 'b196', 'b226', 'b268', 'b288'];
  const EDGES = [];
  for (let i = 0; i < busOrder.length - 1; i++) EDGES.push([busOrder[i], busOrder[i + 1]]);
  ['io', 'bios', 'gpu', 'cmos', 'cpu', 'ssd', 'ram', 'nic', 'tpm'].forEach((n) => EDGES.push([n, 'b' + NODES[n][0]]));
  const ADJ = {};
  for (const [a, b] of EDGES) { (ADJ[a] ||= []).push(b); (ADJ[b] ||= []).push(a); }

  /* ---------- Composants ---------- */
  // box = zone cliquable ; lab = position de l'étiquette sérigraphiée près du pad
  const COMPS = [
    { id: 'io',   box: [6, 12, 24, 100],  lab: [40, 63, 'start'] },
    { id: 'bios', box: [46, 20, 28, 18],  lab: [64, 47, 'start'] },
    { id: 'cmos', box: [92, 50, 24, 24],  lab: [100, 83, 'end'] },
    { id: 'gpu',  box: [34, 140, 100, 34], lab: [84, 137, 'start'] },
    { id: 'cpu',  box: [120, 30, 60, 60], lab: [154, 99, 'start'] },
    { id: 'ssd',  box: [160, 146, 72, 14], lab: [200, 143, 'start'] },
    { id: 'ram',  box: [204, 14, 44, 88], lab: [230, 111, 'start'] },
    { id: 'nic',  box: [252, 140, 32, 22], lab: [272, 137, 'start'] },
    { id: 'tpm',  box: [274, 34, 28, 18], lab: [292, 61, 'end'] }
  ];
  const COMP = Object.fromEntries(COMPS.map((c) => [c.id, c]));
  const ORDER = ['cpu', 'ram', 'ssd', 'nic', 'tpm', 'gpu', 'bios', 'cmos', 'io'];

  /* ---------- État ---------- */
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } }
  };
  const defaultLang = (navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en';
  const state = {
    lang: store.get('vx_lang', defaultLang),
    infected: new Set(store.get('vx_infected', [])),
    node: 'io', pos: [...NODES.io], facing: 1,
    moving: false, path: [], i: 0, target: null, pending: null,
    frame: 0, ui: 'boot', completeShown: store.get('vx_complete', false)
  };
  const L = () => window.CONTENT[state.lang];

  /* =========================================================
     DESSIN DE LA CARTE MÈRE
     ========================================================= */
  const defs = el('defs', {}, svg);
  const pat = el('pattern', { id: 'dots', width: 4, height: 4, patternUnits: 'userSpaceOnUse' }, defs);
  const patBg = R(pat, 0, 0, 4, 4, C.pcb);
  const patDot = R(pat, 0, 0, 1, 1, C.pcb2);
  function setPcbCorrupted(on) {
    patBg.setAttribute('fill', on ? '#2a070d' : C.pcb);
    patDot.setAttribute('fill', on ? '#3d0c15' : C.pcb2);
  }

  const gBoard = el('g', {}, svg);
  const gDecor = el('g', {}, svg);
  const gTraces = el('g', {}, svg);
  const gComps = el('g', {}, svg);
  const gLabels = el('g', {}, svg);
  const gTrail = el('g', {}, svg);
  const gVirus = el('g', { id: 'virus' }, svg);

  // fond PCB
  R(gBoard, 0, 0, 320, 200, 'url(#dots)');
  R(gBoard, 1, 1, 318, 198, 'none', { stroke: '#082a15', 'stroke-width': 2 });
  // trous de fixation
  [[312, 8], [312, 192], [8, 192], [160, 192]].forEach(([x, y]) => {
    el('circle', { cx: x, cy: y, r: 4, fill: C.copperDim }, gBoard);
    el('circle', { cx: x, cy: y, r: 2.4, fill: '#020604' }, gBoard);
  });

  /* zones bloquées pour la déco aléatoire */
  const blocked = [];
  const block = (x, y, w, h, m = 3) => blocked.push([x - m, y - m, w + 2 * m, h + 2 * m]);
  COMPS.forEach((c) => block(...c.box));
  EDGES.forEach(([a, b]) => {
    const [x1, y1] = NODES[a], [x2, y2] = NODES[b];
    block(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1) || 1, Math.abs(y2 - y1) || 1, 4);
  });
  COMPS.forEach((c) => { const [x, y, a] = c.lab; block(a === 'end' ? x - 30 : x, y - 5, 30, 6, 1); });
  [[312, 8], [312, 192], [8, 192], [160, 192]].forEach(([x, y]) => block(x - 5, y - 5, 10, 10, 1));

  /* pistes décoratives (non praticables) */
  function deco(points) {
    el('polyline', { points: points.map((p) => p.join(',')).join(' '), fill: 'none', stroke: C.copperDim, 'stroke-width': 1 }, gDecor);
    const [ex, ey] = points[points.length - 1], [sx, sy] = points[0];
    el('circle', { cx: ex, cy: ey, r: 1, fill: C.copperDim }, gDecor);
    el('circle', { cx: sx, cy: sy, r: 1, fill: C.copperDim }, gDecor);
    const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
    block(Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs) || 1, Math.max(...ys) - Math.min(...ys) || 1, 2);
  }
  for (let y = 36; y <= 84; y += 6) deco([[181, y], [203, y]]);               // CPU -> RAM
  deco([[119, 36], [92, 36], [92, 24], [75, 24]]);                            // CPU -> BIOS
  deco([[119, 40], [89, 40], [89, 28], [75, 28]]);
  deco([[119, 44], [86, 44], [86, 32], [75, 32]]);
  deco([[31, 24], [40, 24], [40, 16], [110, 16]]);                             // I/O -> haut
  deco([[31, 30], [44, 30], [44, 20], [114, 20]]);
  deco([[31, 90], [46, 90], [46, 104], [70, 104]]);                            // I/O -> bas
  deco([[31, 96], [42, 96], [42, 110], [70, 110]]);
  deco([[233, 153], [246, 153], [246, 151], [251, 151]]);                      // SSD -> NIC
  deco([[285, 146], [306, 146], [306, 100]]);                                  // NIC -> droite
  deco([[285, 152], [310, 152], [310, 96]]);
  deco([[249, 30], [262, 30], [262, 64], [300, 64], [300, 90]]);               // RAM -> TPM
  deco([[249, 36], [258, 36], [258, 70], [296, 70], [296, 92]]);
  deco([[135, 157], [150, 157], [150, 186], [230, 186]]);                      // GPU -> bas
  deco([[135, 163], [146, 163], [146, 190], [150, 190]]);

  /* condensateurs */
  function capa(x, y) {
    el('circle', { cx: x, cy: y, r: 3.5, fill: '#1d1d1d', stroke: '#777', 'stroke-width': .7 }, gDecor);
    R(gDecor, x - 3, y - 1, 6, 1, '#5a5a5a');
    el('circle', { cx: x, cy: y, r: 1, fill: '#3a3a3a' }, gDecor);
    block(x - 4, y - 4, 8, 8, 1);
  }
  [[112, 26], [188, 26], [196, 20], [112, 98], [188, 98], [196, 106],
   [250, 182], [258, 182], [266, 182], [274, 182], [292, 182], [300, 182], [62, 186], [70, 186], [78, 186]].forEach((p) => capa(...p));

  /* dissipateur chipset (déco) */
  R(gDecor, 240, 166, 36, 10, '#262c2e');
  for (let x = 242; x < 276; x += 4) R(gDecor, x, 166, 2, 10, '#3b4549');
  block(240, 166, 36, 10, 2);

  /* LEDs d'état : alimentation, activité disque, infection */
  T(gDecor, 10, 172, 'PWR HDD INF', 2.2, 'silk');
  R(gDecor, 12, 175, 3, 2, '#39ff14', { class: 'led led-pwr' });
  R(gDecor, 20, 175, 3, 2, '#ffb000', { class: 'led led-b' });
  const ledInf = R(gDecor, 28, 175, 3, 2, '#3a0a12', { id: 'led-inf' });
  block(9, 168, 26, 10, 1);

  /* sérigraphie de la carte */
  T(gDecor, 170, 179, 'T.MENDY // VIRUS.EXE MAINBOARD', 3.2, 'silk');
  T(gDecor, 170, 184, 'REV 3.0  ·  BUT R&T EDITION', 2.6, 'silk');
  block(168, 175, 72, 10, 1);

  /* CMS (résistances) + vias aléatoires avec graine */
  let seed = 20261130;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const hit = (x, y, w, h) => blocked.some(([bx, by, bw, bh]) => x < bx + bw && x + w > bx && y < by + bh && y + h > by);
  for (let n = 0, tries = 0; n < 70 && tries < 3000; tries++) {
    const vert = rnd() < .5, w = vert ? 2 : 3, h = vert ? 3 : 2;
    const x = Math.floor(4 + rnd() * 310), y = Math.floor(4 + rnd() * 190);
    if (hit(x, y, w, h)) continue;
    R(gDecor, x, y, w, h, '#222');
    if (vert) { R(gDecor, x, y, 2, 1, C.pin); R(gDecor, x, y + 2, 2, 1, C.pin); }
    else { R(gDecor, x, y, 1, 2, C.pin); R(gDecor, x + 2, y, 1, 2, C.pin); }
    block(x, y, w, h, 1); n++;
  }
  for (let n = 0, tries = 0; n < 45 && tries < 3000; tries++) {
    const x = Math.floor(4 + rnd() * 310), y = Math.floor(4 + rnd() * 190);
    if (hit(x - 1, y - 1, 2, 2)) continue;
    el('circle', { cx: x, cy: y, r: 1, fill: '#06210f', stroke: C.copperDim, 'stroke-width': .6 }, gDecor);
    block(x - 1, y - 1, 2, 2, 1); n++;
  }

  /* pistes praticables (cuivre) */
  const spurEls = {};
  EDGES.forEach(([a, b]) => {
    const [x1, y1] = NODES[a], [x2, y2] = NODES[b];
    const line = el('line', { x1, y1, x2, y2, stroke: C.copper, 'stroke-width': 2, 'stroke-linecap': 'square' }, gTraces);
    if (COMP[a]) { line.setAttribute('class', 'spur'); spurEls[a] = line; }
  });
  // petits paquets qui montent vers chaque composant
  COMPS.forEach((c, k) => {
    const [x1, y1] = NODES['b' + NODES[c.id][0]], [x2, y2] = NODES[c.id];
    const p = el('rect', { x: -0.5, y: -0.5, width: 1, height: 1, fill: '#fff4c2', opacity: .7 }, gTraces);
    el('animateMotion', { dur: `${1.6 + (k % 3) * .5}s`, begin: `${(k * 0.73) % 3}s`, repeatCount: 'indefinite', path: `M${x1} ${y1} L${x2} ${y2}` }, p);
  });
  busOrder.forEach((n) => el('circle', { cx: NODES[n][0], cy: NODES[n][1], r: 1.6, fill: C.copper }, gTraces));

  /* paquets de données qui circulent */
  const busPath = `M36 ${BUS} H288`;
  [0, 1.3, 2.6].forEach((begin, k) => {
    const c = el('circle', { r: 1, fill: k === 1 ? C.red : C.neon, opacity: .85 }, gTraces);
    el('animateMotion', { dur: '4s', begin: `${begin}s`, repeatCount: 'indefinite', path: k === 1 ? `M288 ${BUS} H36` : busPath }, c);
  });

  /* ---------- Dessin de chaque composant ---------- */
  const pins = (g, x, y, n, step, w, h) => { for (let i = 0; i < n; i++) R(g, x + (w > h ? 0 : i * step), y + (w > h ? i * step : 0), w, h, C.pin); };

  const DRAW = {
    io(g) {
      R(g, 6, 12, 24, 100, '#7d868a'); R(g, 6, 12, 24, 100, 'none', { stroke: '#4b5255', 'stroke-width': 1 });
      R(g, 8, 14, 20, 96, '#8f989c');
      // RJ45
      R(g, 10, 18, 16, 14, '#1b1b1b'); R(g, 14, 30, 8, 3, '#1b1b1b'); R(g, 12, 20, 12, 3, C.pad);
      R(g, 11, 18, 2, 2, C.neon, { class: 'led led-a' }); R(g, 23, 18, 2, 2, '#ffb000', { class: 'led led-b' });
      // USB x3
      [40, 52, 64].forEach((y) => { R(g, 11, y, 14, 8, '#1b1b1b'); R(g, 13, y + 2, 10, 3, k(y)); });
      function k(y) { return y === 64 ? '#1e5bff' : '#e5e5e5'; }
      // HDMI
      R(g, 10, 80, 16, 7, '#1b1b1b'); R(g, 12, 82, 12, 2, C.pad);
      // jack audio
      [96, 104].forEach((y, i) => { el('circle', { cx: 18, cy: y, r: 3, fill: i ? '#ff5fa2' : '#5fd35f' }, g); el('circle', { cx: 18, cy: y, r: 1.2, fill: '#111' }, g); });
      T(g, 18, 9, 'I/O', 4, 'silk', { 'text-anchor': 'middle' });
    },
    bios(g) {
      R(g, 48, 22, 24, 14, C.chip); R(g, 48, 22, 24, 14, 'none', { stroke: C.chipEdge, 'stroke-width': 1 });
      for (let i = 0; i < 5; i++) { R(g, 51 + i * 4, 20, 2, 2, C.pin); R(g, 51 + i * 4, 36, 2, 2, C.pin); }
      el('circle', { cx: 51, cy: 25, r: 1, fill: '#444' }, g);
      T(g, 60, 31, 'BIOS', 3.6, 'chiptxt', { fill: '#bdbdbd', 'text-anchor': 'middle' });
    },
    cmos(g) {
      el('circle', { cx: 104, cy: 62, r: 12, fill: '#6c7478' }, g);
      el('circle', { cx: 104, cy: 62, r: 10.5, fill: C.silver2 }, g);
      el('circle', { cx: 104, cy: 62, r: 8, fill: 'none', stroke: '#a7b0b4', 'stroke-width': 1 }, g);
      R(g, 103, 55, 2, 6, '#59616a'); R(g, 100, 57, 8, 2, '#59616a');
      T(g, 104, 68, 'CR2032', 2.5, 'chiptxt', { fill: '#59616a', 'text-anchor': 'middle' });
    },
    gpu(g) {
      R(g, 34, 150, 100, 4, '#111'); for (let x = 36; x < 132; x += 3) R(g, x, 151, 1, 2, C.pad); // slot PCIe
      R(g, 34, 140, 100, 34, '#1a1d20'); R(g, 34, 140, 100, 34, 'none', { stroke: '#3a4046', 'stroke-width': 1 });
      R(g, 34, 140, 100, 3, C.red);
      [[60, 158], [108, 158]].forEach(([cx, cy]) => {
        el('circle', { cx, cy, r: 12, fill: '#0d0f11', stroke: '#3a4046', 'stroke-width': 1 }, g);
        for (let a = 0; a < 6; a++) {
          const ang = a * Math.PI / 3;
          el('line', { x1: cx, y1: cy, x2: cx + Math.cos(ang) * 10, y2: cy + Math.sin(ang) * 10, stroke: '#2c3237', 'stroke-width': 2.2 }, g);
        }
        el('circle', { cx, cy, r: 3, fill: '#2c3237' }, g);
      });
      T(g, 84, 160, 'GPU', 4, 'chiptxt', { fill: C.red, 'text-anchor': 'middle' });
    },
    cpu(g) {
      R(g, 120, 30, 60, 60, '#2a2f22');
      R(g, 120, 30, 60, 60, 'none', { stroke: C.copper, 'stroke-width': 1 });
      for (let i = 0; i < 13; i++) { R(g, 123 + i * 4, 32, 1, 1, C.pad); R(g, 123 + i * 4, 87, 1, 1, C.pad); R(g, 122, 34 + i * 4, 1, 1, C.pad); R(g, 177, 34 + i * 4, 1, 1, C.pad); }
      R(g, 126, 36, 48, 48, '#4d5559');
      R(g, 129, 39, 42, 42, C.silver2);
      R(g, 129, 39, 42, 1, '#e3e9ec');
      el('path', { d: 'M129 81 L134 81 L129 76 Z', fill: '#7d878c' }, g);
      T(g, 150, 58, 'T.M', 7, 'chiptxt', { fill: '#3b4448', 'text-anchor': 'middle' });
      T(g, 150, 66, 'CORE R&T', 3, 'chiptxt', { fill: '#59646a', 'text-anchor': 'middle' });
      T(g, 150, 72, '@ 2026 MHz', 2.6, 'chiptxt', { fill: '#59646a', 'text-anchor': 'middle' });
    },
    ssd(g) {
      R(g, 160, 146, 72, 14, '#0f5a2a'); R(g, 160, 146, 72, 14, 'none', { stroke: '#0a3d1c', 'stroke-width': 1 });
      for (let x = 161; x < 166; x += 1.5) R(g, x, 147, 1, 12, C.pad); // connecteur
      R(g, 170, 148, 16, 10, C.chip); R(g, 190, 148, 16, 10, C.chip); R(g, 210, 148, 12, 10, C.chip);
      el('circle', { cx: 228, cy: 153, r: 2, fill: '#020604', stroke: C.pin, 'stroke-width': .6 }, g);
      T(g, 198, 155, 'NVMe', 3, 'chiptxt', { fill: '#cfcfcf', 'text-anchor': 'middle' });
    },
    ram(g) {
      [206, 216, 226, 236].forEach((x, i) => {
        R(g, x, 14, 6, 88, '#141414'); R(g, x, 14, 6, 3, '#e5e5e5'); R(g, x, 99, 6, 3, '#e5e5e5');
        if (i % 2 === 0) { // barrettes installées
          R(g, x + 1, 18, 4, 80, '#0f5a2a');
          for (let y = 21; y < 95; y += 10) R(g, x + 1, y, 4, 7, C.chip);
          R(g, x + 1, 18, 4, 1, C.red);
        }
      });
      T(g, 226, 11, 'DDR5', 3.4, 'silk', { 'text-anchor': 'middle' });
    },
    nic(g) {
      R(g, 252, 140, 32, 22, C.chip); R(g, 252, 140, 32, 22, 'none', { stroke: C.chipEdge, 'stroke-width': 1 });
      pins(g, 254, 138, 7, 4, 2, 2); pins(g, 254, 162, 7, 4, 2, 2);
      R(g, 280, 143, 2, 2, C.neon, { class: 'led led-c' });
      T(g, 268, 150, 'NIC', 4, 'chiptxt', { fill: '#cfcfcf', 'text-anchor': 'middle' });
      T(g, 268, 157, '10GbE', 2.6, 'chiptxt', { fill: '#8a8a8a', 'text-anchor': 'middle' });
    },
    tpm(g) {
      R(g, 276, 36, 24, 14, C.chip); R(g, 276, 36, 24, 14, 'none', { stroke: C.chipEdge, 'stroke-width': 1 });
      for (let i = 0; i < 5; i++) { R(g, 279 + i * 4, 34, 2, 2, C.pin); R(g, 279 + i * 4, 50, 2, 2, C.pin); }
      // cadenas pixel
      R(g, 279, 41, 5, 5, C.pad); R(g, 280, 38, 1, 3, C.pad); R(g, 282, 38, 1, 3, C.pad); R(g, 280, 38, 3, 1, C.pad); R(g, 281, 43, 1, 2, C.chip);
      T(g, 293, 45, 'TPM', 3.4, 'chiptxt', { fill: '#cfcfcf', 'text-anchor': 'middle' });
    }
  };

  const compEls = {};
  const padLabels = {};
  COMPS.forEach((c) => {
    const g = el('g', { class: 'comp', tabindex: 0, role: 'button', 'data-id': c.id }, gComps);
    const [x, y, w, h] = c.box;
    // piste courte entre le pad et le composant + pad
    const [nx, ny] = NODES[c.id];
    DRAW[c.id](g);
    R(g, nx - 2, ny - 2, 4, 4, C.pad, { class: 'pad' });
    R(g, x - 2, y - 2, w + 4, h + 4, 'none', { class: 'hl', stroke: C.neon, 'stroke-width': 1, 'stroke-dasharray': '2 1' });
    R(g, x, y, w, h, C.red, { class: 'infect', 'fill-opacity': .25, stroke: C.red, 'stroke-width': 1 });
    R(g, x, y, w, h, 'transparent'); // zone de clic
    compEls[c.id] = g;
    const [lx, ly, anchor] = c.lab;
    padLabels[c.id] = T(gLabels, lx, ly, '', 3, 'silk tag', { 'text-anchor': anchor });

    g.addEventListener('click', () => goTo(c.id));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); goTo(c.id); } });
    g.addEventListener('mouseenter', () => { showTip(c.id); if (state.ui === 'board') FX.sfx('hover'); });
    g.addEventListener('mousemove', moveTip);
    g.addEventListener('mouseleave', hideTip);
    g.addEventListener('focus', () => showTip(c.id, true));
    g.addEventListener('blur', hideTip);
  });

  /* =========================================================
     LE VIRUS (sprite pixel 12x12)
     ========================================================= */
  const PAL = { o: '#3a0014', b: C.red, h: '#ff9db5', e: '#ffffff', p: '#12000a', a: C.neon, l: '#b3002d' };
  const FRAMES = [
    ['..a......a..', '...a....a...', '...oooooo...', '..obbbbbbo..', '.obhbbbbbbo.', '.obeebbeebo.',
     '.obpebbpebo.', 'lobbbbbbbbol', '.obbboobbbo.', '.lobbbbbbol.', '...oooooo...', '..l.l..l.l..'],
    ['...a....a...', '...a....a...', '...oooooo...', '..obbbbbbo..', '.obhbbbbbbo.', '.obeebbeebo.',
     '.obpebbpebo.', '.obbbbbbbbo.', '.obbboobbbo.', 'l.obbbbbbo.l', '...oooooo...', '.l..l..l..l.']
  ];
  function sprite(rows, colorOverride) {
    const g = el('g', {}, null);
    rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch !== '.') R(g, x, y, 1, 1, colorOverride || PAL[ch]);
    }));
    return g;
  }
  const vInner = el('g', {}, gVirus);
  const frameEls = FRAMES.map((f) => {
    const wrap = el('g', {}, vInner);
    const g1 = sprite(f, '#00e5ff'); g1.setAttribute('class', 'ghost'); g1.setAttribute('transform', 'translate(-1,0)');
    const g2 = sprite(f, '#ff00d4'); g2.setAttribute('class', 'ghost g2'); g2.setAttribute('transform', 'translate(1,0)');
    wrap.append(g1, g2, sprite(f));
    return wrap;
  });

  function renderVirus() {
    const x = Math.round(state.pos[0]), y = Math.round(state.pos[1]);
    const bob = !state.moving && state.frame % 2 ? -1 : 0;
    const t = state.facing < 0 ? `translate(${x + 6},${y - 7 + bob}) scale(-1,1)` : `translate(${x - 6},${y - 7 + bob})`;
    vInner.setAttribute('transform', t);
    frameEls.forEach((f, i) => f.setAttribute('visibility', i === state.frame % 2 ? 'visible' : 'hidden'));
  }
  // zone cliquable sur le virus (easter egg : on peut le taquiner)
  const vHit = R(vInner, -1, -1, 14, 14, 'transparent', { class: 'vhit' });
  let pokes = [];
  vHit.addEventListener('click', (e) => {
    e.stopPropagation();
    if (state.ui !== 'board') return;
    const now = performance.now();
    pokes = pokes.filter((t) => now - t < 2500); pokes.push(now);
    const ui = L().ui;
    if (pokes.length >= 5) {
      pokes = [];
      gVirus.classList.remove('spin'); void gVirus.getBBox(); gVirus.classList.add('spin');
      setTimeout(() => gVirus.classList.remove('spin'), 800);
      FX.sfx('deny'); say(ui.pokeMax, 1800);
    } else { FX.sfx('hover'); say(ui.poke[Math.floor(Math.random() * ui.poke.length)], 1500); }
  });

  /* =========================================================
     L'ANTIVIRUS — patrouille sur les pistes
     ========================================================= */
  const AV_PAL = { s: '#e8f4ff', b: '#1e5bff', k: '#06123a', e: '#00e5ff', w: '#ffffff' };
  const AV_FRAMES = [
    ['..sssssss..', '.sbbbbbbbs.', 'sbbbbbbbbbs', 'sbkkkkkkkbs', 'sbkekkkekbs', 'sbkkkkkkkbs',
     'sbbbbwbbbbs', '.sbbwwwbbs.', '.sbbbwbbbs.', '..sbbbbbs..', '...sbbbs...', '....sss....'],
    ['..sssssss..', '.sbbbbbbbs.', 'sbbbbbbbbbs', 'sbkkkkkkkbs', 'sbkkekkkebs', 'sbkkkkkkkbs',
     'sbbbbwbbbbs', '.sbbwwwbbs.', '.sbbbwbbbs.', '..sbbbbbs..', '...sbbbs...', '....sss....']
  ];
  // display (et non visibility) : les frames enfants ont leur propre visibility qui l'emporterait
  const gAV = el('g', { id: 'av', display: 'none' }, null);
  svg.insertBefore(gAV, gVirus);
  const avInner = el('g', {}, gAV);
  const avFrameEls = AV_FRAMES.map((f) => {
    const g = el('g', {}, avInner);
    f.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') R(g, x, y, 1, 1, AV_PAL[ch]); }));
    return g;
  });
  const AV_SPEED = 30;
  const av = {
    enabled: store.get('vx_av', true), on: false, god: false, pwned: false,
    node: 'b288', pos: [...NODES.b288], path: null, i: 0, wait: 1, frame: 0, cooldown: 0, scanning: null
  };
  function renderAV() {
    const x = Math.round(av.pos[0]) - 5, y = Math.round(av.pos[1]) - 7;
    avInner.setAttribute('transform', `translate(${x},${y})`);
    avFrameEls.forEach((f, i) => f.setAttribute('visibility', i === av.frame % 2 ? 'visible' : 'hidden'));
  }
  function avVisible() { return av.enabled && av.on && !av.god; }
  function avRefresh() {
    const shouldBeOn = state.infected.size >= 2;
    const appearing = shouldBeOn && !av.on;
    av.on = shouldBeOn;
    av.pwned = state.infected.size === COMPS.length;
    gAV.setAttribute('display', avVisible() ? 'inline' : 'none');
    if (!avVisible() && av.scanning) { compEls[av.scanning].classList.remove('scanning'); av.scanning = null; av.wait = 0; }
    gAV.classList.toggle('av-pwned', av.pwned);
    if (appearing && avVisible() && state.ui === 'board') setTimeout(() => say(L().ui.avSpawn), 1600);
  }
  function avTick(dt) {
    if (!avVisible() || state.ui !== 'board') return;
    if (av.wait > 0) { av.wait -= dt; if (av.wait <= 0 && av.scanning) { compEls[av.scanning].classList.remove('scanning'); av.scanning = null; } }
    else {
      if (!av.path) {
        const pool = Object.keys(NODES).filter((n) => n !== av.node && n !== 'io');
        av.path = findPath(av.node, pool[Math.floor(Math.random() * pool.length)]); av.i = 0;
      }
      let dist = AV_SPEED * dt;
      while (dist > 0 && av.path) {
        const next = NODES[av.path[av.i + 1]];
        const dx = next[0] - av.pos[0], dy = next[1] - av.pos[1], d = Math.hypot(dx, dy);
        if (d <= dist) {
          av.pos = [...next]; dist -= d; av.i++; av.node = av.path[av.i];
          if (av.i >= av.path.length - 1) {
            av.path = null;
            if (COMP[av.node]) { av.wait = 1.8; av.scanning = av.node; compEls[av.node].classList.add('scanning'); }
            else av.wait = 0.3 + Math.random() * 0.8;
          }
        } else { av.pos[0] += dx / d * dist; av.pos[1] += dy / d * dist; dist = 0; }
      }
    }
    // collision avec le virus
    const now = performance.now();
    if (!av.pwned && now > av.cooldown && Math.hypot(av.pos[0] - state.pos[0], av.pos[1] - state.pos[1]) < 8) {
      av.cooldown = now + 4500;
      state.stunUntil = now + 1200;
      gVirus.classList.add('stunned');
      setTimeout(() => gVirus.classList.remove('stunned'), 1200);
      FX.sfx('alarm');
      const c = L().ui.caught; say(c[Math.floor(Math.random() * c.length)], 1600);
    }
  }

  let lastFrameT = 0, lastLoopT = performance.now();
  function animLoop(t) {
    const dt = Math.min(0.05, (t - lastLoopT) / 1000); lastLoopT = t;
    const period = state.moving ? 140 : 420;
    if (t - lastFrameT > period) { state.frame++; av.frame++; lastFrameT = t; renderVirus(); }
    avTick(dt);
    if (avVisible()) renderAV();
    requestAnimationFrame(animLoop);
  }

  /* ---------- Bulle de dialogue du virus ---------- */
  const gBubble = el('g', { class: 'bubble', visibility: 'hidden' }, svg);
  const bubRect = R(gBubble, 0, 0, 10, 9, '#000', { stroke: C.neon, 'stroke-width': .6 });
  const bubTail = el('path', { d: '', fill: '#000', stroke: C.neon, 'stroke-width': .6 }, gBubble);
  const bubText = T(gBubble, 0, 0, '', 3, 'chiptxt', { fill: C.neon });
  let bubTimer = null, lastSay = 0, lastActivity = performance.now();
  function say(text, ms = 3600) {
    text = noAccents(text);
    const w = text.length * 3 + 6, h = 9;
    const vx = Math.round(state.pos[0]), vy = Math.round(state.pos[1]);
    let x = Math.max(2, Math.min(318 - w, vx - Math.round(w / 2)));
    let y = vy - 21, below = false;
    if (y < 2) { y = vy + 10; below = true; }
    bubRect.setAttribute('x', x); bubRect.setAttribute('y', y); bubRect.setAttribute('width', w);
    bubTail.setAttribute('d', below ? `M${vx - 2} ${y} L${vx} ${y - 3} L${vx + 2} ${y}` : `M${vx - 2} ${y + h} L${vx} ${y + h + 3} L${vx + 2} ${y + h}`);
    bubText.setAttribute('x', x + 3); bubText.setAttribute('y', y + 6.2);
    bubText.textContent = '';
    gBubble.setAttribute('visibility', 'visible');
    // effet machine à écrire
    let i = 0;
    clearTimeout(bubTimer);
    (function typeNext() {
      bubText.textContent = text.slice(0, ++i);
      if (i < text.length) { if (i % 2) FX.sfx('type'); bubTimer = setTimeout(typeNext, 28); }
      else bubTimer = setTimeout(hideBubble, ms);
    })();
    lastSay = performance.now();
  }
  function hideBubble() { clearTimeout(bubTimer); gBubble.setAttribute('visibility', 'hidden'); }
  function poke() { lastActivity = performance.now(); }
  setInterval(() => {
    const now = performance.now();
    if (state.ui !== 'board' || state.moving || now - lastActivity < 7000 || now - lastSay < 11000) return;
    const ui = L().ui;
    const left = COMPS.filter((c) => !state.infected.has(c.id));
    let msg;
    if (!left.length) msg = ui.allDone;
    else if (Math.random() < 0.5) msg = ui.suggest.replace('{c}', L().comps[left[Math.floor(Math.random() * left.length)].id].label);
    else msg = ui.idle[Math.floor(Math.random() * ui.idle.length)];
    say(msg);
  }, 1000);
  ['mousemove', 'keydown', 'click', 'touchstart'].forEach((ev) => document.addEventListener(ev, poke, { passive: true }));

  /* =========================================================
     DÉPLACEMENT
     ========================================================= */
  const SPEED = 95; // unités / seconde
  function findPath(from, to) {
    const prev = { [from]: null }, q = [from];
    while (q.length) {
      const n = q.shift();
      if (n === to) break;
      for (const m of ADJ[n]) if (!(m in prev)) { prev[m] = n; q.push(m); }
    }
    if (!(to in prev)) return null;
    const p = [];
    for (let n = to; n !== null; n = prev[n]) p.unshift(n);
    return p;
  }

  let trailEl = null;
  function drawTrail(path) {
    clearTrail(true);
    trailEl = el('polyline', { class: 'trail', points: [state.pos, ...path.slice(1).map((n) => NODES[n])].map((p) => p.join(',')).join(' ') }, gTrail);
  }
  function clearTrail(now) {
    if (!trailEl) return;
    const t = trailEl; trailEl = null;
    if (now) t.remove(); else { t.classList.add('fade'); setTimeout(() => t.remove(), 650); }
  }

  function goTo(id) {
    if (state.ui !== 'board') return;
    hideHere();
    if (state.moving) { state.pending = id; return; }
    if (state.node === id) { infect(id); return; }
    startPath(findPath(state.node, id), id);
  }

  let lastT = 0;
  function startPath(path, target) {
    if (!path || path.length < 2) return;
    state.path = path; state.i = 0; state.target = target; state.moving = true;
    drawTrail(path);
    hideBubble(); poke();
    FX.sfx('move');
    lastT = performance.now();
    requestAnimationFrame(step);
  }

  function step(t) {
    const dt = Math.min(0.05, (t - lastT) / 1000); lastT = t;
    // virus paralysé par un scan de l'antivirus
    if (state.stunUntil && t < state.stunUntil) { requestAnimationFrame(step); return; }
    let dist = SPEED * dt;
    while (dist > 0 && state.moving) {
      const next = NODES[state.path[state.i + 1]];
      const dx = next[0] - state.pos[0], dy = next[1] - state.pos[1];
      const d = Math.hypot(dx, dy);
      if (Math.abs(dx) > 0.01) state.facing = Math.sign(dx);
      if (d <= dist) {
        state.pos = [...next]; dist -= d; state.i++;
        state.node = state.path[state.i];
        FX.sfx('step');
        if (state.pending) {
          const id = state.pending; state.pending = null;
          const np = findPath(state.node, id);
          state.target = id;
          if (!np || np.length < 2) { state.moving = false; break; }
          state.path = np; state.i = 0; drawTrail(np);
          continue;
        }
        if (state.i >= state.path.length - 1) state.moving = false;
      } else {
        state.pos[0] += dx / d * dist; state.pos[1] += dy / d * dist; dist = 0;
      }
    }
    renderVirus();
    if (state.moving) requestAnimationFrame(step); else arrive();
  }

  function arrive() {
    clearTrail(false);
    const tgt = state.target; state.target = null;
    if (tgt && tgt === state.node) infect(tgt);
    else if (COMP[state.node]) showHere();
  }

  /* déplacement clavier : choisit le voisin dans la direction demandée */
  const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], z: [0, -1], s: [0, 1], q: [-1, 0], d: [1, 0], w: [0, -1], a: [-1, 0] };
  function keyMove(dir) {
    if (state.moving) return;
    const [cx, cy] = NODES[state.node];
    let best = null, bestScore = 0;
    for (const n of ADJ[state.node]) {
      const [nx, ny] = NODES[n];
      const len = Math.hypot(nx - cx, ny - cy);
      const score = ((nx - cx) * dir[0] + (ny - cy) * dir[1]) / len;
      if (score > bestScore + 1e-6) { best = n; bestScore = score; }
    }
    if (best && bestScore > 0.5) { hideHere(); startPath([state.node, best], null); }
    else FX.sfx('deny');
  }

  /* =========================================================
     INFECTION + FENÊTRES
     ========================================================= */
  function infect(id) {
    const g = compEls[id];
    const first = !state.infected.has(id);
    hideHere();
    state.infected.add(id);
    store.set('vx_infected', [...state.infected]);
    g.classList.add('infected', 'glitching');
    document.body.classList.add('flash');
    hideBubble(); poke();
    FX.sfx('infect');
    const [bx, by, bw, bh] = COMP[id].box;
    FX.burst(gTrail, bx + bw / 2, by + bh / 2, first ? ['#ff2e63', '#39ff14', '#ffffff'] : ['#ff2e63']);
    setTimeout(() => { g.classList.remove('glitching'); document.body.classList.remove('flash'); }, 600);
    updateHud();
    setTimeout(() => openWin(id), first ? 450 : 120);
  }

  const backdrop = $('#win-backdrop');
  let openId = null, lastFocus = null;
  function openWin(id) {
    openId = id; state.ui = 'win';
    lastFocus = document.activeElement;
    renderWin();
    revealWin();
    backdrop.hidden = false;
    FX.sfx('open');
    const w = $('#win'); w.style.animation = 'none'; void w.offsetWidth; w.style.animation = '';
    $('#win-close').focus();
  }
  // apparition ligne par ligne + première commande tapée au clavier
  let typeTimer = null;
  function revealWin() {
    const body = $('#win-body');
    const cmd = body.querySelector('.cmd');
    let k = 0;
    [...body.children].forEach((c) => {
      if (c === cmd) return;
      c.classList.add('reveal'); c.style.animationDelay = (260 + k++ * 90) + 'ms';
    });
    body.querySelectorAll('.proj').forEach((c, i) => { c.classList.add('reveal'); c.style.animationDelay = (340 + i * 110) + 'ms'; });
    clearTimeout(typeTimer);
    if (!cmd) return;
    const full = cmd.textContent; let i = 0;
    cmd.textContent = ''; cmd.classList.add('typing');
    (function next() {
      cmd.textContent = full.slice(0, ++i);
      if (i % 2) FX.sfx('type');
      if (i < full.length) typeTimer = setTimeout(next, 20);
      else cmd.classList.remove('typing');
    })();
  }
  function renderWin() {
    if (!openId) return;
    const sec = L().sections[openId], c = L().comps[openId];
    $('#win-title').textContent = `C:\\MAINBOARD\\${c.label}\\${sec.file} — ${c.name}`;
    $('#win-body').innerHTML = sec.html;
    $('#win-close').setAttribute('aria-label', L().ui.close);
  }
  function closeWin() {
    if (backdrop.hidden) return;
    clearTimeout(typeTimer);
    backdrop.hidden = true; openId = null; state.ui = 'board';
    FX.sfx('close');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    if (state.infected.size === COMPS.length && !state.completeShown) {
      state.completeShown = true; store.set('vx_complete', true);
      setTimeout(compromise, 350);
    }
  }

  /* ---------- Séquence finale : SYSTEM COMPROMISED ---------- */
  const pwned = $('#pwned');
  function compromise() {
    state.ui = 'pwned';
    hideBubble();
    document.body.classList.add('meltdown');
    FX.sfx('pwned');
    // toutes les pistes passent au rouge une par une
    COMPS.forEach((c, i) => setTimeout(() => {
      const [bx, by, bw, bh] = c.box;
      FX.burst(gTrail, bx + bw / 2, by + bh / 2, ['#ff2e63', '#ffffff'], 10);
    }, i * 90));
    setTimeout(() => {
      document.body.classList.remove('meltdown');
      updateHud();
      pwned.hidden = false;
      $('#pwned-contact').focus();
    }, 1300);
  }
  function closePwned(then) {
    pwned.hidden = true; state.ui = 'board';
    if (then) then();
  }
  $('#pwned-continue').addEventListener('click', () => closePwned(() => say(L().ui.allDone)));
  $('#pwned-contact').addEventListener('click', () => closePwned(() => goTo('io')));
  $('#pwned-reset').addEventListener('click', () => closePwned(() => $('#btn-reset').click()));
  $('#win-close').addEventListener('click', closeWin);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeWin(); });

  /* ---------- HUD, tooltip, toast ---------- */
  function updateHud() {
    const n = state.infected.size;
    $('#inf-count').textContent = `${n}/${COMPS.length}`;
    $('#inf-bar').innerHTML = COMPS.map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
    COMPS.forEach((c) => {
      const on = state.infected.has(c.id);
      compEls[c.id].classList.toggle('infected', on);
      spurEls[c.id].classList.toggle('inf', on);
    });
    ledInf.setAttribute('class', n ? 'led led-inf on' : 'led led-inf');
    const pw = n === COMPS.length && state.completeShown;
    document.body.classList.toggle('pwned-mode', pw);
    setPcbCorrupted(pw);
    avRefresh();
  }
  function applyLang() {
    const l = L();
    document.documentElement.lang = state.lang;
    $('#inf-label').textContent = l.ui.infected;
    $('#btn-lang').textContent = state.lang === 'fr' ? 'EN' : 'FR';
    $('#btn-reset').textContent = l.ui.reset;
    $('#btn-classic').textContent = $('#classic').hidden ? l.ui.classic : l.ui.board;
    $('#hint').textContent = l.ui.hint;
    $('#pwned-sub').textContent = l.ui.pwnedSub;
    $('#pwned-contact').textContent = l.ui.pwnedContact;
    $('#pwned-continue').textContent = l.ui.pwnedContinue;
    $('#pwned-reset').textContent = l.ui.pwnedReset;
    const snd = $('#btn-sound');
    snd.textContent = FX.enabled ? '♪ ON' : '♪ OFF';
    snd.setAttribute('aria-pressed', FX.enabled);
    COMPS.forEach((c) => {
      padLabels[c.id].textContent = noAccents(l.comps[c.id].tag);
      compEls[c.id].setAttribute('aria-label', `${l.comps[c.id].label} — ${l.comps[c.id].name}`);
    });
    renderWin();
    if (!$('#classic').hidden) renderClassic();
  }

  const tip = $('#tip'), wrap = $('#board-wrap');
  function showTip(id, atComp) {
    const c = L().comps[id];
    tip.innerHTML = `${c.label} <b>→</b> ${c.name}${state.infected.has(id) ? ' <b>[INFECTED]</b>' : ''}`;
    tip.hidden = false;
    if (atComp) {
      const [x, y, w] = COMP[id].box, r = wrap.getBoundingClientRect(), s = r.width / 320;
      tip.style.left = (x + w / 2) * s + 'px'; tip.style.top = y * s + 'px';
    }
  }
  function moveTip(e) {
    const r = wrap.getBoundingClientRect();
    tip.style.left = e.clientX - r.left + 'px'; tip.style.top = e.clientY - r.top - 6 + 'px';
  }
  function hideTip() { tip.hidden = true; }

  let hereShown = false;
  function showHere() { hereShown = true; $('#hint').textContent = L().ui.hereHint; $('#hint').style.color = 'var(--neon)'; }
  function hideHere() { if (!hereShown) return; hereShown = false; $('#hint').textContent = L().ui.hint; $('#hint').style.color = ''; }

  let toastTimer;
  function toast(msg, ms = 3000) {
    const t = $('#toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), ms);
  }

  /* ---------- Mode classique ---------- */
  function renderClassic() {
    const l = L();
    $('#classic-inner').innerHTML = ORDER.map((id) =>
      `<section><header>${l.comps[id].label} // ${l.comps[id].name}</header><div class="win-body">${l.sections[id].html}</div></section>`
    ).join('');
  }
  $('#btn-classic').addEventListener('click', () => {
    const cl = $('#classic');
    if (cl.hidden) { renderClassic(); cl.hidden = false; state.ui = 'classic'; cl.scrollTop = 0; }
    else { cl.hidden = true; state.ui = 'board'; }
    applyLang();
  });
  $('#btn-lang').addEventListener('click', () => {
    state.lang = state.lang === 'fr' ? 'en' : 'fr';
    store.set('vx_lang', state.lang);
    applyLang();
  });
  $('#btn-sound').addEventListener('click', () => {
    FX.setEnabled(!FX.enabled);
    applyLang();
    FX.sfx('open');
  });
  $('#btn-reset').addEventListener('click', () => {
    hideBubble();
    state.infected.clear(); store.set('vx_infected', []);
    state.completeShown = false; store.set('vx_complete', false);
    state.moving = false; state.pending = null; state.target = null;
    state.node = 'io'; state.pos = [...NODES.io]; state.facing = 1;
    if (av.scanning) compEls[av.scanning].classList.remove('scanning');
    Object.assign(av, { node: 'b288', pos: [...NODES.b288], path: null, wait: 1, scanning: null, cooldown: 0, god: false });
    gVirus.classList.remove('god', 'stunned');
    state.stunUntil = 0;
    clearTrail(true); hideHere(); updateHud(); renderVirus();
    if (!$('#classic').hidden) $('#btn-classic').click();
  });

  /* ---------- Clavier global ---------- */
  document.addEventListener('keydown', (e) => {
    if (state.ui === 'boot') return;
    if (e.key === 'Escape') {
      if (state.ui === 'win') closeWin();
      else if (state.ui === 'classic') $('#btn-classic').click();
      else if (state.ui === 'pwned') $('#pwned-continue').click();
      return;
    }
    if (state.ui !== 'board') return;
    if (e.target.closest && e.target.closest('button, a')) return;
    const dir = DIRS[e.key] || DIRS[e.key.toLowerCase()];
    if (dir) {
      e.preventDefault();
      // le clavier pilote le virus : on retire le focus d'un composant cliqué avant
      if (document.activeElement && document.activeElement.classList && document.activeElement.classList.contains('comp')) document.activeElement.blur();
      keyMove(dir); return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && COMP[state.node] && !state.moving) { e.preventDefault(); infect(state.node); }
  });

  /* =========================================================
     BOOT
     ========================================================= */
  function boot() {
    const bootEl = $('#boot'), log = $('#boot-log');
    if (sessionStorage.getItem('vx_booted')) { bootEl.hidden = true; state.ui = 'board'; return; }
    const lines = L().ui.boot;
    let i = 0, done = false, timer;
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const fmt = (s) => s.startsWith('[!]') ? `<span class="warn">${esc(s)}</span>` : esc(s).replace(/OK$/, '<span class="ok">OK</span>');
    const finish = () => {
      if (done) return; done = true; clearTimeout(timer);
      sessionStorage.setItem('vx_booted', '1');
      bootEl.hidden = true;
      document.removeEventListener('keydown', onKey, true);
      setTimeout(() => { state.ui = 'board'; }, 50);
      FX.sfx('boot');
      wrap.classList.add('poweron');
      setTimeout(() => wrap.classList.remove('poweron'), 900);
      setTimeout(() => { if (state.ui === 'board' && !state.moving) say(L().ui.hello); }, 1000);
    };
    const onKey = (e) => { e.preventDefault(); e.stopPropagation(); finish(); };
    const next = () => {
      if (i < lines.length) {
        log.innerHTML += fmt(lines[i]) + '\n'; i++;
        timer = setTimeout(next, lines[i - 1].startsWith('[!]') ? 420 : 160 + Math.random() * 140);
      } else {
        log.innerHTML += `<span class="blink">${esc(L().ui.pressKey)}</span>`;
      }
    };
    bootEl.addEventListener('click', finish);
    document.addEventListener('keydown', onKey, true);
    next();
  }

  /* ---------- API pour le terminal et les easter eggs (js/term.js) ---------- */
  window.VX = {
    get lang() { return state.lang; },
    get ui() { return state.ui; },
    set ui(v) { state.ui = v; },
    get infected() { return [...state.infected]; },
    get node() { return state.node; },
    comps: COMPS.map((c) => c.id),
    L,
    goTo,
    say,
    toast,
    setLang(l) { if (window.CONTENT[l]) { state.lang = l; store.set('vx_lang', l); applyLang(); } },
    setSound(on) { FX.setEnabled(on); applyLang(); },
    reset() { $('#btn-reset').click(); },
    get avEnabled() { return av.enabled; },
    get god() { return av.god; },
    setAntivirus(on) { av.enabled = !!on; store.set('vx_av', av.enabled); avRefresh(); },
    godMode() {
      av.god = true; avRefresh();
      gVirus.classList.add('god');
      FX.sfx('pwned');
      toast(L().ui.god, 4000);
    },
    shake() { document.body.classList.add('flash'); setTimeout(() => document.body.classList.remove('flash'), 400); }
  };

  /* ---------- Init ---------- */
  updateHud();
  applyLang();
  renderVirus();
  requestAnimationFrame(animLoop);
  boot();
})();
