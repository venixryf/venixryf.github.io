/* ==========================================================
   worker.js : le RELAIS entre le portfolio et Bird
   ----------------------------------------------------------
   Pourquoi un relais ? Pour envoyer un e-mail, Bird demande une
   clé SECRÈTE. Or tout le code du site est public : une clé écrite
   dans la page serait volée. Ce petit programme tourne donc
   ailleurs (chez Cloudflare, gratuitement) et garde la clé cachée.

     visiteur → formulaire du site → CE RELAIS → Bird → ma boîte mail

   Ce fichier ne contient AUCUN secret. Les deux réglages se font
   dans Cloudflare (Settings → Variables and Secrets) :
   - BIRD_API_KEY   (type Secret) : la clé Bird, droit « emails: write » seulement ;
   - DESTINATAIRE   (type Text)   : l’adresse qui reçoit les messages
                                    (celle du compte Bird).

   Documentation : https://bird.com/docs (POST /v1/email/messages)
   ========================================================== */

// Le seul site autorisé à utiliser ce relais.
const SITE = 'https://venixryf.github.io';

// L’expéditeur prêté par Bird quand on n’a pas de nom de domaine.
// Il n’écrit qu’aux membres vérifiés du compte Bird, 50 e-mails par jour au maximum.
const EXPEDITEUR = 'onboarding@messagebird.dev';

// Longueur maximale de chaque champ (les mêmes que dans le formulaire).
const LIMITES = { name: 100, email: 150, objet: 120, message: 5000 };

export default {
  async fetch(request, env) {
    const cle = (env.BIRD_API_KEY || '').trim();
    const destinataire = (env.DESTINATAIRE || '').trim();

    const entetes = {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': SITE,
      Vary: 'Origin',
    };
    const repondre = (statut, corps) => new Response(JSON.stringify(corps), { status: statut, headers: entetes });

    // Ouvrir l’adresse du relais dans un navigateur : dit seulement s’il est prêt.
    if (request.method === 'GET') {
      return repondre(200, { service: 'relais Bird du portfolio', pret: Boolean(cle && destinataire) });
    }

    // Tout ce qui ne vient pas du portfolio est refusé.
    if (request.headers.get('Origin') !== SITE) return repondre(403, { success: false, message: 'Origine refusée.' });

    // Le navigateur demande d’abord la permission (requête « OPTIONS »).
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          ...entetes,
          'Access-Control-Allow-Methods': 'POST',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '86400',
        },
      });
    }
    if (request.method !== 'POST') return repondre(405, { success: false, message: 'Méthode refusée.' });

    // 1. Lire le message.
    let recu;
    try {
      const brut = await request.text();
      if (brut.length > 20000) return repondre(413, { success: false, message: 'Message trop long.' });
      recu = JSON.parse(brut);
    } catch {
      return repondre(400, { success: false, message: 'Message illisible.' });
    }
    if (!recu || typeof recu !== 'object') return repondre(400, { success: false, message: 'Message illisible.' });

    // 2. Piège à robots : on répond « OK », mais rien ne part.
    if (recu.botcheck) return repondre(200, { success: true });

    // 3. Vérifier les champs. On ne fait jamais confiance à ce qui arrive,
    //    même si le formulaire a déjà vérifié de son côté.
    const champ = (nom) => (typeof recu[nom] === 'string' ? recu[nom].trim().slice(0, LIMITES[nom]) : '');
    const surUneLigne = (texte) => texte.replace(/\s+/g, ' ');
    const nom = surUneLigne(champ('name'));
    const email = champ('email');
    const objet = surUneLigne(champ('objet'));
    const message = champ('message');
    const langue = recu.langue === 'en' ? 'en' : 'fr';

    if (!nom || !message || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) {
      return repondre(422, { success: false, message: 'Champs manquants ou invalides.' });
    }
    if (!cle || !destinataire) return repondre(503, { success: false, message: 'Relais pas encore configuré.' });

    // 4. Demander l’envoi à Bird. La clé dit elle-même sa région : bk_eu1_… ou bk_us1_…
    const region = cle.startsWith('bk_us1_') ? 'us1' : 'eu1';
    const prefixe = langue === 'en' ? 'Portfolio (EN) : ' : 'Portfolio : ';
    try {
      const reponse = await fetch(`https://${region}.platform.bird.com/v1/email/messages`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${cle}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: { email: EXPEDITEUR, name: 'Portfolio Lucas R.' },
          to: [destinataire],
          reply_to: [email], // « Répondre » écrit directement au visiteur
          subject: prefixe + (objet || 'nouveau message'),
          text: `Nom : ${nom}\nE-mail : ${email}\nObjet : ${objet || '(aucun)'}\n\n${message}\n`,
          category: 'transactional', // un message de contact, pas une publicité
          track_opens: false,
          track_clicks: false,
        }),
        signal: AbortSignal.timeout(10000),
      });

      if (reponse.ok) return repondre(200, { success: true });

      // Refus de Bird : le détail reste dans le journal Cloudflare, jamais chez le visiteur.
      console.error('Bird a refusé :', reponse.status, (await reponse.text()).slice(0, 500));
    } catch (erreur) {
      console.error('Bird injoignable :', erreur && erreur.name);
    }
    return repondre(502, { success: false, message: 'Envoi impossible pour le moment.' });
  },
};
