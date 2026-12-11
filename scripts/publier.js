// Publication d'une fiche reçue de n8n (exécuté par GitHub Actions).
// Accepte : {"fiche": {...}}  ou  {"fiches": [...]}  ou directement la fiche.
// Source des données, au choix :
//   - variable d'environnement PAYLOAD (utilisé par GitHub Actions) ;
//   - chemin d'un fichier JSON en argument : node scripts/publier.js test/envoi.json
import fs from "node:fs";
import { enregistrer } from "../lib/fiche.js";

function lireEntree() {
  const fichier = process.argv[2];
  const brut = fichier ? fs.readFileSync(fichier, "utf8") : process.env.PAYLOAD;
  if (!brut || !brut.trim()) throw new Error("Aucune donnée reçue (ni fichier en argument, ni variable PAYLOAD).");
  let donnees;
  try {
    donnees = JSON.parse(brut);
  } catch (e) {
    throw new Error(`JSON invalide : ${e.message}`);
  }
  if (Array.isArray(donnees?.fiches)) return donnees.fiches;
  if (donnees?.fiche) return [donnees.fiche];
  if (donnees && typeof donnees === "object" && "id" in donnees) return [donnees];
  throw new Error("Format attendu : {\"fiche\": {...}} (voir CONTRAT-N8N.md).");
}

try {
  const fiches = lireEntree();
  let erreurs = 0;
  for (const f of fiches) {
    try {
      const r = enregistrer(f);
      const libelle = { creee: "créée", mise_a_jour: "mise à jour", inchangee: "inchangée (rien à faire)" }[r.statut];
      console.log(`Fiche ${r.id} ${libelle} -> ${r.fichier}`);
    } catch (e) {
      erreurs++;
      console.error(`ERREUR : ${e.message}`);
    }
  }
  if (erreurs) process.exit(1);
} catch (e) {
  console.error(`ERREUR : ${e.message}`);
  process.exit(1);
}
