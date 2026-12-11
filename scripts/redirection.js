// Construit un mini-site de redirection pour l'ancienne adresse GitHub Pages :
// chaque page de jonathanlarocheia-a11y.github.io/neomystere/... renvoie vers la même page
// sur la nouvelle adresse (champ "url" de reglages.json).
import fs from "node:fs";
import path from "node:path";
import { lireReglages, RACINE } from "../lib/fiche.js";

const cible = String(lireReglages().url || "").replace(/\/+$/, "");
if (!/^https:\/\//.test(cible)) {
  console.error("reglages.json : « url » doit être la nouvelle adresse en https.");
  process.exit(1);
}
const prefixe = (process.env.PATH_PREFIX || "/").replace(/\/+$/, "");
const page = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8">
<title>NeoMystère a déménagé</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${cible}/">
<meta http-equiv="refresh" content="0; url=${cible}/">
<script>
  var p = location.pathname;
  var pre = ${JSON.stringify(prefixe)};
  if (pre && p.indexOf(pre) === 0) p = p.slice(pre.length);
  location.replace(${JSON.stringify(cible)} + (p || "/") + location.search + location.hash);
</script>
</head><body><p>NeoMystère a déménagé : <a href="${cible}/">${cible}</a></p></body></html>
`;
const dossier = path.join(RACINE, "_redirection");
fs.rmSync(dossier, { recursive: true, force: true });
fs.mkdirSync(dossier, { recursive: true });
fs.writeFileSync(path.join(dossier, "index.html"), page);
fs.writeFileSync(path.join(dossier, "404.html"), page);
console.log(`Redirection vers ${cible} prête.`);
