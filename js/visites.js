/* ==========================================================
   visites.js : le compteur de visites, tout en bas de la page
   ----------------------------------------------------------
   Un site statique n’a pas de mémoire : c’est le relais Cloudflare
   qui garde le nombre (relais-bird/worker.js, adresse « /visites »).

   - Première page ouverte dans cet onglet : on demande « +1 ».
   - Ensuite (page rechargée, passage en anglais) : on lit le
     nombre, sans rien ajouter.

   Rien de personnel n’est enregistré : ni nom, ni adresse IP, ni
   cookie. Une petite note dans l’onglet (sessionStorage) dit
   « déjà compté », et elle disparaît quand on le ferme.

   Si le relais ne répond pas, la ligne reste simplement cachée.
   ========================================================== */
(() => {
  'use strict';

  const ligne = document.querySelector('[data-visites]');
  if (!ligne || !window.fetch) return;

  let dejaCompte = true; // dans le doute, on n’ajoute rien
  try {
    dejaCompte = sessionStorage.getItem('visite') === 'comptee';
    sessionStorage.setItem('visite', 'comptee');
  } catch { /* mémoire de l’onglet bloquée par le navigateur */ }

  fetch(ligne.dataset.visites, { method: dejaCompte ? 'GET' : 'POST', cache: 'no-store' })
    .then((reponse) => reponse.json())
    .then(({ visites }) => {
      if (!Number.isInteger(visites)) return;
      ligne.querySelector('b').textContent = visites.toLocaleString(document.documentElement.lang);
      ligne.hidden = false;
    })
    .catch(() => {}); // relais injoignable : on n’affiche rien
})();
