# NeoMystère — le site

*Ce qu'on ne te dit pas.*

Chaque vidéo NeoMystère devient automatiquement une page du site. n8n envoie la fiche, GitHub l'enregistre dans un fichier, reconstruit le site et le met en ligne, sans aucune intervention de votre part.

- **Coût** : 0 € par mois, plus le nom de domaine quand vous en prendrez un (environ 10 € par an).
- **Dépendance** : GitHub seul, qui garde les fichiers, reconstruit et héberge le site. Le site lui-même n'est qu'un dossier de pages HTML : n'importe quel hébergeur peut le servir (voir § 8).

---

## Sommaire

1. [Ce qu'il vous reste à faire](#1-ce-quil-vous-reste-à-faire)
2. [Comment c'est organisé](#2-comment-cest-organisé)
3. [Mettre le site en ligne (une seule fois)](#3-mettre-le-site-en-ligne-une-seule-fois)
4. [Brancher n8n](#4-brancher-n8n)
5. [Importer les vidéos déjà publiées](#5-importer-les-vidéos-déjà-publiées)
6. [Régler le site](#6-régler-le-site)
7. [Ajouter un nom de domaine](#7-ajouter-un-nom-de-domaine)
8. [Changer d'hébergeur](#8-changer-dhébergeur)
9. [Lancer le site sur votre ordinateur (facultatif)](#9-lancer-le-site-sur-votre-ordinateur-facultatif)
10. [Questions fréquentes](#10-questions-fréquentes)

---

## 1. Ce qu'il vous reste à faire

Dans l'ordre :

- [ ] **Créer le dépôt GitHub** `neomystere`, public et vide, puis y envoyer ces fichiers (§ 3).
- [ ] **Activer GitHub Pages** (§ 3).
- [ ] **Créer le jeton GitHub et brancher n8n** (§ 4 et [CONTRAT-N8N.md](CONTRAT-N8N.md)).
- [ ] **Importer les quelque 110 vidéos déjà publiées** (§ 5).
- [x] **Supprimer les deux fiches d'exemple** : `contenu/videos/900001.json` et `contenu/videos/900002.json` (§ 6). Fait le 17/12/2026.
- [ ] **Remplir vos coordonnées d'éditeur** dans `reglages.json`, partie `"editeur"`, et le téléphone de l'hébergeur. Cherchez `[À REMPLIR` et `[À VÉRIFIER`.
- [ ] **Remplir les deux encarts partenaires** dans `reglages.json`, partie `"partenaires"`.
- [ ] **Remplacer le logo provisoire** (§ 6).
- [ ] Facultatif : vos liens de réseaux sociaux (`"reseaux"`) et la mesure d'audience (`"goatcounter"`).
- [ ] Plus tard : le nom de domaine (§ 7), puis déclarer le site dans Google Search Console.

---

## 2. Comment c'est organisé

```
reglages.json            ← LE fichier de réglages (partenaires, éditeur, catégories…)
contenu/videos/153.json  ← une fiche par vidéo, au format n8n (c'est tout le contenu)
import/                  ← dépôt du fichier d'import fiches.json (§ 5)
src/                     ← gabarits des pages, styles, logo
  assets/logo.svg        ← EMPLACEMENT DU LOGO
lib/fiche.js             ← règles : fusion sans doublon, catégories, nettoyage des textes
scripts/                 ← publication d'une fiche (n8n) et import en masse
.github/workflows/       ← la publication automatique sur GitHub
CONTRAT-N8N.md           ← le contrat exact pour n8n
```

**Ce que le site fait automatiquement avec chaque fiche :**

- Il range le `pilier` dans l'une des catégories Civilisations perdues, Archives déclassifiées, Phénomènes inexpliqués, Intelligence artificielle ou Autres, grâce aux mots-clés réglables dans `reglages.json`.
- Il retire de l'introduction et du dossier les phrases qui ne servent qu'à l'email, comme « réponds à cet email » ou « juste en dessous ». La liste se règle dans `reglages.json`. Les fichiers ne sont jamais modifiés : le nettoyage se fait seulement à l'affichage.
- Il transforme le Markdown simple en mise en page. Une première ligne courte devient un titre, et une ligne du type « 1. Les faits établis » devient un sous-titre.
- Il intègre la vidéo YouTube quand `url_youtube` est connue. Elle ne se charge qu'au clic : aucun cookie ni traceur avant ce clic. Il affiche un lien quand seule `url_facebook` est connue.
- Il produit le titre et la description de chaque page, Open Graph, les données structurées (`Article`, `VideoObject` quand la vidéo YouTube est connue, fil d'Ariane), `sitemap.xml`, `feed.xml` (RSS) et `robots.txt`.
- Il ajoute les liens « Dans la même catégorie » et « Plus ancien / Plus récent ».
- Il affiche la mention « Récits et visuels créés avec l'IA » sur chaque page, l'encart newsletter (vers https://neomystere.kit.com/) et les encarts partenaires.

---

## 3. Mettre le site en ligne (une seule fois)

### a) Créer le dépôt

1. Sur github.com, cliquez sur **+** (en haut à droite), puis **New repository**.
2. **Repository name** : `neomystere`. Cochez **Public**. Ne cochez **rien d'autre** : ni README, ni .gitignore, ni licence.
3. Cliquez sur **Create repository**.

> Pourquoi public ? GitHub Pages n'est gratuit qu'avec un dépôt public. Votre contenu est de toute façon destiné à être public. Aucune clé ni aucun mot de passe ne se trouve dans le dépôt.

### b) Y envoyer les fichiers

Le plus simple : dites-moi le nom exact du dépôt (`COMPTE/neomystere`). Si vous l'ajoutez à notre session, je peux y envoyer les fichiers moi-même.

Sinon, à la main : sur la page du dépôt vide, cliquez sur **uploading an existing file**, puis glissez **tout le contenu** du dossier `neomystere`, **sauf** les dossiers `node_modules` et `_site`. Le dossier `.github` est caché sur certains ordinateurs : vérifiez qu'il est bien inclus, sinon la publication automatique ne fonctionnera pas.

### c) Activer GitHub Pages

1. Dans le dépôt, allez dans **Settings**, puis **Pages** (menu de gauche).
2. Sous **Build and deployment**, puis **Source**, choisissez **GitHub Actions**.
3. Allez dans l'onglet **Actions**, cliquez sur **Publier le site**, puis sur **Run workflow** (bouton à droite), puis sur le bouton vert **Run workflow**.
4. Après 1 à 3 minutes, la tâche devient verte. Le site est en ligne à l'adresse provisoire **`https://COMPTE.github.io/neomystere/`**, aussi affichée dans **Settings**, puis **Pages**.

À partir de là, **toute modification** du dépôt republie le site automatiquement : une fiche envoyée par n8n, un réglage modifié, un fichier ajouté.

---

## 4. Brancher n8n

Tout est dans **[CONTRAT-N8N.md](CONTRAT-N8N.md)** : l'adresse à appeler, le format JSON, la création du jeton et la configuration du nœud HTTP Request.

En résumé : un seul nœud **HTTP Request** en `POST` vers `https://api.github.com/repos/COMPTE/neomystere/dispatches`, avec la fiche dans `client_payload.fiche`.

- Renvoyer la même vidéo (même `id`) ne crée jamais de doublon.
- Un second envoi peut compléter ou corriger la page, par exemple pour ajouter `url_youtube`.

---

## 5. Importer les vidéos déjà publiées

Préparez un fichier **`fiches.json`** qui contient un **tableau** de fiches au format n8n, par exemple exporté depuis n8n :

```json
[
  { "id": 1, "date_publication": "2026-08-01", "sujet": "…", "pilier": "…", "accroche": "…", "patreon_gratuit": "…", "dossier_patreon": "…", "source": "…" },
  { "id": 2, "date_publication": "2026-08-02", "sujet": "…" }
]
```

Le fichier `import/exemple-fiches.json` montre le format complet.

**Méthode sans rien installer :**

1. Sur github.com, ouvrez le dossier **`import`** du dépôt.
2. Cliquez sur **Add file**, puis **Upload files**, et déposez votre `fiches.json`. Il doit porter **exactement ce nom**.
3. Cliquez sur **Commit changes**.

La publication automatique importe alors toutes les fiches, retire `fiches.json` du dépôt et republie le site. Le compte rendu (fiches créées, mises à jour, refusées) se lit dans l'onglet **Actions**, dans la tâche du moment, à l'étape « Importer ».

- Une fiche déjà présente (même `id`) est **mise à jour**, jamais dupliquée. Vous pouvez donc relancer l'import sans risque.
- Si certaines fiches sont refusées (sujet ou date manquants, date mal écrite), les autres sont quand même publiées. `fiches.json` reste alors dans le dossier pour que vous le corrigiez.

**Méthode sur votre ordinateur** (voir § 9) : placez le fichier dans `import/fiches.json`, puis lancez `npm run import`, puis envoyez les nouveaux fichiers de `contenu/videos/` sur GitHub.

---

## 6. Régler le site

Pour modifier un fichier directement sur github.com : ouvrez-le, cliquez sur l'icône **crayon** (Edit), modifiez, puis cliquez sur **Commit changes**. Le site se republie tout seul en 1 à 3 minutes.

### `reglages.json`, le seul fichier de réglages

- **`partenaires`** : les deux encarts (titre, texte, lien, bouton). Mettez `"actif": false` pour en masquer un. La mention « Lien partenaire » est ajoutée automatiquement. Les liens portent l'attribut `rel="sponsored"` attendu par Google.
- **`editeur`** et **`hebergeur`** : vos coordonnées pour les mentions légales. Remplacez chaque `[À REMPLIR …]`.
- **`newsletter`** : adresse Kit et textes de l'encart.
- **`reseaux`** : vos pages YouTube, TikTok, Instagram et Facebook. Elles apparaissent en pied de page quand elles sont remplies.
- **`goatcounter`** : mesure d'audience gratuite et sans cookie (voir § 10).
- **`categories`** : nom, description et **mots-clés** de rangement de chaque catégorie. Si un pilier tombe dans la mauvaise catégorie, ajoutez un mot-clé ou forcez le pilier dans `piliers_forces`, par exemple `"Mystères du ciel": "phenomenes-inexpliques"`.
- **`ordre_menu`** : ordre des catégories dans le menu.
- **`phrases_email_a_retirer`** : expressions qui font retirer une phrase à l'affichage (en minuscules, sans accents).

⚠️ `reglages.json` est au format JSON : gardez les guillemets `"` et les virgules entre les lignes. En cas d'erreur, la tâche de l'onglet Actions devient rouge et le site reste dans sa version précédente : rien n'est cassé en ligne.

### Le logo

Le logo actuel est **provisoire**. Pour mettre le vôtre :

- **Logo en SVG** : remplacez `src/assets/logo.svg` (en-tête, accueil) et `src/assets/favicon.svg` (icône d'onglet) par votre fichier, en gardant les mêmes noms.
- **Logo en PNG** : envoyez-le-moi, ou déposez-le dans `src/assets/`, et je l'intègre.

Deux images dérivées du logo provisoire sont à refaire avec le vrai logo. Je peux les générer pour vous :

- `src/assets/logo-512.png` (logo carré de 512 × 512 pixels, pour Google) ;
- `src/assets/og-default.jpg` (image de partage sur les réseaux, 1200 × 630 pixels).

### Retirer une vidéo ou les exemples

- **Supprimer** : supprimez son fichier `contenu/videos/<id>.json` (sur github.com, ouvrez le fichier, cliquez sur **…**, puis **Delete file**).
- **Masquer sans supprimer** : envoyez depuis n8n `{"id": 153, "masque": true}`, ou ajoutez `"masque": true` dans le fichier.
- **Les deux fiches d'exemple**, signalées par un bandeau et exclues de Google : supprimez `contenu/videos/900001.json` et `contenu/videos/900002.json`.

---

## 7. Ajouter un nom de domaine

Le site est hébergé gratuitement sur **Cloudflare Pages** (`https://neomystere.com`, adresse technique `https://neomystere.pages.dev` qui renvoie vers le domaine). Cloudflare le reconstruit tout seul à chaque modification de la branche `main`, y compris les fiches envoyées par n8n. L'ancienne adresse GitHub Pages redirige automatiquement vers la nouvelle.

Si vous achetez un jour un nom de domaine (par exemple `neomystere.fr`) :

1. Dans Cloudflare, ouvrez **Workers & Pages**, le projet `neomystere`, puis **Custom domains** et **Set up a custom domain**. Suivez les instructions (Cloudflare indique les réglages DNS à faire).
2. Dans **Settings**, puis **Environment variables**, remplacez `SITE_URL` par la nouvelle adresse.
3. Dans `reglages.json`, remplacez `url` par la nouvelle adresse (pour la redirection de l'ancienne adresse).

Déclarez ensuite le site dans **Google Search Console** avec le sitemap : `https://VOTRE-ADRESSE/sitemap.xml`.

---

## 8. Changer d'hébergeur

Tout votre contenu est dans le dépôt (fichiers `contenu/videos/*.json` et `reglages.json`). Il n'y a ni base de données ni compte tiers à récupérer. Le site construit est un simple dossier `_site` de pages HTML.

### Cas 1 : garder GitHub pour le contenu, héberger ailleurs (Cloudflare Pages, Netlify…)

C'est le cas le plus simple, comptez moins d'une heure. **n8n ne change pas.**

1. Créez un compte chez le nouvel hébergeur, puis « importer un projet depuis GitHub » et choisissez `neomystere`.
2. Réglages de construction :
   - **Build command** : `npm run build`
   - **Output directory** : `_site`
   - **Variable d'environnement** : `SITE_URL` = l'adresse du site, sans `/` final (par exemple `https://neomystere.fr`, ou l'adresse provisoire que l'hébergeur vous donne).
3. Déplacez le domaine : remplacez les enregistrements DNS GitHub (§ 7) par ceux que l'hébergeur indique.
4. Sur GitHub, allez dans **Settings**, puis **Pages**, et désactivez Pages. Supprimez aussi la partie `deployer:` (jusqu'à la fin) du fichier `.github/workflows/site.yml`. GitHub continue d'enregistrer les fiches envoyées par n8n, et c'est le nouvel hébergeur qui reconstruit le site à chaque changement.
5. Dans `reglages.json`, mettez à jour `"hebergeur"` pour les mentions légales.

### Cas 2 : quitter GitHub complètement

Copiez le dépôt chez un autre service Git, comme GitLab. Seul **le nœud n8n** change alors : au lieu d'appeler GitHub, il devra écrire le fichier `contenu/videos/<id>.json` par l'API du nouveau service. La logique de fusion sans doublon reste la même (`node scripts/publier.js`). Je pourrai vous adapter ce point le moment venu.

---

## 9. Lancer le site sur votre ordinateur (facultatif)

Ce n'est pas nécessaire au quotidien. Il faut installer **Node.js**, version 20 ou plus, depuis https://nodejs.org, puis ouvrir un terminal dans le dossier `neomystere` :

```bash
npm install         # une seule fois
npm start           # aperçu sur http://localhost:8080 (se met à jour à chaque modification)
npm run build       # construit le site dans le dossier _site
npm test            # vérifie les règles (doublons, catégories, nettoyage…)
npm run import      # importe import/fiches.json
npm run publier -- test/fiche-153.json   # simule un envoi de n8n
```

---

## 10. Questions fréquentes

**Une vidéo n'apparaît pas.** Regardez l'onglet **Actions** du dépôt. Une tâche rouge contient l'explication, par exemple « date_publication est obligatoire ». Corrigez la fiche dans n8n et renvoyez-la.

**Combien de temps entre l'envoi et la mise en ligne ?** Environ 1 à 3 minutes.

**Une mesure d'audience ?** Créez un compte gratuit sur https://www.goatcounter.com (statistiques sans cookie). Vérifiez ses conditions de gratuité sur leur site : elles visent un usage non commercial, et vos liens partenaires pourraient compter. Choisissez un nom, par exemple `neomystere`, et indiquez-le dans `"goatcounter"` de `reglages.json`. La page Confidentialité se met à jour toute seule. Aucun bandeau de cookies n'est nécessaire.

**Et la version anglaise (NeoMystery) ?** Elle n'est pas construite, mais elle est préparée. Les textes de l'interface sont regroupés dans `src/_data/t.js`, la langue est réglée dans `reglages.json` et les fiches sont indépendantes de la langue. Il faudra ajouter un jeu de textes anglais, un dossier de fiches anglaises et les liens `hreflang` entre les deux versions.

**Le robots.txt sur l'adresse provisoire.** Sur `COMPTE.github.io/neomystere/`, les moteurs de recherche ne lisent pas le `robots.txt`, car il n'est pas à la racine du domaine. Ce n'est pas gênant : il fonctionnera dès que vous aurez votre domaine, et le sitemap peut être déclaré dans Search Console entre-temps.

**Limites de GitHub Pages.** Le site peut peser jusqu'à 1 Go et le trafic conseillé va jusqu'à 100 Go par mois. C'est très au-dessus des besoins d'un site de texte comme celui-ci.

**Le jeton n8n a expiré.** Les publications échouent avec le code 401 dans n8n. Créez un nouveau jeton (CONTRAT-N8N.md, § 4) et remplacez-le dans l'identifiant « GitHub NeoMystère » de n8n.

## Les grands guides (un tous les 15 jours)

Chaque guide est un fichier Markdown dans `src/guides/` ; son nom de fichier devient l'adresse `/guides/<nom>/`. Copier le guide précédent et remplir l'en-tête : `numero`, `titre`, `description`, `chapo`, `publie` et `date` (AAAA-MM-JJ), `rubrique`, `sommaire` (id + titre de chaque partie) et `sources` (organisme, titre, date, url). Ajouter `brouillon: true` pour qu'un guide ne soit pas publié. Règle : aucun conseil de placement, uniquement de la protection, et chaque fait renvoie à une source.
