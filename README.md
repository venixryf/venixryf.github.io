# Portfolio de Lucas R. : « Du câble au terminal »

Site statique : du HTML, du CSS et du JavaScript, sans rien à installer.
Pour le voir : **double-clique sur `index.html`**.
Le site existe en **deux langues** : français (`index.html`) et anglais (`en/index.html`). Le bouton **EN** / **FR** de l’en-tête passe de l’une à l’autre.

L’ancienne version (faite avec ChatGPT) est conservée dans `vieux SITE LR\`, sur ton PC seulement (elle ne part pas en ligne).

---

## Le récit

La page raconte le parcours comme un signal qui voyage :

| Section | Ce qu’elle dit | Ce qui bouge |
|---|---|---|
| Écran d’arrivée | « Connexion » au site | La pile OSI s’allume de 1 à 7, puis l’écran remonte comme un rideau (1,8 s, première visite seulement) |
| Accueil | Qui je suis + 3 chiffres clés du CV | Un câble part d’un switch et se branche sur un terminal |
| Acte 1 · Le câble | Ipsilan Networks, VINCI pour Thales (couches OSI 1 → 2) | Un câble violet se remplit au défilement ; la baie se câble, le plan se dessine |
| Le branchement | Le tournant de 2022 | La prise avance avec le défilement, se branche, le terminal démarre |
| Acte 2 · Le terminal | UBIKA, ALP, SJT Formation (couches OSI 3 → 7) | Chaque étape est une fenêtre de terminal ; démo WAF interactive |
| 03 Outils | Le modèle OSI couche par couche, puis les compétences du CV | Les couches s’empilent, un signal remonte de la couche 1 à la 7 |
| 04 Labs | Trois TP de formation : SSH/SCP (en binôme), Ansible, Ansible + Jinja2 | Une fenêtre par lab, avec une vraie sortie de terminal comme preuve |
| 05 Ce que j’aime | Contenu, HOH, curiosités (projets perso en brouillon) | Égaliseur |
| 06 La suite | Le stage de 490 h | Frise des 3 périodes |
| Contact | E-mail, LinkedIn, TryHackMe, mini-terminal + formulaire « Laisser un message » | Le visiteur tape des commandes, ou écrit un message qui m’arrive par e-mail |

Tout le contenu vient de ton dernier CV (23/11/2026, rangé dans ton dossier école).
Sur le site, le nom affiché est toujours « Lucas R. ».

## Les fichiers

```
Portfolio/
├── index.html       le CONTENU en français : tous les textes, dans l’ordre de la page
├── en/index.html    le même contenu EN ANGLAIS (adresse : venixryf.github.io/en/)
├── css/style.css    l’APPARENCE : couleurs, polices, mise en page, animations
├── js/arrivee.js    décide s’il faut jouer l’ÉCRAN D’ARRIVÉE (lu avant l’affichage)
├── js/main.js       les animations liées au DÉFILEMENT + la démo WAF
├── js/terminal.js   le MINI-TERMINAL de la section Contact
├── js/formulaire.js le FORMULAIRE « Laisser un message » (au choix : e-mail par Web3Forms, ou SMS par le relais)
├── js/visites.js    le COMPTEUR DE VISITES, tout en bas (le nombre est gardé par le relais)
├── cv/              la version PUBLIQUE du CV en PDF, celle que les visiteurs téléchargent
├── sitemap.xml      le PLAN DU SITE pour Google (les deux pages)
├── google2e15….html  la preuve pour Google Search Console que le site est à moi : à garder
├── relais-bird/     le RELAIS (SMS, et Bird en option) : ce code tourne chez Cloudflare, pas dans la page
└── assets/          (vide pour l’instant) images, polices…
```

Chaque fichier commence par un sommaire, et chaque partie est commentée.

## Modifier le site

- **Changer un texte** : ouvre `index.html`, cherche la phrase (Ctrl+F), remplace-la. Les grandes parties sont signalées par des commentaires `<!-- ACTE 1 : LE CÂBLE -->`, etc.
- **Les deux langues** : quand tu changes un texte dans `index.html`, change aussi sa traduction dans `en/index.html`. Les deux pages ont exactement la même structure : mêmes sections, dans le même ordre, avec les mêmes noms (`id="outils"`, `id="contact"`…). C’est ce qui permet au bouton de langue d’arriver sur la même section.
  - Les textes écrits par les scripts (réponses du terminal, journal de la démo WAF, messages du formulaire) sont dans les fichiers `js/`, avec une version `fr` et une version `en` côte à côte. Chaque script lit la langue de la page (`<html lang="fr">` ou `<html lang="en">`).
  - Les messages envoyés depuis la page anglaise t’arrivent avec l’objet « Portfolio (EN) : … » : tu sais qu’il faut répondre en anglais.
- **Changer une couleur** : `css/style.css`, partie 1 « Réglages ». Par exemple `--green: #b8ff5a;` change le vert partout.
- **Ajouter une commande au terminal** : `js/terminal.js`, dans `toutesLesCommandes`, copie une ligne existante dans la liste `fr`, puis sa traduction dans la liste `en` :
  ```js
  hoh: () => ['Ambassadeur de HOH, un festival de hard techno.'],
  ```
  Commandes actuelles : `aide`, `whoami`, `parcours`, `osi`, `outils`, `labs`, `projets`, `stage`, `cv`, `contact`, `clear`, et quelques surprises (`ping`, `sudo`, `ls`, `exit`). En anglais : `help`, `career`, `tools`, `interests`, `internship`… Chaque page comprend aussi les commandes de l’autre langue.
