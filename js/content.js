/* =========================================================
   VIRUS.EXE v4 — Contenu du portfolio (FR / EN)
   Tout le texte du site est ici, sous forme de données.
   Chaque équipement du réseau affiche une partie :
     pc → whoami · nas → parcours · web → projets · sw → compétences
     rtr → langues · fw → règles (easter eggs) · prn → CV
     console → hobbies · tel → contact · srv → bonus verrouillé
   ========================================================= */

/* ╔═══════════════════════════════════════════════════════╗
   ║  ✏️  TON STATUT — à modifier quand ta situation change  ║
   ╚═══════════════════════════════════════════════════════╝
   Change seulement les deux phrases entre guillemets (fr / en)
   et mets « recherche » à true si tu cherches quelque chose.
   Le site se met à jour tout seul : bureau du PC, imprimante,
   terminal (whoami), mode classique et timeline du NAS.

   Exemples :
     fr: 'En recherche de stage en administration réseaux & systèmes',
     en: 'Looking for an internship in network & systems administration',
     recherche: true

     fr: 'En recherche d\'emploi — administrateur réseaux & systèmes',
     en: 'Looking for a job — network & systems administrator',
     recherche: true

   ⚠️ Si ta phrase contient une apostrophe, écris-la \'  (ex : d\'emploi)
*/
window.STATUS = {
  fr: 'Alternant Opérations Réseau chez ANSAM HOLDING SA · sept. 2026 – sept. 2028',
  en: 'Network Operations apprentice at ANSAM HOLDING SA · Sep 2026 – Sep 2028',
  recherche: false // true = ajoute le snapshot « Ton entreprise ? » à la fin de la timeline
};

/* ╔═══════════════════════════════════════════════════════╗
   ║  👁  COMPTEUR DE VISITES (service gratuit CounterAPI)   ║
   ╚═══════════════════════════════════════════════════════╝
   Mets ici le nom de ton workspace et de ton compteur créés sur
   https://counterapi.dev  (laisse workspace vide pour désactiver).
   Une visite = 1 navigateur par jour (un F5 ne compte pas).
*/
window.COUNTER = {
  workspace: 'tmendy_visites', // le « Slug » du workspace (pas son nom)
  compteur: 'visites-portfolio' // l'« API Slug » du compteur
};

