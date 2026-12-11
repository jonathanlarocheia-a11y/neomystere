// Réglages du site : reglages.json + adresse publique fournie par l'hébergeur.
import { lireReglages } from "../../lib/fiche.js";

export default function () {
  const r = lireReglages();
  // SITE_URL est fourni automatiquement par GitHub Actions (adresse GitHub Pages
  // ou votre domaine). Ailleurs, on prend "url" de reglages.json.
  const url = (process.env.SITE_URL || r.url || "").replace(/\/+$/, "");
  return {
    ...r,
    url,
    partenaires: (r.partenaires || []).filter((p) => p.actif),
    soutien: r.soutien && r.soutien.actif && r.soutien.lien ? r.soutien : null,
    kit: r.kit && r.kit.actif && r.kit.lien ? r.kit : null,
    annee: new Date().getFullYear(),
    construitLe: new Date().toISOString(),
  };
}