- **Modifier une couche OSI** : dans `index.html`, cherche `name="osi"`. Chaque couche est un bloc `<details>` :
  ```html
  <details class="osi-layer" name="osi" style="--n:3">
    <summary> numéro, nom, rôle </summary>
    <div class="osi-detail"> exemples + « Chez moi » </div>
  </details>
  ```
  `--n` est le numéro de la couche : il choisit la couleur (violet pour la couche 1, le câble ; vert pour la 7, le terminal) et l’ordre de l’animation.
- **Ajouter un lab** : dans `index.html`, cherche `class="window lab"`, copie un bloc `<article>` entier et change les textes. Fais pareil dans `en/index.html`, puis ajoute une ligne à la commande `labs` dans `js/terminal.js`.
  - Ne mets que des résultats réels, et précise si le travail a été fait en binôme.
  - Pas de capture d’écran brute : elles montrent des noms de compte et des adresses. On recopie seulement les lignes utiles.
- **Changer un lien** (LinkedIn, TryHackMe) : dans `index.html` (section Contact) **et** en haut de `js/terminal.js` (`LINKEDIN`, `TRYHACKME`).
- **Mettre le CV à jour** : le fichier en ligne est `cv/CV_Lucas_R_DevOps.pdf`, une version **sans nom complet, ni téléphone, ni ville**.
  1. Modifie `brouillons/CV_Lucas_R_DevOps.docx` (cette copie reste sur ton PC).
  2. Exporte-la en PDF **sous le même nom**, dans le dossier `cv/`. Les boutons des deux pages marchent alors sans rien changer.
  3. Relis le PDF avant l’envoi : une fois en ligne, tout le monde peut le lire. N’y mets jamais l’original.
- **Le formulaire de contact** : le visiteur choisit **e-mail** ou **SMS** (voir la partie suivante). L’e-mail passe par **Web3Forms**, un service gratuit qui envoie chaque message par e-mail (pas de serveur à gérer).
  - **La clé** : elle est dans `index.html` (cherche `access_key`). Pour en changer, remplace sa valeur par la nouvelle clé reçue sur web3forms.com. Elle est publique par conception : elle permet seulement de t’envoyer des e-mails.
  - **Les messages arrivent** à l’adresse que tu as donnée à Web3Forms. L’objet de l’e-mail est « Portfolio : » suivi de l’objet tapé par le visiteur. Clique sur « Répondre » : ta réponse part directement vers le visiteur.
  - **Sans JavaScript**, le formulaire marche aussi : le visiteur voit alors la page de confirmation de Web3Forms.
  - **Pour tester** : envoie-toi un message depuis le site en ligne, puis regarde ta boîte mail (et les spams la première fois).

