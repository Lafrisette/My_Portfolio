# VIRUS.EXE — Portfolio de Timothée Mendy

> Un petit virus en pixel art se propage dans un réseau d'entreprise.
> Chaque équipement infecté ouvre une section du portfolio.

**▶ Voir le site : https://lafrisette.github.io/My_Portfolio/**

![HTML](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Sans dépendance](https://img.shields.io/badge/d%C3%A9pendances-0-39ff14)
![FR / EN](https://img.shields.io/badge/langues-FR%20%7C%20EN-4aa8ff)

---

## 👤 À propos

- Étudiant **BUT Réseaux & Télécommunications** à l'IUT d'Annecy
- **Alternant Opérations Réseau** chez ANSAM HOLDING SA (sept. 2026 – sept. 2028)
- Domaines : réseau (Cisco, HPE, Fortinet), cybersécurité, systèmes Windows / Linux

## 🦠 Le concept

Le visiteur incarne un virus qui entre par Internet puis traverse le réseau :
WAN → routeur → pare-feu → DMZ → cœur de réseau → VLAN utilisateurs, serveurs et Wi-Fi.
Il faut infecter les 9 équipements pour tout découvrir, et un dernier serveur reste verrouillé en bonus.

| Équipement | Section |
|---|---|
| `PC-TMENDY` | Qui suis-je ? |
| `NAS-01` | Parcours (timeline) |
| `SRV-WEB` | Projets |
| `CORE-SW` | Compétences (une catégorie par port) |
| `RTR-01` | Langues |
| `FW-01` | Règles du pare-feu |
| `PRN-01` | Imprimer / télécharger le CV |
| `CONSOLE` | Hobbies |
| `IP-PHONE` | Contact |
| `SRV-AD` | ??? (bonus) |

## ✨ Fonctionnalités

- Carte réseau en **SVG pixel art**, avec un écran propre à chaque équipement (bureau du PC, TV de la console, téléphone IP…)
- **Terminal intégré**, avec autocomplétion (Tab) et historique (↑ ↓)
- **IDS** qui patrouille sur les câbles
- **Sons chiptune**, écran de boot, barre d'infection dans le HUD
- **Bilingue FR / EN** et **mode classique** (version lisible sans le jeu)
- **Version mobile** : carte verticale et commandes tactiles
- **Compteur de visites** via CounterAPI (aucune donnée personnelle envoyée)
- Quelques easter eggs cachés…

## 🎮 Commandes

| Action | Touche |
|---|---|
| Se déplacer | `←` `↑` `→` `↓` (ou `ZQSD` / `WASD`) |
| Infecter l'équipement sélectionné | `Entrée` ou `Espace` |
| Ouvrir le terminal | `²` ou `` ` `` |
| Fermer un écran | `Échap` |

À la souris ou au doigt, il suffit de cliquer sur un équipement.

### Terminal

```text
help              liste des commandes
whoami            qui suis-je ?
ls                lister les équipements
open <eq>         envoyer le virus sur un équipement (ex : open srv)
scan              scanner le réseau (façon nmap)
ping <eq>         tester un équipement
traceroute <eq>   suivre le chemin depuis Internet
show vlan         afficher les VLAN
status            état de l'infection
neofetch          infos système
ifconfig          interfaces réseau
cv                télécharger le CV
contact           appeler le téléphone IP
ids on|off        activer / désactiver l'IDS
lang fr|en        changer de langue
sound on|off      activer / couper le son
stats             nombre de visiteurs
history · clear · exit
```

## 🚀 Lancer en local

Il n'y a ni dépendance ni étape de build : le site est fait de fichiers statiques.

```bash
git clone https://github.com/Lafrisette/My_Portfolio.git
cd My_Portfolio
python -m http.server 8000
```

Ensuite, ouvrir http://localhost:8000. Un serveur local est préférable à l'ouverture directe de `index.html`, qui peut bloquer certaines requêtes.

## 🗂️ Structure

```text
My_Portfolio/
├── index.html            # page unique : boot, HUD, carte, écrans, terminal
├── css/
│   ├── style.css         # carte, HUD, terminal, thème
│   └── screens.css       # écrans de chaque équipement
├── js/
│   ├── content.js        # TOUT le texte du site (FR / EN) + statut + compteur
│   ├── app.js            # carte réseau, déplacements, infection, IDS
│   ├── screens.js        # rendu de l'écran de chaque équipement
│   ├── term.js           # terminal et ses commandes
│   ├── fx.js             # sons chiptune et effets
│   └── counter.js        # compteur de visites (CounterAPI)
├── assets/               # CV en PDF
└── legacy-motherboard/   # ancienne version « carte mère » du portfolio
```

## ✏️ Mettre à jour le contenu

Tout se passe dans [`js/content.js`](js/content.js) :

- **`window.STATUS`** : la phrase de statut (FR / EN). Elle se répercute partout (bureau du PC, terminal, timeline, mode classique). Passer `recherche: true` ajoute un encart « Ton entreprise ? » à la fin de la timeline.
- **`window.COUNTER`** : le workspace et le compteur CounterAPI. Laisser `workspace` vide désactive le compteur.
- Le reste du fichier contient les textes de chaque section, en français puis en anglais.

Après une modification du CSS ou du JS, il faut **incrémenter la version** dans les `?v=…` de `index.html`, sinon les visiteurs gardent l'ancienne version en cache.

## 🌐 Déploiement

Le site est hébergé sur **GitHub Pages**, depuis la branche `main`. Chaque push sur `main` met le site en ligne.

## 📬 Contact

- LinkedIn : [timothee-mendy](https://www.linkedin.com/in/timothee-mendy)
- GitHub : [Lafrisette](https://github.com/Lafrisette)
- Ou plus simplement : infecter le téléphone IP sur le site 😉
