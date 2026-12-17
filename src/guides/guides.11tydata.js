// Réglages communs aux « grands guides » (un tous les 15 jours).
// Chaque guide est un fichier Markdown de ce dossier ; son nom devient l'adresse : /guides/<nom>/.
export default {
  layout: "guide.njk",
  tags: ["guide"],
  permalink: (data) => (data.brouillon ? false : `/guides/${data.page.fileSlug}/`),
  eleventyComputed: {
    eleventyExcludeFromCollections: (data) => !!data.brouillon,
    titrePage: (data) => data.titre,
    descriptionPage: (data) => data.description,
    typeOg: () => "article",
  },
};