## Recevoir un SMS quand quelqu’un écrit

```
choix « E-mail » → Web3Forms → le message complet, par e-mail

choix « SMS » ─┬→ relais (Cloudflare) ─┬→ 1. Infobip (API) → un SMS
               │                       └→ 2. en secours : MacroDroid (ton téléphone) → un SMS
               └→ Web3Forms → le message complet, par e-mail
```

Le choix « E-mail » n’utilise aucun SMS. Avec le choix « SMS », le texte complet part **aussi** par e-mail, car un SMS est coupé à 160 caractères. Si le SMS ne peut pas partir, l’e-mail part quand même et le visiteur en est informé.

- **L’API Infobip**, essayée en premier : un opérateur sur Internet envoie le SMS, donc il arrive même sans données mobiles. Essai gratuit : 15 SMS pendant 14 jours, seulement vers ton numéro vérifié.
- **MacroDroid**, en secours : c’est ton téléphone Android qui envoie le SMS à ton propre numéro, avec ton forfait (SMS illimités). Il prend la suite si Infobip n’est pas réglé, refuse, tombe en panne, ou quand l’essai est fini. Il doit avoir Internet (4G ou Wi-Fi) pour être réveillé.

Pourquoi un relais ? Tout le code du site est public. La clé de l’API, ton numéro et le lien qui réveille ton téléphone sont **secrets** : le relais les garde cachés.

### Les verrous contre l’envoi en boucle

| Verrou | Où | Effet |
|---|---|---|
| 5 SMS par jour, 2 minutes entre deux | relais (`SMS_PAR_JOUR`, `SMS_PAUSE`) | au-delà, plus de SMS jusqu’au lendemain |
| 5 SMS par jour | ton téléphone (variable `compteur`) | tient même si quelqu’un trouve le lien secret |
| Numéro fixe | relais (`MON_NUMERO`) et appli | personne ne peut choisir un autre destinataire |
| 160 caractères simples | relais | un message = un seul SMS |
| Compteur en panne = pas de SMS | relais | la protection passe avant l’envoi |

Quand la limite est atteinte, rien n’est perdu : le message complet arrive toujours par e-mail.

### 1. Sur le téléphone : MacroDroid (Play Store, version gratuite)

**Macro « SMS portfolio »**
- **Déclencheur** : Webhook (URL), identifiant `portefolio` (avec un « e », comme dans ton appli). Active « Enregistrer le corps dans une variable texte » : nouvelle variable **locale** `texte`.
- **Actions**, dans cet ordre :
  1. Définir une variable : `compteur` (nouvelle, **globale**, type entier), valeur **+ 1** ;
  2. Envoyer un SMS : ton numéro, message `{lv=texte}`.
- **Contrainte** : variable MacroDroid `compteur` **inférieure à 5**.

**Macro « Remise à zéro »**
- **Déclencheur** : Jour/Heure, 00:00, tous les jours.
- **Action** : Définir une variable : `compteur` = 0.

Ne mets **jamais** de déclencheur « SMS reçu » : c’est ce qui créerait une boucle.

### 2. Dans Cloudflare (Worker `relais-portfolio` → Settings)

- `SMS_WEBHOOK`, type **Secret** : le lien donné par MacroDroid (`https://trigger.macrodroid.com/…/portefolio`). Ne le colle nulle part ailleurs.
- **Pour Infobip** :
  - `INFOBIP_API_KEY`, type **Secret** : la clé Infobip.
  - `INFOBIP_URL`, type **Text** : l’adresse du compte, `xxxxx.api.infobip.com`.
  - `MON_NUMERO`, type **Secret** : ton numéro de portable, celui que tu as vérifié chez Infobip.
  - `SMS_EXPEDITEUR`, type **Text** : l’expéditeur prêté par Infobip pendant l’essai (`ServiceSMS` si la variable manque).
