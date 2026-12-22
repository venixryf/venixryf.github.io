/* ==========================================================
   arrivee.js : décide s’il faut jouer l’écran d’arrivée
   ----------------------------------------------------------
   Ce petit fichier est lu tout en haut de la page, AVANT que
   le site s’affiche. Sinon, on verrait le site une fraction de
   seconde, puis l’écran d’arrivée par-dessus.

   1. Il prévient le CSS que JavaScript fonctionne (classe « js »).
      Sans JavaScript, tout le contenu reste visible.
   2. Il ajoute la classe « arrivee » (l’écran d’arrivée) seulement si :
      - c’est la première page vue dans cet onglet ;
      - le visiteur n’a pas coupé les animations dans son système ;
      - l’adresse ne contient pas ?calme.
   L’animation elle-même est en CSS (style.css, partie 18).
   ========================================================== */
(() => {
  'use strict';

  const racine = document.documentElement;
  racine.classList.add('js');

  const calme =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    new URLSearchParams(location.search).has('calme');

  try {
    // sessionStorage : une petite mémoire qui dure le temps de l’onglet.
    if (!calme && !sessionStorage.getItem('arrivee-vue')) {
      sessionStorage.setItem('arrivee-vue', '1');
      racine.classList.add('arrivee');
    }
  } catch (e) {
    // Stockage bloqué (certains modes privés) : pas d’écran d’arrivée, le site s’affiche directement.
  }
})();
