/* ==========================================================
   formulaire.js : le formulaire « Laisser un message » (Contact)
   ----------------------------------------------------------
   Le message part chez Web3Forms, un service gratuit qui me
   l’envoie par e-mail. Aucun serveur à gérer : parfait pour un
   site statique hébergé sur GitHub Pages.

   Sans JavaScript, le formulaire marche quand même : le navigateur
   l’envoie tout seul (action="https://api.web3forms.com/submit"),
   et le visiteur voit la page de confirmation de Web3Forms.

   Avec JavaScript, on l’envoie « en coulisses » (fetch) : le
   visiteur reste sur la page, et la réponse s’affiche sous le
   bouton, comme dans un terminal.

   Sécurité :
   - la clé Web3Forms est publique par conception : elle permet
     seulement de m’envoyer des e-mails, rien d’autre ;
   - la case « botcheck » est un piège à robots, invisible pour les humains ;
   - la protection CSP de la page (en haut de index.html) n’autorise
     l’envoi que vers api.web3forms.com ;
   - les réponses sont écrites avec textContent, jamais innerHTML.

   Deux langues : le même fichier sert aux deux pages. Il lit la
   langue de la page (<html lang="…">) pour choisir ses textes.
   Depuis la page anglaise, l’objet de l’e-mail commence par
   « Portfolio (EN) » : tu sais qu’il faut répondre en anglais.
   ========================================================== */
(() => {
  'use strict';

  const formulaire = document.querySelector('[data-formulaire]');
  if (!formulaire || !window.fetch) return; // sans fetch : envoi classique du navigateur

  const bouton = formulaire.querySelector('button[type="submit"]');
  const etat = formulaire.querySelector('[data-formulaire-etat]');
  const MAIL = 'venixoff@gmail.com';

  // Les textes affichés sous le bouton, dans les deux langues.
  const TEXTES = {
    fr: {
      objet: 'Portfolio : ',
      pasRelie: '[ ERREUR ] Formulaire pas encore relié à Web3Forms. En attendant :',
      envoi: '[ .. ] Envoi en cours…',
      ok: '[ OK ] Message envoyé. Merci, je vous réponds au plus vite.',
      erreur: '[ ERREUR ] Le message n’est pas parti. Vous pouvez m’écrire directement :',
    },
    en: {
      objet: 'Portfolio (EN) : ',
      pasRelie: '[ ERROR ] This form is not connected to Web3Forms yet. In the meantime:',
      envoi: '[ .. ] Sending…',
      ok: '[ OK ] Message sent. Thank you, I’ll get back to you soon.',
      erreur: '[ ERROR ] The message was not sent. You can email me directly:',
    },
  }[document.documentElement.lang === 'en' ? 'en' : 'fr'];

  // Affiche une ligne d’état : « envoi », « ok » ou « erreur » (la couleur vient du CSS).
  function afficher(type, texte, avecMail) {
    etat.dataset.etat = type;
    etat.textContent = texte;
    if (avecMail) {
      const lien = document.createElement('a');
      lien.href = 'mailto:' + MAIL;
      lien.textContent = MAIL;
      etat.append(' ', lien);
    }
  }

  formulaire.addEventListener('submit', async (e) => {
    // Le navigateur a déjà vérifié les champs obligatoires et l’e-mail
    // (attributs required et type="email") avant d’arriver ici.
    e.preventDefault();

    const donnees = Object.fromEntries(new FormData(formulaire));

    // Garde-fou : la clé n’a pas encore été collée dans la page.
    if (!donnees.access_key || donnees.access_key.startsWith('A_REMPLACER')) {
      afficher('erreur', TEXTES.pasRelie, true);
      return;
    }

    // L’objet tapé par le visiteur devient l’objet de l’e-mail que je reçois.
    const objet = (donnees.objet || '').trim();
    if (objet) donnees.subject = TEXTES.objet + objet;

    bouton.disabled = true; // évite d’envoyer deux fois le même message
    afficher('envoi', TEXTES.envoi);

    try {
      const reponse = await fetch(formulaire.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(donnees),
      });
      const resultat = await reponse.json().catch(() => ({}));

      if (reponse.ok && resultat.success) {
        afficher('ok', TEXTES.ok);
        formulaire.reset();
      } else {
        // Web3Forms a refusé (clé invalide, trop d’envois…) : le détail est dans la console.
        console.warn('Web3Forms :', resultat.message || (resultat.body && resultat.body.message) || reponse.status);
        afficher('erreur', TEXTES.erreur, true);
      }
    } catch (erreur) {
      // Pas de réseau, ou envoi bloqué par le navigateur.
      console.warn('Web3Forms :', erreur);
      afficher('erreur', TEXTES.erreur, true);
    } finally {
      bouton.disabled = false;
    }
  });
})();
