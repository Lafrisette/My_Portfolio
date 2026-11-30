/* =========================================================
   VIRUS.EXE v4 — moteur : topologie réseau SVG, virus, IDS
   Repère : viewBox 320 x 200, 1 unité = 1 pixel « logique »
   Les écrans de chaque équipement sont dans js/screens.js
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
  // la police pixel dessine mal les majuscules accentuées sur le schéma
  const noAccents = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
  const R = (p, x, y, w, h, fill, extra = {}) => el('rect', { x, y, width: w, height: h, fill, ...extra }, p);
  const T = (p, x, y, txt, size, cls, extra = {}) => {
    const t = el('text', { x, y, 'font-size': size, class: cls, ...extra }, p);
    t.textContent = txt;
    return t;
  };

  /* ---------- Palette ---------- */
  const C = {
    bg: '#070d14', grid: '#0f1b28', cable: '#4d6a8a', dev: '#1b2532', devEdge: '#3a4b60',
    dark: '#0a0f16', screen: '#0b2a4a', metal: '#8a97a6', metal2: '#c3ccd6', white: '#e8eef5',
    neon: '#39ff14', amber: '#ffb000', red: '#ff2e63', cyan: '#00e5ff', wifi: '#ffd23d'
  };
  /* ---------- Disposition : paysage (PC) ou verticale (téléphone) ----------
     Les équipements sont dessinés avec les coordonnées « paysage », puis
     décalés en bloc (OFF) pour la version verticale. Le moteur est le même. */
  const PORTRAIT = window.innerWidth <= 700 && window.innerHeight > window.innerWidth;
  const TOUCH = window.matchMedia('(pointer: coarse)').matches;
  const VB = PORTRAIT ? [200, 408] : [320, 200];  // taille du repère SVG
  const FS = PORTRAIT ? 1.5 : 1;                  // textes plus gros sur téléphone
  const VS = PORTRAIT ? 1.4 : 1;                  // virus et IDS un peu plus gros
  svg.setAttribute('viewBox', `0 0 ${VB[0]} ${VB[1]}`);
  // décalage de chaque bloc d'équipements en mode vertical
  const OFF = PORTRAIT ? { v10: [42, 28], v20: [-60, 116], v30: [-162, 204], dmz: [-82, 42], sw: [0, 28] } : {};
  const GROUP = {
    asw10: 'v10', jpc: 'v10', jtel: 'v10', pc: 'v10', tel: 'v10', prn: 'v10',
    asw20: 'v20', jsrv: 'v20', jnas: 'v20', srv: 'v20', nas: 'v20',
    asw30: 'v30', ap: 'v30', console: 'v30', web: 'dmz', sw: 'sw'
  };
  const off = (id) => OFF[GROUP[id]] || [0, 0];

  const ZONES = PORTRAIT ? [
    { x: 164, y: 47,  w: 34,  h: 56, color: '#ffb000', name: 'DMZ',               net: '', fs: 2 },
    { x: 4,   y: 134, w: 186, h: 90, color: '#4aa8ff', name: 'VLAN 10 · USERS',   net: '10.0.10.0/24' },
    { x: 4,   y: 226, w: 186, h: 86, color: '#b36bff', name: 'VLAN 20 · SERVERS', net: '10.0.20.0/24' },
    { x: 4,   y: 314, w: 186, h: 90, color: '#ffd23d', name: 'VLAN 30 · WIFI',    net: '10.0.30.0/24' }
  ] : [
    { x: 212, y: 4,   w: 104, h: 52, color: '#ffb000', name: 'DMZ',               net: '172.16.0.0/24' },
    { x: 4,   y: 110, w: 106, h: 86, color: '#4aa8ff', name: 'VLAN 10 · USERS',   net: '10.0.10.0/24' },
    { x: 114, y: 110, w: 94,  h: 86, color: '#b36bff', name: 'VLAN 20 · SERVERS', net: '10.0.20.0/24' },
    { x: 212, y: 110, w: 104, h: 86, color: '#ffd23d', name: 'VLAN 30 · WIFI',    net: '10.0.30.0/24' }
  ];

  /* ---------- Graphe des câbles (noeuds + arêtes) ---------- */
  const NODES_L = {
    inet: [50, 30], rtr: [88, 30], fw: [160, 30], web: [262, 30],
    sw: [160, 84], j10: [58, 84], j30: [262, 84],
    asw10: [58, 124], asw20: [160, 124], asw30: [262, 124],
    jpc: [26, 124], jtel: [90, 124], pc: [26, 160], tel: [90, 160], prn: [58, 177],
    jsrv: [136, 124], jnas: [184, 124], srv: [136, 160], nas: [184, 160],
    ap: [262, 141], console: [262, 165]
  };
  // câbles à l'intérieur des VLAN (identiques dans les deux dispositions)
  const EDGES_VLAN = [
    ['asw10', 'jpc'], ['jpc', 'pc'], ['asw10', 'jtel'], ['jtel', 'tel'], ['asw10', 'prn'],
    ['asw20', 'jsrv'], ['jsrv', 'srv'], ['asw20', 'jnas'], ['jnas', 'nas'],
    ['asw30', 'ap'], ['ap', 'console', 'wireless']
  ];
  let NODES, EDGES;
  if (!PORTRAIT) {
    NODES = NODES_L;
    EDGES = [
      ['inet', 'rtr'], ['rtr', 'fw'], ['fw', 'web'], ['fw', 'sw'],
      ['sw', 'j10'], ['sw', 'j30'], ['sw', 'asw20'], ['j10', 'asw10'], ['j30', 'asw30'],
      ...EDGES_VLAN
    ];
  } else {
    // version verticale : les VLAN sont empilés, desservis par un câble le long du bord droit
    NODES = {};
    for (const [k, [x, y]] of Object.entries(NODES_L)) {
      if (k === 'j10' || k === 'j30') continue;
      const [dx, dy] = off(k); NODES[k] = [x + dx, y + dy];
    }
    Object.assign(NODES, {
      jweb: [180, 30], jR0: [196, 112], jR10: [196, 140], j10: [100, 140],
      jR20: [196, 228], j20: [100, 228], jR30: [196, 316], j30: [100, 316]
    });
    EDGES = [
      ['inet', 'rtr'], ['rtr', 'fw'], ['fw', 'jweb'], ['jweb', 'web'], ['fw', 'sw'],
      ['sw', 'jR0'], ['jR0', 'jR10'], ['jR10', 'j10'], ['j10', 'asw10'],
      ['jR10', 'jR20'], ['jR20', 'j20'], ['j20', 'asw20'],
      ['jR20', 'jR30'], ['jR30', 'j30'], ['j30', 'asw30'],
      ...EDGES_VLAN
    ];
  }
  const ADJ = {};
  for (const [a, b] of EDGES) { (ADJ[a] ||= []).push(b); (ADJ[b] ||= []).push(a); }
  const START = 'inet';
  const LOCKED = 'srv'; // serveur bonus, verrouillé tant que le réseau n'est pas infecté

  /* ---------- Équipements cliquables ---------- */
  // box = zone cliquable ; lab = étiquette (partie du portfolio) près de l'équipement
  const COMPS_L = [
    { id: 'rtr',     box: [74, 18, 28, 20],   lab: [88, 45, 'middle'] },
    { id: 'fw',      box: [146, 18, 28, 24],  lab: [177, 46, 'start'] },
    { id: 'web',     box: [250, 12, 24, 38],  lab: [247, 47, 'end'] },
    { id: 'sw',      box: [132, 77, 56, 14],  lab: [160, 102, 'middle'] },
    { id: 'pc',      box: [12, 146, 28, 28],  lab: [26, 180, 'middle'] },
    { id: 'tel',     box: [80, 150, 20, 20],  lab: [90, 176, 'middle'] },
    { id: 'prn',     box: [46, 165, 24, 20],  lab: [58, 191, 'middle'] },
    { id: 'srv',     box: [124, 138, 24, 44], lab: [136, 188, 'middle'] },
    { id: 'nas',     box: [172, 146, 24, 28], lab: [184, 180, 'middle'] },
    { id: 'console', box: [234, 152, 60, 38], lab: [262, 194, 'middle'] }
  ];
  // étiquettes déplacées à la main en vertical (sinon elles chevauchent un câble)
  const LAB_P = { web: [180, 99, 'middle'], fw: [144, 46, 'end'] };
  const COMPS = COMPS_L.map((c) => {
    const [dx, dy] = off(c.id);
    return {
      id: c.id,
      box: [c.box[0] + dx, c.box[1] + dy, c.box[2], c.box[3]],
      lab: (PORTRAIT && LAB_P[c.id]) || [c.lab[0] + dx, c.lab[1] + dy, c.lab[2]]
    };
  });
  const COMP = Object.fromEntries(COMPS.map((c) => [c.id, c]));
  const SECTIONS = COMPS.map((c) => c.id).filter((id) => id !== LOCKED); // les 9 parties à infecter
  const ORDER = ['pc', 'nas', 'web', 'sw', 'rtr', 'fw', 'prn', 'console', 'tel'];

  /* ---------- État ---------- */
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } }
  };
  const defaultLang = (navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en';
  const savedInf = store.get('vx41_infected', []).filter((id) => SECTIONS.includes(id));
  const state = {
    lang: store.get('vx_lang', defaultLang),
    infected: new Set(savedInf),
    node: START, pos: [...NODES[START]], facing: 1,
    moving: false, path: [], i: 0, target: null, pending: null,
    frame: 0, ui: 'boot', completeShown: store.get('vx41_complete', false), stunUntil: 0
  };
  const L = () => window.CONTENT[state.lang];
  const unlocked = () => state.infected.size === SECTIONS.length;

  /* =========================================================
     DESSIN DU RÉSEAU
     ========================================================= */
  const defs = el('defs', {}, svg);
  const pat = el('pattern', { id: 'grid', width: 8, height: 8, patternUnits: 'userSpaceOnUse' }, defs);
  const patBg = R(pat, 0, 0, 8, 8, C.bg);
  const patDot = R(pat, 0, 0, 1, 1, C.grid);
  function setNetCorrupted(on) {
    patBg.setAttribute('fill', on ? '#14050a' : C.bg);
    patDot.setAttribute('fill', on ? '#3a0c16' : C.grid);
  }

  const gBoard = el('g', {}, svg);
  const gZones = el('g', {}, svg);
  const gCables = el('g', {}, svg);
  const gDecor = el('g', {}, svg);
  const gComps = el('g', {}, svg);
  const gLabels = el('g', {}, svg);
  const gTrail = el('g', {}, svg);
  const gVirus = el('g', { id: 'virus' }, svg);

  R(gBoard, 0, 0, VB[0], VB[1], 'url(#grid)');

  /* zones (DMZ + VLAN) */
  ZONES.forEach((z) => {
    const fz = z.fs || 2.4 * FS;
    R(gZones, z.x, z.y, z.w, z.h, z.color, { 'fill-opacity': .05, stroke: z.color, 'stroke-opacity': .55, 'stroke-width': .8, 'stroke-dasharray': '3 2' });
    T(gZones, z.x + 3, z.y + 2 + fz * 1.4, z.name, fz, 'silk zone', { fill: z.color });
    T(gZones, z.x + z.w - 3, z.y + z.h - 3, z.net, fz, 'silk zone', { fill: z.color, 'text-anchor': 'end' });
  });
  T(gZones, 6, 9, 'WAN', 2.4, 'silk zone', { fill: C.metal });

  /* câbles praticables (le lien Wi-Fi est en pointillés) */
  const edgeEls = EDGES.map(([a, b, kind]) => {
    const [x1, y1] = NODES[a], [x2, y2] = NODES[b];
    const attrs = kind === 'wireless'
      ? { stroke: C.wifi, 'stroke-width': 1, 'stroke-dasharray': '2 2', class: 'cable wireless' }
      : { stroke: C.cable, 'stroke-width': 2, 'stroke-linecap': 'square', class: 'cable' };
    return { a, b, el: el('line', { x1, y1, x2, y2, ...attrs }, gCables) };
  });
  Object.keys(NODES).filter((n) => n.startsWith('j')).forEach((n) => el('rect', { x: NODES[n][0] - 1, y: NODES[n][1] - 1, width: 2, height: 2, fill: C.metal }, gCables));

  /* paquets qui circulent sur les câbles */
  const pathOf = (nodes) => 'M' + nodes.map((n) => NODES[n].join(' ')).join(' L');
  [
    ['inet', 'srv', 5, C.neon],
    ['tel', 'inet', 6, C.red],
    ['console', 'web', 5.5, C.cyan],
    ['pc', 'nas', 5, '#fff4c2'],
    ['inet', 'web', 3.5, C.amber]
  ].forEach(([from, to, dur, color], k) => {
    const p = R(gCables, -1, -1, 2, 2, color, { opacity: .85 });
    el('animateMotion', { dur: `${dur}s`, begin: `${k * 0.9}s`, repeatCount: 'indefinite', path: pathOf(findPath(from, to)) }, p);
  });

  /* ---------- Équipements non cliquables : Internet, switchs d'accès, borne Wi-Fi ---------- */
  (() => {
    const g = el('g', {}, gDecor), c = '#cfd8e3';
    R(g, 16, 26, 30, 12, c); R(g, 12, 30, 38, 8, c); R(g, 20, 21, 12, 8, c); R(g, 29, 18, 10, 10, c); R(g, 37, 22, 9, 6, c);
    R(g, 12, 36, 38, 2, '#9fb0c4');
    T(g, 31, 34, 'INTERNET', 3, 'chiptxt', { fill: '#3a4b60', 'text-anchor': 'middle' });
  })();
  [['asw10', 'ASW-10'], ['asw20', 'ASW-20'], ['asw30', 'ASW-30']].forEach(([n, name]) => {
    const [x] = NODES_L[n], g = el('g', { transform: `translate(${off(n)})` }, gDecor);
    R(g, x - 11, 120, 22, 8, C.dev, { stroke: C.devEdge, 'stroke-width': .8 });
    for (let i = 0; i < 4; i++) { R(g, x - 8 + i * 4, 124, 3, 3, C.dark); R(g, x - 8 + i * 4, 122, 3, 1, C.neon, { class: `led ${i % 2 ? 'led-a' : 'led-c'}` }); }
    T(g, x + 13, 126, name, 2, 'silk', { 'text-anchor': 'start' });
  });
  (() => { // borne Wi-Fi
    const g = el('g', { transform: `translate(${off('ap')})` }, gDecor);
    R(g, 255, 133, 1, 5, C.metal); R(g, 268, 133, 1, 5, C.metal);
    R(g, 256, 137, 12, 2, C.white); R(g, 254, 139, 16, 5, C.white);
    R(g, 261, 141, 2, 1, C.cyan, { class: 'led led-c' });
    el('path', { d: 'M255 149 Q262 145 269 149', fill: 'none', stroke: C.wifi, 'stroke-width': .7, class: 'wave w1' }, g);
    T(g, 272, 143, 'AP-WIFI', 2, 'silk', { 'text-anchor': 'start' });
  })();

  /* ---------- Dessin des équipements cliquables ---------- */
  let ledInf = null;
  const DRAW = {
    rtr(g) {
      R(g, 79, 18, 1, 6, C.metal); R(g, 96, 18, 1, 6, C.metal);
      R(g, 74, 24, 28, 14, C.dev, { stroke: C.devEdge, 'stroke-width': 1 });
      for (let i = 0; i < 4; i++) { R(g, 77 + i * 6, 33, 4, 3, C.dark); R(g, 77 + i * 6, 31, 4, 1, C.neon, { class: `led ${i % 2 ? 'led-b' : 'led-a'}` }); }
      T(g, 88, 29.5, 'RTR-01', 2.4, 'chiptxt', { fill: C.white, 'text-anchor': 'middle' });
    },
    fw(g) {
      R(g, 146, 18, 28, 24, '#8a2c1a');
      for (let r = 0; r < 6; r++) {
        const y = 18 + r * 4;
        R(g, 146, y + 3, 28, 1, '#3a0f08');
        for (let x = 146 + (r % 2 ? 3 : 0); x < 174; x += 7) R(g, x, y, 1, 3, '#3a0f08');
        R(g, 146, y, 28, 1, '#a8402a', { opacity: .6 });
      }
      R(g, 151, 26, 18, 7, '#120606', { stroke: C.amber, 'stroke-width': .5 });
      T(g, 160, 31.2, 'FW-01', 2.4, 'chiptxt', { fill: C.amber, 'text-anchor': 'middle' });
    },
    web(g) {
      R(g, 250, 12, 24, 38, C.dev, { stroke: C.devEdge, 'stroke-width': 1 });
      for (let i = 0; i < 4; i++) {
        const y = 15 + i * 8;
        R(g, 253, y, 18, 6, '#111a24'); R(g, 255, y + 2, 8, 1, C.metal);
        R(g, 267, y + 2, 2, 2, C.neon, { class: `led ${['led-a', 'led-c', 'led-b', 'led-a'][i]}` });
      }
      T(g, 262, 48.5, 'WWW', 2.6, 'chiptxt', { fill: C.amber, 'text-anchor': 'middle' });
    },
    sw(g) {
      R(g, 132, 78, 56, 12, C.dev, { stroke: C.devEdge, 'stroke-width': 1 });
      for (let i = 0; i < 12; i++) {
        R(g, 135 + i * 4, 83, 3, 3, C.dark);
        R(g, 135 + i * 4, 81, 3, 1, i % 3 ? C.neon : C.amber, { class: `led ${['led-a', 'led-b', 'led-c'][i % 3]}` });
      }
      T(g, 160, 96, 'CORE-SW · L3', 2.4, 'silk', { 'text-anchor': 'middle' });
      ledInf = R(g, 184, 81, 2, 2, '#3a0a12', { id: 'led-inf' });
    },
    pc(g) {
      R(g, 12, 146, 28, 19, '#2a3442'); R(g, 14, 148, 24, 15, C.screen, { class: 'scr' });
      T(g, 16, 152.5, '>_', 3, 'chiptxt', { fill: C.neon });
      R(g, 16, 155, 14, 1, C.neon, { opacity: .55 }); R(g, 16, 158, 10, 1, C.neon, { opacity: .55 }); R(g, 16, 161, 17, 1, C.neon, { opacity: .35 });
      R(g, 24, 165, 4, 3, '#2a3442'); R(g, 20, 168, 12, 1, '#2a3442');
      R(g, 14, 170, 24, 4, '#2a3442');
      for (let i = 0; i < 8; i++) R(g, 15 + i * 3, 171, 2, 2, '#4a5668');
    },
    tel(g) {
      R(g, 80, 156, 20, 14, '#2a3442');
      R(g, 80, 150, 6, 20, '#151c26'); R(g, 81, 151, 4, 2, '#3a4b60'); R(g, 81, 167, 4, 2, '#3a4b60');
      R(g, 88, 158, 10, 5, '#7fd6ff', { class: 'scr' });
      for (let k = 0; k < 6; k++) R(g, 88 + (k % 3) * 4, 165 + Math.floor(k / 3) * 2, 2, 1, C.metal2);
      R(g, 96, 152, 2, 2, C.neon, { class: 'led led-b' });
    },
    prn(g) {
      R(g, 51, 165, 14, 5, '#ffffff');
      R(g, 48, 168, 20, 3, C.metal);
      R(g, 46, 170, 24, 12, C.metal2);
      R(g, 50, 176, 16, 2, '#2a3442');
      R(g, 51, 178, 14, 6, '#ffffff'); R(g, 53, 180, 8, 1, '#9aa4ad'); R(g, 53, 182, 6, 1, '#9aa4ad');
      R(g, 64, 172, 2, 1, C.neon, { class: 'led led-a' });
    },
    srv(g) {
      R(g, 124, 138, 24, 44, '#11171f', { stroke: C.devEdge, 'stroke-width': 1 });
      for (let i = 0; i < 5; i++) {
        const y = 141 + i * 8;
        R(g, 127, y, 18, 6, '#2a3442'); R(g, 129, y + 2, 8, 2, C.dark);
        R(g, 140, y + 2, 2, 1, C.neon, { class: `led ${['led-a', 'led-b', 'led-c'][i % 3]}` }); R(g, 143, y + 2, 1, 1, C.amber);
      }
      // cadenas (s'ouvre quand le réseau est entièrement infecté)
      const lk = el('g', { class: 'padlock' }, g);
      el('path', { d: 'M132 156 V152 Q132 148 136 148 Q140 148 140 152 V156', fill: 'none', stroke: C.amber, 'stroke-width': 1.4, class: 'shackle' }, lk);
      R(lk, 130, 155, 12, 10, C.amber, { class: 'lbody' });
      R(lk, 135, 158, 2, 4, '#3a2600');
    },
    nas(g) {
      R(g, 172, 146, 24, 28, C.dev, { stroke: C.devEdge, 'stroke-width': 1 });
      for (let i = 0; i < 4; i++) { R(g, 175 + i * 5, 149, 4, 17, C.dark); R(g, 176 + i * 5, 151, 2, 1, C.neon, { class: `led ${i % 2 ? 'led-a' : 'led-b'}` }); }
      T(g, 184, 171.5, 'NAS', 2.6, 'chiptxt', { fill: C.white, 'text-anchor': 'middle' });
    },
    console(g) {
      // TV
      R(g, 246, 154, 32, 22, '#151c26', { stroke: C.devEdge, 'stroke-width': .8 });
      R(g, 248, 156, 28, 17, '#05080c', { class: 'tvscr' });
      R(g, 248, 170, 28, 3, '#1f8a0b', { class: 'tvgame' }); R(g, 254, 166, 3, 4, C.red, { class: 'tvgame' }); R(g, 266, 163, 4, 1, C.amber, { class: 'tvgame' });
      R(g, 259, 176, 6, 3, '#2a3442'); R(g, 255, 179, 14, 1, '#2a3442');
      // console de salon
      R(g, 236, 180, 18, 7, C.white); R(g, 236, 183, 18, 1, C.metal2); R(g, 251, 181, 1, 1, C.neon, { class: 'led led-a' });
      // manette
      R(g, 274, 182, 12, 5, '#3a4b60'); R(g, 272, 184, 3, 4, '#3a4b60'); R(g, 285, 184, 3, 4, '#3a4b60');
      R(g, 276, 184, 3, 1, C.dark); R(g, 277, 183, 1, 3, C.dark); R(g, 282, 183, 1, 1, C.red); R(g, 283, 185, 1, 1, C.neon);
    }
  };

  const compEls = {};
  const tagLabels = {};
  COMPS.forEach((c) => {
    const g = el('g', { class: 'comp' + (c.id === LOCKED ? ' locked' : ''), tabindex: 0, role: 'button', 'data-id': c.id }, gComps);
    const [x, y, w, h] = c.box;
    // dessin en coordonnées « paysage », décalé en bloc en mode vertical
    DRAW[c.id](el('g', { transform: `translate(${off(c.id)})` }, g));
    R(g, x - 2, y - 2, w + 4, h + 4, 'none', { class: 'hl', stroke: C.neon, 'stroke-width': 1, 'stroke-dasharray': '2 1' });
    R(g, x, y, w, h, C.red, { class: 'infect', 'fill-opacity': .25, stroke: C.red, 'stroke-width': 1 });
    R(g, x, y, w, h, 'transparent'); // zone de clic
    compEls[c.id] = g;
    const [lx, ly, anchor] = c.lab;
    tagLabels[c.id] = T(gLabels, lx, ly, '', 3 * FS, 'silk tag', { 'text-anchor': anchor });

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
    const t = state.facing < 0
      ? `translate(${x + 6 * VS},${y - 7 * VS + bob}) scale(${-VS},${VS})`
      : `translate(${x - 6 * VS},${y - 7 * VS + bob}) scale(${VS})`;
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
     L'IDS — patrouille sur les câbles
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
  const AV_HOME = 'asw20';
  const av = {
    enabled: store.get('vx_av', true), on: false, god: false, pwned: false,
    node: AV_HOME, pos: [...NODES[AV_HOME]], path: null, i: 0, wait: 1, frame: 0, cooldown: 0, scanning: null
  };
  function renderAV() {
    const x = Math.round(av.pos[0]) - 5 * VS, y = Math.round(av.pos[1]) - 7 * VS;
    avInner.setAttribute('transform', `translate(${x},${y}) scale(${VS})`);
    avFrameEls.forEach((f, i) => f.setAttribute('visibility', i === av.frame % 2 ? 'visible' : 'hidden'));
  }
  function avVisible() { return av.enabled && av.on && !av.god; }
  function avRefresh() {
    const shouldBeOn = state.infected.size >= 2;
    const appearing = shouldBeOn && !av.on;
    av.on = shouldBeOn;
    av.pwned = unlocked();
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
        const pool = Object.keys(NODES).filter((n) => n !== av.node && n !== START);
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
    if (!av.pwned && now > av.cooldown && Math.hypot(av.pos[0] - state.pos[0], av.pos[1] - state.pos[1]) < 8 * VS) {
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
  const BF = 3 * FS; // taille du texte de la bulle
  const bubText = T(gBubble, 0, 0, '', BF, 'chiptxt', { fill: C.neon });
  let bubTimer = null, lastSay = 0, lastActivity = performance.now();
  function say(text, ms = 3600) {
    text = noAccents(text);
    const w = text.length * BF + 6, h = Math.round(9 * FS);
    const vx = Math.round(state.pos[0]), vy = Math.round(state.pos[1]);
    const x = Math.max(2, Math.min(VB[0] - 2 - w, vx - Math.round(w / 2)));
    let y = vy - Math.round(8 * VS) - h - 4, below = false;
    if (y < 2) { y = vy + Math.round(8 * VS) + 2; below = true; }
    bubRect.setAttribute('x', x); bubRect.setAttribute('y', y); bubRect.setAttribute('width', w); bubRect.setAttribute('height', h);
    bubTail.setAttribute('d', below ? `M${vx - 2} ${y} L${vx} ${y - 3} L${vx + 2} ${y}` : `M${vx - 2} ${y + h} L${vx} ${y + h + 3} L${vx + 2} ${y + h}`);
    bubText.setAttribute('x', x + 3); bubText.setAttribute('y', y + h * 0.69);
    bubText.textContent = '';
    gBubble.setAttribute('visibility', 'visible');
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
    const left = SECTIONS.filter((id) => !state.infected.has(id));
    let msg;
    if (!left.length) msg = ui.allDone;
    else if (Math.random() < 0.5) msg = ui.suggest.replace('{c}', L().comps[left[Math.floor(Math.random() * left.length)]].label);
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
    // virus paralysé par l'IDS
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
     INFECTION + ÉCRANS
     ========================================================= */
  function infect(id) {
    const g = compEls[id];
    hideHere(); hideBubble(); poke();
    // serveur bonus : refuse l'accès tant que tout n'est pas infecté
    if (id === LOCKED) {
      if (!unlocked()) {
        FX.sfx('deny');
        g.classList.remove('denied'); void g.getBBox(); g.classList.add('denied');
        say(L().ui.locked, 2200);
        return;
      }
      FX.sfx('pwned');
      setTimeout(() => openScreen(id), 200);
      return;
    }
    const first = !state.infected.has(id);
    state.infected.add(id);
    store.set('vx41_infected', [...state.infected]);
    g.classList.add('infected', 'glitching');
    document.body.classList.add('flash');
    FX.sfx('infect');
    const [bx, by, bw, bh] = COMP[id].box;
    FX.burst(gTrail, bx + bw / 2, by + bh / 2, first ? ['#ff2e63', '#39ff14', '#ffffff'] : ['#ff2e63']);
    setTimeout(() => { g.classList.remove('glitching'); document.body.classList.remove('flash'); }, 600);
    updateHud();
    setTimeout(() => openScreen(id), first ? 450 : 120);
  }

  // position à l'écran (en pixels) du centre d'un équipement : l'écran s'agrandit depuis là
  function screenOrigin(id) {
    const [x, y, w, h] = COMP[id].box;
    const pt = svg.createSVGPoint(); pt.x = x + w / 2; pt.y = y + h / 2;
    const p = pt.matrixTransform(svg.getScreenCTM());
    return { x: p.x, y: p.y };
  }
  let lastFocus = null;
  function openScreen(id) {
    state.ui = 'win';
    lastFocus = document.activeElement;
    hideTip();
    const c = L().comps[id];
    SCREENS.open(id, {
      L: L(),
      title: `\\\\LAN\\${c.label} — ${c.name}`,
      origin: screenOrigin(id),
      goTo: (to) => goTo(to),
      onClose: afterScreen
    });
  }
  function afterScreen() {
    state.ui = 'board';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    if (unlocked() && !state.completeShown) {
      state.completeShown = true; store.set('vx41_complete', true);
      setTimeout(compromise, 350);
    }
  }

  /* ---------- Séquence finale : NETWORK COMPROMISED ---------- */
  const pwned = $('#pwned');
  function compromise() {
    state.ui = 'pwned';
    hideBubble();
    document.body.classList.add('meltdown');
    FX.sfx('pwned');
    SECTIONS.forEach((id, i) => setTimeout(() => {
      const [bx, by, bw, bh] = COMP[id].box;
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
  $('#pwned-continue').addEventListener('click', () => closePwned(() => say(L().ui.unlocked)));
  $('#pwned-contact').addEventListener('click', () => closePwned(() => goTo('tel')));
  $('#pwned-reset').addEventListener('click', () => closePwned(() => $('#btn-reset').click()));

  /* ---------- HUD, tooltip, toast ---------- */
  function updateHud() {
    const n = state.infected.size;
    $('#inf-count').textContent = `${n}/${SECTIONS.length}`;
    $('#inf-bar').innerHTML = SECTIONS.map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
    SECTIONS.forEach((id) => compEls[id].classList.toggle('infected', state.infected.has(id)));
    // un câble devient rouge quand il touche un équipement infecté
    edgeEls.forEach((e) => e.el.classList.toggle('inf', state.infected.has(e.a) || state.infected.has(e.b)));
    ledInf.setAttribute('class', n ? 'led led-inf on' : 'led led-inf');
    compEls[LOCKED].classList.toggle('unlocked', unlocked());
    const pw = unlocked() && state.completeShown;
    document.body.classList.toggle('pwned-mode', pw);
    setNetCorrupted(pw);
    avRefresh();
    applyTags();
  }
  function applyTags() {
    const l = L();
    COMPS.forEach((c) => {
      const tag = c.id === LOCKED && unlocked() ? 'BONUS' : l.comps[c.id].tag;
      tagLabels[c.id].textContent = noAccents(tag);
      compEls[c.id].setAttribute('aria-label', `${l.comps[c.id].label} — ${l.comps[c.id].name}`);
    });
  }
  function applyLang() {
    const l = L();
    document.documentElement.lang = state.lang;
    $('#inf-label').textContent = l.ui.infected;
    $('#btn-lang').textContent = state.lang === 'fr' ? 'EN' : 'FR';
    $('#btn-reset').textContent = l.ui.reset;
    $('#btn-classic').textContent = $('#classic').hidden ? l.ui.classic : l.ui.board;
    $('#hint').textContent = hintText();
    $('#pwned-title').textContent = l.ui.pwnedTitle;
    $('#pwned-title').setAttribute('data-text', l.ui.pwnedTitle);
    $('#pwned-sub').textContent = l.ui.pwnedSub;
    $('#pwned-contact').textContent = l.ui.pwnedContact;
    $('#pwned-continue').textContent = l.ui.pwnedContinue;
    $('#pwned-reset').textContent = l.ui.pwnedReset;
    const snd = $('#btn-sound');
    snd.textContent = FX.enabled ? '♪ ON' : '♪ OFF';
    snd.setAttribute('aria-pressed', FX.enabled);
    applyTags();
    if (!$('#classic').hidden) renderClassic();
  }

  const tip = $('#tip'), wrap = $('#board-wrap');
  function showTip(id, atComp) {
    const c = L().comps[id];
    const flag = id === LOCKED ? (unlocked() ? ' <b>[OPEN]</b>' : ' <b>[LOCKED]</b>') : (state.infected.has(id) ? ' <b>[INFECTED]</b>' : '');
    tip.innerHTML = `${c.label} <b>→</b> ${c.name}${flag}`;
    tip.hidden = false;
    if (atComp) {
      const [x, y, w] = COMP[id].box, r = wrap.getBoundingClientRect(), s = r.width / VB[0];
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
  function hideHere() { if (!hereShown) return; hereShown = false; $('#hint').textContent = hintText(); $('#hint').style.color = ''; }
  // texte d'aide adapté : clavier sur PC, doigt sur téléphone
  function hintText() { return TOUCH ? L().ui.hintTouch : L().ui.hint; }

  let toastTimer;
  function toast(msg, ms = 3000) {
    const t = $('#toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), ms);
  }

  /* ---------- Mode classique ---------- */
  function renderClassic() {
    const l = L();
    const back = `<div class="classic-back"><button type="button" class="btn">${l.ui.back}</button></div>`;
    $('#classic-inner').innerHTML = back + ORDER.map((id) =>
      `<section><header>${l.comps[id].label} // ${l.comps[id].name}</header><div class="win-body">${SCREENS.classic(id, l)}</div></section>`
    ).join('') + back;
    document.querySelectorAll('.classic-back button').forEach((b) => b.addEventListener('click', () => $('#btn-classic').click()));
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
    state.infected.clear(); store.set('vx41_infected', []);
    state.completeShown = false; store.set('vx41_complete', false);
    state.moving = false; state.pending = null; state.target = null;
    state.node = START; state.pos = [...NODES[START]]; state.facing = 1;
    if (av.scanning) compEls[av.scanning].classList.remove('scanning');
    Object.assign(av, { node: AV_HOME, pos: [...NODES[AV_HOME]], path: null, wait: 1, scanning: null, cooldown: 0, god: false });
    gVirus.classList.remove('god', 'stunned');
    state.stunUntil = 0;
    clearTrail(true); hideHere(); updateHud(); renderVirus();
    if (!$('#classic').hidden) $('#btn-classic').click();
  });

  /* ---------- Clavier global ---------- */
  document.addEventListener('keydown', (e) => {
    if (state.ui === 'boot') return;
    if (e.key === 'Escape') {
      if (state.ui === 'classic') $('#btn-classic').click();
      else if (state.ui === 'pwned') $('#pwned-continue').click();
      return;
    }
    if (state.ui !== 'board') return;
    if (e.target.closest && e.target.closest('button, a')) return;
    const dir = DIRS[e.key] || DIRS[e.key.toLowerCase()];
    if (dir) {
      e.preventDefault();
      // le clavier pilote le virus : on retire le focus d'un équipement cliqué avant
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
    get unlocked() { return unlocked(); },
    comps: SECTIONS,
    locked: LOCKED,
    start: START,
    route: (to) => findPath(START, to),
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

  /* ---------- Taille de la carte + rotation du téléphone ---------- */
  wrap.style.aspectRatio = `${VB[0]} / ${VB[1]}`;
  if (PORTRAIT) {
    document.body.classList.add('portrait');
    wrap.style.width = `min(98vw, calc((100dvh - 150px) * ${VB[0] / VB[1]}))`;
  }
  // si on tourne le téléphone, on recharge pour changer de disposition (la progression est gardée)
  window.addEventListener('orientationchange', () => setTimeout(() => {
    const p = window.innerWidth <= 700 && window.innerHeight > window.innerWidth;
    if (p !== PORTRAIT) location.reload();
  }, 300));

  /* ---------- Init ---------- */
  updateHud();
  applyLang();
  renderVirus();
  requestAnimationFrame(animLoop);
  boot();
})();