- `COMPTEUR`, liaison **KV namespace** vers `compteur-sms` : la mémoire du relais (les SMS du jour et le nombre de visites).
- En option, un e-mail par **Bird** : `BIRD_API_KEY` (type **Secret**, droit « emails : write » seulement) et `DESTINATAIRE` (type **Text**, l’adresse de ton compte Bird). Bird remplace alors Web3Forms, qui reste en secours.

Pour vérifier : l’adresse du relais (`https://relais-portfolio.venixoff.workers.dev`) doit afficher `"sms":true`, avec `"api":true` (Infobip) ou `"telephone":true` (MacroDroid).

### 3. Le lien avec le site (déjà fait), dans `index.html` **et** `en/index.html`

- l’adresse du relais dans la balise du formulaire : `data-relais="https://…workers.dev"` ;
- la même adresse dans la protection CSP, après `connect-src 'self'`.

**Pour tout couper** : supprime `INFOBIP_API_KEY` et `SMS_WEBHOOK` dans Cloudflare. **Si la clé fuit** : supprime-la chez Infobip et crées-en une autre. **Si le lien secret fuit** : dans MacroDroid, génère un nouvel identifiant d’appareil, puis remplace `SMS_WEBHOOK`.

### L’API Infobip, et l’essai dans Postman

1. Crée le compte sur `https://www.infobip.com/signup` (possible avec un compte Google), vérifie ton numéro et choisis **SMS**. **Les 14 jours commencent ce jour-là.**
2. Crée une clé API avec le seul droit d’envoyer des SMS (`sms:message:send`), et note l’adresse du compte (`xxxxx.api.infobip.com`).
3. Dans l’exemple d’envoi de leur page d’accueil, regarde l’expéditeur prêté (`sender`), par exemple `ServiceSMS`.
4. Essaie d’abord la requête seule, dans Postman :
   - méthode **POST**, adresse `https://xxxxx.api.infobip.com/sms/3/messages` ;
   - en-têtes `Authorization` = `App ` suivi de ta clé, et `Content-Type` = `application/json` ;
   - corps JSON : `{"messages":[{"sender":"EXPEDITEUR","destinations":[{"to":"336…"}],"content":{"text":"Test depuis Postman"}}]}`.
5. Dans la réponse, regarde `status.groupName` : `PENDING` = accepté (pas encore arrivé), `REJECTED` = refusé, avec la raison dans `description`. Une erreur 401 = clé fausse.
6. Quand ça marche, colle les mêmes réglages dans Cloudflare : le relais envoie exactement la même requête.

### Pourquoi une connexion directe à Infobip

Dans un programme Cloudflare, on envoie d’habitude une requête avec `fetch`. Ici, Infobip répondait **401** (refusé) à tout ce qui passait par là, alors que la même clé marchait avec `curl`. Le relais ouvre donc une connexion directe et chiffrée (`connect`), et écrit la requête lui-même, comme le fait `curl` : c’est la fonction `demanderAInfobip`.

La raison probable : Infobip se méfie des adresses de sortie partagées de Cloudflare. Ce n’est pas confirmé par Infobip. Si cela ne marche plus un jour, MacroDroid prend la suite.

## Le compteur de visites

Tout en bas du site : « Visites depuis le 24 décembre 2026 ». À la première page ouverte dans un onglet, `js/visites.js` demande au relais (adresse `/visites`) d’ajouter 1. Ensuite, il lit seulement le nombre.

- **Il compte des visites, pas des personnes** : quelqu’un qui revient dans un nouvel onglet est compté une nouvelle fois.
- **Rien de personnel n’est gardé** : ni nom, ni adresse IP, ni cookie. Seulement un nombre et une date.
- **500 visites comptées par jour au maximum** (`VISITES_PAR_JOUR`). La mémoire gratuite de Cloudflare accepte 1 000 écritures par jour, et il doit toujours en rester pour les SMS.
- **Relais en panne** : la ligne reste cachée, le reste du site ne change pas.
- **Remettre à zéro** : dans Cloudflare, ouvre la mémoire KV `compteur-sms` et supprime `visites`. Change aussi la date dans les deux pages.

