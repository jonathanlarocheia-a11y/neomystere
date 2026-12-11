// Prépare toutes les fiches de contenu/videos/ pour l'affichage.
import MarkdownIt from "markdown-it";
import {
  lireToutesLesFiches, lireReglages, categorieDe, retirerPhrasesEmail,
  structurer, idYoutube, urlValide, slugifier,
} from "../../lib/fiche.js";

const md = new MarkdownIt({ html: false, linkify: true, breaks: false });
// Le titre de la page est le seul <h1> : les titres du texte commencent à <h2>.
const ouvrirTitre = md.renderer.rules.heading_open || ((t, i, o, e, s) => s.renderToken(t, i, o));
md.renderer.rules.heading_open = (tokens, idx, ...reste) => {
  const n = Math.min(6, Number(tokens[idx].tag.slice(1)) + 1);
  tokens[idx].tag = `h${n}`;
  return ouvrirTitre(tokens, idx, ...reste);
};
md.renderer.rules.heading_close = (tokens, idx) => {
  const n = Math.min(6, Number(tokens[idx].tag.slice(1)) + 1);
  return `</h${n}>\n`;
};
const ouvrirLien = md.renderer.rules.link_open || ((t, i, o, e, s) => s.renderToken(t, i, o));
md.renderer.rules.link_open = (tokens, idx, ...reste) => {
  tokens[idx].attrSet("rel", "noopener");
  return ouvrirLien(tokens, idx, ...reste);
};

const echapper = (s) => String(s ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function texteVersHtml(texte) {
  return String(texte ?? "")
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n|\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${echapper(p)}</p>`)
    .join("\n");
}

function couper(texte, max = 158) {
  const t = String(texte ?? "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const c = t.slice(0, max);
  return c.slice(0, Math.max(c.lastIndexOf(" "), 80)).replace(/[,;:\s]+$/, "") + "…";
}

function texteBrut(html) {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export default function () {
  const reglages = lireReglages();
  const siteUrl = (process.env.SITE_URL || reglages.url || "").replace(/\/+$/, "");
  const fiches = lireToutesLesFiches().filter((f) => !f.masque);

  const videos = fiches.map((f) => {
    const categorie = categorieDe(f, reglages);
    const slug = f.slug || slugifier(f.sujet);
    const intro = retirerPhrasesEmail(f.patreon_gratuit, reglages.phrases_email_a_retirer);
    const dossier = retirerPhrasesEmail(f.dossier_patreon, reglages.phrases_email_a_retirer);
    const introHtml = intro ? md.render(structurer(intro)) : "";
    const dossierHtml = dossier ? md.render(structurer(dossier)) : "";
    const yt = idYoutube(f.url_youtube);
    const motsCles = [...String(f.legende_facebook ?? "").matchAll(/#([\p{L}\p{N}_]+)/gu)].map((m) => m[1]);
    let sourceDomaine = null;
    if (urlValide(f.source)) sourceDomaine = new URL(f.source).hostname.replace(/^www\./, "");
    const nbMots = texteBrut(introHtml + " " + dossierHtml).split(" ").filter(Boolean).length;

    return {
      id: f.id,
      slug,
      url: `/videos/${f.id}-${slug}/`,
      titre: f.sujet,
      titreVideo: f.titre_youtube || f.sujet,
      accroche: f.accroche || "",
      description: couper(f.accroche || texteBrut(introHtml) || f.sujet),
      date: f.date_publication,
      dateFait: f.date_fait || null,
      modifieLe: f._modifie_le || f.date_publication,
      pilier: f.pilier || "",
      categorie,
      introHtml,
      dossierHtml,
      scriptHtml: texteVersHtml(f.script),
      source: urlValide(f.source) ? f.source : null,
      sourceTexte: !urlValide(f.source) && f.source ? String(f.source) : null,
      sourceDomaine,
      nomFort: f.nom_fort || null,
      youtubeId: yt,
      urlYoutube: yt ? f.url_youtube : null,
      urlFacebook: urlValide(f.url_facebook) ? f.url_facebook : null,
      motsCles,
      nbMots,
      exemple: Boolean(f.exemple),
    };
  });

  for (const v of videos) v.jsonld = donneesStructurees(v, reglages, siteUrl);

  // Plus récent d'abord (date de publication, puis id).
  videos.sort((a, b) => (a.date === b.date ? b.id - a.id : a.date < b.date ? 1 : -1));
  return videos;
}

// Données structurées schema.org (Article, VideoObject si la vidéo YouTube est connue, fil d'Ariane).
function donneesStructurees(v, reglages, siteUrl) {
  const url = siteUrl + v.url;
  const editeur = {
    "@type": "Organization",
    name: reglages.nom,
    url: siteUrl + "/",
    logo: { "@type": "ImageObject", url: siteUrl + "/assets/logo-512.png" },
  };
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: v.titre.slice(0, 110),
    description: v.description,
    datePublished: v.date,
    dateModified: v.modifieLe,
    inLanguage: reglages.langue,
    articleSection: v.categorie.nom,
    wordCount: v.nbMots,
    image: [siteUrl + "/assets/og-default.jpg"],
    author: { "@type": "Organization", name: reglages.nom, url: siteUrl + "/a-propos/" },
    publisher: editeur,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
  };
  if (v.motsCles.length) article.keywords = v.motsCles.join(", ");
  if (v.source) article.citation = v.source;
  const blocs = [article];
  if (v.youtubeId) {
    const video = {
      "@context": "https://schema.org",
      "@type": "VideoObject",
      name: v.titreVideo,
      description: v.accroche || v.description,
      uploadDate: v.date,
      thumbnailUrl: [`https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`],
      embedUrl: `https://www.youtube.com/embed/${v.youtubeId}`,
      contentUrl: v.urlYoutube,
      inLanguage: reglages.langue,
      publisher: editeur,
    };
    article.video = { "@id": url + "#video" };
    video["@id"] = url + "#video";
    blocs.push(video);
  }
  blocs.push({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: siteUrl + "/" },
      { "@type": "ListItem", position: 2, name: v.categorie.nom, item: `${siteUrl}/${v.categorie.slug}/` },
      { "@type": "ListItem", position: 3, name: v.titre, item: url },
    ],
  });
  return blocs;
}
