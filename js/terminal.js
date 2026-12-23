/* ==========================================================
   terminal.js : le mini-terminal interactif (section Contact)
   ----------------------------------------------------------
   Le visiteur tape une commande, le terminal répond.

   Deux langues : le même fichier sert à index.html (français)
   et à en/index.html (anglais). Il lit la langue de la page
   (<html lang="…">) et prend les commandes de cette langue.
   Pour changer une réponse, modifie-la dans les DEUX listes
   (fr et en) ci-dessous.

   Sécurité : ce que tape le visiteur est toujours affiché comme
   du TEXTE (textContent), jamais comme du HTML (innerHTML).
   Sinon, quelqu’un pourrait glisser du code dans la page : c’est
   une faille XSS, exactement le genre d’attaque qu’un WAF bloque.
   ========================================================== */
(() => {
  'use strict';

  const boite = document.querySelector('[data-console]');
  if (!boite) return;

  const sortie = boite.querySelector('.console-out');
  const formulaire = boite.querySelector('form');
  const champ = boite.querySelector('input');

  const langue = document.documentElement.lang === 'en' ? 'en' : 'fr';
  const MAIL = 'venixoff@gmail.com';
  const LINKEDIN = 'https://www.linkedin.com/in/lucas-r-5a6667225/';
  const TRYHACKME = 'https://tryhackme.com/p/venixryf';
  // Le même PDF pour les deux pages ; la page anglaise est rangée dans un sous-dossier.
  const CV = (document.documentElement.lang === 'en' ? '../' : '') + 'cv/CV_Lucas_R_DevOps.pdf';
  const historique = [];
  let position = 0;

  // Chaque commande renvoie une liste de lignes.
  // Une ligne = un texte, ou { texte, lien } pour afficher un lien.
  const toutesLesCommandes = {
    fr: {
      aide: () => [
        'Commandes disponibles :',
        '  whoami     qui je suis',
        '  parcours   du câble au terminal, étape par étape',
        '  osi        mon parcours, couche par couche',
        '  outils     ma boîte à outils',
        '  labs       mes travaux pratiques Linux et Ansible',
        '  projets    ce que j’aime faire',
        '  stage      ce que je cherche',
        '  cv         télécharger mon CV (PDF)',
        '  contact    m’écrire',
        '  clear      effacer l’écran',
      ],
      whoami: () => [
        'Lucas R., technicien systèmes & réseaux.',
        '3 ans d’expérience en infrastructure.',
        'En formation Administrateur Système DevOps (SJT Formation, 2026–2027).',
        'Île-de-France.',
      ],
      parcours: () => [
        '2017–2020  Ipsilan Networks    câblage RJ45, baies, switchs, Wi-Fi Cisco',
        '2020–2022  VINCI pour Thales   maintenance électrique sur plans',
        '2022–2024  UBIKA               cybersécurité, WAF, démos clients',
        '2024–2026  ALP Déménagement    NAS, VPN, pare-feu, parc',
        '2026–2027  SJT Formation       Administrateur Système DevOps',
        { texte: '→ voir le parcours en détail', lien: '#cable' },
      ],
      osi: () => [
        '8  ???           (à découvrir dans la page)',
        '7  Application   WAF, reverse proxy (UBIKA) · site web (ALP)',
        '6  Présentation  format et chiffrement des données',
        '5  Session       accès distants : Guacamole, Keycloak',
        '4  Transport     pare-feu : pfSense, WatchGuard',
        '3  Réseau        VPN (ALP) · routeurs clients (UBIKA) · Packet Tracer',
        '2  Liaison       switchs (Ipsilan) · VLAN',
        '1  Physique      câblage RJ45, baies, Wi-Fi Cisco (Ipsilan)',
        { texte: '→ voir les couches en détail', lien: '#outils' },
      ],
      outils: () => [
        'Systèmes   Windows Server · Linux · Proxmox · NAS · Active Directory',
        'Réseau     TCP/IP · VLAN · VPN · pfSense · WatchGuard · Packet Tracer',
        'Sécurité   WAF · reverse proxy · Keycloak · Guacamole · Kali Linux',
        'Matériel   postes de travail · câblage RJ45 · brassage · suivi de lots',
        'DevOps     Docker · Kubernetes · Ansible · CI/CD · cloud (en formation)',
      ],
      labs: () => [
        '1  SSH et SCP         administrer un serveur Linux à distance (en binôme)',
        '2  Ansible            deux serveurs web + pare-feu, configurés en code',
        '3  Ansible + Jinja2   un seul playbook, un rôle par serveur',
        { texte: '→ voir les labs et leurs preuves', lien: '#labs' },
      ],
      projets: () => [
        'Création de contenu (informatique & IA), ambassadeur de HOH.',
        { texte: '→ voir « Ce que j’aime »', lien: '#projets' },
      ],
      stage: () => [
        'Stage conventionné de 490 h (14 semaines), en trois périodes :',
        '  21/01 → 04/03/2027',
        '  14/04 → 21/05/2027',
        '  22/06 → 15/07/2027',
        'Système, réseau, virtualisation, cloud, CI/CD, sécurité. Île-de-France.',
      ],
      cv: () => ['Mon CV, en PDF (2 pages) :', { texte: '↓ télécharger le CV', lien: CV, telecharger: true }],
      contact: () => [
        'Le plus simple : un e-mail.',
        { texte: MAIL, lien: 'mailto:' + MAIL },
        { texte: 'LinkedIn', lien: LINKEDIN },
        { texte: 'TryHackMe', lien: TRYHACKME },
        { texte: '→ ou laisser un message ici', lien: '#message' },
      ],
      ping: () => [
        'PING lucas (Île-de-France)',
        'Réponse de lucas : disponible pour un stage en 2027.',
        '1 paquet envoyé, 1 reçu, 0 % de perte.',
        { texte: '→ répondre au ping', lien: 'mailto:' + MAIL },
      ],
      sudo: () => ['Permission refusée. Les droits root, ça se gagne : 490 heures de stage d’abord.'],
      ls: () => ['cable/  terminal/  outils/  labs/  projets/  suite/  contact/'],
      exit: () => ['Avant de partir : « contact » pour m’écrire.'],
    },

    en: {
      help: () => [
        'Available commands:',
        '  whoami       who I am',
        '  career       from cable to terminal, step by step',
        '  osi          my career, layer by layer',
        '  tools        my toolbox',
        '  labs         my Linux and Ansible labs',
        '  interests    what I love doing',
        '  internship   what I’m looking for',
        '  cv           download my CV (PDF, in French)',
        '  contact      get in touch',
        '  clear        clear the screen',
      ],
      whoami: () => [
        'Lucas R., systems & network technician.',
        '3 years of infrastructure experience.',
        'Training as a DevOps System Administrator (SJT Formation, 2026–2027).',
        'Paris region (Île-de-France), France.',
      ],
      career: () => [
        '2017–2020  Ipsilan Networks    RJ45 cabling, racks, switches, Cisco Wi-Fi',
        '2020–2022  VINCI for Thales    electrical maintenance from blueprints',
        '2022–2024  UBIKA               cybersecurity, WAF, client demos',
        '2024–2026  ALP Déménagement    NAS, VPN, firewall, IT equipment',
        '2026–2027  SJT Formation       DevOps System Administrator',
        { texte: '→ see the full career path', lien: '#cable' },
      ],
      osi: () => [
        '8  ???           (find it on the page)',
        '7  Application   WAF, reverse proxy (UBIKA) · website (ALP)',
        '6  Presentation  data format and encryption',
        '5  Session       remote access: Guacamole, Keycloak',
        '4  Transport     firewalls: pfSense, WatchGuard',
        '3  Network       VPN (ALP) · client routers (UBIKA) · Packet Tracer',
        '2  Data Link     switches (Ipsilan) · VLAN',
        '1  Physical      RJ45 cabling, racks, Cisco Wi-Fi (Ipsilan)',
        { texte: '→ see the layers in detail', lien: '#outils' },
      ],
      tools: () => [
        'Systems    Windows Server · Linux · Proxmox · NAS · Active Directory',
        'Network    TCP/IP · VLAN · VPN · pfSense · WatchGuard · Packet Tracer',
        'Security   WAF · reverse proxy · Keycloak · Guacamole · Kali Linux',
        'Hardware   workstations · RJ45 cabling · rack patching · batch tracking',
        'DevOps     Docker · Kubernetes · Ansible · CI/CD · cloud (in training)',
      ],
      labs: () => [
        '1  SSH and SCP        administering a Linux server remotely (in a pair)',
        '2  Ansible            two web servers + firewall, configured as code',
        '3  Ansible + Jinja2   one playbook, one role per server',
        { texte: '→ see the labs and their results', lien: '#labs' },
      ],
      interests: () => [
        'Content creation (IT & AI), HOH ambassador.',
        { texte: '→ see “What I love”', lien: '#projets' },
      ],
      internship: () => [
        'A 490-hour internship (14 weeks) under a training agreement, in three periods:',
        '  21 Jan → 4 Mar 2027',
        '  14 Apr → 21 May 2027',
        '  22 Jun → 15 Jul 2027',
        'Systems, networking, virtualisation, cloud, CI/CD, security. Paris region.',
      ],
      cv: () => ['My CV, as a PDF (2 pages, in French):', { texte: '↓ download the CV', lien: CV, telecharger: true }],
      contact: () => [
        'The easiest way: an email.',
        { texte: MAIL, lien: 'mailto:' + MAIL },
        { texte: 'LinkedIn', lien: LINKEDIN },
        { texte: 'TryHackMe', lien: TRYHACKME },
        { texte: '→ or leave a message here', lien: '#message' },
      ],
      ping: () => [
        'PING lucas (Paris region)',
        'Reply from lucas: available for an internship in 2027.',
        '1 packet transmitted, 1 received, 0% packet loss.',
        { texte: '→ reply to the ping', lien: 'mailto:' + MAIL },
      ],
      sudo: () => ['Permission denied. Root access has to be earned: 490 hours of internship first.'],
      ls: () => ['cable/  terminal/  tools/  labs/  interests/  next/  contact/'],
      exit: () => ['Before you go: type “contact” to get in touch.'],
    },
  };

  // Autres façons d’écrire les mêmes commandes.
  // Chaque page comprend aussi les commandes de l’autre langue.
  const tousLesSynonymes = {
    fr: {
      help: 'aide', '?': 'aide', stack: 'outils', skills: 'outils', tools: 'outils',
      career: 'parcours', internship: 'stage', interests: 'projets', projects: 'projets',
      couches: 'osi', layers: 'osi', tp: 'labs', lab: 'labs', ansible: 'labs', ssh: 'labs',
      resume: 'cv', mail: 'contact', email: 'contact',
      linkedin: 'contact', tryhackme: 'contact', cls: 'clear',
    },
    en: {
      aide: 'help', '?': 'help', stack: 'tools', skills: 'tools', outils: 'tools',
      parcours: 'career', experience: 'career', stage: 'internship', projets: 'interests',
      projects: 'labs', hobbies: 'interests', couches: 'osi', layers: 'osi',
      tp: 'labs', lab: 'labs', ansible: 'labs', ssh: 'labs', resume: 'cv',
      mail: 'contact', email: 'contact', linkedin: 'contact', tryhackme: 'contact', cls: 'clear',
    },
  };

  const introuvable = {
    fr: (nom) => `${nom} : commande introuvable. Taper « aide » pour la liste.`,
    en: (nom) => `${nom}: command not found. Type “help” for the list.`,
  };

  const commandes = toutesLesCommandes[langue];
  const synonymes = tousLesSynonymes[langue];

  function ecrire(contenu, classe) {
    const p = document.createElement('p');
    if (classe) p.className = classe;
    if (typeof contenu === 'string') {
      p.textContent = contenu;
    } else {
      const a = document.createElement('a');
      a.href = contenu.lien;
      a.textContent = contenu.texte;
      if (contenu.telecharger) a.download = '';
      if (contenu.lien.startsWith('https://')) { a.target = '_blank'; a.rel = 'noopener'; }
      p.append(a);
    }
    sortie.append(p);
  }

  function executer(saisie) {
    const texte = saisie.trim();
    ecrire('lucas@portfolio:~$ ' + texte, 'echo');
    if (!texte) return;

    historique.push(texte);
    position = historique.length;

    const nom = texte.toLowerCase().split(/\s+/)[0];
    const cle = Object.hasOwn(synonymes, nom) ? synonymes[nom] : nom;

    if (cle === 'clear') {
      sortie.replaceChildren();
      return;
    }
    const commande = Object.hasOwn(commandes, cle) ? commandes[cle] : null;
    if (commande) commande().forEach((ligne) => ecrire(ligne));
    else ecrire(introuvable[langue](nom), 'err');

    sortie.scrollTop = sortie.scrollHeight;
  }

  formulaire.addEventListener('submit', (e) => {
    e.preventDefault();
    executer(champ.value);
    champ.value = '';
  });

  // Flèches haut / bas : retrouver les commandes déjà tapées, comme dans un vrai terminal.
  champ.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && position > 0) {
      e.preventDefault();
      champ.value = historique[--position];
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      position = Math.min(historique.length, position + 1);
      champ.value = historique[position] || '';
    }
  });

  // Boutons de commandes rapides (pratique sur téléphone).
  boite.querySelectorAll('[data-cmd]').forEach((bouton) => {
    bouton.addEventListener('click', () => executer(bouton.dataset.cmd));
  });

  // Les liens vers #console placent le curseur dans le terminal.
  document.querySelectorAll('a[href="#console"]').forEach((lien) => {
    lien.addEventListener('click', () => {
      setTimeout(() => champ.focus({ preventScroll: true }), 450);
    });
  });
})();