## Comment marchent les animations (5 techniques)

1. **Apparition au défilement.** Un « observateur » (`IntersectionObserver`) prévient quand un bloc entre à l’écran. JavaScript lui ajoute la classe `is-visible`, et le CSS fait la transition (fondu, glissement).
2. **Animations qui suivent le défilement.** À chaque image, `main.js` calcule où on en est et écrit une valeur entre 0 et 1 dans une variable CSS : `--p` pour le câble, `--k` pour la prise. Le CSS s’en sert pour remplir le câble ou faire avancer la prise.
3. **Le trait qui se dessine.** Pour les SVG (câble de l’accueil, plan électrique) : le trait est découpé en un seul tiret, décalé de toute sa longueur (`stroke-dashoffset`), puis on ramène le décalage à 0.
4. **La démo WAF.** Chaque requête est un petit élément créé par JavaScript et animé avec `element.animate()`.
5. **L’écran d’arrivée.** `js/arrivee.js` est lu tout en haut de la page, avant l’affichage. À la première visite de l’onglet, il ajoute la classe `arrivee` (il s’en souvient grâce à `sessionStorage`, une mémoire qui dure le temps de l’onglet). Le CSS (partie 18) fait tout le reste : les couches s’allument une à une (`animation-delay`), puis le rideau remonte (`translateY`). Pendant ce temps, les animations de l’accueil attendent grâce à la variable `--arrivee`. `main.js` ajoute seulement le clic ou la touche pour passer, puis retire l’écran.
   Pour le revoir : ouvre le site dans un **nouvel onglet**.

**Le modèle OSI, sans JavaScript.** La pile de couches n’utilise que du HTML et du CSS :
- `<details>` / `<summary>` : le navigateur gère seul l’ouverture, la fermeture, le clavier (Entrée, Espace) et les lecteurs d’écran.
- `name="osi"` sur toutes les couches : en ouvrir une referme les autres (un « accordéon »).
- `color-mix()` mélange le violet et le vert selon `--n` : chaque couche a sa teinte, calculée par le CSS.
- L’animation `climb` allume les couches l’une après l’autre, de 1 à 7 : c’est le trajet d’une donnée qui remonte la pile.
- La couche 8 « ??? » est un clin d’œil : elle n’existe pas dans le modèle officiel. C’est l’humain, celui qu’on accompagne en démo ou en télétravail.

Aucune bibliothèque externe : le site pèse environ 100 Ko, plus les polices.

## Accessibilité

- **Mouvement réduit** : si le visiteur a coupé les animations dans son système, tout s’affiche d’emblée, sans mouvement, et sans écran d’arrivée. Pour voir cette version : ajoute `?calme` à l’adresse.
- **Clavier** : la touche Tab passe partout. Le premier élément est « Aller au contenu ». Échap ferme le menu mobile.
- **Lecteurs d’écran** : les dessins décoratifs et l’écran d’arrivée sont masqués (`aria-hidden`), les animations ont un texte équivalent.
- **Sans JavaScript** : tout le contenu reste visible.

## Sécurité

- **Mini-terminal** : ce que tape le visiteur est affiché avec `textContent` (comme du texte), jamais avec `innerHTML` (comme du code). Sinon, quelqu’un pourrait injecter du code dans la page (faille XSS). Test fait : `<img src=x onerror=alert(1)>` s’affiche comme du texte, sans être exécuté.
- **Liste des invités (CSP)** : en haut de `index.html`, la balise `Content-Security-Policy` dit au navigateur quelles sources sont autorisées : les fichiers du site et les polices Google. Tout le code est rangé dans des fichiers (`js/`), aucun n’est écrit directement dans la page : si un jour du code étranger s’y glissait, le navigateur refuserait de l’exécuter.
- **Liens externes** : ils s’ouvrent dans un nouvel onglet avec `rel="noopener"`, pour que le site visité ne puisse pas agir sur le tien.
- **Formulaire** : la protection CSP autorise l’envoi vers `api.web3forms.com` et le relais, **et nulle part ailleurs** (`connect-src` pour l’envoi en coulisses, `form-action` pour l’envoi classique). Le relais refuse les autres sites, revérifie chaque champ et limite les SMS (voir « Les verrous »). Une case invisible (`botcheck`) piège les robots. Les réponses s’affichent avec `textContent`, comme dans le mini-terminal.
- **`.gitignore`** : la liste des fichiers que Git n’envoie jamais en ligne (fichiers Windows, PDF, documents Word, `brouillons/`, `vieux SITE LR/`). Une seule exception : la version publique du CV.
- **Pas de serveur, pas de base de données, pas de mot de passe** : il n’y a rien à pirater côté site. Ce qu’il faut protéger, c’est ton **compte GitHub** (mot de passe unique + double authentification).

