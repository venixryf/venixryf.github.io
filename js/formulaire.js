/* ==========================================================
   formulaire.js : le formulaire « Laisser un message » (Contact)
   ----------------------------------------------------------
   Le visiteur choisit : E-MAIL ou SMS (les deux cases « canal »).

   - E-MAIL : le message part par Web3Forms, et c’est tout.
     Aucun SMS n’est utilisé.
   - SMS : le message passe d’abord par LE RELAIS (relais-bird/worker.js),
     dont l’adresse est écrite dans la page : <form data-relais="…">.
     Il garde les secrets et envoie 5 SMS par jour au maximum.
     Un SMS est coupé à 160 caractères : le texte complet part donc
     AUSSI par e-mail. Et si le SMS ne part pas (limite atteinte, panne),
     l’e-mail prend la suite, et le visiteur en est informé.
     On écrit « SMS demandé », pas « envoyé » : on sait que l’opérateur
     (ou MacroDroid) a accepté la demande, pas que le SMS est arrivé.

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
     l’envoi que vers api.web3forms.com et le relais ;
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
  const RELAIS = formulaire.dataset.relais || ''; // adresse du relais (vide = pas branché)
  const LANGUE = document.documentElement.lang === 'en' ? 'en' : 'fr';

  // Les textes affichés sous le bouton, dans les deux langues.
  const TEXTES = {
    fr: {
      objet: 'Portfolio : ',
      pasRelie: '[ ERREUR ] Formulaire pas encore relié à Web3Forms. En attendant :',
      envoi: '[ .. ] Envoi en cours…',
      ok: '[ OK ] Message envoyé. Merci, je vous réponds au plus vite.',
      okSms: '[ OK ] Message envoyé par e-mail, et SMS demandé. Merci, je vous réponds au plus vite.',
      sansSms: '[ OK ] Le SMS n’est pas disponible pour le moment : message envoyé par e-mail. Merci, je vous réponds au plus vite.',
      sansMail: '[ OK ] SMS demandé, mais la copie par e-mail n’est pas partie. Pour être sûr que votre message arrive :',
      erreur: '[ ERREUR ] Le message n’est pas parti. Vous pouvez m’écrire directement :',
    },
    en: {
      objet: 'Portfolio (EN) : ',
      pasRelie: '[ ERROR ] This form is not connected to Web3Forms yet. In the meantime:',
      envoi: '[ .. ] Sending…',
      ok: '[ OK ] Message sent. Thank you, I’ll get back to you soon.',
      okSms: '[ OK ] Message sent by email, and text message requested. Thank you, I’ll get back to you soon.',
      sansSms: '[ OK ] Text messages are not available right now, so it was sent by email. Thank you, I’ll get back to you soon.',
      sansMail: '[ OK ] Text message requested, but the email copy failed. To make sure your message arrives:',
      erreur: '[ ERROR ] The message was not sent. You can email me directly:',
    },
  }[LANGUE];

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

  // Envoie les données en JSON. Rend la réponse du service s’il a accepté le message.
  // En cas de refus ou de panne : null, avec le détail dans la console.
  async function envoyer(service, adresse, donnees, delaiMax) {
    try {
      const reponse = await fetch(adresse, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(donnees),
        signal: delaiMax && AbortSignal.timeout ? AbortSignal.timeout(delaiMax) : undefined,
      });
      const resultat = await reponse.json().catch(() => ({}));
      if (reponse.ok && resultat.success) return resultat;
      console.warn(service + ' :', resultat.message || (resultat.body && resultat.body.message) || reponse.status);
    } catch (erreur) {
      console.warn(service + ' :', erreur); // pas de réseau, ou envoi bloqué par le navigateur
    }
    return null;
  }

  // Le SMS, par le relais. On n’envoie que les champs utiles.
  // Dit ce qui est vraiment parti : { sms, email } (l’e-mail : seulement si Bird est réglé).
  async function parRelais(d) {
    if (!RELAIS) return { sms: false, email: false };
    const { name, email, objet, message, botcheck } = d;
    const resultat = await envoyer('Relais', RELAIS, { name, email, objet, message, botcheck, langue: LANGUE }, 12000);
    return { sms: Boolean(resultat && resultat.sms), email: Boolean(resultat && resultat.email) };
  }

  // L’e-mail, par Web3Forms.
  const parWeb3Forms = (d) => envoyer('Web3Forms', formulaire.action, d);

  formulaire.addEventListener('submit', async (e) => {
    // Le navigateur a déjà vérifié les champs obligatoires et l’e-mail
    // (attributs required et type="email") avant d’arriver ici.
    e.preventDefault();

    const donnees = Object.fromEntries(new FormData(formulaire));
    const veutSms = donnees.canal === 'sms';
    delete donnees.canal; // sert seulement ici, inutile dans l’e-mail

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

    const relais = veutSms ? await parRelais(donnees) : { sms: false, email: false };
    const mail = relais.email || Boolean(await parWeb3Forms(donnees));

    if (mail) {
      afficher('ok', !veutSms ? TEXTES.ok : relais.sms ? TEXTES.okSms : TEXTES.sansSms);
      formulaire.reset();
    } else if (relais.sms) {
      afficher('ok', TEXTES.sansMail, true); // le texte est gardé, pour pouvoir le copier
    } else {
      afficher('erreur', TEXTES.erreur, true); // le texte du visiteur est gardé
    }
    bouton.disabled = false;
  });
})();
