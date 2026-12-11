# Contrat d'alimentation : n8n → site NeoMystère

Ce document décrit **l'unique appel** que n8n doit faire pour publier ou mettre à jour une vidéo sur le site.
Dans tout le document, remplacez `COMPTE` par votre nom d'utilisateur GitHub et `neomystere` par le nom du dépôt s'il est différent.

---

## 1. L'appel

| Élément | Valeur |
|---|---|
| Méthode | `POST` |
| Adresse | `https://api.github.com/repos/COMPTE/neomystere/dispatches` |
| En-tête `Authorization` | `Bearer <jeton GitHub>` (voir § 4) |
| En-tête `Accept` | `application/vnd.github+json` |
| En-tête `X-GitHub-Api-Version` | `2022-11-28` |
| En-tête `Content-Type` | `application/json` |

### Corps (JSON)

```json
{
  "event_type": "publier-video",
  "client_payload": {
    "fiche": {
      "id": 153,
      "date_publication": "2026-12-11",
      "pilier": "IA / Corps & Santé",
      "sujet": "Cette IA prédit la mort à partir d'une photo du visage",
      "accroche": "À Boston, une IA entraînée sur quarante millions de visages…",
      "script": "À Boston, une IA entraînée sur quarante millions de visages…",
      "patreon_gratuit": "Ce que 40 millions de visages ont appris…\n\nC'est une expérience…",
      "dossier_patreon": "Le dossier complet : …\n\n1. Les faits établis…",
      "legende_facebook": "Une intelligence artificielle peut-elle… #IA #FaceAge",
      "titre_youtube": "Cette IA prédit la mort à partir d'une photo (étude Harvard)",
      "source": "https://faceage.bwh.harvard.edu",
      "date_fait": "2026-10-19",
      "nom_fort": "Harvard",
      "url_youtube": null,
      "url_facebook": null
    }
  }
}
```

- `event_type` vaut **toujours** `"publier-video"`.
- La fiche se place **dans** `client_payload.fiche`, et non directement dans `client_payload`. GitHub refuse plus de 10 champs à ce niveau, et une fiche en compte 15.
- La fiche reprend exactement les champs que n8n possède déjà, sans renommage.

### Les champs

| Champ | Obligatoire | Format | Rôle sur le site |
|---|---|---|---|
| `id` | **toujours** | nombre entier | Identifiant unique. Un seul fichier et une seule page par `id`. |
| `sujet` | au 1er envoi | texte | Titre de la page (`<h1>` et `<title>`). |
| `date_publication` | au 1er envoi | `AAAA-MM-JJ` | Date affichée, ordre des listes. |
| `accroche` | conseillé | texte | Chapeau de la page, description pour Google et les réseaux. |
| `pilier` | conseillé | texte libre | Rangé automatiquement dans l'une des 5 catégories. |
| `patreon_gratuit` | conseillé | texte (Markdown simple) | Introduction de l'article. |
| `dossier_patreon` | conseillé | texte (Markdown simple) | Le dossier complet, c'est-à-dire le contenu principal. |
| `script` | non | texte | Bloc « Le script de la vidéo ». |
| `source` | conseillé | adresse `https://…` | Encadré « Source » avec lien. |
| `nom_fort` | non | texte | Nom affiché devant le lien de la source. |
| `date_fait` | non | `AAAA-MM-JJ` | « Fait daté du … ». |
| `titre_youtube` | non | texte | Titre de la vidéo dans les données structurées. |
| `legende_facebook` | non | texte | Ses `#hashtags` deviennent des mots-clés. |
| `url_youtube` | non | adresse YouTube | Vidéo intégrée et données structurées `VideoObject`. |
| `url_facebook` | non | adresse Facebook | Lien « Voir la vidéo sur Facebook ». |

Champs facultatifs propres au site :

| Champ | Effet |
|---|---|
| `"categorie": "archives-declassifiees"` | Force la catégorie, au lieu de la déduire de `pilier`. Valeurs : `civilisations-perdues`, `archives-declassifiees`, `phenomenes-inexpliques`, `intelligence-artificielle`, `autres`. |
| `"masque": true` | Retire la page du site sans supprimer la fiche. Remettez `false` pour la faire revenir. |

Tout autre champ est conservé dans le fichier, mais il n'est pas affiché.

---

## 2. Les règles d'enregistrement

1. **Pas de doublon.** La fiche est enregistrée dans `contenu/videos/<id>.json`. Renvoyer le même `id` met à jour la même page.
2. **Compléter une page.** Lors d'un nouvel envoi, **un champ absent ou à `null` ne change rien**. Toute autre valeur remplace l'ancienne. Pour **vider** un champ, envoyez `""`.
   - Ajouter la vidéo après coup : `{"id": 153, "url_youtube": "https://www.youtube.com/shorts/XXXX"}`.
   - Corriger un texte : `{"id": 153, "accroche": "Nouvelle accroche corrigée."}`.
