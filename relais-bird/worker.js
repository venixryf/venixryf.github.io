/* ==========================================================
   worker.js : le RELAIS entre le portfolio, mon téléphone et Bird
   ----------------------------------------------------------
   Pourquoi un relais ? Tout le code du site est public : un lien ou
   une clé SECRÈTE écrits dans la page seraient volés. Ce petit
   programme tourne donc ailleurs (chez Cloudflare, gratuitement)
   et garde les secrets cachés.

     visiteur → formulaire → CE RELAIS ─┬→ mon téléphone → un SMS
                                        └→ Bird → un e-mail (facultatif)

   Le SMS : le relais prévient l’appli MacroDroid de mon téléphone
   Android, et c’est le téléphone qui envoie le SMS, avec mon forfait.
   Mon numéro n’est écrit QUE dans le téléphone, jamais ici.

   Ce fichier ne contient AUCUN secret. Les réglages se font dans
   Cloudflare (Settings) :
   - SMS_WEBHOOK    (Secret)          : le lien « webhook » donné par MacroDroid ;
   - COMPTEUR       (KV namespace)    : la mémoire qui compte les SMS du jour ;
   - BIRD_API_KEY   (Secret, facultatif) : la clé Bird, droit « emails: write » seulement ;
   - DESTINATAIRE   (Text, facultatif)   : l’adresse du compte Bird.

   Documentation : https://bird.com/docs (POST /v1/email/messages)
                   https://wiki.macrodroid.com (Trigger: Webhook)
   ========================================================== */

// Le seul site autorisé à utiliser ce relais.
const SITE = 'https://venixryf.github.io';

// L’expéditeur prêté par Bird quand on n’a pas de nom de domaine.
// Il n’écrit qu’aux membres vérifiés du compte Bird, 50 e-mails par jour au maximum.
const EXPEDITEUR = 'onboarding@messagebird.dev';

// Longueur maximale de chaque champ (les mêmes que dans le formulaire).
const LIMITES = { name: 100, email: 150, objet: 120, message: 5000 };

// LES VERROUS contre l’envoi en boucle.
const SMS_PAR_JOUR = 5;             // au-delà, plus aucun SMS jusqu’au lendemain
const SMS_PAUSE = 2 * 60 * 1000;    // au moins 2 minutes entre deux SMS
const SMS_LONGUEUR = 160;           // 160 caractères simples = un seul SMS

// Mémoire vive : bloque les demandes qui arrivent en rafale, avant même le compteur.
let dernierSms = 0;

// Reste-t-il une place aujourd’hui ? Si oui, elle est prise AVANT l’envoi.
async function placePourUnSms(compteur) {
  const maintenant = Date.now();
  if (maintenant - dernierSms < SMS_PAUSE) return false;
  dernierSms = maintenant;

  const jour = new Date(maintenant).toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' }); // 2026-12-23
  const note = await compteur.get('sms', 'json');
  const nombre = note && note.jour === jour ? note.nombre : 0;
  if (nombre >= SMS_PAR_JOUR || (note && maintenant - note.dernier < SMS_PAUSE)) return false;

  await compteur.put('sms', JSON.stringify({ jour, nombre: nombre + 1, dernier: maintenant }));
  return true;
}

// Garde seulement les caractères « simples » des SMS. Un seul emoji ou « ê »
// ferait passer la limite de 160 à 70 caractères, donc plusieurs SMS.
// Les accolades sont retirées aussi : MacroDroid s’en sert pour ses commandes.
function texteSimple(texte) {
  return texte
    .replace(/[‘’`´]/g, "'").replace(/[«»“”]/g, '"').replace(/[–—]/g, '-').replace(/…/g, '...')
    .replace(/œ/g, 'oe').replace(/Œ/g, 'OE')
    .replace(/[^\x20-\x7Eéèàùìòäöüñ]/gu, (c) => c.normalize('NFD').replace(/[^\x20-\x7E]/g, '') || ' ')
    .replace(/[{}[\]\\^~|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export default {
  async fetch(request, env) {
    const cle = (env.BIRD_API_KEY || '').trim();
    const destinataire = (env.DESTINATAIRE || '').trim();
    const lienSms = (env.SMS_WEBHOOK || '').trim();

    const emailPret = Boolean(cle && destinataire);
    // Le lien doit être celui de MacroDroid. Sans compteur, pas de SMS : la protection d’abord.
    const smsPret = /^https:\/\/trigger\.macrodroid\.com\/[^/\s?#]+\/[^/\s?#]+$/.test(lienSms) && Boolean(env.COMPTEUR);

    const entetes = {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': SITE,
      Vary: 'Origin',
    };
    const repondre = (statut, corps) => new Response(JSON.stringify(corps), { status: statut, headers: entetes });

    // Ouvrir l’adresse du relais dans un navigateur : dit seulement ce qui est prêt.
    if (request.method === 'GET') {
      return repondre(200, { service: 'relais du portfolio', sms: smsPret, email: emailPret });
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
    if (recu.botcheck) return repondre(200, { success: true, sms: true, email: true });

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
    if (!smsPret && !emailPret) return repondre(503, { success: false, message: 'Relais pas encore configuré.' });

    // 4. Les deux envois partent en même temps. Si l’un échoue, l’autre continue.
    const [sms, courriel] = await Promise.all([
      smsPret ? envoyerSms() : false,
      emailPret ? envoyerEmail() : false,
    ]);
    if (sms || courriel) return repondre(200, { success: true, sms, email: courriel });
    return repondre(502, { success: false, sms, email: courriel, message: 'Rien n’est parti (panne, ou limite de SMS atteinte).' });

    // Le SMS : on prévient le téléphone. Le texte complet, lui, arrive par e-mail.
    async function envoyerSms() {
      try {
        if (!(await placePourUnSms(env.COMPTEUR))) return false;
        const debut = `Portfolio - ${nom.slice(0, 30)} (${email.slice(0, 50)}) : `;
        const reponse = await fetch(lienSms, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          body: texteSimple(debut + message).slice(0, SMS_LONGUEUR),
          redirect: 'manual',
          signal: AbortSignal.timeout(8000),
        });
        if (reponse.ok) return true;
        console.error('MacroDroid a refusé :', reponse.status);
      } catch (erreur) {
        console.error('SMS impossible :', erreur && erreur.name); // jamais le lien, il est secret
      }
      return false;
    }

    // L’e-mail par Bird. La clé dit elle-même sa région : bk_eu1_… ou bk_us1_…
    async function envoyerEmail() {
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
        if (reponse.ok) return true;
        // Refus de Bird : le détail reste dans le journal Cloudflare, jamais chez le visiteur.
        console.error('Bird a refusé :', reponse.status, (await reponse.text()).slice(0, 500));
      } catch (erreur) {
        console.error('Bird injoignable :', erreur && erreur.name);
      }
      return false;
    }
  },
};
