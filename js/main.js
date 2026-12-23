/* ==========================================================
   main.js : les animations liées au défilement
   ----------------------------------------------------------
   1. Mouvement réduit : on respecte le réglage du visiteur
   2. Menu mobile
   3. Apparitions au défilement
   4. Le câble qui se remplit et le paquet qui voyage
   5. Le branchement (le câble devient terminal)
   6. La démo WAF
   7. Le menu qui suit la section affichée, le bouton flottant
   8. L’écran d’arrivée (passer au clic, puis le retirer)
   9. Le bouton de langue (arriver sur la même section)

   Le même fichier sert aux deux pages : index.html (français)
   et en/index.html (anglais). Il lit la langue de la page
   (<html lang="…">) pour choisir ses textes.
   ========================================================== */
(() => {
  'use strict';

  const racine = document.documentElement;
  const anglais = racine.lang === 'en';
  const borner = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

  // 1. MOUVEMENT RÉDUIT ---------------------------------------
  // Si le visiteur a coupé les animations dans son système (ou si l’adresse
  // contient ?calme), on affiche tout d’emblée, sans mouvement.
  const calme =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    new URLSearchParams(location.search).has('calme');
  if (calme) racine.classList.add('calme');

  const observateurOk = 'IntersectionObserver' in window;

  // Pour l’effet « commande tapée », le CSS a besoin du nombre de lettres.
  document.querySelectorAll('.type').forEach((el) => {
    el.style.setProperty('--n', el.textContent.length);
  });

  // 2. MENU MOBILE --------------------------------------------
  const boutonMenu = document.querySelector('.menu-btn');
  const menu = document.getElementById('menu');
  if (boutonMenu && menu) {
    const fermer = () => {
      menu.classList.remove('is-open');
      boutonMenu.setAttribute('aria-expanded', 'false');
    };
    boutonMenu.addEventListener('click', () => {
      const ouvert = menu.classList.toggle('is-open');
      boutonMenu.setAttribute('aria-expanded', String(ouvert));
    });
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) fermer(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) { fermer(); boutonMenu.focus(); }
    });
  }

  // 3. APPARITIONS AU DÉFILEMENT ----------------------------------
  // Un « observateur » prévient quand un bloc entre à l’écran : on lui
  // ajoute alors la classe is-visible, et le CSS fait l’animation.
  const aReveler = document.querySelectorAll('[data-reveal]');
  if (calme || !observateurOk) {
    aReveler.forEach((el) => el.classList.add('is-visible'));
  } else {
    const obs = new IntersectionObserver((entrees) => {
      entrees.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          obs.unobserve(e.target); // une seule fois suffit
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    aReveler.forEach((el) => obs.observe(el));
  }

  // 4 & 5. LE CÂBLE ET LE BRANCHEMENT ------------------------------
  const pistes = [...document.querySelectorAll('[data-track]')].map((piste) => ({
    piste,
    etapes: [...piste.querySelectorAll('.step')],
  }));
  const branchement = document.querySelector('[data-plug]');

  function majDefilement() {
    const hauteur = window.innerHeight;
    const lecture = hauteur * 0.6; // le « point de lecture » : à 60 % de la hauteur de l’écran

    // Le câble se remplit jusqu’au point de lecture.
    pistes.forEach(({ piste, etapes }) => {
      const r = piste.getBoundingClientRect();
      const p = borner((lecture - r.top) / r.height);
      piste.style.setProperty('--p', p.toFixed(4));
      piste.style.setProperty('--py', (p * r.height).toFixed(1) + 'px');
      etapes.forEach((etape) => {
        etape.classList.toggle('is-lit', etape.getBoundingClientRect().top < lecture);
      });
    });

    // La prise avance pendant la première moitié de la section, puis se branche.
    if (branchement) {
      const r = branchement.getBoundingClientRect();
      const course = r.height - hauteur;
      const p = course > 0 ? borner(-r.top / course) : 1;
      const k = borner(p / 0.5);
      branchement.style.setProperty('--k', k.toFixed(4));
      branchement.classList.toggle('is-plugged', k >= 1);
    }
  }

  if (calme) {
    // Tout est déjà « branché » et « allumé ».
    pistes.forEach(({ piste, etapes }) => {
      piste.style.setProperty('--p', 1);
      etapes.forEach((etape) => etape.classList.add('is-lit'));
    });
    if (branchement) branchement.classList.add('is-plugged');
  } else {
    // On recalcule au plus une fois par image affichée (requestAnimationFrame) :
    // c’est ce qui garde le défilement fluide.
    let enAttente = false;
    const demander = () => {
      if (enAttente) return;
      enAttente = true;
      requestAnimationFrame(() => { enAttente = false; majDefilement(); });
    };
    window.addEventListener('scroll', demander, { passive: true });
    window.addEventListener('resize', demander);
    majDefilement();
  }

  // 6. LA DÉMO WAF ---------------------------------------------------
  const waf = document.querySelector('[data-waf]');
  if (waf) demoWaf(waf);

  function demoWaf(waf) {
    const voie = waf.querySelector('.waf-lane');
    const bouclier = waf.querySelector('.waf-shield');
    const journal = waf.querySelector('.waf-log');
    const annonce = waf.querySelector('[data-waf-live]');
    const compteur = waf.querySelector('[data-waf-blocked]');
    const bouton = waf.querySelector('[data-waf-attack]');

    // Des requêtes d’exemple : les normales passent, les attaques sont bloquées.
    const normales = [
      { texte: 'GET /', ok: true },
      { texte: 'GET /contact', ok: true },
      { texte: anglais ? 'POST /quote' : 'POST /devis', ok: true },
      { texte: 'GET /images/logo.png', ok: true },
    ];
    const attaques = [
      { texte: "' OR 1=1 --", ok: false, type: anglais ? 'SQL injection' : 'injection SQL' },
      { texte: '<script>alert(1)</script>', ok: false, type: 'XSS' },
      { texte: '../../etc/passwd', ok: false, type: anglais ? 'directory traversal' : 'traversée de répertoire' },
    ];
    // Les textes du journal, dans la langue de la page.
    const mots = anglais
      ? { passe: 'forwarded', bloque: 'blocked', annonce: (r) => `Request “${r.texte}” blocked by the WAF: ${r.type}.` }
      : { passe: 'transmise', bloque: 'bloquée', annonce: (r) => `Requête « ${r.texte} » bloquée par le WAF : ${r.type}.` };
    const cycle = [normales[0], attaques[0], normales[1], normales[2], attaques[1], normales[3], attaques[2]];

    let rang = 0;
    let couloir = 0;
    let bloquees = 0;
    let minuteur = null;

    function noter(req) {
      const li = document.createElement('li');
      li.className = req.ok ? 'ok' : 'bad';
      li.textContent = req.ok
        ? `200  ${req.texte}  → ${mots.passe}`
        : `403  ${req.texte}  → ${mots.bloque} (${req.type})`;
      journal.prepend(li);
      while (journal.children.length > 4) journal.lastElementChild.remove();
      if (!req.ok) compteur.textContent = String(++bloquees);
    }

    function envoyer(req) {
      if (calme) { noter(req); return; }

      const paquet = document.createElement('span');
      paquet.className = 'pkt' + (req.ok ? '' : ' bad');
      paquet.textContent = req.texte;
      paquet.style.top = ['28%', '50%', '72%'][couloir++ % 3];
      voie.append(paquet);

      const fin = voie.clientWidth - paquet.offsetWidth;
      const arret = Math.max(0, bouclier.offsetLeft - paquet.offsetWidth - 6);
      const y = 'translateY(-50%)';

      const anim = req.ok
        // Requête normale : elle traverse le WAF jusqu’à l’application.
        ? paquet.animate([
            { transform: `translateX(0) ${y}`, opacity: 0 },
            { opacity: 1, offset: 0.08 },
            { transform: `translateX(${fin}px) ${y}`, opacity: 1, offset: 0.92 },
            { transform: `translateX(${fin}px) ${y}`, opacity: 0 },
          ], { duration: 2600, easing: 'linear' })
        // Attaque : elle s’écrase sur le WAF et tombe.
        : paquet.animate([
            { transform: `translateX(0) ${y}`, opacity: 0 },
            { opacity: 1, offset: 0.12 },
            { transform: `translateX(${arret}px) ${y}`, offset: 0.6 },
            { transform: `translateX(${arret - 10}px) ${y}`, offset: 0.68 },
            { transform: `translateX(${arret}px) ${y}`, opacity: 1, offset: 0.76 },
            { transform: `translateX(${arret - 6}px) translateY(60%)`, opacity: 0 },
          ], { duration: 2200, easing: 'ease-out' });

      if (!req.ok) {
        setTimeout(() => {
          bouclier.classList.add('hit');
          setTimeout(() => bouclier.classList.remove('hit'), 450);
        }, 2200 * 0.6);
      }
      anim.onfinish = () => { paquet.remove(); noter(req); };
    }

    // Le bouton envoie une attaque au hasard.
    bouton.addEventListener('click', () => {
      const req = attaques[Math.floor(Math.random() * attaques.length)];
      envoyer(req);
      annonce.textContent = mots.annonce(req);
    });

    if (calme || !observateurOk) {
      [normales[0], attaques[0], normales[1]].forEach(noter);
      return;
    }

    // Le défilé automatique ne tourne que quand la démo est à l’écran.
    const demarrer = () => {
      if (minuteur) return;
      envoyer(cycle[rang++ % cycle.length]);
      minuteur = setInterval(() => envoyer(cycle[rang++ % cycle.length]), 1500);
    };
    const arreter = () => { clearInterval(minuteur); minuteur = null; };
    new IntersectionObserver(([e]) => (e.isIntersecting ? demarrer() : arreter()), { threshold: 0.3 }).observe(waf);
    document.addEventListener('visibilitychange', () => { if (document.hidden) arreter(); });
  }

  // 7. MENU ACTIF ET BOUTON FLOTTANT -----------------------------------
  if (observateurOk) {
    const liens = [...document.querySelectorAll('.nav a')];
    const sections = liens.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
    // On retient toutes les sections au milieu de l’écran : à la limite entre deux,
    // il y en a deux à la fois, et le menu doit se recaler quand l’une d’elles sort.
    const auMilieu = new Set();
    const obsMenu = new IntersectionObserver((entrees) => {
      entrees.forEach((e) => (e.isIntersecting ? auMilieu.add(e.target) : auMilieu.delete(e.target)));
      const active = sections.filter((s) => auMilieu.has(s)).pop();
      if (!active) return;
      liens.forEach((a) => {
        if (a.getAttribute('href') === '#' + active.id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => obsMenu.observe(s));

    // Le bouton ›_ apparaît une fois l’accueil dépassé, et se cache au contact.
    const fab = document.querySelector('.fab');
    const accueil = document.getElementById('accueil');
    const contact = document.getElementById('contact');
    if (fab && accueil && contact) {
      let surAccueil = true;
      let surContact = false;
      const maj = () => fab.classList.toggle('is-shown', !surAccueil && !surContact);
      new IntersectionObserver(([e]) => { surAccueil = e.isIntersecting; maj(); }).observe(accueil);
      new IntersectionObserver(([e]) => { surContact = e.isIntersecting; maj(); }, { threshold: 0.25 }).observe(contact);
    }
  }

  // L’année du pied de page se met à jour toute seule.
  const annee = document.querySelector('[data-annee]');
  if (annee) annee.textContent = new Date().getFullYear();

  // 8. L’ÉCRAN D’ARRIVÉE ----------------------------------------------
  // L’animation est en CSS (partie 18). Ici, on ajoute seulement :
  // - un clic ou une touche pour passer ;
  // - le retrait de l’écran une fois le rideau remonté ;
  // - une pause du petit paquet vert de l’accueil (animation SVG),
  //   qui attend 1,25 s comme le reste de l’accueil.
  const ecran = document.querySelector('.arrivee-ecran');
  if (ecran && racine.classList.contains('arrivee')) {
    const dessinAccueil = document.querySelector('.hero-svg');
    if (dessinAccueil && dessinAccueil.pauseAnimations) {
      dessinAccueil.pauseAnimations();
      setTimeout(() => dessinAccueil.unpauseAnimations(), 1250);
    }

    const passer = () => { ecran.classList.add('passe'); arreterDePasser(); };
    const arreterDePasser = () => {
      removeEventListener('keydown', passer);
      removeEventListener('pointerdown', passer);
    };
    addEventListener('keydown', passer);
    addEventListener('pointerdown', passer);

    // On écoute l’animation du rideau lui-même (pas celles des couches, à l’intérieur).
    // Il commence à remonter : trop tard pour « passer », ça le ferait sauter.
    ecran.addEventListener('animationstart', (e) => { if (e.target === ecran) arreterDePasser(); });
    // Il est remonté : on le retire de la page.
    ecran.addEventListener('animationend', (e) => { if (e.target === ecran) ecran.remove(); });
    // Filet de sécurité, au cas où le navigateur n’enverrait pas ces signaux.
    setTimeout(() => { arreterDePasser(); ecran.remove(); }, 3000);
  }

  // 9. LE BOUTON DE LANGUE ------------------------------------------
  // Au clic, on ajoute à l’adresse la section affichée (#outils, #contact…) :
  // le visiteur arrive au même endroit dans l’autre langue. Les deux pages
  // ont les mêmes noms de sections, c’est ce qui rend ça possible.
  const boutonLangue = document.querySelector('[data-langue]');
  if (boutonLangue) {
    boutonLangue.addEventListener('click', () => {
      let section = '';
      document.querySelectorAll('main section[id]').forEach((s) => {
        if (s.getBoundingClientRect().top <= innerHeight * 0.35) section = s.id;
      });
      const adresse = new URL(boutonLangue.getAttribute('href'), location.href);
      adresse.search = location.search; // garde ?calme s’il y est
      adresse.hash = section && section !== 'accueil' ? section : '';
      // Site ouvert en double-cliquant sur le fichier : il faut viser index.html.
      if (location.protocol === 'file:' && adresse.pathname.endsWith('/')) adresse.pathname += 'index.html';
      boutonLangue.href = adresse.href;
    });
  }
})();