3. **L'adresse de la page ne change jamais.** Elle est fixée au premier envoi à partir du `sujet`, par exemple `/videos/153-cette-ia-predit-la-mort-a-partir-d-une-photo-du-visage/`. Corriger le `sujet` plus tard change le titre affiché, pas l'adresse. Cela évite de casser les liens et le référencement.
4. **Renvoyer une fiche identique** ne déclenche aucun enregistrement. Le site est simplement reconstruit.
5. **Fiche refusée** si `id` n'est pas un entier positif, si `sujet` ou `date_publication` manquent au premier envoi, ou si une date n'est pas au format `AAAA-MM-JJ`.

---

## 3. Les réponses

| Code | Signification |
|---|---|
| **204** (sans contenu) | **Reçu.** La publication démarre et la page est en ligne **1 à 3 minutes** plus tard. |
| 401 | Jeton absent, invalide ou expiré. |
| 403 / 404 | Le jeton n'a pas accès à ce dépôt, ou le nom `COMPTE/neomystere` est faux. |
| 422 | Corps mal formé (par exemple, la fiche n'est pas dans `client_payload.fiche`). |

⚠️ Le code 204 signifie « reçu », pas « publié ». Si une fiche est refusée (règle 5), la vérification se fait **après** la réponse. On le voit alors dans l'onglet **Actions** du dépôt, où la tâche apparaît en rouge, et GitHub envoie en principe un email d'échec au propriétaire du jeton.

---

## 4. L'authentification : créer le jeton (à faire vous-même, une fois)

Le jeton ne doit jamais apparaître dans une conversation, un email ou un fichier du dépôt. Il ne vit que dans les identifiants de n8n.

1. Sur github.com, cliquez sur votre photo (en haut à droite), puis **Settings**.
2. Tout en bas à gauche, ouvrez **Developer settings**, puis **Personal access tokens**, puis **Fine-grained tokens**, puis **Generate new token**.
3. **Token name** : `n8n NeoMystère`.
4. **Expiration** : la durée la plus longue proposée. **Notez la date dans votre agenda** : à l'expiration, les publications s'arrêteront jusqu'à ce que vous créiez un nouveau jeton.
5. **Repository access** : *Only select repositories*, puis cochez **neomystere** uniquement.
6. **Permissions**, partie *Repository permissions* : **Contents** sur **Read and write**. Ne touchez à rien d'autre (*Metadata: Read-only* s'ajoute tout seul).
7. Cliquez sur **Generate token** et copiez-le. Il commence par `github_pat_` et n'est affiché qu'une fois.
8. Collez-le directement dans n8n (étape 5 ci-dessous), puis fermez la page.

Ce jeton ne permet de modifier que les fichiers du dépôt `neomystere`. Il ne donne accès ni à vos autres dépôts ni à votre compte.

---

## 5. Le nœud n8n

Ajoutez un nœud **HTTP Request** à la fin de votre chaîne, au moment où la vidéo est publiée :

- **Method** : `POST`
- **URL** : `https://api.github.com/repos/COMPTE/neomystere/dispatches`
- **Authentication** : *Generic Credential Type*, puis *Header Auth*, puis *Create new credential* :
  - **Name** : `Authorization`
  - **Value** : `Bearer ` suivi du jeton, avec une espace entre les deux : `Bearer github_pat_…`
  - Nommez l'identifiant `GitHub NeoMystère`.
- **Send Headers** : activé.
  - `Accept` = `application/vnd.github+json`
  - `X-GitHub-Api-Version` = `2022-11-28`
- **Send Body** : activé, **Body Content Type** sur *JSON*, **Specify Body** sur *Using JSON*, puis cette expression :

```
{{ JSON.stringify({
  event_type: "publier-video",
  client_payload: { fiche: {
    id: $json.id,
    date_publication: $json.date_publication,
    pilier: $json.pilier,
    sujet: $json.sujet,
    accroche: $json.accroche,
    script: $json.script,
    patreon_gratuit: $json.patreon_gratuit,
    dossier_patreon: $json.dossier_patreon,
    legende_facebook: $json.legende_facebook,
    titre_youtube: $json.titre_youtube,
    source: $json.source,
    date_fait: $json.date_fait,
    nom_fort: $json.nom_fort,
    url_youtube: $json.url_youtube ?? null,
    url_facebook: $json.url_facebook ?? null
  } }
}) }}
```

Si vos champs portent d'autres noms dans le nœud précédent, adaptez les `$json.xxx`.

Listez les champs un par un plutôt que d'envoyer `$json` en entier. Cela évite d'envoyer par erreur des données lourdes (images, fichiers) que l'API refuserait.

**Pour compléter plus tard une page** (par exemple quand l'adresse YouTube est connue), utilisez le même nœud avec un corps réduit :

```
{{ JSON.stringify({ event_type: "publier-video", client_payload: { fiche: { id: $json.id, url_youtube: $json.url_youtube } } }) }}
```

### Tester le branchement

1. Dans n8n, exécutez le nœud seul avec une fiche de test. Il doit répondre sans erreur : n8n affiche une réponse vide, c'est normal pour un 204.
2. Sur github.com, dans votre dépôt, ouvrez l'onglet **Actions**. La tâche « Publier le site » apparaît et devient verte en 1 à 3 minutes.
3. Le fichier `contenu/videos/<id>.json` apparaît dans le dépôt et la page est en ligne.
4. Renvoyez la même fiche. Aucun nouveau fichier n'est créé, et la tâche indique « Aucun changement de contenu à enregistrer ».
