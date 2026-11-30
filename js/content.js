/* =========================================================
   VIRUS.EXE v4 — Contenu du portfolio (FR / EN)
   Topologie réseau : chaque équipement = une section.
   Modifie uniquement ce fichier pour changer les textes.
   ========================================================= */
window.CONTENT = {
  fr: {
    ui: {
      infected: 'INFECTION',
      classic: 'MODE CLASSIQUE',
      board: 'RÉSEAU',
      reset: 'RESET',
      close: 'FERMER',
      hint: 'Clique sur un équipement pour l\'infecter · ← ↑ → ↓ pour te déplacer · Entrée pour infecter · ² pour le terminal',
      hereHint: 'Équipement à portée → Entrée pour l\'infecter',
      pressKey: '> Appuie sur une touche pour prendre le contrôle du virus_',
      boot: [
        'T.MENDY NETWORK OS v4.0  —  (c) 2026 T.Mendy Systems',
        '',
        'RTR-01   : interfaces WAN / LAN up ........ OK',
        'FW-01    : 42 règles chargées ............. OK',
        'CORE-SW  : VLAN 10 / 20 / 30 trunkés ...... OK',
        'SRV-AD   : DNS, DHCP, Active Directory .... OK',
        'Supervision du réseau ...',
        '',
        '[!] ALERTE : trafic suspect entrant depuis le WAN',
        '[!] VIRUS.EXE a franchi le pare-feu ...',
        ''
      ],
      hello: 'SALUT ! INFECTE LE RESEAU ;)',
      suggest: 'ET SI ON ALLAIT SUR {c} ?',
      idle: ['PSST… CLIQUE SUR UN EQUIPEMENT', 'J\'AI FAIM DE PAQUETS…', 'LE PARE-FEU ? MEME PAS PEUR', '100% INOFFENSIF, PROMIS', 'IDS ? QUEL IDS ?'],
      allDone: 'MISSION ACCOMPLIE ! >:)',
      pwnedTitle: 'NETWORK COMPROMISED',
      pwnedSub: 'Les 9 équipements sont infectés. Merci d\'avoir exploré mon portfolio jusqu\'au bout ! Un stage ou une alternance en admin réseaux & systèmes ? Mon téléphone IP est en ligne.',
      pwnedContact: '> CONTACT',
      pwnedContinue: 'CONTINUER',
      pwnedReset: 'RÉINFECTER',
      avSpawn: 'OH NON… UN IDS !',
      caught: ['PAQUET INSPECTÉ !', 'REPÉRÉ PAR L\'IDS !', 'QUARANTAINE… RATÉE !', 'ALERTE SNORT !'],
      poke: ['HÉ !', 'ÇA CHATOUILLE', 'AÏE !', 'JE SUIS PAS UN BOUTON', '0x DEAD BEEF'],
      pokeMax: 'ARRÊTE ÇA !!',
      god: 'GOD MODE ACTIVÉ — l\'IDS a pris peur.'
    },
    comps: {
      pc:   { label: 'PC-TMENDY', tag: 'WHOAMI',   name: 'Qui suis-je ?' },
      nas:  { label: 'NAS-01',    tag: 'PARCOURS', name: 'Parcours' },
      web:  { label: 'SRV-WEB',   tag: 'PROJETS',  name: 'Projets' },
      rtr:  { label: 'RTR-01',    tag: 'RÉSEAU',   name: 'Réseau & Télécom' },
      fw:   { label: 'FW-01',     tag: 'SÉCU',     name: 'Cybersécurité' },
      srv:  { label: 'SRV-AD',    tag: 'SYS/DEV',  name: 'Systèmes & Dev' },
      wifi: { label: 'AP-WIFI',   tag: 'HOBBIES',  name: 'Centres d\'intérêt' },
      prn:  { label: 'PRN-01',    tag: 'CV',       name: 'Imprimer mon CV' },
      tel:  { label: 'IP-PHONE',  tag: 'CONTACT',  name: 'Contact' }
    },
    sections: {
      pc: { file: 'whoami.exe', html: `
        <p class="cmd">$ whoami</p>
        <h2>Timothée Mendy <span class="dim">// T.Mendy</span></h2>
        <p>Étudiant en <b>BUT Réseaux &amp; Télécommunications</b> à l'IUT d'Annecy (Université Savoie Mont Blanc).
        J'aime comprendre comment les choses communiquent : administration systèmes &amp; réseaux,
        cybersécurité et développement web.</p>
        <p class="ok">&gt; Recherche un stage / une alternance en administration réseaux &amp; systèmes.</p>
        <p>Annecy / Poisy (74) — France</p>
        <h3>[langues]</h3>
        <ul class="levels">
          <li><span>Français</span><span class="lv">■■■■■</span></li>
          <li><span>Anglais</span><span class="lv">■■■■■</span></li>
          <li><span>Allemand</span><span class="lv">■■<i>■■■</i></span></li>
          <li><span>Coréen</span><span class="lv">■■<i>■■■</i></span></li>
        </ul>
        <h3>[qualités]</h3>
        <div class="tags"><span>À l'écoute</span><span>Travail en équipe</span><span>Polyvalent</span><span>Curieux</span><span>Respectueux</span></div>` },

      nas: { file: 'archives/parcours.log', html: `
        <p class="cmd">$ ls /mnt/nas/archives --sort=date</p>
        <h3>Formation</h3>
        <ul class="timeline">
          <li><span class="date">2024 → …</span><b>BUT Réseaux &amp; Télécommunications</b><br>IUT d'Annecy — Université Savoie Mont Blanc<br><span class="dim">Parcours administration des systèmes informatiques</span></li>
          <li><span class="date">2023 – 2024</span><b>1ʳᵉ année prépa ingénieur</b><br>ECE Lyon</li>
          <li><span class="date">2020 – 2023</span><b>Bac Général — Mathématiques, NSI</b><br>Lycée Louis Lachenal</li>
        </ul>
        <h3>Expérience</h3>
        <ul class="timeline">
          <li><span class="date">Stage</span><b>SALOMON</b> — stage d'une semaine<br>Découverte du marketing, du design et de la production (snowboard).</li>
        </ul>` },

      web: { file: '/var/www/projets', html: `
        <p class="cmd">$ ls -la /var/www/projets</p>
        <div class="grid">
          <div class="proj"><h3>Gestion d'utilisateurs AD</h3><p>Création automatisée de 100 utilisateurs dans Active Directory, configuration des serveurs DNS et DHCP.</p><div class="tags"><span>Windows Server</span><span>AD DS</span><span>PowerShell</span><span>Bash</span></div></div>
          <div class="proj"><h3>Site web dynamique</h3><p>Site complet from scratch avec base de données, hébergé sous Apache. Sécurisation et débogage.</p><div class="tags"><span>HTML5</span><span>CSS3</span><span>PHP</span><span>MySQL</span><span>Apache</span></div></div>
          <div class="proj"><h3>Analyse de fréquentation</h3><p>Étude de la fréquentation d'une ville à l'aide de scripts Python.</p><div class="tags"><span>Python</span><span>Data</span></div></div>
          <div class="proj"><h3>Débruitage de signal</h3><p>Traitement d'un signal bruité pour en extraire l'information utile (télécommunications).</p><div class="tags"><span>Télécom</span><span>Signal</span></div></div>
          <div class="proj"><h3>PWA</h3><p>Création d'une application web installable (Progressive Web App).</p><p><a href="pwa/" target="_blank" rel="noopener">▶ voir la démo</a></p><div class="tags"><span>HTML</span><span>CSS</span><span>JavaScript</span><span>API</span></div></div>
          <div class="proj"><h3>VIRUS.EXE</h3><p>Ce portfolio : un réseau en pixel art SVG infecté par un virus. 100% vanilla.</p><div class="tags"><span>SVG</span><span>JavaScript</span><span>CSS</span></div></div>
        </div>` },

      rtr: { file: 'running-config', html: `
        <p class="cmd">RTR-01# show running-config | section competences</p>
        <ul class="list">
          <li>Configuration de routeurs / switchs <b>Cisco</b> (dont via port console)</li>
          <li>Conception d'un LAN avec <b>VLAN</b>, routage statique et dynamique (<b>OSPF</b>)</li>
          <li>Serveurs <b>DNS</b> primaire / secondaire (Bind9, Windows DNS) et <b>DHCP</b></li>
          <li>Analyse de trames et surveillance avec <b>Wireshark</b></li>
          <li>Câblage physique et organisation d'une baie de brassage</li>
          <li>Surveillance et dépannage réseau</li>
          <li>Documentation technique et schémas réseau</li>
        </ul>` },

      fw: { file: 'rules.conf', html: `
        <p class="cmd">FW-01# show security policies</p>
        <ul class="list">
          <li>Sécurisation réseau : <b>ACL</b>, <b>IDS / IPS</b></li>
          <li>Segmentation : DMZ, VLAN utilisateurs / serveurs / invités</li>
          <li>Analyse de trames réseau (<b>Wireshark</b>)</li>
          <li>Environnement offensif / défensif sous <b>Kali Linux</b></li>
          <li>Sécurisation de sites web</li>
        </ul>
        <p class="dim">&gt; Note : ce virus est 100% inoffensif. Promis.</p>` },

      srv: { file: 'stack.ps1', html: `
        <p class="cmd">PS C:\\&gt; Get-Skills | Format-Table</p>
        <h3>Systèmes</h3>
        <div class="tags"><span>Windows Server</span><span>Active Directory</span><span>DNS</span><span>DHCP</span><span>Ubuntu</span><span>Debian</span><span>Kali</span></div>
        <h3>Scripting &amp; automatisation</h3>
        <div class="tags"><span>Python</span><span>Bash</span><span>PowerShell</span></div>
        <h3>Développement web</h3>
        <div class="tags"><span>HTML5</span><span>CSS</span><span>JavaScript</span><span>PHP</span><span>MySQL</span><span>PostgreSQL</span><span>Apache</span></div>` },

      wifi: { file: 'hobbies.txt', html: `
        <p class="cmd">$ iw dev wlan0 scan | grep SSID</p>
        <ul class="list">
          <li><b>Sport</b> : handball pendant 7 ans (club de Poisy), VTT, snowboard</li>
          <li><b>Jeux</b> : jeux vidéo en coop / multijoueur (CS2), jeux de société</li>
          <li><b>Voyages</b> : Europe, Japon, Afrique du Sud, Maroc</li>
          <li><b>Bénévolat</b> : aide aux devoirs d'un enfant de 6 ans</li>
        </ul>` },

      prn: { file: 'CV_Timothee_Mendy.pdf', html: `
        <p class="cmd">$ lp -d PRN-01 CV_Timothee_Mendy.pdf</p>
        <p class="ok">request id is PRN-01-2026 (1 file(s))</p>
        <p>Mon CV complet : formation, compétences réseau &amp; systèmes, projets et centres d'intérêt, sur une page.</p>
        <p>
          <a class="btn" href="assets/CV_Timothee_Mendy.pdf" download>⇩ TÉLÉCHARGER</a>
          <a class="btn" href="assets/CV_Timothee_Mendy.pdf" target="_blank" rel="noopener">🖶 OUVRIR / IMPRIMER</a>
        </p>` },

      tel: { file: 'contact.sip', html: `
        <p class="cmd">$ sip:t.mendy@lan --show-contacts</p>
        <ul class="ports">
          <li><span class="port">EMAIL</span><a href="mailto:mendy.timothee@gmail.com">mendy.timothee@gmail.com</a></li>
          <li><span class="port">GITHUB</span><a href="https://github.com/Lafrisette" target="_blank" rel="noopener">github.com/Lafrisette</a></li>
          <li><span class="port">LINKEDIN</span><a href="https://www.linkedin.com/in/timothee-mendy" target="_blank" rel="noopener">linkedin.com/in/timothee-mendy</a></li>
          <li><span class="port">TÉL</span><a href="tel:+33769581216">+33 7 69 58 12 16</a></li>
          <li><span class="port">LOC</span>Annecy / Poisy (74)</li>
        </ul>
        <p><a class="btn" href="assets/CV_Timothee_Mendy.pdf" download>⇩ EXTRAIRE_CV.PDF</a></p>` }
    }
  },

  en: {
    ui: {
      infected: 'INFECTION',
      classic: 'CLASSIC MODE',
      board: 'NETWORK',
      reset: 'RESET',
      close: 'CLOSE',
      hint: 'Click a device to infect it · ← ↑ → ↓ to move · Enter to infect · ² for the terminal',
      hereHint: 'Device in range → press Enter to infect it',
      pressKey: '> Press any key to take control of the virus_',
      boot: [
        'T.MENDY NETWORK OS v4.0  —  (c) 2026 T.Mendy Systems',
        '',
        'RTR-01   : WAN / LAN interfaces up ........ OK',
        'FW-01    : 42 rules loaded ................ OK',
        'CORE-SW  : VLAN 10 / 20 / 30 trunked ...... OK',
        'SRV-AD   : DNS, DHCP, Active Directory .... OK',
        'Network monitoring ...',
        '',
        '[!] WARNING: suspicious inbound traffic from WAN',
        '[!] VIRUS.EXE got past the firewall ...',
        ''
      ],
      hello: 'HI! INFECT THE NETWORK ;)',
      suggest: 'HOW ABOUT {c}?',
      idle: ['PSST… CLICK A DEVICE', 'I\'M HUNGRY FOR PACKETS…', 'FIREWALL? NOT SCARED', '100% HARMLESS, PROMISE', 'IDS? WHAT IDS?'],
      allDone: 'MISSION COMPLETE! >:)',
      pwnedTitle: 'NETWORK COMPROMISED',
      pwnedSub: 'All 9 devices are infected. Thanks for exploring my portfolio all the way! Need an intern / work-study student in network & systems administration? My IP phone is online.',
      pwnedContact: '> CONTACT',
      pwnedContinue: 'CONTINUE',
      pwnedReset: 'REINFECT',
      avSpawn: 'OH NO… AN IDS!',
      caught: ['PACKET INSPECTED!', 'SPOTTED BY THE IDS!', 'QUARANTINE… FAILED!', 'SNORT ALERT!'],
      poke: ['HEY!', 'THAT TICKLES', 'OUCH!', 'I\'M NOT A BUTTON', '0x DEAD BEEF'],
      pokeMax: 'STOP IT!!',
      god: 'GOD MODE ON — the IDS got scared.'
    },
    comps: {
      pc:   { label: 'PC-TMENDY', tag: 'WHOAMI',   name: 'About me' },
      nas:  { label: 'NAS-01',    tag: 'TIMELINE', name: 'Background' },
      web:  { label: 'SRV-WEB',   tag: 'PROJECTS', name: 'Projects' },
      rtr:  { label: 'RTR-01',    tag: 'NETWORK',  name: 'Networks & Telecom' },
      fw:   { label: 'FW-01',     tag: 'SECURITY', name: 'Cybersecurity' },
      srv:  { label: 'SRV-AD',    tag: 'SYS/DEV',  name: 'Systems & Dev' },
      wifi: { label: 'AP-WIFI',   tag: 'HOBBIES',  name: 'Interests' },
      prn:  { label: 'PRN-01',    tag: 'RESUME',   name: 'Print my resume' },
      tel:  { label: 'IP-PHONE',  tag: 'CONTACT',  name: 'Contact' }
    },
    sections: {
      pc: { file: 'whoami.exe', html: `
        <p class="cmd">$ whoami</p>
        <h2>Timothée Mendy <span class="dim">// T.Mendy</span></h2>
        <p>Student in a <b>Bachelor of Technology in Networks &amp; Telecommunications</b> (BUT R&amp;T) at IUT Annecy (Université Savoie Mont Blanc).
        I love understanding how things communicate: systems &amp; network administration,
        cybersecurity and web development.</p>
        <p class="ok">&gt; Looking for an internship / work-study position in network &amp; systems administration.</p>
        <p>Annecy / Poisy (74) — France</p>
        <h3>[languages]</h3>
        <ul class="levels">
          <li><span>French</span><span class="lv">■■■■■</span></li>
          <li><span>English</span><span class="lv">■■■■■</span></li>
          <li><span>German</span><span class="lv">■■<i>■■■</i></span></li>
          <li><span>Korean</span><span class="lv">■■<i>■■■</i></span></li>
        </ul>
        <h3>[soft_skills]</h3>
        <div class="tags"><span>Good listener</span><span>Team player</span><span>Versatile</span><span>Curious</span><span>Respectful</span></div>` },

      nas: { file: 'archives/timeline.log', html: `
        <p class="cmd">$ ls /mnt/nas/archives --sort=date</p>
        <h3>Education</h3>
        <ul class="timeline">
          <li><span class="date">2024 → …</span><b>BUT Networks &amp; Telecommunications</b><br>IUT Annecy — Université Savoie Mont Blanc<br><span class="dim">IT systems administration track</span></li>
          <li><span class="date">2023 – 2024</span><b>1st year of engineering prep</b><br>ECE Lyon</li>
          <li><span class="date">2020 – 2023</span><b>French Baccalaureate — Maths, Computer Science</b><br>Lycée Louis Lachenal</li>
        </ul>
        <h3>Experience</h3>
        <ul class="timeline">
          <li><span class="date">Internship</span><b>SALOMON</b> — one-week internship<br>Discovered marketing, design and production (snowboards).</li>
        </ul>` },

      web: { file: '/var/www/projects', html: `
        <p class="cmd">$ ls -la /var/www/projects</p>
        <div class="grid">
          <div class="proj"><h3>AD user management</h3><p>Automated creation of 100 users in Active Directory, DNS and DHCP server configuration.</p><div class="tags"><span>Windows Server</span><span>AD DS</span><span>PowerShell</span><span>Bash</span></div></div>
          <div class="proj"><h3>Dynamic website</h3><p>Full website built from scratch with a database, hosted on Apache. Hardening and debugging.</p><div class="tags"><span>HTML5</span><span>CSS3</span><span>PHP</span><span>MySQL</span><span>Apache</span></div></div>
          <div class="proj"><h3>Foot-traffic analysis</h3><p>Study of a city's foot traffic using Python scripts.</p><div class="tags"><span>Python</span><span>Data</span></div></div>
          <div class="proj"><h3>Signal denoising</h3><p>Processing a noisy signal to recover the useful information (telecommunications).</p><div class="tags"><span>Telecom</span><span>Signal</span></div></div>
          <div class="proj"><h3>PWA</h3><p>An installable web application (Progressive Web App).</p><p><a href="pwa/" target="_blank" rel="noopener">▶ live demo</a></p><div class="tags"><span>HTML</span><span>CSS</span><span>JavaScript</span><span>API</span></div></div>
          <div class="proj"><h3>VIRUS.EXE</h3><p>This portfolio: a pixel-art SVG network infected by a virus. 100% vanilla.</p><div class="tags"><span>SVG</span><span>JavaScript</span><span>CSS</span></div></div>
        </div>` },

      rtr: { file: 'running-config', html: `
        <p class="cmd">RTR-01# show running-config | section skills</p>
        <ul class="list">
          <li><b>Cisco</b> router / switch configuration (including via console port)</li>
          <li>LAN design with <b>VLANs</b>, static and dynamic routing (<b>OSPF</b>)</li>
          <li>Primary / secondary <b>DNS</b> (Bind9, Windows DNS) and <b>DHCP</b> servers</li>
          <li>Packet analysis and monitoring with <b>Wireshark</b></li>
          <li>Physical cabling and patch-panel / rack organisation</li>
          <li>Network monitoring and troubleshooting</li>
          <li>Technical documentation and network diagrams</li>
        </ul>` },

      fw: { file: 'rules.conf', html: `
        <p class="cmd">FW-01# show security policies</p>
        <ul class="list">
          <li>Network hardening: <b>ACLs</b>, <b>IDS / IPS</b></li>
          <li>Segmentation: DMZ, user / server / guest VLANs</li>
          <li>Network packet analysis (<b>Wireshark</b>)</li>
          <li>Offensive / defensive environment on <b>Kali Linux</b></li>
          <li>Web application hardening</li>
        </ul>
        <p class="dim">&gt; Note: this virus is 100% harmless. Promise.</p>` },

      srv: { file: 'stack.ps1', html: `
        <p class="cmd">PS C:\\&gt; Get-Skills | Format-Table</p>
        <h3>Systems</h3>
        <div class="tags"><span>Windows Server</span><span>Active Directory</span><span>DNS</span><span>DHCP</span><span>Ubuntu</span><span>Debian</span><span>Kali</span></div>
        <h3>Scripting &amp; automation</h3>
        <div class="tags"><span>Python</span><span>Bash</span><span>PowerShell</span></div>
        <h3>Web development</h3>
        <div class="tags"><span>HTML5</span><span>CSS</span><span>JavaScript</span><span>PHP</span><span>MySQL</span><span>PostgreSQL</span><span>Apache</span></div>` },

      wifi: { file: 'hobbies.txt', html: `
        <p class="cmd">$ iw dev wlan0 scan | grep SSID</p>
        <ul class="list">
          <li><b>Sports</b>: handball for 7 years (Poisy club), mountain biking, snowboarding</li>
          <li><b>Games</b>: co-op / multiplayer video games (CS2), board games</li>
          <li><b>Travel</b>: Europe, Japan, South Africa, Morocco</li>
          <li><b>Volunteering</b>: homework help for a 6-year-old child</li>
        </ul>` },

      prn: { file: 'CV_Timothee_Mendy.pdf', html: `
        <p class="cmd">$ lp -d PRN-01 CV_Timothee_Mendy.pdf</p>
        <p class="ok">request id is PRN-01-2026 (1 file(s))</p>
        <p>My full resume: education, network &amp; systems skills, projects and interests, on one page (in French).</p>
        <p>
          <a class="btn" href="assets/CV_Timothee_Mendy.pdf" download>⇩ DOWNLOAD</a>
          <a class="btn" href="assets/CV_Timothee_Mendy.pdf" target="_blank" rel="noopener">🖶 OPEN / PRINT</a>
        </p>` },

      tel: { file: 'contact.sip', html: `
        <p class="cmd">$ sip:t.mendy@lan --show-contacts</p>
        <ul class="ports">
          <li><span class="port">EMAIL</span><a href="mailto:mendy.timothee@gmail.com">mendy.timothee@gmail.com</a></li>
          <li><span class="port">GITHUB</span><a href="https://github.com/Lafrisette" target="_blank" rel="noopener">github.com/Lafrisette</a></li>
          <li><span class="port">LINKEDIN</span><a href="https://www.linkedin.com/in/timothee-mendy" target="_blank" rel="noopener">linkedin.com/in/timothee-mendy</a></li>
          <li><span class="port">PHONE</span><a href="tel:+33769581216">+33 7 69 58 12 16</a></li>
          <li><span class="port">LOC</span>Annecy / Poisy (74), France</li>
        </ul>
        <p><a class="btn" href="assets/CV_Timothee_Mendy.pdf" download>⇩ EXTRACT_CV.PDF</a></p>` }
    }
  }
};
