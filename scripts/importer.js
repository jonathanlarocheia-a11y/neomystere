// Import en masse : lit import/fiches.json (un tableau de fiches au format n8n)
// et crée ou met à jour contenu/videos/<id>.json pour chacune.
// Usage : npm run import            (lit import/fiches.json)
//         npm run import -- autre.json
import fs from "node:fs";
import path from "node:path";
import { enregistrer, RACINE } from "../lib/fiche.js";

const fichier = path.resolve(process.argv[2] || path.join(RACINE, "import", "fiches.json"));
if (!fs.existsSync(fichier)) {
  console.error(`Fichier introuvable : ${fichier}`);
  process.exit(1);
}
let fiches;
try {
  fiches = JSON.parse(fs.readFileSync(fichier, "utf8"));
} catch (e) {
  console.error(`JSON invalide dans ${fichier} : ${e.message}`);
  process.exit(1);
}
if (!Array.isArray(fiches)) {
  console.error("Le fichier doit contenir un tableau : [ {fiche 1}, {fiche 2}, ... ]");
  process.exit(1);
}

const compte = { creee: 0, mise_a_jour: 0, inchangee: 0, erreur: 0 };
fiches.forEach((f, i) => {
  try {
    const r = enregistrer(f);
    compte[r.statut]++;
  } catch (e) {
    compte.erreur++;
    console.error(`Élément n°${i + 1} (id ${f?.id ?? "?"}) ignoré : ${e.message}`);
  }
});
console.log(`Import terminé (${fiches.length} éléments) : ${compte.creee} créée(s), ${compte.mise_a_jour} mise(s) à jour, ${compte.inchangee} inchangée(s), ${compte.erreur} erreur(s).`);
if (compte.erreur) process.exit(1);
