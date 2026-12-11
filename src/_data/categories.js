// Les catégories (4 + « Autres ») avec leurs vidéos.
import { lireReglages } from "../../lib/fiche.js";
import chargerVideos from "./videos.js";

export default function () {
  const r = lireReglages();
  const videos = chargerVideos();
  const ordre = r.ordre_menu || [];
  const rang = (c) => (ordre.includes(c.slug) ? ordre.indexOf(c.slug) : ordre.length);
  const toutes = [...r.categories, r.categorie_autres].sort((a, b) => rang(a) - rang(b));
  return toutes.map((c) => {
    const liste = videos.filter((v) => v.categorie.slug === c.slug);
    return { slug: c.slug, nom: c.nom, description: c.description, url: `/${c.slug}/`, videos: liste, nombre: liste.length };
  });
}