## À compléter

La fenêtre « Projets perso » est **retirée du site** en attendant tes infos. Elle est rangée dans `brouillons/projets.html` : ce dossier reste sur ton PC et ne part jamais en ligne (voir `.gitignore`).

- [ ] **Projets perso** : choisir lesquels montrer, et pour chacun : ton rôle, un lien, une image.
  Candidats : Lab IA, Atelier Docs, Lab Kubernetes, Agent IA (Hermes / Open Claw), E-commerce.
- [ ] **E-commerce** : nom, lien, ce que tu as fait.
- [ ] **Agent IA (Hermes / Open Claw)** : une phrase de description.
- [ ] Recoller la fenêtre dans `index.html` (mode d’emploi en haut du brouillon), sans les mentions « à valider ».
- [ ] Cliquer une fois sur les liens LinkedIn et TryHackMe pour vérifier qu’ils mènent bien à tes profils.
- [ ] Vérifier la fluidité des animations dans ton propre Chrome (l’aperçu de Claude est trop lent pour en juger).

## Mettre en ligne (GitHub Pages, gratuit)

**Le site est en ligne : https://venixryf.github.io** (depuis le 07/12/2026).
Le code est sur GitHub : https://github.com/venixryf/venixryf.github.io

Le dossier est suivi par **Git** : chaque version enregistrée (un « commit ») est gardée, on peut toujours revenir en arrière.

**Une seule fois (déjà fait) :**
1. Créer un compte sur github.com, avec la **double authentification** (Settings → Password and authentication).
2. Créer un dépôt **public** nommé exactement `ton-pseudo.github.io`, sans README ni licence.
3. Relier le dossier au dépôt et envoyer (Claude peut le faire avec toi) :
   `git remote add origin https://github.com/ton-pseudo/ton-pseudo.github.io.git`, puis `git push -u origin main`.
   Au premier envoi, une fenêtre s’ouvre pour te connecter à GitHub.
4. Sur GitHub : Settings → Pages → « Deploy from a branch », branche `main`, dossier `/ (root)`, Save. Puis cocher **Enforce HTTPS**.
5. Le site est en ligne à `https://ton-pseudo.github.io` en une à deux minutes.

**À chaque modification**, dans ce dossier :
- si tu as touché au CSS ou à un JavaScript : dans `index.html` **et** `en/index.html`, change le numéro `?v=…` des fichiers (par exemple la date du jour). Sinon, les navigateurs qui ont déjà vu ton site gardent l’ancienne version en mémoire (le cache) pendant un moment ;
- `git add .` : prépare les fichiers modifiés ;
- `git commit -m "Ce que j’ai changé"` : enregistre une version ;
- `git push` : envoie sur GitHub, qui remet le site à jour tout seul.

Attention : ce qui a été envoyé une fois reste dans l’historique, même supprimé ensuite. Ne mets jamais de document personnel dans ce dossier (le `.gitignore` bloque déjà les fichiers Word et les PDF, sauf la version publique du CV).

## Prochaines étapes possibles

1. Héberger les polices dans `assets/fonts` (plus rapide, et plus aucune demande envoyée à Google).
2. Une vérification automatique à chaque envoi (GitHub Actions) : liens cassés, accessibilité. Un vrai pipeline CI/CD, à montrer en entretien.
