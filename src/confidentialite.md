---
layout: base.njk
permalink: /confidentialite/
titrePage: Confidentialité
descriptionPage: "Politique de confidentialité de NeoMystère : aucun cookie, aucun traceur publicitaire."
---
<article class="article page-texte">

# Confidentialité

<p class="chapo">En bref : ce site ne dépose aucun cookie et n'utilise aucun traceur publicitaire. C'est pourquoi aucun bandeau de cookies ne s'affiche.</p>

## Ce que ce site ne fait pas

- Aucun cookie, ni publicitaire, ni de mesure d'audience.
- Aucun outil de suivi (pas de Google Analytics, pas de pixel Facebook).
- Aucun formulaire qui collecte vos données sur ce site.

## Ce qui peut se produire

- **Hébergement.** Comme tout serveur web, celui de notre hébergeur ({{ site.hebergeur.nom }}) peut enregistrer temporairement des données techniques (adresse IP, page demandée, date) pour assurer la sécurité et le bon fonctionnement du service.
- **Vidéos.** Les vidéos YouTube ne sont chargées que si vous cliquez sur « {{ t.lancer_video }} », en mode « confidentialité renforcée » (youtube-nocookie.com). À partir de ce clic, YouTube (Google) applique sa propre politique de confidentialité.
- **Newsletter.** L'inscription se fait sur la page de notre prestataire Kit ({{ site.newsletter.url }}), qui traite votre adresse email pour l'envoi de la newsletter. Vous pouvez vous désinscrire à tout moment, en un clic, depuis chaque envoi.
- **Liens partenaires et liens externes.** En cliquant sur un lien partenaire ou une source, vous quittez ce site ; le site de destination applique sa propre politique.
{%- if site.goatcounter %}
- **Mesure d'audience.** Nous utilisons GoatCounter, un outil de statistiques sans cookie qui ne permet pas de vous identifier : il compte les pages vues de façon agrégée.
{%- endif %}

## Vos droits

Vous disposez d'un droit d'accès, de rectification et d'effacement de vos données. Pour l'exercer : {{ site.editeur.email }}. Vous pouvez aussi saisir la CNIL (cnil.fr).

</article>
