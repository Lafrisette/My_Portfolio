/* =========================================================
   VIRUS.EXE — terminal interactif + easter eggs
   Ouvrir : touche ² ou ` , ou le bouton >_ TERMINAL
   ========================================================= */
(() => {
  'use strict';
  const VX = window.VX;
  const $ = (s) => document.querySelector(s);
  const term = $('#term'), out = $('#term-out'), input = $('#term-in'), form = $('#term-form');

  /* ---------- Plan d'adressage du réseau ---------- */
  const NET = {
    rtr:  { port: '22/tcp',   svc: 'ssh',       ip: '10.0.0.1' },
    fw:   { port: '443/tcp',  svc: 'https',     ip: '10.0.0.2' },
    web:  { port: '80/tcp',   svc: 'http',      ip: '172.16.0.10' },
    pc:   { port: '3389/tcp', svc: 'rdp',       ip: '10.0.10.42' },
    tel:  { port: '5060/udp', svc: 'sip',       ip: '10.0.10.60' },
    prn:  { port: '9100/tcp', svc: 'jetdirect', ip: '10.0.10.50' },
    srv:  { port: '389/tcp',  svc: 'ldap',      ip: '10.0.20.10' },
    nas:  { port: '445/tcp',  svc: 'smb',       ip: '10.0.20.20' },
    console: { port: '27015/udp', svc: 'game',  ip: '10.0.30.20' },
    sw:   { port: '22/tcp',   svc: 'ssh',       ip: '10.0.0.3', name: 'core-sw' },
    // équipements de transit (pour traceroute)
    inet: { ip: '203.0.113.66', name: 'internet' },
    ap:   { ip: '10.0.30.1',    name: 'ap-wifi' },
    asw10: { ip: '10.0.10.1',   name: 'asw-10' },
    asw20: { ip: '10.0.20.1',   name: 'asw-20' },
    asw30: { ip: '10.0.30.2',   name: 'asw-30' }
  };
  const VLANS = [
    ['10', 'USERS',   '10.0.10.0/24',  'PC-TMENDY, IP-PHONE, PRN-01'],
    ['20', 'SERVERS', '10.0.20.0/24',  'SRV-AD, NAS-01'],
    ['30', 'WIFI',    '10.0.30.0/24',  'AP-WIFI, CONSOLE'],
    ['99', 'DMZ',     '172.16.0.0/24', 'SRV-WEB']
  ];

  /* ---------- Textes FR / EN du terminal ---------- */
  const TX = {
    fr: {
      welcome: ['VIRUS.EXE shell v4.1 — tape « help » pour la liste des commandes.', ''],
      help: [
        ['help', 'cette aide'],
        ['whoami', 'qui suis-je ?'],
        ['ls', 'lister les équipements'],
        ['open <eq>', 'envoyer le virus sur un équipement (ex : open srv)'],
        ['scan', 'scanner le réseau (nmap)'],
        ['ping <eq>', 'tester un équipement'],
        ['traceroute <eq>', 'suivre le chemin depuis Internet'],
        ['show vlan', 'afficher les VLAN'],
        ['status', 'état de l\'infection'],
        ['neofetch', 'infos système'],
        ['ifconfig', 'interfaces réseau'],
        ['cv', 'télécharger mon CV'],
        ['contact', 'appeler mon téléphone IP'],
        ['ids on|off', 'activer / désactiver l\'IDS'],
        ['lang fr|en', 'changer de langue'],
        ['sound on|off', 'activer / couper le son'],
        ['stats', 'nombre de visiteurs du site'],
        ['history', 'historique des commandes'],
        ['clear', 'effacer l\'écran'],
        ['exit', 'fermer le terminal']
      ],
      helpFoot: 'Astuce : Tab pour compléter, ↑ ↓ pour l\'historique. Certaines commandes sont cachées…',
      notFound: (c) => `bash: ${c}: commande introuvable. Tape « help ».`,
      noComp: (c) => `erreur : équipement « ${c} » inconnu. Tape « ls ».`,
      usageOpen: 'usage : open <eq>   (pc, nas, web, sw, rtr, fw, prn, console, tel)',
      usagePing: 'usage : ping <eq>',
      usageTrace: 'usage : traceroute <eq>',
      usageShow: 'usage : show vlan',
      opening: (c) => `> envoi du virus vers ${c}…`,
      whoami: ['t.mendy — étudiant BUT Réseaux & Télécoms (IUT d\'Annecy)', 'futur admin réseaux & systèmes, curieux de cybersécurité.', '« open pc » pour en savoir plus.'],
      status: (n, t) => `infection : ${n}/${t} équipements (${Math.round(n / t * 100)}%)`,
      statusLeft: 'restants : ',
      statusDone: 'tous les équipements sont infectés. GG.',
      infected: 'INFECTÉ',
      clean: 'sain',
      scanStart: 'Starting Nmap 7.94 ( https://nmap.org )',
      scanHost: 'Nmap scan report for 10.0.0.0/16 + 172.16.0.0/24',
      scanEnd: (n) => `Nmap done: ${n} hosts up`,
      cv: 'téléchargement de CV_Timothee_Mendy.pdf…',
      avOn: 'IDS activé. Bonne chance.',
      avOff: 'IDS désactivé. Plus personne pour t\'arrêter.',
      avState: (on) => `IDS : ${on ? 'actif' : 'désactivé'}  (ids on|off)`,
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
      welcome: ['VIRUS.EXE shell v4.1 — type "help" for the list of commands.', ''],
      help: [
        ['help', 'this help'],
        ['whoami', 'who am I?'],
        ['ls', 'list devices'],
        ['open <dev>', 'send the virus to a device (e.g. open srv)'],
        ['scan', 'scan the network (nmap)'],
        ['ping <dev>', 'test a device'],
        ['traceroute <dev>', 'trace the path from the Internet'],
        ['show vlan', 'display the VLANs'],
        ['status', 'infection status'],
        ['neofetch', 'system info'],
        ['ifconfig', 'network interfaces'],
        ['cv', 'download my resume'],
        ['contact', 'call my IP phone'],
        ['ids on|off', 'enable / disable the IDS'],
        ['lang fr|en', 'switch language'],
        ['sound on|off', 'enable / mute sound'],
        ['stats', 'number of site visitors'],
        ['history', 'command history'],
        ['clear', 'clear the screen'],
        ['exit', 'close the terminal']
      ],
      helpFoot: 'Tip: Tab to complete, ↑ ↓ for history. Some commands are hidden…',
      notFound: (c) => `bash: ${c}: command not found. Type "help".`,
      noComp: (c) => `error: unknown device "${c}". Type "ls".`,
      usageOpen: 'usage: open <dev>   (pc, nas, web, sw, rtr, fw, prn, console, tel)',
      usagePing: 'usage: ping <dev>',
      usageTrace: 'usage: traceroute <dev>',
      usageShow: 'usage: show vlan',
      opening: (c) => `> sending the virus to ${c}…`,
      whoami: ['t.mendy — Networks & Telecom student (IUT Annecy, France)', 'future network & systems admin, into cybersecurity.', '"open pc" to learn more.'],
      status: (n, t) => `infection: ${n}/${t} devices (${Math.round(n / t * 100)}%)`,
      statusLeft: 'remaining: ',
      statusDone: 'every device is infected. GG.',
      infected: 'INFECTED',
      clean: 'clean',
      scanStart: 'Starting Nmap 7.94 ( https://nmap.org )',
      scanHost: 'Nmap scan report for 10.0.0.0/16 + 172.16.0.0/24',
      scanEnd: (n) => `Nmap done: ${n} hosts up`,
      cv: 'downloading CV_Timothee_Mendy.pdf…',
      avOn: 'IDS enabled. Good luck.',
      avOff: 'IDS disabled. Nobody can stop you now.',
      avState: (on) => `IDS: ${on ? 'active' : 'disabled'}  (ids on|off)`,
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
    const alias = {
      contact: 'tel', phone: 'tel', telephone: 'tel', voip: 'tel',
      cv: 'prn', resume: 'prn', printer: 'prn', imprimante: 'prn',
      projets: 'web', projects: 'web', www: 'web',
      reseau: 'sw', network: 'sw', competences: 'sw', skills: 'sw', switch: 'sw',
      langues: 'rtr', languages: 'rtr', router: 'rtr', routeur: 'rtr',
      secu: 'fw', security: 'fw', firewall: 'fw', parefeu: 'fw',
      serveur: 'srv', server: 'srv', ad: 'srv',
      parcours: 'nas', timeline: 'nas', hobbies: 'console', tv: 'console', jeux: 'console', games: 'console'
    };
    return (VX.comps.includes(a) || a === VX.locked) ? a : alias[a] || null;
  };
  const label = (id) => VX.L().comps[id];

  const CMDS = {
    help() {
      tx().help.forEach(([c, d]) => printRow([[c.padEnd(18), 'k'], [d]]));
      print(''); print(tx().helpFoot, 'dim');
    },
    whoami() {
      const w = tx().whoami;
      print(w[0]); print(w[1]);
      print('> ' + window.STATUS[VX.lang], 'ok'); // le statut défini en haut de js/content.js
      print(w[2], 'dim');
    },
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
      printRow([['HOST'.padEnd(14), 'k'], ['PORT'.padEnd(10), 'k'], ['STATE'.padEnd(9), 'k'], ['SERVICE'.padEnd(11), 'k'], ['DEVICE', 'k']]);
      busy = true;
      for (const id of [...VX.comps, VX.locked]) {
        const n = NET[id], on = inf.includes(id);
        // le serveur AD reste « filtered » tant que le réseau n'est pas entièrement infecté
        const st = id === VX.locked ? (VX.unlocked ? 'open' : 'filtered') : (on ? 'pwned' : 'open');
        printRow([[n.ip.padEnd(14)], [n.port.padEnd(10)], [st.padEnd(9), st === 'pwned' ? 'err' : st === 'filtered' ? 'warn' : 'ok'], [n.svc.padEnd(11)], [`${label(id).label} → ${label(id).name}`, 'dim']]);
        FX.sfx('type'); await sleep(110);
      }
      busy = false;
      print(''); print(tx().scanEnd(VX.comps.length + 1), 'dim');
    },
    async ping(args) {
      const id = compOf(args[0]);
      if (!args[0]) return print(tx().usagePing, 'warn');
      if (!id) { FX.sfx('error'); return print(`ping: ${args[0]}: Name or service not known`, 'err'); }
      const ip = NET[id].ip;
      print(`PING ${label(id).label.toLowerCase()}.tmendy.lan (${ip}) 56(84) bytes of data.`);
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
    async traceroute(args) {
      const id = compOf(args[0]);
      if (!args[0]) return print(tx().usageTrace, 'warn');
      if (!id) { FX.sfx('error'); return print(`traceroute: unknown host ${args[0]}`, 'err'); }
      const hops = VX.route(id).filter((n) => NET[n]); // on ignore les coudes de câble
      print(`traceroute to ${label(id).label.toLowerCase()}.tmendy.lan (${NET[id].ip}), 30 hops max, 60 byte packets`);
      busy = true;
      let t = 0.4;
      for (let i = 0; i < hops.length; i++) {
        await sleep(330);
        const n = hops[i], name = VX.comps.includes(n) ? label(n).label.toLowerCase() : NET[n].name;
        t += 0.3 + Math.random() * 1.2;
        const ms = [t, t + Math.random() * 0.3, t + Math.random() * 0.3].map((v) => v.toFixed(3) + ' ms').join('  ');
        printRow([[String(i + 1).padStart(2) + '  '], [`${name} (${NET[n].ip})`.padEnd(32), n === id ? 'ok' : ''], [ms, 'dim']]);
        FX.sfx('step');
      }
      busy = false;
    },
    show(args) {
      if (args[0] && args[0].toLowerCase() !== 'vlan') return print(tx().usageShow, 'warn');
      printRow([['VLAN'.padEnd(6), 'k'], ['NAME'.padEnd(10), 'k'], ['SUBNET'.padEnd(16), 'k'], ['STATUS'.padEnd(8), 'k'], ['HOSTS', 'k']]);
      VLANS.forEach(([v, n, s, h]) => printRow([[v.padEnd(6)], [n.padEnd(10)], [s.padEnd(16)], ['active'.padEnd(8), 'ok'], [h, 'dim']]));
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
      const art = ['   ▄      ▄   ', '    ▀▄  ▄▀    ', '  ▄████████▄  ', ' ██▄██████▄██ ', ' ████████████ ', '  ▀████████▀  ', '  ▀ ▀    ▀ ▀  ', '              ', '              ', '              '];
      const up = Math.floor(performance.now() / 60000);
      const info = [
        ['virus@tmendy.lan', 'ok'], ['----------------', 'dim'],
        ['OS: ', 'VIRUS.EXE 4.0 (network edition)'], ['Host: ', 'T.Mendy LAN — 4 VLAN, 9 hosts'],
        ['Kernel: ', 'BUT R&T 2024+'], [`${tx().uptime}: `, `${up} min`],
        ['Skills: ', 'Cisco, HPE, Fortinet, VLAN, OSPF, AD'], ['Certs: ', 'Stormshield, TOEIC 920'], ['Langs: ', 'FR, EN, DE, KR'],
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
        ['        inet 10.0.10.66  netmask 255.255.255.0  broadcast 10.0.10.255', 'dim'],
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
    contact() { CMDS.open(['tel']); },
    ids(args) {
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
    stats() {
      const n = window.VISITS && window.VISITS.count;
      const fr = VX.lang === 'fr';
      if (n === null || n === undefined) return print(fr ? 'compteur de visites indisponible.' : 'visit counter unavailable.', 'dim');
      print((fr ? 'visiteurs uniques / jour : ' : 'unique visitors / day: ') + n, 'ok');
      print(fr ? '(1 navigateur = 1 visite par jour)' : '(1 browser = 1 visit per day)', 'dim');
    },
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
  const ALIAS = { antivirus: 'ids', snort: 'ids', tracert: 'traceroute', tr: 'traceroute', vlan: 'show', cd: 'open', cat: 'open', infect: 'open', goto: 'open', nmap: 'scan', ll: 'ls', dir: 'ls', cls: 'clear', quit: 'exit', logout: 'exit', ip: 'ifconfig', ipconfig: 'ifconfig', '?': 'help', man: 'help', resume: 'cv' };

  async function run(line) {
    const raw = line.trim();
    print(`virus@tmendy.lan:~$ ${raw}`, 'cmdline');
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
  const VISIBLE = ['help', 'whoami', 'ls', 'open', 'scan', 'ping', 'traceroute', 'show', 'status', 'neofetch', 'ifconfig', 'cv', 'contact', 'ids', 'stats', 'lang', 'sound', 'history', 'clear', 'exit'];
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
        pool = (c === 'open' || c === 'ping' || c === 'traceroute') ? VX.comps : c === 'show' ? ['vlan'] : c === 'lang' ? ['fr', 'en'] : (c === 'sound' || c === 'ids' || c === 'antivirus') ? ['on', 'off'] : [];
        cur = parts[parts.length - 1];
      }
      const m = pool.filter((p) => p.startsWith(cur.toLowerCase()));
      if (m.length === 1) { parts[parts.length - 1] = m[0]; input.value = parts.join(' ') + (parts.length === 1 ? ' ' : ''); }
      else if (m.length > 1) print(m.join('   '), 'dim');
    }
  });
  term.addEventListener('click', (e) => { if (e.target === out || e.target === term) input.focus(); });

  /* boutons de commandes rapides (affichés sur écran tactile, voir css/screens.css) */
  const chips = document.createElement('div');
  chips.className = 'term-chips';
  ['help', 'whoami', 'ls', 'scan', 'neofetch', 'show vlan', 'traceroute console', 'stats', 'secret', 'clear'].forEach((cmd) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = cmd;
    b.addEventListener('click', async () => { if (!busy) await run(cmd); });
    chips.appendChild(b);
  });
  form.before(chips);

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
