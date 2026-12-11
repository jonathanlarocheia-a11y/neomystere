---
layout: base.njk
permalink: /mentions-legales/
titrePage: Mentions légales
descriptionPage: "Mentions légales du site NeoMystère : éditeur, directeur de la publication, hébergeur."
---
<article class="article page-texte">

# Mentions légales

## Éditeur du site

- **Nom :** {{ site.editeur.nom }}
- **Statut :** {{ site.editeur.statut }}
- **Adresse :** {{ site.editeur.adresse }}
- **Contact :** {{ site.editeur.email }}
{%- if site.editeur.siret %}
- **SIRET :** {{ site.editeur.siret }}
{%- endif %}
- **Directeur de la publication :** {{ site.editeur.directeur_publication }}

## Hébergeur

- **{{ site.hebergeur.nom }}**
- {{ site.hebergeur.adresse }}
- Téléphone : {{ site.hebergeur.telephone }}
- {{ site.hebergeur.site }}

## Contenus créés avec l'IA

{{ site.mention_ia }}. Chaque contenu s'appuie sur une source citée sur sa page. Voir la page [À propos](/a-propos/) pour notre méthode.

## Propriété intellectuelle

Les textes, vidéos et éléments graphiques de {{ site.nom }}, dont le logo, sont protégés. Toute reproduction intégrale sans autorisation est interdite. Les courtes citations avec lien vers la page d'origine sont les bienvenues. Les sources citées restent la propriété de leurs auteurs.

## Liens partenaires et liens externes

Certains liens sont des liens partenaires (affiliation), toujours signalés par la mention « {{ t.lien_partenaire | lower }} ». {{ site.nom }} n'est pas responsable du contenu des sites externes vers lesquels il renvoie.

## Données personnelles

Voir la page [Confidentialité](/confidentialite/).

</article>