window.CONTENT = {
  fr: {
    ui: {
      infected: 'INFECTION',
      classic: 'MODE CLASSIQUE',
      board: 'RÉSEAU',
      back: '◀ RETOUR AU MODE INTERACTIF',
      reset: 'RESET',
      close: 'FERMER',
      hint: 'Clique sur un équipement pour l\'infecter · ← ↑ → ↓ pour te déplacer · Entrée pour infecter · ² pour le terminal',
      hintTouch: 'Touche un équipement pour l\'infecter · bouton >_ pour le terminal',
      hereHint: 'Équipement à portée → Entrée pour l\'infecter',
      pressKey: '> Appuie sur une touche pour prendre le contrôle du virus_',
      boot: [
        'T.MENDY NETWORK OS v4.0  —  (c) 2026 T.Mendy Systems',
        '',
        'RTR-01   : interfaces WAN / LAN up ........ OK',
        'FW-01    : 9 règles (très sérieuses) ...... OK',
        'CORE-SW  : VLAN 10 / 20 / 30 trunkés ...... OK',
        'SRV-AD   : accès verrouillé ............... OK',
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
      locked: 'ACCESS DENIED… INFECTE LE RESTE',
      unlocked: 'SRV-AD DEVERROUILLE !',
      pwnedTitle: 'NETWORK COMPROMISED',
      pwnedSub: 'Les 9 équipements sont infectés. Merci d\'avoir exploré mon portfolio jusqu\'au bout ! Au passage… le serveur AD vient de se déverrouiller.',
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
      pc:      { label: 'PC-TMENDY', tag: 'WHOAMI',      name: 'Qui suis-je ?' },
      nas:     { label: 'NAS-01',    tag: 'PARCOURS',    name: 'Parcours' },
      web:     { label: 'SRV-WEB',   tag: 'PROJETS',     name: 'Projets' },
      sw:      { label: 'CORE-SW',   tag: 'COMPETENCES', name: 'Compétences' },
      rtr:     { label: 'RTR-01',    tag: 'LANGUES',     name: 'Langues' },
      fw:      { label: 'FW-01',     tag: 'REGLES',      name: 'Règles du pare-feu' },
      prn:     { label: 'PRN-01',    tag: 'CV',          name: 'Imprimer mon CV' },
      console: { label: 'CONSOLE',   tag: 'HOBBIES',     name: 'Hobbies' },
      tel:     { label: 'IP-PHONE',  tag: 'CONTACT',     name: 'Contact' },
      srv:     { label: 'SRV-AD',    tag: '???',         name: 'Serveur AD (bonus)' }
    },

    /* ---------- PC : bureau ---------- */
    whoami: {
      os: 'T.OS 4.0',
      start: 'DÉMARRER',
      name: 'Timothée Mendy',
      handle: 'T.Mendy',
      files: {
        me:   { icon: 'moi.txt',        title: 'moi.txt' },
        goal: { icon: 'statut.exe',     title: 'statut.exe' },
        qual: { icon: 'qualites.cfg',   title: 'qualites.cfg' },
        loc:  { icon: 'localisation',   title: 'localisation.map' },
        cv:   { icon: 'CV.pdf',         title: 'CV.pdf' },
        bin:  { icon: 'Corbeille',      title: 'Corbeille' }
      },
      intro: 'Étudiant en BUT Réseaux & Télécommunications à l\'IUT d\'Annecy (Université Savoie Mont Blanc), avec une expérience en opérations réseau dans une entreprise suisse (migration VPN, FortiManager). J\'aime comprendre comment les choses communiquent : administration systèmes & réseaux, cybersécurité et développement web.',
      goal: '', // rempli automatiquement avec STATUS (en haut du fichier)
      goalBtn: '→ Me contacter',
      qualities: ['À l\'écoute', 'Travail en équipe', 'Polyvalent', 'Curieux', 'Respectueux'],
      location: 'Annecy / Poisy (74) — Haute-Savoie, France',
      bin: ['bug_2023_final_v2.js', 'motivation_lundi.tmp', 'comic_sans.ttf'],
      binNote: 'La corbeille contient 3 éléments. Ils ne reviendront pas.',
      open: 'Ouvrir'
    },

    /* ---------- NAS : parcours ---------- */
    timeline: {
      title: 'NAS-01 · Snapshots du parcours',
      hint: '← → pour parcourir les sauvegardes',
      used: 'Espace utilisé',
      items: [
        { date: 'Stage de 3e', title: 'SALOMON — stage d\'observation de 3e', place: 'Annecy · 1 semaine au collège', text: 'Ma première immersion en entreprise : découverte du marketing, du design et de la production (snowboard).', kind: 'exp' },
        { date: '2020 – 2023', title: 'Bac Général — Mathématiques, NSI', place: 'Lycée Louis Lachenal', text: 'Spécialités maths et numérique & sciences informatiques : les premières lignes de code.', kind: 'edu' },
        { date: '2023 – 2024', title: '1re année prépa ingénieur', place: 'ECE Lyon', text: 'Une année de prépa intégrée en école d\'ingénieurs.', kind: 'edu' },
        { date: '2024 → …', title: 'BUT Réseaux & Télécommunications', place: 'IUT d\'Annecy — Université Savoie Mont Blanc', text: 'Parcours administration des systèmes informatiques : routage, VLAN, serveurs, sécurité.', kind: 'edu' },
        { date: '7 avr. – 27 juin 2026', title: 'ANSAM HOLDING SA — Stagiaire Opérations Réseau', place: 'Entreprise suisse · stage de 3 mois', text: 'Projets de migration d\'une solution VPN et support réseau.', kind: 'exp' },
        { date: 'Sept. 2026 – sept. 2028', title: 'ANSAM HOLDING SA — Alternant Opérations Réseau', place: 'Entreprise suisse · alternance de 2 ans', text: 'Projets de déploiement et d\'administration d\'un FortiManager.', kind: 'exp' },
        { date: 'Prochain snapshot', title: 'Alternance', place: 'Ton entreprise ?', text: 'Administration réseaux & systèmes. Ce snapshot n\'existe pas encore… à toi de jouer.', kind: 'next' }
      ]
    },

    /* ---------- Serveur web : projets ---------- */
    projects: {
      url: 'http://172.16.0.10/projets',
      title: 'Mes projets',
      all: 'Tous',
      items: [
        { title: 'Gestion d\'utilisateurs AD', text: 'Création automatisée de 100 utilisateurs dans Active Directory, configuration des serveurs DNS et DHCP.', tags: ['Windows Server', 'AD DS', 'PowerShell', 'Bash'], cat: 'Systèmes' },
        { title: 'Site web dynamique', text: 'Site complet from scratch avec base de données, hébergé sous Apache. Sécurisation et débogage.', tags: ['HTML5', 'CSS3', 'PHP', 'MySQL', 'Apache'], cat: 'Web' },
        { title: 'Analyse de fréquentation', text: 'Étude de la fréquentation d\'une ville à l\'aide de scripts Python.', tags: ['Python', 'Data'], cat: 'Data' },
        { title: 'Débruitage de signal', text: 'Traitement d\'un signal bruité pour en extraire l\'information utile.', tags: ['Télécom', 'Signal'], cat: 'Télécom' },
        { title: 'Application Web Progressive', text: 'Création d\'une PWA connectée à une API, en HTML, CSS et JavaScript.', tags: ['HTML', 'CSS', 'JavaScript', 'API'], cat: 'Web' },
        { title: 'VIRUS.EXE', text: 'Ce portfolio : un réseau en pixel art SVG infecté par un virus. 100% vanilla.', tags: ['SVG', 'JavaScript', 'CSS'], cat: 'Web' }
      ]
    },

    /* ---------- Switch : compétences (un port = un domaine) ---------- */
    skills: {
      title: 'CORE-SW#  show interfaces status',
      hint: 'Clique sur un port',
      linkUp: 'connected',
      domains: [
        { port: 'Gi0/1', name: 'RÉSEAU', color: '#4aa8ff', items: ['Routeurs, switchs & firewalls : Cisco, HPE, Fortinet', 'LAN, VLAN, WLAN, routage statique & dynamique (OSPF)', 'DNS primaire / secondaire (Bind9, Windows DNS), DHCP', 'Configuration d\'équipements via le port console', 'Câblage & organisation d\'une baie de brassage', 'Surveillance & analyse réseau (Wireshark)'] },
        { port: 'Gi0/2', name: 'CYBER', color: '#ff2e63', items: ['Certification Stormshield', 'Firewalls Fortinet, FortiManager', 'ACL, IDS / IPS', 'Segmentation : DMZ, VLAN', 'Kali Linux', 'Sécurisation de sites web'] },
        { port: 'Gi0/3', name: 'SYSTÈMES', color: '#b36bff', items: ['Windows Server, Active Directory DS', 'Linux : Ubuntu, Debian, Kali', 'Hébergement & déploiement (Apache)'] },
        { port: 'Gi0/4', name: 'DEV WEB', color: '#ffb000', items: ['HTML5, CSS, JavaScript, PHP', 'Bases de données : MySQL, PostgreSQL', 'Débogage & optimisation de sites'] },
        { port: 'Gi0/5', name: 'SCRIPTING', color: '#39ff14', items: ['Python', 'Bash', 'PowerShell', 'Automatisation (création d\'utilisateurs, configs)'] },
        { port: 'Gi0/6', name: 'TRANSVERSE', color: '#00e5ff', items: ['Documentation technique', 'Schémas réseau', 'Travail en équipe'] }
      ]
    },

    /* ---------- Routeur : langues (NAT = traduction) ---------- */
    languages: {
      title: 'RTR-01#  show ip nat translations',
      cols: ['Inside', 'Outside', 'Langue', 'Niveau'],
      note: 'NAT : Network Address Translation. Le routeur traduit les adresses, moi je traduis les langues.',
      items: [
        { word: 'Bonjour', lang: 'Français', level: 5, tag: 'natif' },
        { word: 'Hello', lang: 'Anglais', level: 5, tag: 'TOEIC 920' },
        { word: 'Hallo', lang: 'Allemand', level: 2, tag: 'scolaire' },
        { word: '안녕하세요', lang: 'Coréen', level: 2, tag: 'en apprentissage' }
      ]
    },

    /* ---------- Pare-feu : règles + easter eggs ---------- */
    firewall: {
      title: 'FW-01#  show access-list',
      hint: 'Certaines règles sont cliquables…',
      cols: ['#', 'Action', 'Source', 'Destination', 'Commentaire'],
      rules: [
        { act: 'ALLOW',  src: 'recruteur',      dst: 'contact:2026',    com: 'toujours ouvert',         egg: 'recruiter' },
        { act: 'ALLOW',  src: 'café',           dst: 'cerveau',      com: 'priorité critique',          egg: 'coffee' },
        { act: 'DENY',   src: 'lundi 8h',       dst: 'motivation',   com: 'chargement en cours…',       egg: 'monday' },
        { act: 'DROP',   src: 'Comic Sans',     dst: '*',            com: 'pour la sécurité de tous',   egg: 'comic' },
        { act: 'ALLOW',  src: 'CS2',            dst: 'soirée',       com: 'après les TP, promis',       egg: 'cs2' },
        { act: 'DENY',   src: 'ping',           dst: 'moi@examen',   com: 'ne pas déranger',            egg: 'exam' },
        { act: 'LOG',    src: 'virus.exe',      dst: '*',            com: 'on te voit…',                egg: 'virus' },
        { act: 'REJECT', src: 'théière',        dst: 'HTTP 418',     com: 'I\'m a teapot',              egg: 'teapot' },
        { act: '????',   src: '????',           dst: '????',         com: 'règle cachée',               egg: 'secret', hidden: true }
      ],
      eggs: {
        recruiter: ['> Port 2026 ouvert. Connexion acceptée.', '> Le téléphone IP attend ton appel.'],
        coffee: ['> Remplissage de la tasse…'],
        monday: ['> Chargement de la motivation…'],
        comic: ['> ALERTE : Comic Sans a franchi le pare-feu !!'],
        cs2: ['> Connexion au serveur… ping 12 ms.', '> « Rush B, no stop. »'],
        exam: ['> PING moi@examen', 'Request timed out.', 'Request timed out.', 'Request timed out.', '> Concentration maximale.'],
        virus: ['[IDS] ALERTE : virus.exe détecté sur le réseau…', '[IDS] …ah, c\'est toi. Continue.'],
        teapot: ['> HTTP/1.1 418 I\'m a teapot'],
        secret: ['> Règle cachée déchiffrée :', '> ↑ ↑ ↓ ↓ ← → ← → B A  (sur la carte)']
      }
    },

    /* ---------- Imprimante : CV ---------- */
    cv: {
      title: 'PRN-01 · Impression en cours…',
      job: 'lp -d PRN-01 CV_Timothee_Mendy.pdf',
      done: 'request id is PRN-01-2026 (1 file(s))',
      role: '', // rempli automatiquement avec STATUS
      sections: ['Formation', 'Compétences', 'Expériences & projets', 'Langues', 'Centres d\'intérêt'],
      download: '⇩ TÉLÉCHARGER',
      open: '🖶 OUVRIR / IMPRIMER'
    },

    /* ---------- Console : hobbies ---------- */
    hobbies: {
      press: 'PRESS START',
      pressHint: 'Entrée ou clic',
      select: 'CHOISIS TON HOBBY',
      nav: '← → ↑ ↓ pour choisir',
      secret: { title: '???', stat: 'CARTOUCHE INCONNUE', text: 'Une cartouche sans étiquette… Entrée (ou clic) pour l\'insérer.' },
      snake: {
        title: 'SNAKE.EXE',
        help: '← ↑ → ↓ : dirige le virus · mange les paquets',
        score: 'PAQUETS', best: 'RECORD',
        ready: 'Appuie sur une flèche pour commencer',
        over: 'GAME OVER', newBest: 'NOUVEAU RECORD !',
        again: 'Entrée : rejouer · Échap : menu'
      },
      items: [
        { id: 'handball', title: 'Handball', stat: '7 ANS DE CLUB', text: 'Sept ans de handball au club de Poisy : esprit d\'équipe et cardio.' },
        { id: 'vtt', title: 'VTT', stat: 'TOUT TERRAIN', text: 'Du VTT dès que possible, la Haute-Savoie s\'y prête bien.' },
        { id: 'snow', title: 'Snowboard', stat: 'ALTITUDE MAX', text: 'Snowboard en montagne, l\'hiver commence trop tard chaque année.' },
        { id: 'cs2', title: 'CS2 & coop', stat: 'TEAM PLAY', text: 'Jeux vidéo en coopération et multijoueur, surtout CS2 : stratégie d\'équipe, communication et réflexes.' },
        { id: 'board', title: 'Jeux de société', stat: 'STRATÉGIE', text: 'Les soirées jeux de société, autour d\'une table plutôt que d\'un écran.' },
        { id: 'travel', title: 'Voyages', stat: '4 RÉGIONS', text: 'Découvrir de nouvelles cultures : Europe, Japon, Afrique du Sud, Maroc.' },
        { id: 'help', title: 'Bénévolat', stat: '+1 KARMA', text: 'Aide aux devoirs pour un enfant de 6 ans dans le besoin.' }
      ]
    },

    /* ---------- Téléphone : contact ---------- */
    contact: {
      title: 'Contacts',
      calling: 'Appel en cours…',
      items: [
        { label: 'Email', value: 'mendy.timothee@gmail.com', href: 'mailto:mendy.timothee@gmail.com' },
        { label: 'LinkedIn', value: 'timothee-mendy', href: 'https://www.linkedin.com/in/timothee-mendy' },
        { label: 'GitHub', value: 'Lafrisette', href: 'https://github.com/Lafrisette' },
        { label: 'Téléphone', value: '+33 7 69 58 12 16', href: 'tel:+33769581216' }
      ],
      location: 'Annecy / Poisy (74)'
    },

    /* ---------- SRV-AD : bonus verrouillé ---------- */
    secret: {
      lockedTitle: 'ACCESS DENIED',
      lockedText: 'Ce serveur ne s\'ouvre qu\'aux virus qui ont infecté tout le réseau.',
      title: 'Domain Admin obtenu 👑',
      text: 'Bravo, tu as les pleins pouvoirs sur le réseau : tu as tout vu de mon parcours, mes projets et mes compétences. Il ne reste plus qu\'une chose à faire…',
      link: '☎ Me contacter',
      thanks: 'Merci d\'avoir joué jusqu\'au bout. — T.Mendy'
    }
  },

  en: {
    ui: {
      infected: 'INFECTION',
      classic: 'CLASSIC MODE',
      board: 'NETWORK',
      back: '◀ BACK TO INTERACTIVE MODE',
      reset: 'RESET',
      close: 'CLOSE',
      hint: 'Click a device to infect it · ← ↑ → ↓ to move · Enter to infect · ² for the terminal',
      hintTouch: 'Tap a device to infect it · >_ button for the terminal',
      hereHint: 'Device in range → press Enter to infect it',
      pressKey: '> Press any key to take control of the virus_',
      boot: [
        'T.MENDY NETWORK OS v4.0  —  (c) 2026 T.Mendy Systems',
        '',
        'RTR-01   : WAN / LAN interfaces up ........ OK',
        'FW-01    : 9 (very serious) rules ......... OK',
        'CORE-SW  : VLAN 10 / 20 / 30 trunked ...... OK',
        'SRV-AD   : access locked .................. OK',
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
      locked: 'ACCESS DENIED… INFECT THE REST',
      unlocked: 'SRV-AD UNLOCKED!',
      pwnedTitle: 'NETWORK COMPROMISED',
      pwnedSub: 'All 9 devices are infected. Thanks for exploring my portfolio all the way! By the way… the AD server just unlocked.',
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
      pc:      { label: 'PC-TMENDY', tag: 'WHOAMI',    name: 'About me' },
      nas:     { label: 'NAS-01',    tag: 'TIMELINE',  name: 'Background' },
      web:     { label: 'SRV-WEB',   tag: 'PROJECTS',  name: 'Projects' },
      sw:      { label: 'CORE-SW',   tag: 'SKILLS',    name: 'Skills' },
      rtr:     { label: 'RTR-01',    tag: 'LANGUAGES', name: 'Languages' },
      fw:      { label: 'FW-01',     tag: 'RULES',     name: 'Firewall rules' },
      prn:     { label: 'PRN-01',    tag: 'RESUME',    name: 'Print my resume' },
      console: { label: 'CONSOLE',   tag: 'HOBBIES',   name: 'Hobbies' },
      tel:     { label: 'IP-PHONE',  tag: 'CONTACT',   name: 'Contact' },
      srv:     { label: 'SRV-AD',    tag: '???',       name: 'AD server (bonus)' }
    },

    whoami: {
      os: 'T.OS 4.0',
      start: 'START',
      name: 'Timothée Mendy',
      handle: 'T.Mendy',
      files: {
        me:   { icon: 'me.txt',        title: 'me.txt' },
        goal: { icon: 'status.exe',    title: 'status.exe' },
        qual: { icon: 'skills.cfg',    title: 'soft_skills.cfg' },
        loc:  { icon: 'location',      title: 'location.map' },
        cv:   { icon: 'Resume.pdf',    title: 'Resume.pdf' },
        bin:  { icon: 'Recycle Bin',   title: 'Recycle Bin' }
      },
      intro: 'Student in a Bachelor of Technology in Networks & Telecommunications (BUT R&T) at IUT Annecy (Université Savoie Mont Blanc), with network operations experience in a Swiss company (VPN migration, FortiManager). I love understanding how things communicate: systems & network administration, cybersecurity and web development.',
      goal: '', // filled automatically from STATUS (top of the file)
      goalBtn: '→ Contact me',
      qualities: ['Good listener', 'Team player', 'Versatile', 'Curious', 'Respectful'],
      location: 'Annecy / Poisy (74) — Haute-Savoie, France',
      bin: ['bug_2023_final_v2.js', 'monday_motivation.tmp', 'comic_sans.ttf'],
      binNote: 'The bin holds 3 items. They are not coming back.',
      open: 'Open'
    },

    timeline: {
      title: 'NAS-01 · Career snapshots',
      hint: '← → to browse the backups',
      used: 'Storage used',
      items: [
        { date: 'Middle school', title: 'SALOMON — 9th-grade work-experience week', place: 'Annecy · 1 week, middle school', text: 'My first taste of the corporate world: discovered marketing, design and production (snowboards).', kind: 'exp' },
        { date: '2020 – 2023', title: 'French Baccalaureate — Maths, Computer Science', place: 'Lycée Louis Lachenal', text: 'Maths and computer science specialties: my first lines of code.', kind: 'edu' },
        { date: '2023 – 2024', title: '1st year of engineering prep', place: 'ECE Lyon', text: 'An integrated preparatory year in an engineering school.', kind: 'edu' },
        { date: '2024 → …', title: 'BUT Networks & Telecommunications', place: 'IUT Annecy — Université Savoie Mont Blanc', text: 'IT systems administration track: routing, VLANs, servers, security.', kind: 'edu' },
        { date: 'Apr 7 – Jun 27, 2026', title: 'ANSAM HOLDING SA — Network Operations intern', place: 'Swiss company · 3-month internship', text: 'VPN solution migration projects and network support.', kind: 'exp' },
        { date: 'Sep 2026 – Sep 2028', title: 'ANSAM HOLDING SA — Network Operations apprentice', place: 'Swiss company · 2-year work-study', text: 'Deployment and administration of a FortiManager.', kind: 'exp' },
        { date: 'Next snapshot', title: 'Work-study', place: 'Your company?', text: 'Network & systems administration. This snapshot doesn\'t exist yet… your move.', kind: 'next' }
      ]
    },

    projects: {
      url: 'http://172.16.0.10/projects',
      title: 'My projects',
      all: 'All',
      items: [
        { title: 'AD user management', text: 'Automated creation of 100 users in Active Directory, DNS and DHCP server configuration.', tags: ['Windows Server', 'AD DS', 'PowerShell', 'Bash'], cat: 'Systems' },
        { title: 'Dynamic website', text: 'Full website built from scratch with a database, hosted on Apache. Hardening and debugging.', tags: ['HTML5', 'CSS3', 'PHP', 'MySQL', 'Apache'], cat: 'Web' },
        { title: 'Foot-traffic analysis', text: 'Study of a city\'s foot traffic using Python scripts.', tags: ['Python', 'Data'], cat: 'Data' },
        { title: 'Signal denoising', text: 'Processing a noisy signal to recover the useful information.', tags: ['Telecom', 'Signal'], cat: 'Telecom' },
        { title: 'Progressive Web App', text: 'A PWA connected to an API, built with HTML, CSS and JavaScript.', tags: ['HTML', 'CSS', 'JavaScript', 'API'], cat: 'Web' },
        { title: 'VIRUS.EXE', text: 'This portfolio: a pixel-art SVG network infected by a virus. 100% vanilla.', tags: ['SVG', 'JavaScript', 'CSS'], cat: 'Web' }
      ]
    },

    skills: {
      title: 'CORE-SW#  show interfaces status',
      hint: 'Click a port',
      linkUp: 'connected',
      domains: [
        { port: 'Gi0/1', name: 'NETWORK', color: '#4aa8ff', items: ['Routers, switches & firewalls: Cisco, HPE, Fortinet', 'LAN, VLAN, WLAN, static & dynamic routing (OSPF)', 'Primary / secondary DNS (Bind9, Windows DNS), DHCP', 'Device configuration via console port', 'Cabling & patch-panel / rack organisation', 'Network monitoring & analysis (Wireshark)'] },
        { port: 'Gi0/2', name: 'CYBER', color: '#ff2e63', items: ['Stormshield certification', 'Fortinet firewalls, FortiManager', 'ACLs, IDS / IPS', 'Segmentation: DMZ, VLANs', 'Kali Linux', 'Web application hardening'] },
        { port: 'Gi0/3', name: 'SYSTEMS', color: '#b36bff', items: ['Windows Server, Active Directory DS', 'Linux: Ubuntu, Debian, Kali', 'Hosting & deployment (Apache)'] },
        { port: 'Gi0/4', name: 'WEB DEV', color: '#ffb000', items: ['HTML5, CSS, JavaScript, PHP', 'Databases: MySQL, PostgreSQL', 'Website debugging & optimisation'] },
        { port: 'Gi0/5', name: 'SCRIPTING', color: '#39ff14', items: ['Python', 'Bash', 'PowerShell', 'Automation (user creation, configs)'] },
        { port: 'Gi0/6', name: 'SOFT', color: '#00e5ff', items: ['Technical documentation', 'Network diagrams', 'Teamwork'] }
      ]
    },

    languages: {
      title: 'RTR-01#  show ip nat translations',
      cols: ['Inside', 'Outside', 'Language', 'Level'],
      note: 'NAT: Network Address Translation. The router translates addresses, I translate languages.',
      items: [
        { word: 'Bonjour', lang: 'French', level: 5, tag: 'native' },
        { word: 'Hello', lang: 'English', level: 5, tag: 'TOEIC 920' },
        { word: 'Hallo', lang: 'German', level: 2, tag: 'school level' },
        { word: '안녕하세요', lang: 'Korean', level: 2, tag: 'learning' }
      ]
    },

    firewall: {
      title: 'FW-01#  show access-list',
      hint: 'Some rules are clickable…',
      cols: ['#', 'Action', 'Source', 'Destination', 'Comment'],
      rules: [
        { act: 'ALLOW',  src: 'recruiter',   dst: 'contact:2026',    com: 'always open',           egg: 'recruiter' },
        { act: 'ALLOW',  src: 'coffee',      dst: 'brain',           com: 'critical priority',     egg: 'coffee' },
        { act: 'DENY',   src: 'monday 8am',  dst: 'motivation',      com: 'loading…',              egg: 'monday' },
        { act: 'DROP',   src: 'Comic Sans',  dst: '*',               com: 'for everyone\'s safety', egg: 'comic' },
        { act: 'ALLOW',  src: 'CS2',         dst: 'evening',         com: 'after class, promise',  egg: 'cs2' },
        { act: 'DENY',   src: 'ping',        dst: 'me@exam',         com: 'do not disturb',        egg: 'exam' },
        { act: 'LOG',    src: 'virus.exe',   dst: '*',               com: 'we see you…',           egg: 'virus' },
        { act: 'REJECT', src: 'teapot',      dst: 'HTTP 418',        com: 'I\'m a teapot',         egg: 'teapot' },
        { act: '????',   src: '????',        dst: '????',            com: 'hidden rule',           egg: 'secret', hidden: true }
      ],
      eggs: {
        recruiter: ['> Port 2026 open. Connection accepted.', '> The IP phone is waiting for your call.'],
        coffee: ['> Filling the cup…'],
        monday: ['> Loading motivation…'],
        comic: ['> WARNING: Comic Sans got past the firewall!!'],
        cs2: ['> Connecting to server… ping 12 ms.', '> "Rush B, no stop."'],
        exam: ['> PING me@exam', 'Request timed out.', 'Request timed out.', 'Request timed out.', '> Maximum focus.'],
        virus: ['[IDS] ALERT: virus.exe detected on the network…', '[IDS] …oh, it\'s you. Carry on.'],
        teapot: ['> HTTP/1.1 418 I\'m a teapot'],
        secret: ['> Hidden rule decrypted:', '> ↑ ↑ ↓ ↓ ← → ← → B A  (on the map)']
      }
    },

    cv: {
      title: 'PRN-01 · Printing…',
      job: 'lp -d PRN-01 CV_Timothee_Mendy.pdf',
      done: 'request id is PRN-01-2026 (1 file(s))',
      role: '', // filled automatically from STATUS
      sections: ['Education', 'Skills', 'Experience & projects', 'Languages', 'Interests'],
      download: '⇩ DOWNLOAD',
      open: '🖶 OPEN / PRINT'
    },

    hobbies: {
      press: 'PRESS START',
      pressHint: 'Enter or click',
      select: 'SELECT YOUR HOBBY',
      nav: '← → ↑ ↓ to choose',
      secret: { title: '???', stat: 'UNKNOWN CARTRIDGE', text: 'A cartridge with no label… Press Enter (or click) to insert it.' },
      snake: {
        title: 'SNAKE.EXE',
        help: '← ↑ → ↓ : steer the virus · eat the packets',
        score: 'PACKETS', best: 'BEST',
        ready: 'Press an arrow key to start',
        over: 'GAME OVER', newBest: 'NEW RECORD!',
        again: 'Enter: play again · Esc: menu'
      },
      items: [
        { id: 'handball', title: 'Handball', stat: '7 YEARS IN CLUB', text: 'Seven years of handball at the Poisy club: team spirit and cardio.' },
        { id: 'vtt', title: 'Mountain bike', stat: 'ALL TERRAIN', text: 'Mountain biking whenever I can, Haute-Savoie is perfect for it.' },
        { id: 'snow', title: 'Snowboard', stat: 'MAX ALTITUDE', text: 'Snowboarding in the mountains, winter always starts too late.' },
        { id: 'cs2', title: 'CS2 & co-op', stat: 'TEAM PLAY', text: 'Co-op and multiplayer video games, mostly CS2: team strategy, communication and reflexes.' },
        { id: 'board', title: 'Board games', stat: 'STRATEGY', text: 'Board game nights, around a table rather than a screen.' },
        { id: 'travel', title: 'Travel', stat: '4 REGIONS', text: 'Discovering new cultures: Europe, Japan, South Africa, Morocco.' },
        { id: 'help', title: 'Volunteering', stat: '+1 KARMA', text: 'Homework help for a 6-year-old child in need.' }
      ]
    },

    contact: {
      title: 'Contacts',
      calling: 'Calling…',
      items: [
        { label: 'Email', value: 'mendy.timothee@gmail.com', href: 'mailto:mendy.timothee@gmail.com' },
        { label: 'LinkedIn', value: 'timothee-mendy', href: 'https://www.linkedin.com/in/timothee-mendy' },
        { label: 'GitHub', value: 'Lafrisette', href: 'https://github.com/Lafrisette' },
        { label: 'Phone', value: '+33 7 69 58 12 16', href: 'tel:+33769581216' }
      ],
      location: 'Annecy / Poisy (74), France'
    },

    secret: {
      lockedTitle: 'ACCESS DENIED',
      lockedText: 'This server only opens to viruses that infected the whole network.',
      title: 'Domain Admin obtained 👑',
      text: 'Well done, you own the whole network: you have seen my background, my projects and my skills. Only one thing left to do…',
      link: '☎ Contact me',
      thanks: 'Thanks for playing all the way. — T.Mendy'
    }
  }
};

/* ---------- Applique le STATUT partout (ne pas modifier) ---------- */
['fr', 'en'].forEach((lang) => {
  const c = window.CONTENT[lang], s = window.STATUS[lang];
  c.whoami.goal = s;
  c.cv.role = s;
  if (!window.STATUS.recherche) c.timeline.items = c.timeline.items.filter((it) => it.kind !== 'next');
});
