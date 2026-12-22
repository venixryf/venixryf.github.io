/* ==========================================================
   terminal.js : le mini-terminal interactif (section Contact)
   ----------------------------------------------------------
   Le visiteur tape une commande, le terminal répond.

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

  const MAIL = 'venixoff@gmail.com';
  const LINKEDIN = 'https://www.linkedin.com/in/lucas-r-5a6667225/';
  const TRYHACKME = 'https://tryhackme.com/p/venixryf';
  const historique = [];
  let position = 0;

  // Chaque commande renvoie une liste de lignes.
  // Une ligne = un texte, ou { texte, lien } pour afficher un lien.
  const commandes = {
    aide: () => [
      'Commandes disponibles :',
      '  whoami     qui je suis',
      '  parcours   du câble au terminal, étape par étape',
      '  osi        mon parcours, couche par couche',
      '  outils     ma boîte à outils',
      '  projets    ce que j’aime faire',
      '  stage      ce que je cherche',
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
    ls: () => ['cable/  terminal/  projets/  outils/  suite/  contact/'],
    exit: () => ['Avant de partir : « contact » pour m’écrire.'],
  };

  // Autres façons d’écrire les mêmes commandes
  const synonymes = {
    help: 'aide', '?': 'aide', stack: 'outils', skills: 'outils',
    couches: 'osi', mail: 'contact', linkedin: 'contact', tryhackme: 'contact', cls: 'clear',
  };

  function ecrire(contenu, classe) {
    const p = document.createElement('p');
    if (classe) p.className = classe;
    if (typeof contenu === 'string') {
      p.textContent = contenu;
    } else {
      const a = document.createElement('a');
      a.href = contenu.lien;
      a.textContent = contenu.texte;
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
    const cle = synonymes[nom] || nom;

    if (cle === 'clear') {
      sortie.replaceChildren();
      return;
    }
    const commande = Object.hasOwn(commandes, cle) ? commandes[cle] : null;
    if (commande) commande().forEach((ligne) => ecrire(ligne));
    else ecrire(`${nom} : commande introuvable. Taper « aide » pour la liste.`, 'err');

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
