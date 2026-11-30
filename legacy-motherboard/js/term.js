/* =========================================================
   VIRUS.EXE — terminal interactif + easter eggs
   Ouvrir : touche ² ou ` , ou le bouton >_ TERMINAL
   ========================================================= */
(() => {
  'use strict';
  const VX = window.VX;
  const $ = (s) => document.querySelector(s);
  const term = $('#term'), out = $('#term-out'), input = $('#term-in'), form = $('#term-form');

  /* ---------- Données « réseau » des composants ---------- */
  const NET = {
    cpu:  { port: '22/tcp',   svc: 'ssh',   ip: '10.0.74.10' },
    ram:  { port: '6379/tcp', svc: 'redis', ip: '10.0.74.11' },
    ssd:  { port: '445/tcp',  svc: 'smb',   ip: '10.0.74.12' },
    nic:  { port: '161/udp',  svc: 'snmp',  ip: '10.0.74.13' },
    tpm:  { port: '443/tcp',  svc: 'https', ip: '10.0.74.14' },
    gpu:  { port: '3000/tcp', svc: 'dev',   ip: '10.0.74.15' },
    bios: { port: '623/udp',  svc: 'ipmi',  ip: '10.0.74.16' },
    cmos: { port: '123/udp',  svc: 'ntp',   ip: '10.0.74.17' },
    io:   { port: '25/tcp',   svc: 'smtp',  ip: '10.0.74.18' }
  };

  /* ---------- Textes FR / EN du terminal ---------- */
  const TX = {
    fr: {
      welcome: ['VIRUS.EXE shell v3.0 — tape « help » pour la liste des commandes.', ''],
      help: [
        ['help', 'cette aide'],
        ['whoami', 'qui suis-je ?'],
        ['ls', 'lister les composants'],
        ['open <comp>', 'envoyer le virus sur un composant (ex : open cpu)'],
        ['scan', 'scanner la carte mère (nmap)'],
        ['ping <comp>', 'tester un composant'],
        ['status', 'état de l\'infection'],
        ['neofetch', 'infos système'],
        ['ifconfig', 'interfaces réseau'],
        ['cv', 'télécharger mon CV'],
        ['contact', 'ouvrir le port I/O'],
        ['antivirus on|off', 'activer / désactiver l\'antivirus'],
        ['lang fr|en', 'changer de langue'],
        ['sound on|off', 'activer / couper le son'],
        ['history', 'historique des commandes'],
        ['clear', 'effacer l\'écran'],
        ['exit', 'fermer le terminal']
      ],
      helpFoot: 'Astuce : Tab pour compléter, ↑ ↓ pour l\'historique. Certaines commandes sont cachées…',
      notFound: (c) => `bash: ${c}: commande introuvable. Tape « help ».`,
      noComp: (c) => `erreur : composant « ${c} » inconnu. Tape « ls ».`,
      usageOpen: 'usage : open <comp>   (cpu, ram, ssd, nic, tpm, gpu, bios, cmos, io)',
      usagePing: 'usage : ping <comp>',
      opening: (c) => `> envoi du virus vers ${c}…`,
      whoami: ['t.mendy — étudiant BUT Réseaux & Télécoms (IUT d\'Annecy)', 'futur admin réseaux & systèmes, curieux de cybersécurité.', '> recherche un stage / une alternance. « open cpu » pour en savoir plus.'],
      status: (n, t) => `infection : ${n}/${t} composants (${Math.round(n / t * 100)}%)`,
      statusLeft: 'restants : ',
      statusDone: 'tous les composants sont infectés. GG.',
      infected: 'INFECTÉ',
      clean: 'sain',
      scanStart: 'Starting Nmap 7.94 ( https://nmap.org )',
      scanHost: 'Nmap scan report for mainboard.local (10.0.74.1)',
      scanEnd: (n) => `Nmap done: 1 IP address (1 host up) scanned — ${n} services`,
      cv: 'téléchargement de CV_Timothee_Mendy.pdf…',
      avOn: 'antivirus activé. Bonne chance.',
      avOff: 'antivirus désactivé. Plus personne pour t\'arrêter.',
      avState: (on) => `antivirus : ${on ? 'actif' : 'désactivé'}  (antivirus on|off)`,
      lang: 'langue : français',
      soundOn: 'son activé ♪', soundOff: 'son coupé',
      sudo: ['[sudo] mot de passe pour virus : ********', 'virus n\'apparaît pas dans le fichier sudoers. Cet incident sera signalé. 😏'],
      rm: ['suppression de /boot…', 'suppression de /etc…', 'suppression de /home/recruteur…', '', 'Je rigole. Ce virus est 100% inoffensif. ;)'],
      hack: ['connexion au mainframe…', 'contournement du pare-feu…', 'décryptage des hash…', 'ACCESS GRANTED', '', '…en vrai, je préfère sécuriser les systèmes que les casser.'],
      secret: ['psst… essaie : ↑ ↑ ↓ ↓ ← → ← → B A (hors terminal)', 'autres commandes cachées : matrix, hack, sudo, rm -rf /, coffee'],
      coffee: ['  ( (', '   ) )', ' ........', ' |      |]', ' \\      /', '  `----\'', 'Erreur 418 : je suis une théière.'],
      reset: 'carte mère réinitialisée.',
      exit: 'bye.',
      uptime: 'Uptime',
      matrix: 'wake up, recruiter… (une touche pour sortir)'
    },
    en: {
      welcome: ['VIRUS.EXE shell v3.0 — type "help" for the list of commands.', ''],
      help: [
        ['help', 'this help'],
        ['whoami', 'who am I?'],
        ['ls', 'list components'],
        ['open <comp>', 'send the virus to a component (e.g. open cpu)'],
        ['scan', 'scan the motherboard (nmap)'],
        ['ping <comp>', 'test a component'],
        ['status', 'infection status'],
        ['neofetch', 'system info'],
        ['ifconfig', 'network interfaces'],
        ['cv', 'download my resume'],
        ['contact', 'open the I/O port'],
        ['antivirus on|off', 'enable / disable the antivirus'],
        ['lang fr|en', 'switch language'],
        ['sound on|off', 'enable / mute sound'],
        ['history', 'command history'],
        ['clear', 'clear the screen'],
        ['exit', 'close the terminal']
      ],
      helpFoot: 'Tip: Tab to complete, ↑ ↓ for history. Some commands are hidden…',
      notFound: (c) => `bash: ${c}: command not found. Type "help".`,
      noComp: (c) => `error: unknown component "${c}". Type "ls".`,
      usageOpen: 'usage: open <comp>   (cpu, ram, ssd, nic, tpm, gpu, bios, cmos, io)',
      usagePing: 'usage: ping <comp>',
      opening: (c) => `> sending the virus to ${c}…`,
      whoami: ['t.mendy — Networks & Telecom student (IUT Annecy, France)', 'future network & systems admin, into cybersecurity.', '> looking for an internship / work-study. "open cpu" to learn more.'],
      status: (n, t) => `infection: ${n}/${t} components (${Math.round(n / t * 100)}%)`,
      statusLeft: 'remaining: ',
      statusDone: 'every component is infected. GG.',
      infected: 'INFECTED',
      clean: 'clean',
      scanStart: 'Starting Nmap 7.94 ( https://nmap.org )',
      scanHost: 'Nmap scan report for mainboard.local (10.0.74.1)',
      scanEnd: (n) => `Nmap done: 1 IP address (1 host up) scanned — ${n} services`,
      cv: 'downloading CV_Timothee_Mendy.pdf…',
      avOn: 'antivirus enabled. Good luck.',
      avOff: 'antivirus disabled. Nobody can stop you now.',
      avState: (on) => `antivirus: ${on ? 'active' : 'disabled'}  (antivirus on|off)`,
      lang: 'language: english',
      soundOn: 'sound on ♪', soundOff: 'sound muted',
      sudo: ['[sudo] password for virus: ********', 'virus is not in the sudoers file. This incident will be reported. 😏'],
      rm: ['removing /boot…', 'removing /etc…', 'removing /home/recruiter…', '', 'Just kidding. This virus is 100% harmless. ;)'],
      hack: ['connecting to mainframe…', 'bypassing firewall…', 'cracking hashes…', 'ACCESS GRANTED', '', '…honestly, I\'d rather secure systems than break them.'],
      secret: ['psst… try: ↑ ↑ ↓ ↓ ← → ← → B A (outside the terminal)', 'other hidden commands: matrix, hack, sudo, rm -rf /, coffee'],
      coffee: ['  ( (', '   ) )', ' ........', ' |      |]', ' \\      /', '  `----\'', 'Error 418: I\'m a teapot.'],
      reset: 'motherboard reset.',
      exit: 'bye.',
      uptime: 'Uptime',
      matrix: 'wake up, recruiter… (any key to exit)'
    }
  };
  const tx = () => TX[VX.lang] || TX.fr;

  /* ---------- Affichage ---------- */
  function print(text = '', cls = '') {
    const d = document.createElement('div');
    d.className = 'tl' + (cls ? ' ' + cls : '');
    d.textContent = text;
    out.appendChild(d);
    out.scrollTop = out.scrollHeight;
    return d;
  }
  function printRow(cells, cls = '') {
    const d = document.createElement('div');
    d.className = 'tl row' + (cls ? ' ' + cls : '');
    cells.forEach(([txt, c]) => { const s = document.createElement('span'); s.textContent = txt; if (c) s.className = c; d.appendChild(s); });
    out.appendChild(d); out.scrollTop = out.scrollHeight;
  }
  let busy = false;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function slow(lines, ms = 220, cls = '') {
    busy = true;
    for (const l of lines) { print(l, typeof cls === 'function' ? cls(l) : cls); FX.sfx('type'); await sleep(ms); }
    busy = false;
  }

  /* ---------- Ouverture / fermeture ---------- */
  let started = false;
  function openTerm() {
    if (VX.ui !== 'board') return;
    VX.ui = 'term';
    term.hidden = false;
    if (!started) { started = true; tx().welcome.forEach((l) => print(l, 'dim')); }
    FX.sfx('open');
    setTimeout(() => input.focus(), 30);
  }
  function closeTerm() {
    if (term.hidden) return;
    term.hidden = true;
    if (VX.ui === 'term') VX.ui = 'board';
    FX.sfx('close');
    input.blur();
  }
  $('#btn-term').addEventListener('click', () => (term.hidden ? openTerm() : closeTerm()));
  $('#term-close').addEventListener('click', closeTerm);
  document.addEventListener('keydown', (e) => {
    if ((e.key === '²' || e.key === '`') && VX.ui === 'board') { e.preventDefault(); openTerm(); }
  });

  /* ---------- Commandes ---------- */
  const history = [];
  let hIdx = 0;
  const compOf = (arg) => {
    const a = (arg || '').toLowerCase().replace(/[\/.]/g, '');
    const alias = { 'i/o': 'io', ports: 'io', contact: 'io', cv: 'cpu', projets: 'ssd', projects: 'ssd', reseau: 'nic', network: 'nic', secu: 'tpm', security: 'tpm' };
    return VX.comps.includes(a) ? a : alias[a] || null;
  };
  const label = (id) => VX.L().comps[id];

  const CMDS = {
    help() {
      tx().help.forEach(([c, d]) => printRow([[c.padEnd(18), 'k'], [d]]));
      print(''); print(tx().helpFoot, 'dim');
    },
    whoami() { tx().whoami.forEach((l, i) => print(l, i === 2 ? 'ok' : '')); },
    ls() {
      const inf = VX.infected;
      VX.comps.forEach((id) => {
        const on = inf.includes(id);
        printRow([['drwxr-xr-x  ', 'dim'], [(id + '/').padEnd(7), 'k'], [label(id).name.padEnd(26)], [on ? `[${tx().infected}]` : `[${tx().clean}]`, on ? 'err' : 'dim']]);
      });
    },
    open(args) {
      const id = compOf(args[0]);
      if (!args[0]) return print(tx().usageOpen, 'warn');
      if (!id) { FX.sfx('error'); return print(tx().noComp(args[0]), 'err'); }
      print(tx().opening(label(id).label), 'ok');
      setTimeout(() => { closeTerm(); VX.goTo(id); }, 350);
    },
    async scan() {
      const inf = VX.infected;
      await slow([tx().scanStart, tx().scanHost, ''], 260, 'dim');
      printRow([['PORT'.padEnd(11), 'k'], ['STATE'.padEnd(9), 'k'], ['SERVICE'.padEnd(8), 'k'], ['COMPONENT', 'k']]);
      busy = true;
      for (const id of VX.comps) {
        const n = NET[id], on = inf.includes(id);
        printRow([[n.port.padEnd(11)], [(on ? 'pwned' : 'open').padEnd(9), on ? 'err' : 'ok'], [n.svc.padEnd(8)], [`${id} → ${label(id).name}`, 'dim']]);
        FX.sfx('type'); await sleep(110);
      }
      busy = false;
      print(''); print(tx().scanEnd(VX.comps.length), 'dim');
    },
    async ping(args) {
      const id = compOf(args[0]);
      if (!args[0]) return print(tx().usagePing, 'warn');
      if (!id) { FX.sfx('error'); return print(`ping: ${args[0]}: Name or service not known`, 'err'); }
      const ip = NET[id].ip;
      print(`PING ${id}.mainboard.local (${ip}) 56(84) bytes of data.`);
      const times = [];
      busy = true;
      for (let i = 1; i <= 4; i++) {
        await sleep(380);
        const t = (0.2 + Math.random() * 0.6).toFixed(2); times.push(+t);
        print(`64 bytes from ${ip}: icmp_seq=${i} ttl=64 time=${t} ms`); FX.sfx('step');
      }
      busy = false;
      print(`--- ${id} ping statistics ---`, 'dim');
      print(`4 packets transmitted, 4 received, 0% packet loss`, 'ok');
      print(`rtt min/avg/max = ${Math.min(...times)}/${(times.reduce((a, b) => a + b) / 4).toFixed(2)}/${Math.max(...times)} ms`, 'dim');
    },
    status() {
      const inf = VX.infected, t = VX.comps.length;
      const bar = '█'.repeat(inf.length) + '░'.repeat(t - inf.length);
      print(`[${bar}] ` + tx().status(inf.length, t), inf.length === t ? 'err' : 'ok');
      const left = VX.comps.filter((c) => !inf.includes(c));
      print(left.length ? tx().statusLeft + left.join(', ') : tx().statusDone, 'dim');
      print(tx().avState(VX.avEnabled), 'dim');
    },
    neofetch() {
      const art = ['   ▄      ▄   ', '    ▀▄  ▄▀    ', '  ▄████████▄  ', ' ██▄██████▄██ ', ' ████████████ ', '  ▀████████▀  ', '  ▀ ▀    ▀ ▀  ', '              ', '              '];
      const up = Math.floor(performance.now() / 60000);
      const info = [
        ['virus@mainboard', 'ok'], ['---------------', 'dim'],
        ['OS: ', 'VIRUS.EXE 3.0 (pixel edition)'], ['Host: ', 'T.Mendy Mainboard REV 3.0'],
        ['Kernel: ', 'BUT R&T 2024+'], [`${tx().uptime}: `, `${up} min`],
        ['Skills: ', 'Cisco, VLAN, OSPF, Linux, AD DS'], ['Langs: ', 'FR, EN, DE, KR'],
        ['Infection: ', `${VX.infected.length}/${VX.comps.length}`]
      ];
      art.forEach((a, i) => {
        const [k, v] = info[i] || ['', ''];
        if (i < 2) printRow([[a, 'err'], [k, v]]);
        else printRow([[a, 'err'], [k, 'k'], [v]]);
      });
    },
    ifconfig() {
      [
        ['eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500', ''],
        ['        inet 10.0.74.42  netmask 255.255.255.0  broadcast 10.0.74.255', 'dim'],
        ['        ether de:ad:be:ef:13:37  txqueuelen 1000  (Ethernet)', 'dim'],
        ['', ''],
        ['virus0: flags=4419<UP,RUNNING,PROMISC>  mtu 1337', 'err'],
        ['        inet 6.6.6.6  netmask 255.255.255.255', 'dim'],
        ['        RX packets 2024  TX packets 2026  (infecting…)', 'dim']
      ].forEach(([l, c]) => print(l, c));
    },
    cv() {
      print(tx().cv, 'ok');
      const a = document.createElement('a');
      a.href = 'assets/CV_Timothee_Mendy.pdf'; a.download = 'CV_Timothee_Mendy.pdf';
      document.body.appendChild(a); a.click(); a.remove();
    },
    contact() { CMDS.open(['io']); },
    antivirus(args) {
      const v = (args[0] || '').toLowerCase();
      if (v === 'on') { VX.setAntivirus(true); print(tx().avOn, 'warn'); }
      else if (v === 'off') { VX.setAntivirus(false); print(tx().avOff, 'ok'); }
      else print(tx().avState(VX.avEnabled));
    },
    lang(args) {
      const v = (args[0] || '').toLowerCase();
      if (v === 'fr' || v === 'en') VX.setLang(v);
      print(tx().lang, 'ok');
    },
    sound(args) {
      const v = (args[0] || '').toLowerCase();
      if (v === 'on') { VX.setSound(true); print(tx().soundOn, 'ok'); }
      else if (v === 'off') { VX.setSound(false); print(tx().soundOff, 'dim'); }
      else print(FX.enabled ? tx().soundOn : tx().soundOff);
    },
    history() { history.forEach((h, i) => print(`${String(i + 1).padStart(4)}  ${h}`, 'dim')); },
    clear() { out.innerHTML = ''; },
    exit() { print(tx().exit, 'dim'); setTimeout(closeTerm, 250); },
    reset() { VX.reset(); print(tx().reset, 'ok'); },
    echo(args) { print(args.join(' ')); },
    date() { print(new Date().toString()); },
    pwd() { print('/home/virus/mainboard'); },
    // ---- commandes cachées ----
    sudo() { FX.sfx('error'); return slow(tx().sudo, 500, (l) => (l.startsWith('[sudo]') ? 'dim' : 'err')); },
    async rm(args) {
      if (args.join(' ').replace(/\s/g, '').startsWith('-rf/')) {
        VX.shake(); FX.sfx('alarm');
        await slow(tx().rm, 350, (l) => (l.includes(';)') ? 'ok' : 'err'));
      } else print('rm: permission denied', 'err');
    },
    hack() { return slow(tx().hack, 420, (l) => (l === 'ACCESS GRANTED' ? 'ok big' : l.startsWith('…') ? 'dim' : '')); },
    secret() { tx().secret.forEach((l) => print(l, 'warn')); },
    coffee() { tx().coffee.forEach((l) => print(l, 'warn')); },
    matrix() { print(tx().matrix, 'ok'); setTimeout(() => { closeTerm(); startMatrix(); }, 400); },
    konami() { CMDS.secret(); }
  };
  const ALIAS = { cd: 'open', cat: 'open', infect: 'open', goto: 'open', nmap: 'scan', ll: 'ls', dir: 'ls', cls: 'clear', quit: 'exit', logout: 'exit', ip: 'ifconfig', ipconfig: 'ifconfig', '?': 'help', man: 'help', resume: 'cv' };

  async function run(line) {
    const raw = line.trim();
    print(`virus@mainboard:~$ ${raw}`, 'cmdline');
    if (!raw) return;
    history.push(raw); hIdx = history.length;
    const [cmd0, ...args] = raw.split(/\s+/);
    const cmd = ALIAS[cmd0.toLowerCase()] || cmd0.toLowerCase();
    // « cd cpu » ou « cat ram » : on accepte aussi un nom de composant tout seul
    if (!CMDS[cmd] && compOf(cmd)) return CMDS.open([cmd]);
    if (!CMDS[cmd]) { FX.sfx('error'); return print(tx().notFound(cmd0), 'err'); }
    await CMDS[cmd](args);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    const v = input.value; input.value = '';
    await run(v);
  });

  /* autocomplétion + historique */
  const VISIBLE = ['help', 'whoami', 'ls', 'open', 'scan', 'ping', 'status', 'neofetch', 'ifconfig', 'cv', 'contact', 'antivirus', 'lang', 'sound', 'history', 'clear', 'exit'];
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); closeTerm(); return; }
    if (e.key === 'ArrowUp') { e.preventDefault(); if (hIdx > 0) input.value = history[--hIdx]; return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || ''; return; }
    if (e.key === 'Tab') {
      e.preventDefault();
      const parts = input.value.split(/\s+/);
      let pool, cur;
      if (parts.length <= 1) { pool = VISIBLE; cur = parts[0] || ''; }
      else {
        const c = (ALIAS[parts[0]] || parts[0]).toLowerCase();
        pool = (c === 'open' || c === 'ping') ? VX.comps : c === 'lang' ? ['fr', 'en'] : (c === 'sound' || c === 'antivirus') ? ['on', 'off'] : [];
        cur = parts[parts.length - 1];
      }
      const m = pool.filter((p) => p.startsWith(cur.toLowerCase()));
      if (m.length === 1) { parts[parts.length - 1] = m[0]; input.value = parts.join(' ') + (parts.length === 1 ? ' ' : ''); }
      else if (m.length > 1) print(m.join('   '), 'dim');
    }
  });
  term.addEventListener('click', (e) => { if (e.target === out || e.target === term) input.focus(); });

  /* =========================================================
     EASTER EGGS
     ========================================================= */

  /* --- Matrix --- */
  let matrixStop = null;
  function startMatrix() {
    if (matrixStop) return;
    const prevUi = VX.ui; VX.ui = 'matrix';
    const cv = document.createElement('canvas');
    cv.className = 'matrix'; document.body.appendChild(cv);
    const ctx = cv.getContext('2d');
    const fs = 18;
    const resize = () => { cv.width = innerWidth; cv.height = innerHeight; };
    resize();
    const chars = 'アイウエオカキクケコサシスセソ0123456789TMENDYR&T#$%<>/'.split('');
    let drops = Array(Math.ceil(cv.width / fs)).fill(0).map(() => Math.random() * -40);
    let raf, last = 0;
    function draw(t) {
      raf = requestAnimationFrame(draw);
      if (t - last < 45) return; last = t;
      ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.font = `${fs}px VT323, monospace`;
      drops.forEach((y, i) => {
        const ch = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillStyle = Math.random() < 0.04 ? '#ffffff' : '#39ff14';
        ctx.fillText(ch, i * fs, y * fs);
        drops[i] = y * fs > cv.height && Math.random() > 0.975 ? 0 : y + 1;
      });
    }
    raf = requestAnimationFrame(draw);
    const stop = (e) => {
      // la touche / le clic qui ferme l'effet ne doit pas agir sur la carte
      if (e && e.preventDefault) { e.preventDefault(); e.stopPropagation(); }
      cancelAnimationFrame(raf); cv.remove(); matrixStop = null;
      setTimeout(() => { VX.ui = prevUi === 'term' ? 'board' : prevUi; }, 50);
      document.removeEventListener('keydown', stop, true);
      document.removeEventListener('click', stop, true);
      clearTimeout(timer);
    };
    const timer = setTimeout(stop, 12000);
    setTimeout(() => {
      document.addEventListener('keydown', stop, true);
      document.addEventListener('click', stop, true);
    }, 300);
    matrixStop = stop;
  }

  /* --- Konami code : ↑ ↑ ↓ ↓ ← → ← → B A --- */
  const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
  let kPos = 0;
  document.addEventListener('keydown', (e) => {
    if (VX.ui !== 'board' || VX.god) return; // réactivable après un reset
    const k = e.key.toLowerCase();
    kPos = k === KONAMI[kPos] ? kPos + 1 : (k === KONAMI[0] ? 1 : 0);
    if (kPos === KONAMI.length) { kPos = 0; VX.godMode(); }
  });

  /* --- Message pour les curieux qui ouvrent la console --- */
  console.log(
    '%c VIRUS.EXE %c\n\nTu lis le code source ? Tu es exactement le genre de personne que j\'aimerais rencontrer.\n' +
    'You\'re reading the source? You\'re exactly the kind of person I\'d like to meet.\n\n' +
    '→ mendy.timothee@gmail.com · github.com/Lafrisette\n' +
    '→ Astuce : appuie sur ² (ou `) pour ouvrir le terminal, puis tape « secret ».',
    'background:#ff2e63;color:#fff;font:bold 16px monospace;padding:4px 8px',
    'color:#39ff14;font:13px monospace'
  );
})();
