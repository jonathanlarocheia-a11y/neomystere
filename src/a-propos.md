---
layout: base.njk
permalink: /a-propos/
titrePage: À propos — méthode, sources et usage de l'IA
descriptionPage: "Comment NeoMystère choisit ses sujets, vérifie ses sources et utilise l'intelligence artificielle pour produire ses vidéos et ses dossiers."
---
<nav class="ariane" aria-label="Fil d'Ariane"><a href="/">{{ t.accueil }}</a> <span aria-hidden="true">›</span> {{ t.a_propos }}</nav>

<article class="article page-texte">

# À propos de {{ site.nom }}

<p class="chapo">{{ site.devise }} Chaque jour, une vidéo courte et un dossier complet : ce qui menace ton argent, les arnaques qui circulent, ou un mystère documenté.</p>

## Ce que nous publions

{{ site.nom }} publie chaque jour une vidéo d'environ une minute sur YouTube, TikTok, Instagram et Facebook. Les sujets se rangent en plusieurs familles :
{%- for c in categories %}{% if c.slug != site.categorie_autres.slug %}
- **[{{ c.nom }}]({{ c.url }})** : {{ c.description }}
{%- endif %}{% endfor %}

Chaque vidéo a ici sa page, avec le dossier complet, le script et la source.

## Notre méthode

- **Une source réelle pour chaque sujet.** Chaque publication part d'un document vérifiable : étude scientifique, archive publique, article de presse, fouille archéologique. Le lien vers cette source figure sur chaque page.
- **Distinguer les faits des hypothèses.** Le dossier sépare ce qui est établi de ce qui reste discuté ou inconnu.
- **Pas de sensationnalisme.** Un mystère documenté n'a pas besoin d'être exagéré pour être intéressant.

## L'usage de l'intelligence artificielle

Nous le disons clairement : **{{ site.mention_ia | lower }}.** Les textes (script, dossier) et les images des vidéos sont produits avec l'aide d'outils d'intelligence artificielle, au sein d'une chaîne automatisée, à partir de la source citée.

L'IA peut se tromper. Si vous repérez une erreur ou une source mal interprétée, écrivez-nous : {{ site.editeur.email }}. Les pages corrigées sont mises à jour.

## Liens partenaires

Certaines pages présentent des liens partenaires, toujours signalés par la mention « {{ t.lien_partenaire | lower }} ». Si vous achetez par leur intermédiaire, {{ site.nom }} peut toucher une commission, sans surcoût pour vous. Cela n'influence pas le choix des sujets.

## Suivre {{ site.nom }}

Le meilleur moyen de ne rien manquer : [la newsletter]({{ site.newsletter.url }}), ou le [flux RSS](/feed.xml).

</article>
