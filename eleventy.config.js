import { HtmlBasePlugin } from "@11ty/eleventy";

export default function (eleventyConfig) {
  // Les liens internes commençant par « / » sont préfixés automatiquement quand
  // le site vit dans un sous-dossier (ex. compte.github.io/neomystere/).
  eleventyConfig.addPlugin(HtmlBasePlugin);

  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/assets/favicon.svg": "favicon.svg" });
  eleventyConfig.addPassthroughCopy({
    "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2": "assets/fonts/inter.woff2",
    "node_modules/@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2": "assets/fonts/inter-ext.woff2",
    "node_modules/@fontsource-variable/cinzel/files/cinzel-latin-wght-normal.woff2": "assets/fonts/cinzel.woff2",
    "node_modules/@fontsource-variable/cinzel/files/cinzel-latin-ext-wght-normal.woff2": "assets/fonts/cinzel-ext.woff2",
  });

  // Brouillons des grands guides : en attente du bouton « Publier » sur Telegram, jamais construits.
  eleventyConfig.ignores.add("src/guides/brouillons/**");

  // Reconstruire quand une fiche ou les réglages changent (mode « npm start »).
  eleventyConfig.addWatchTarget("contenu/");
  eleventyConfig.addWatchTarget("reglages.json");
  eleventyConfig.addWatchTarget("lib/");

  const formatDate = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  eleventyConfig.addFilter("dateFr", (iso) => {
    if (!iso) return "";
    const d = new Date(String(iso).length === 10 ? iso + "T00:00:00Z" : iso);
    return Number.isNaN(d.getTime()) ? String(iso) : formatDate.format(d);
  });
  eleventyConfig.addFilter("dateRfc822", (iso) => new Date(String(iso).length === 10 ? iso + "T08:00:00Z" : iso).toUTCString());
  eleventyConfig.addFilter("jourIso", (iso) => String(iso ?? "").slice(0, 10));

  // Adresse complète (pour canonical, Open Graph, sitemap, RSS).
  // On part du chemin SANS préfixe ; l'adresse du site contient déjà le sous-dossier éventuel.
  eleventyConfig.addFilter("absolu", (chemin, base) => {
    if (/^https?:\/\//.test(chemin)) return chemin;
    return String(base ?? "").replace(/\/+$/, "") + (String(chemin).startsWith("/") ? chemin : "/" + chemin);
  });

  eleventyConfig.addFilter("jsonLd", (obj) => JSON.stringify(obj).replace(/</g, "\\u003c"));
  eleventyConfig.addFilter("autres", (liste, id, n = 4) => liste.filter((v) => v.id !== id).slice(0, n));
  eleventyConfig.addFilter("voisins", (liste, id) => {
    const i = liste.findIndex((v) => v.id === id);
    return { plusRecent: i > 0 ? liste[i - 1] : null, plusAncien: i >= 0 && i < liste.length - 1 ? liste[i + 1] : null };
  });
  eleventyConfig.addFilter("trouverCategorie", (categories, slug) => categories.find((c) => c.slug === slug));
  eleventyConfig.addFilter("sansExemples", (liste) => liste.filter((v) => !v.exemple));
  eleventyConfig.addFilter("limite", (liste, n) => liste.slice(0, n));
  // Encarts partenaires d'une rubrique (sans rubrique : tous). Un encart sans « categories » s'affiche partout.
  eleventyConfig.addFilter("pourRubrique", (liste, slug) =>
    !slug ? liste : liste.filter((p) => !p.categories || !p.categories.length || p.categories.includes(slug)));
  eleventyConfig.addFilter("rubriqueArgent", (slug) => ["argent-surveillance", "arnaques"].includes(slug));

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    // Fourni par GitHub Actions (« /neomystere/ » sur GitHub Pages, « / » avec un domaine).
    pathPrefix: process.env.PATH_PREFIX || "/",
    templateFormats: ["njk", "md"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
