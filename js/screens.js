/* =========================================================
   VIRUS.EXE v4 — les « écrans » de chaque équipement
   Quand le virus infecte un équipement, son écran s'allume
   et s'agrandit depuis l'équipement : bureau du PC, TV de la
   console, écran du téléphone, table du pare-feu…
   API : SCREENS.open(id, ctx) · SCREENS.close() · SCREENS.classic(id, L)
   ========================================================= */
window.SCREENS = (() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CV_URL = 'assets/CV_Timothee_Mendy.pdf';

  /* ---------- Sprites pixel (lignes de caractères → SVG) ---------- */
  function pix(rows, pal, size) {
    const w = rows[0].length, h = rows.length;
    let r = '';
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[ch]}"/>`; }));
    return `<svg class="pix" viewBox="0 0 ${w} ${h}" width="${size}" height="${size * h / w}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
  }
  const P = { y: '#ffb000', w: '#e8eef5', f: '#ffffff', k: '#111820', o: '#c3ccd6', r: '#ff2e63', g: '#39ff14', b: '#4aa8ff', p: '#b36bff', c: '#00e5ff' };
  const AVATAR = pix([
    '.....hhhhhh.....', '...hhhhhhhhhh...', '..hhhhhhhhhhhh..', '..hhhssssssshh..',
    '..hhsssssssssh..', '..hssesssesssh..', '..hssssssssssh..', '...sssssdssss...',
    '...ssssmmssss...', '....ssssssss....', '.....dssssd.....', '...cccccccccc...',
    '..cccctwwtcccc..', '.ccccctwwtccccc.', '.cccccccccccccc.', '.cccccccccccccc.'
  ], { h: '#2b1a10', s: '#f1c27d', d: '#d9a066', e: '#1a1a1a', m: '#a0522d', c: '#24303f', t: '#39ff14', w: '#e8eef5' }, 64);

  const ICONS = {
    doc: ['wwwww...', 'wkkkww..', 'wwwwwww.', 'wkkkkkw.', 'wwwwwww.', 'wkkkkkw.', 'wwwwwww.', '........'],
    exe: ['bbbbbbbb', 'bffffffb', 'bfkkkffb', 'bffffffb', 'bfkkfffb', 'bffffffb', 'bbbbbbbb', '........'],
    cfg: ['...o....', '.o.oo.o.', '..oooo..', 'ooo..ooo', 'ooo..ooo', '..oooo..', '.o.oo.o.', '...o....'],
    pin: ['..rrr...', '.rrrrr..', '.rrwrr..', '.rrrrr..', '..rrr...', '...r....', '...r....', '........'],
    pdf: ['rrrrr...', 'rwwwrr..', 'rrrrrrr.', 'rwwwwwr.', 'rrrrrrr.', 'rwwwwwr.', 'rrrrrrr.', '........'],
    bin: ['..oooo..', 'oooooooo', '.kkkkkk.', '.kokokk.', '.kokokk.', '.kokokk.', '.kkkkkk.', '........'],
    handball: ['..yyyy..', '.yywwyy.', 'yywwwwyy', 'ywwyywwy', 'ywwyywwy', 'yywwwwyy', '.yywwyy.', '..yyyy..'],
    vtt: ['........', '.....kk.', '...kkk..', '..k..k..', '.oo..oo.', 'o..oo..o', 'o..o...o', '.oo..oo.'],
    snow: ['...w....', '..www...', '.wwwww..', 'wwwwwww.', '........', '........', 'rrrrrrrr', '.rrrrrr.'],
    cs2: ['...g....', '...g....', '........', 'gg.r.gg.', '........', '...g....', '...g....', '........'],
    board: ['wwwwwww.', 'wkfffkw.', 'wfffffw.', 'wffkffw.', 'wfffffw.', 'wkfffkw.', 'wwwwwww.', '........'],
    travel: ['....b...', '....bb..', 'b...bbb.', 'bbbbbbbb', 'b...bbb.', '....bb..', '....b...', '........'],
    help: ['.rr.rr..', 'rrrrrrr.', 'rrrrrrr.', 'rrrrrrr.', '.rrrrr..', '..rrr...', '...r....', '........'],
    snake: ['........', '.ggggg..', '.g......', '.gggg...', '....g...', '.rggg..y', '........', '........']
  };
  // théière en pixel art (règle 418 du pare-feu) : bec à gauche, anse à droite
  const TEAPOT = pix([
    '......dd........', '....bbbbbb......', '...dddddddd.....', 'b..bbbbbbbbb.bb.',
    'bb.bwbbbbbbbb..b', '.bbbwbbbbbbbb..b', '..bbbbbbbbbbb.b.', '...bbbbbbbbbbb..',
    '....bbbbbbbbb...', '.....ddddddd....'
  ], { b: '#ffb000', d: '#b37a00', w: '#fff4c2' }, 80);
  const icon = (name, size = 32) => pix(ICONS[name], { ...P, k: name === 'vtt' ? '#c3ccd6' : P.k, o: name === 'vtt' ? '#8a97a6' : P.o, w: name === 'board' ? '#c3ccd6' : P.w }, size);

  /* ---------- Gestion de l'écran ouvert ---------- */
  const overlay = $('#screen'), frame = $('#screen-frame'), body = $('#screen-body'), title = $('#screen-title');
  let cur = null; // { id, ctx, onKey, cleanup[] }

  function open(id, ctx) {
    if (cur) close(true);
    const view = VIEWS[id];
    if (!view) return;
    cur = { id, ctx, onKey: null, cleanup: [] };
    frame.className = 'screen-frame sc-' + id;
    title.textContent = ctx.title;
    $('#screen-close').setAttribute('aria-label', ctx.L.ui.close);
    body.innerHTML = '';
    view(body, ctx.L, cur);
    overlay.hidden = false;
    // l'écran « sort » de l'équipement sur la carte
    const fr = frame.getBoundingClientRect();
    const dx = ctx.origin.x - (fr.left + fr.width / 2), dy = ctx.origin.y - (fr.top + fr.height / 2);
    if (frame.animate) frame.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(.04)`, filter: 'brightness(4)', opacity: .6 },
      { transform: 'translate(0,0) scale(1, .03)', filter: 'brightness(3)', opacity: 1, offset: .55 },
      { transform: 'none', filter: 'none', opacity: 1 }
    ], { duration: 460, easing: 'steps(9)' });
    FX.sfx('open');
    setTimeout(() => $('#screen-close').focus(), 50);
  }
  function close(silent) {
    if (!cur) return;
    const c = cur; cur = null;
    c.cleanup.forEach((fn) => fn());
    overlay.hidden = true;
    body.innerHTML = '';
    document.body.classList.remove('comic');
    if (!silent) { FX.sfx('close'); c.ctx.onClose && c.ctx.onClose(); }
  }
  const isOpen = () => !!cur;
  $('#screen-close').addEventListener('click', () => close());
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', (e) => {
    if (!cur) return;
    // la vue a la priorité (ex : Échap dans le Snake revient au menu au lieu de fermer la TV)
    if (cur.onKey && cur.onKey(e) !== false) { e.stopPropagation(); return; }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
  }, true);
  // ferme l'écran puis lance une action sur la carte (ex : aller au téléphone)
  const thenGo = (id) => { const ctx = cur && cur.ctx; close(); if (ctx) setTimeout(() => ctx.goTo(id), 250); };
  // effet machine à écrire
  function typeInto(el, text, speed = 22, done) {
    let i = 0;
    const t = setInterval(() => {
      el.textContent = text.slice(0, ++i);
      if (i % 2) FX.sfx('type');
      if (i >= text.length) { clearInterval(t); done && done(); }
    }, speed);
    cur && cur.cleanup.push(() => clearInterval(t));
  }
  const bars = (n, max = 5) => '■'.repeat(n) + `<i>${'■'.repeat(max - n)}</i>`;

  /* =========================================================
     SNAKE.EXE (easter egg de la console) : le virus mange des paquets
     ========================================================= */
  function makeSnake(el, T) {
    const cv = $('.sn-canvas', el), g = cv.getContext('2d');
    const msg = $('.sn-msg', el), scoreEl = $('.sn-score', el), bestEl = $('.sn-best', el);
    const COLS = 24, ROWS = 13;
    const scr = el.parentElement; // l'écran de la TV
    const cell = Math.max(8, Math.floor(Math.min((scr.clientWidth - 24) / COLS, (scr.clientHeight - 80) / ROWS)));
    cv.width = COLS * cell; cv.height = ROWS * cell;
    const rand = (n) => Math.floor(Math.random() * n);
    let best = 0;
    try { best = +localStorage.getItem('vx_snake_best') || 0; } catch { /* ignore */ }
    bestEl.textContent = best;
    let snake, dir, next, food, score, speed, timer = null, mode;

    function reset() {
      clearTimeout(timer);
      snake = [{ x: 8, y: 6 }, { x: 7, y: 6 }, { x: 6, y: 6 }];
      dir = next = { x: 1, y: 0 };
      score = 0; speed = 150; scoreEl.textContent = 0;
      placeFood(); mode = 'ready';
      msg.textContent = T.ready;
      draw();
    }
    function placeFood() {
      do { food = { x: rand(COLS), y: rand(ROWS) }; } while (snake.some((s) => s.x === food.x && s.y === food.y));
    }
    function tick() {
      dir = next;
      const h = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      const eats = h.x === food.x && h.y === food.y;
      const body = eats ? snake : snake.slice(0, -1); // la queue avance, sauf si on grandit
      if (h.x < 0 || h.y < 0 || h.x >= COLS || h.y >= ROWS || body.some((s) => s.x === h.x && s.y === h.y)) return over();
      snake.unshift(h);
      if (eats) {
        score++; scoreEl.textContent = score;
        FX.sfx('hover'); speed = Math.max(70, speed - 4);
        placeFood();
      } else snake.pop();
      draw();
      timer = setTimeout(tick, speed);
    }
    function over() {
      mode = 'over'; FX.sfx('alarm');
      const record = score > best;
      if (record) { best = score; bestEl.textContent = best; try { localStorage.setItem('vx_snake_best', best); } catch { /* ignore */ } }
      msg.innerHTML = `<b class="err">${esc(T.over)}</b> ${record ? `<span class="ok">${esc(T.newBest)}</span>` : ''}<br>${esc(T.again)}`;
      draw(true);
    }
    function draw(dead) {
      g.fillStyle = '#05080c'; g.fillRect(0, 0, cv.width, cv.height);
      g.fillStyle = '#0f1b28';
      for (let x = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) g.fillRect(x * cell + cell / 2, y * cell + cell / 2, 1, 1);
      // paquet de données
      g.fillStyle = '#39ff14'; g.fillRect(food.x * cell + 2, food.y * cell + 2, cell - 4, cell - 4);
      g.fillStyle = '#05080c'; g.fillRect(food.x * cell + cell / 2 - 1, food.y * cell + 3, 2, cell - 6);
      // le virus
      snake.forEach((s, i) => {
        g.fillStyle = dead ? '#5a1020' : i === 0 ? '#ff2e63' : (i % 2 ? '#b3002d' : '#d81b4d');
        g.fillRect(s.x * cell + 1, s.y * cell + 1, cell - 2, cell - 2);
      });
      const hd = snake[0], e = Math.max(2, Math.floor(cell / 5));
      const cx = hd.x * cell + cell / 2, cy = hd.y * cell + cell / 2;
      const ox = dir.y !== 0 ? cell / 4 : 0, oy = dir.x !== 0 ? cell / 4 : 0;
      g.fillStyle = '#fff';
      g.fillRect(cx - ox + dir.x * cell / 6 - e / 2, cy - oy + dir.y * cell / 6 - e / 2, e, e);
      g.fillRect(cx + ox + dir.x * cell / 6 - e / 2, cy + oy + dir.y * cell / 6 - e / 2, e, e);
    }
    const DIRS = {
      ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
      z: [0, -1], w: [0, -1], s: [0, 1], q: [-1, 0], a: [-1, 0], d: [1, 0]
    };
    function steer(dx, dy) {
      if (dx === -dir.x && dy === -dir.y) return; // pas de demi-tour sur soi-même
      next = { x: dx, y: dy };
      if (mode === 'ready') { mode = 'run'; msg.textContent = ''; tick(); }
    }
    function key(e) {
      if (mode === 'over' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); reset(); return; }
      const k = DIRS[e.key] || DIRS[e.key.toLowerCase()];
      if (!k || mode === 'over') return false;
      e.preventDefault(); steer(k[0], k[1]);
    }
    // mobile : glisser le doigt pour diriger, toucher pour rejouer
    let sx = 0, sy = 0;
    cv.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
    cv.addEventListener('pointerup', (e) => {
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (mode === 'over') { reset(); return; }
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 12) return;
      if (Math.abs(dx) > Math.abs(dy)) steer(Math.sign(dx), 0); else steer(0, Math.sign(dy));
    });
    // croix directionnelle à l'écran (téléphone) : rejoue aussi après un game over
    function press(dx, dy) { if (mode === 'over') reset(); else steer(dx, dy); }
    reset();
    return { key, press, stop: () => clearTimeout(timer) };
  }

  /* =========================================================
     LES VUES
     ========================================================= */
  const VIEWS = {

    /* ---------- PC : bureau T.OS ---------- */
    pc(root, L, c) {
      const d = L.whoami, F = d.files;
      const list = [['me', 'doc'], ['goal', 'exe'], ['qual', 'cfg'], ['loc', 'pin'], ['cv', 'pdf'], ['bin', 'bin']];
      root.innerHTML = `
        <div class="desk">
          <div class="desk-wall">${esc(d.os)}</div>
          <div class="desk-icons">${list.map(([k, ic]) => `<button class="dicon" data-f="${k}">${icon(ic, 30)}<span>${esc(F[k].icon)}</span></button>`).join('')}</div>
          <div class="desk-wins"></div>
          <div class="taskbar"><span class="start">◆ ${esc(d.start)}</span><div class="tasks"></div><span class="clock"></span></div>
        </div>`;
      const wins = $('.desk-wins', root), tasks = $('.tasks', root);
      let z = 10, n = 0;
      const content = {
        me: () => `<div class="me">${AVATAR}<div><h3>${esc(d.name)} <span class="dim">// ${esc(d.handle)}</span></h3><p>${esc(d.intro)}</p></div></div>`,
        goal: () => `<p class="ok">&gt; ${esc(d.goal)}</p><button class="btn" data-go="tel">${esc(d.goalBtn)}</button>`,
        qual: () => `<div class="tags">${d.qualities.map((q) => `<span>${esc(q)}</span>`).join('')}</div>`,
        loc: () => `<div class="minimap">${icon('pin', 22)}</div><p>${esc(d.location)}</p><p class="dim">45.90°N · 6.11°E</p>`,
        cv: () => `<p><a class="btn" href="${CV_URL}" target="_blank" rel="noopener">${esc(d.open)} ${esc(F.cv.title)}</a></p>`,
        bin: () => `<ul class="binlist">${d.bin.map((b) => `<li>${esc(b)}</li>`).join('')}</ul><p class="dim">${esc(d.binNote)}</p>`
      };
      function openFile(k) {
        const ex = $(`.dwin[data-f="${k}"]`, wins);
        if (ex) {
          ex.style.zIndex = ++z;
          if (window.innerWidth <= 700) { wins.prepend(ex); ex.scrollIntoView({ block: 'nearest' }); }
          return;
        }
        const w = document.createElement('div');
        w.className = 'dwin'; w.dataset.f = k; w.style.zIndex = ++z;
        // positions réparties sur le bureau pour que les fenêtres ne se cachent pas
        const SPOTS = [['17%', '4%'], ['50%', '52%'], ['22%', '46%'], ['52%', '8%'], ['30%', '24%'], ['44%', '30%']];
        [w.style.left, w.style.top] = SPOTS[n % SPOTS.length]; n++;
        w.innerHTML = `<div class="dwin-bar"><span>${esc(F[k].title)}</span><button aria-label="x">×</button></div><div class="dwin-body">${content[k]()}</div>`;
        // sur téléphone les fenêtres sont empilées : la nouvelle va en haut de la pile
        if (window.innerWidth <= 700) { wins.prepend(w); w.scrollIntoView({ block: 'nearest' }); } else wins.appendChild(w);
        const tb = document.createElement('button'); tb.textContent = F[k].title; tb.dataset.f = k; tasks.appendChild(tb);
        tb.addEventListener('click', () => { w.style.zIndex = ++z; });
        $('.dwin-bar button', w).addEventListener('click', () => { w.remove(); tb.remove(); FX.sfx('close'); });
        w.addEventListener('pointerdown', () => { w.style.zIndex = ++z; });
        const go = $('[data-go]', w); if (go) go.addEventListener('click', () => thenGo(go.dataset.go));
        // déplacement de la fenêtre par sa barre de titre
        const bar = $('.dwin-bar', w);
        bar.addEventListener('pointerdown', (e) => {
          if (e.target.tagName === 'BUTTON') return;
          const sx = e.clientX - w.offsetLeft, sy = e.clientY - w.offsetTop, area = wins.getBoundingClientRect();
          const move = (ev) => {
            w.style.left = Math.max(0, Math.min(area.width - 60, ev.clientX - sx)) + 'px';
            w.style.top = Math.max(0, Math.min(area.height - 30, ev.clientY - sy)) + 'px';
          };
          const up = () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); };
          document.addEventListener('pointermove', move); document.addEventListener('pointerup', up);
        });
        FX.sfx('open');
      }
      root.querySelectorAll('.dicon').forEach((b) => b.addEventListener('click', () => openFile(b.dataset.f)));
      const clock = $('.clock', root);
      const tick = () => { clock.textContent = new Date().toLocaleTimeString(L === window.CONTENT.fr ? 'fr-FR' : 'en-GB', { hour: '2-digit', minute: '2-digit' }); };
      tick(); const ti = setInterval(tick, 10000); c.cleanup.push(() => clearInterval(ti));
      setTimeout(() => { openFile('me'); setTimeout(() => openFile('goal'), 250); }, 300);
    },

    /* ---------- NAS : timeline du parcours ---------- */
    nas(root, L, c) {
      const d = L.timeline, items = d.items;
      let sel = items.length - 1 - (items[items.length - 1].kind === 'next' ? 1 : 0); // le dernier snapshot réel
      root.innerHTML = `
        <div class="nas">
          <div class="nas-head"><span>${esc(d.title)}</span><span class="used">${esc(d.used)} <span class="ubar"><i style="width:${(items.length - 1) / items.length * 100}%"></i></span> ${items.length - 1}/${items.length}</span></div>
          <div class="tl-track"><div class="tl-line"></div>${items.map((it, i) => `<button class="tl-node k-${it.kind}" data-i="${i}"><span class="dot"></span><span class="tl-date">${esc(it.date)}</span></button>`).join('')}</div>
          <div class="tl-card"></div>
          <p class="dim center">${esc(d.hint)}</p>
        </div>`;
      const card = $('.tl-card', root);
      function show(i) {
        sel = (i + items.length) % items.length;
        const it = items[sel];
        root.querySelectorAll('.tl-node').forEach((b, j) => b.classList.toggle('on', j === sel));
        // sur téléphone la frise défile : on garde le snapshot choisi visible
        setTimeout(() => {
          const on = root.querySelector('.tl-node.on'), track = root.querySelector('.tl-track');
          if (on && track) track.scrollLeft = on.offsetLeft - track.clientWidth / 2 + on.offsetWidth / 2;
        }, 60);
        card.className = 'tl-card k-' + it.kind;
        card.innerHTML = `<div class="tl-meta">snapshot #${sel + 1} · ${esc(it.date)}</div><h3>${esc(it.title)}</h3><p class="tl-place">${esc(it.place)}</p><p>${esc(it.text)}</p>`;
        FX.sfx('step');
      }
      root.querySelectorAll('.tl-node').forEach((b) => b.addEventListener('click', () => show(+b.dataset.i)));
      c.onKey = (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); show(sel + 1); }
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); show(sel - 1); }
        else return false;
      };
      show(sel);
    },

    /* ---------- Serveur web : navigateur rétro ---------- */
    web(root, L) {
      const d = L.projects;
      const cats = [...new Set(d.items.map((p) => p.cat))];
      root.innerHTML = `
        <div class="browser">
          <div class="b-bar"><span class="b-nav">◀ ▶ ⟳</span><span class="b-url">${esc(d.url)}</span></div>
          <div class="b-page">
            <h2>${esc(d.title)}</h2>
            <div class="b-filters"><button class="on" data-c="*">${esc(d.all)}</button>${cats.map((c) => `<button data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
            <div class="grid">${d.items.map((p) => `<article class="proj" data-c="${esc(p.cat)}"><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p><div class="tags">${p.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div></article>`).join('')}</div>
          </div>
        </div>`;
      root.querySelectorAll('.b-filters button').forEach((b) => b.addEventListener('click', () => {
        root.querySelectorAll('.b-filters button').forEach((x) => x.classList.toggle('on', x === b));
        root.querySelectorAll('.proj').forEach((p) => { p.hidden = b.dataset.c !== '*' && p.dataset.c !== b.dataset.c; });
        FX.sfx('step');
      }));
    },

    /* ---------- Switch : un port = un domaine de compétences ---------- */
    sw(root, L, c) {
      const d = L.skills, D = d.domains;
      let sel = 0;
      root.innerHTML = `
        <div class="swv">
          <div class="sw-face">
            <span class="sw-brand">CORE-SW · L3</span>
            <div class="sw-ports">${D.map((p, i) => `<button class="port" data-i="${i}" style="--c:${p.color}"><span class="led"></span><span class="jack"></span><span class="pl">${esc(p.port)}</span></button>`).join('')}</div>
            <div class="sw-up"><span></span><span></span></div>
          </div>
          <p class="dim center">${esc(d.hint)}</p>
          <div class="sw-out"><div class="sw-cmd">${esc(d.title)}</div><div class="sw-detail"></div></div>
        </div>`;
      const det = $('.sw-detail', root);
      function show(i) {
        sel = (i + D.length) % D.length;
        const p = D[sel];
        root.querySelectorAll('.port').forEach((b, j) => b.classList.toggle('on', j === sel));
        det.style.setProperty('--c', p.color);
        det.innerHTML = `<div class="sw-row"><b>${esc(p.port)}</b><span>${esc(p.name)}</span><span class="ok">${esc(d.linkUp)}</span><span class="dim">1000/full</span></div><ul class="list">${p.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
        FX.sfx('step');
      }
      root.querySelectorAll('.port').forEach((b) => {
        b.addEventListener('click', () => show(+b.dataset.i));
        b.addEventListener('mouseenter', () => show(+b.dataset.i));
      });
      c.onKey = (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); show(sel + 1); }
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); show(sel - 1); }
        else return false;
      };
      show(0);
    },

    /* ---------- Routeur : langues façon NAT ---------- */
    rtr(root, L, c) {
      const d = L.languages;
      root.innerHTML = `
        <div class="nat">
          <div class="nat-big"><span class="nat-in">${esc(d.items[0].word)}</span><span class="nat-arrow">⇄</span><span class="nat-out"></span></div>
          <div class="sw-cmd">${esc(d.title)}</div>
          <table class="tbl"><thead><tr>${d.cols.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
          <tbody>${d.items.map((it, i) => `<tr data-i="${i}"><td>${esc(d.items[0].word)}</td><td class="ok">${esc(it.word)}</td><td>${esc(it.lang)}</td><td><span class="lv">${bars(it.level)}</span> <span class="dim">${esc(it.tag)}</span></td></tr>`).join('')}</tbody></table>
          <p class="dim">${esc(d.note)}</p>
        </div>`;
      const out = $('.nat-out', root), rows = root.querySelectorAll('tbody tr');
      let i = 0;
      const next = () => {
        rows.forEach((r, j) => r.classList.toggle('on', j === i));
        typeInto(out, d.items[i].word, 60);
        i = (i + 1) % d.items.length;
      };
      next(); const t = setInterval(next, 2000); c.cleanup.push(() => clearInterval(t));
    },

    /* ---------- Pare-feu : règles + easter eggs ---------- */
    fw(root, L, c) {
      const d = L.firewall;
      root.innerHTML = `
        <div class="fwv">
          <div class="sw-cmd">${esc(d.title)}</div>
          <table class="tbl acl"><thead><tr>${d.cols.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
          <tbody>${d.rules.map((r, i) => `<tr class="egg ${r.hidden ? 'hid' : ''}" data-e="${r.egg}" tabindex="0"><td>${(i + 1) * 10}</td><td class="act a-${r.act.replace(/\W/g, '')}">${esc(r.act)}</td><td>${esc(r.src)}</td><td>${esc(r.dst)}</td><td class="dim">${esc(r.com)}</td></tr>`).join('')}</tbody></table>
          <p class="dim">${esc(d.hint)}</p>
          <div class="fw-bottom"><div class="fw-out"></div><div class="fw-fx"></div></div>
        </div>`;
      const out = $('.fw-out', root), fx = $('.fw-fx', root);
      const timers = []; c.cleanup.push(() => timers.forEach(clearTimeout));
      const later = (fn, ms) => timers.push(setTimeout(fn, ms));
      function print(lines, cls = '') {
        out.innerHTML = '';
        lines.forEach((l, i) => later(() => {
          const p = document.createElement('div'); p.className = 'tl ' + cls; p.textContent = l; out.appendChild(p); FX.sfx('type');
        }, i * 380));
      }
      const EGGS = {
        recruiter() {
          print(d.eggs.recruiter, 'ok');
          later(() => { fx.innerHTML = `<button class="btn">☎ ${esc(L.comps.tel.label)}</button>`; $('button', fx).addEventListener('click', () => thenGo('tel')); }, 800);
        },
        coffee() { print(d.eggs.coffee); fx.innerHTML = '<div class="cup"><div class="coffee"></div><div class="handle"></div><div class="steam">~ ~</div></div>'; },
        monday() {
          print(d.eggs.monday);
          fx.innerHTML = '<div class="lbar"><i></i></div><div class="lpct">0%</div>';
          const bar = $('i', fx), pct = $('.lpct', fx); let p = 0;
          const step = () => { p = Math.min(99, p + Math.ceil(Math.random() * 17)); bar.style.width = p + '%'; pct.textContent = p + '%'; if (p < 99) later(step, 220); };
          step();
        },
        comic() {
          print(d.eggs.comic, 'err');
          document.body.classList.add('comic');
          later(() => document.body.classList.remove('comic'), 3500);
        },
        cs2() { print(d.eggs.cs2, 'ok'); fx.innerHTML = icon('cs2', 64); },
        exam() { print(d.eggs.exam); fx.innerHTML = ''; },
        virus() {
          print(d.eggs.virus, 'err'); FX.sfx('alarm');
          frame.classList.remove('alert'); void frame.offsetWidth; frame.classList.add('alert');
          fx.innerHTML = '';
        },
        teapot() { print(d.eggs.teapot, 'warn'); fx.innerHTML = `<div class="teapot"><span class="steam">~ ~</span>${TEAPOT}<b>HTTP 418</b></div>`; },
        secret(row) {
          print(d.eggs.secret, 'warn');
          row.classList.remove('hid');
          row.cells[1].textContent = 'KONAMI'; row.cells[2].textContent = '↑↑↓↓←→←→'; row.cells[3].textContent = 'B A'; row.cells[4].textContent = 'god mode';
          fx.innerHTML = '';
        }
      };
      root.querySelectorAll('tr.egg').forEach((row) => {
        const run = () => {
          timers.forEach(clearTimeout); timers.length = 0;
          root.querySelectorAll('tr.egg').forEach((r) => r.classList.toggle('on', r === row));
          EGGS[row.dataset.e](row);
        };
        row.addEventListener('click', run);
        row.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); run(); } });
      });
    },

    /* ---------- Imprimante : le CV sort de l'imprimante ---------- */
    prn(root, L, c) {
      const d = L.cv, W = L.whoami;
      root.innerHTML = `
        <div class="prn">
          <div class="sw-cmd">$ ${esc(d.job)}</div>
          <div class="printer">
            <div class="paper-zone"><div class="paper">
              <h3>${esc(W.name)}</h3><p class="role">${esc(d.role)}</p>
              ${d.sections.map((s) => `<div class="psec"><b>${esc(s)}</b><i></i><i class="s"></i></div>`).join('')}
            </div></div>
            <div class="pr-body"><span class="pr-led"></span><span class="pr-slot"></span></div>
          </div>
          <p class="ok pr-done" hidden>${esc(d.done)}</p>
          <p class="pr-btns" hidden><a class="btn" href="${CV_URL}" download>${esc(d.download)}</a> <a class="btn" href="${CV_URL}" target="_blank" rel="noopener">${esc(d.open)}</a></p>
        </div>`;
      // bruit d'impression
      const t = setInterval(() => FX.sfx('type'), 90);
      const end = setTimeout(() => {
        clearInterval(t);
        $('.pr-done', root).hidden = false; $('.pr-btns', root).hidden = false; FX.sfx('boot');
      }, 1900);
      c.cleanup.push(() => { clearInterval(t); clearTimeout(end); });
    },

    /* ---------- Console : la TV s'allume, menu des hobbies ---------- */
    console(root, L, c) {
      const d = L.hobbies, H = d.items, COLS = 4;
      const N = H.length + 1; // + la cartouche secrète « ??? » (le Snake)
      let sel = 0, started = false, game = null;
      root.innerHTML = `
        <div class="tvset">
          <div class="tv"><div class="tv-screen">
            <div class="tv-start"><div class="tv-logo">VIRUS<span>.</span>GAMES</div><div class="blinker">${esc(d.press)}</div><div class="dim">${esc(d.pressHint)}</div></div>
            <div class="tv-menu" hidden>
              <div class="tv-title">${esc(d.select)}</div>
              <div class="carts">${H.map((h, i) => `<button class="cart" data-i="${i}">${icon(h.id, 28)}<span>${esc(h.title)}</span></button>`).join('')}<button class="cart cart-secret" data-i="${H.length}">${icon('snake', 28)}<span>${esc(d.secret.title)}</span></button></div>
              <div class="tv-detail"></div>
              <div class="dim tv-nav">${esc(d.nav)}</div>
            </div>
            <div class="snake" hidden>
              <div class="sn-hud"><span>${esc(d.snake.title)}</span><span>${esc(d.snake.score)} <b class="sn-score">0</b></span><span>${esc(d.snake.best)} <b class="sn-best">0</b></span></div>
              <canvas class="sn-canvas"></canvas>
              <div class="sn-msg"></div>
              <div class="dim sn-help">${esc(d.snake.help)}</div>
              <div class="sn-pad"><button type="button" data-d="up" aria-label="haut">▲</button><button type="button" data-d="left" aria-label="gauche">◀</button><button type="button" data-d="down" aria-label="bas">▼</button><button type="button" data-d="right" aria-label="droite">▶</button></div>
            </div>
          </div></div>
          <div class="tv-stand"></div>
          <div class="gamebox"><span class="gled"></span></div>
        </div>`;
      const startEl = $('.tv-start', root), menu = $('.tv-menu', root), det = $('.tv-detail', root), snakeEl = $('.snake', root);
      function start() {
        if (started) return; started = true;
        FX.sfx('boot');
        startEl.hidden = true; menu.hidden = false; show(0);
      }
      function show(i) {
        sel = (i + N) % N;
        root.querySelectorAll('.cart').forEach((b, j) => b.classList.toggle('on', j === sel));
        const h = sel < H.length ? H[sel] : d.secret;
        det.innerHTML = `<div class="stat">★ ${esc(h.stat)}</div><h3>${esc(h.title)}</h3><p>${esc(h.text)}</p>`;
        FX.sfx('hover');
      }
      startEl.addEventListener('click', start);
      root.querySelectorAll('.cart').forEach((b) => b.addEventListener('click', () => {
        if (+b.dataset.i === H.length && sel === H.length) openSnake(); else show(+b.dataset.i);
      }));

      /* ---------- Easter egg : SNAKE.EXE — le virus mange des paquets ---------- */
      function openSnake() {
        menu.hidden = true; snakeEl.hidden = false;
        FX.sfx('infect');
        game = makeSnake(snakeEl, d.snake);
        c.cleanup.push(() => game && game.stop());
      }
      function closeSnake() {
        if (game) game.stop();
        game = null; snakeEl.hidden = true; menu.hidden = false; show(H.length);
      }
      const PAD = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
      root.querySelectorAll('.sn-pad button').forEach((b) => b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (game) game.press(...PAD[b.dataset.d]);
      }));

      c.onKey = (e) => {
        if (game) { // en jeu : flèches, Entrée pour rejouer, Échap pour revenir au menu
          if (e.key === 'Escape') { e.preventDefault(); closeSnake(); return; }
          return game.key(e);
        }
        if (!started) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); start(); } else return false; return; }
        if ((e.key === 'Enter' || e.key === ' ') && sel === H.length) { e.preventDefault(); openSnake(); return; }
        const k = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: COLS, ArrowUp: -COLS }[e.key];
        if (k) { e.preventDefault(); show(sel + k); } else return false;
      };
    },

    /* ---------- Téléphone IP : contacts ---------- */
    tel(root, L, c) {
      const d = L.contact;
      const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
      root.innerHTML = `
        <div class="phone">
          <div class="handset"></div>
          <div class="ph-main">
            <div class="ph-screen">
              <div class="ph-top"><span>IP-PHONE · 10.0.10.60</span><span class="ph-sig">▂▄▆█</span></div>
              <div class="ph-title">${esc(d.title)}</div>
              <ul class="ph-list">${d.items.map((it) => `<li><a href="${esc(it.href)}" ${it.href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}><b>${esc(it.label)}</b><span>${esc(it.value)}</span></a></li>`).join('')}</ul>
              <div class="ph-status">${esc(d.location)}</div>
            </div>
            <div class="ph-keys">${keys.map((k) => `<button data-k="${k}">${k}</button>`).join('')}</div>
          </div>
        </div>`;
      const status = $('.ph-status', root);
      let dialed = '';
      root.querySelectorAll('.ph-keys button').forEach((b) => b.addEventListener('click', () => {
        FX.dtmf(b.dataset.k);
        dialed = (dialed + b.dataset.k).slice(-14);
        status.textContent = dialed;
      }));
      root.querySelectorAll('.ph-list a').forEach((a) => a.addEventListener('click', () => {
        status.textContent = `${d.calling} ${a.querySelector('b').textContent}`;
        [...'2026'].forEach((k, i) => setTimeout(() => FX.dtmf(k), i * 120));
      }));
    },

    /* ---------- SRV-AD : récompense finale ---------- */
    srv(root, L) {
      const d = L.secret;
      root.innerHTML = `
        <div class="secret">
          <div class="crown">${pix(['y.y.y.y', 'yyyyyyy', 'yrywyry', 'yyyyyyy'], P, 84)}</div>
          <h2>${esc(d.title)}</h2>
          <p>${esc(d.text)}</p>
          <p><button class="btn" type="button" data-go="tel">${esc(d.link)}</button></p>
          <p class="dim">${esc(d.thanks)}</p>
        </div>`;
      $('[data-go]', root).addEventListener('click', () => thenGo('tel'));
    }
  };

  /* =========================================================
     MODE CLASSIQUE : version texte simple de chaque partie
     ========================================================= */
  const list = (a) => `<ul class="list">${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const CLASSIC = {
    pc: (L) => { const d = L.whoami; return `<div class="me">${AVATAR}<div><h3>${esc(d.name)} <span class="dim">// ${esc(d.handle)}</span></h3><p>${esc(d.intro)}</p><p class="ok">&gt; ${esc(d.goal)}</p><div class="tags">${d.qualities.map((q) => `<span>${esc(q)}</span>`).join('')}</div><p class="dim">${esc(d.location)}</p></div></div>`; },
    nas: (L) => `<ul class="timeline">${L.timeline.items.map((it) => `<li><span class="date">${esc(it.date)}</span><b>${esc(it.title)}</b><br>${esc(it.place)}<br><span class="dim">${esc(it.text)}</span></li>`).join('')}</ul>`,
    web: (L) => `<div class="grid">${L.projects.items.map((p) => `<div class="proj"><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p><div class="tags">${p.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div></div>`).join('')}</div>`,
    sw: (L) => L.skills.domains.map((p) => `<h3 style="color:${p.color}">${esc(p.name)}</h3>${list(p.items)}`).join(''),
    rtr: (L) => `<ul class="levels">${L.languages.items.map((it) => `<li><span>${esc(it.lang)} <span class="dim">(${esc(it.tag)})</span></span><span class="lv">${bars(it.level)}</span></li>`).join('')}</ul>`,
    fw: (L) => `<table class="tbl acl"><tbody>${L.firewall.rules.filter((r) => !r.hidden).map((r) => `<tr><td class="act a-${r.act.replace(/\W/g, '')}">${esc(r.act)}</td><td>${esc(r.src)} → ${esc(r.dst)}</td><td class="dim">${esc(r.com)}</td></tr>`).join('')}</tbody></table>`,
    prn: (L) => `<p><a class="btn" href="${CV_URL}" download>${esc(L.cv.download)}</a> <a class="btn" href="${CV_URL}" target="_blank" rel="noopener">${esc(L.cv.open)}</a></p>`,
    console: (L) => list(L.hobbies.items.map((h) => `${h.title} — ${h.text}`)),
    tel: (L) => `<ul class="ports">${L.contact.items.map((it) => `<li><span class="port">${esc(it.label)}</span><a href="${esc(it.href)}" ${it.href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>${esc(it.value)}</a></li>`).join('')}</ul>`
  };

  return { open, close, isOpen, classic: (id, L) => (CLASSIC[id] ? CLASSIC[id](L) : '') };
})();
