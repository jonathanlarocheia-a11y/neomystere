// Tests automatiques : npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fusionner, categorieDe, retirerPhrasesEmail, structurer, slugifier, idYoutube, lireReglages } from "../lib/fiche.js";

const reglages = lireReglages();
const racine = path.resolve(import.meta.dirname, "..");
const base = JSON.parse(fs.readFileSync(path.join(racine, "test", "fiche-153.json"), "utf8"));

test("création puis mise à jour partielle sans perte", () => {
  const a = fusionner(null, base, "2026-12-11T10:00:00Z");
  assert.equal(a.statut, "creee");
  assert.equal(a.fiche.slug, "cette-ia-predit-la-mort-a-partir-d-une-photo-du-visage");
  const b = fusionner(a.fiche, { id: 153, url_youtube: "https://youtu.be/abc123", sujet: null }, "2026-12-11T11:00:00Z");
  assert.equal(b.statut, "mise_a_jour");
  assert.equal(b.fiche.url_youtube, "https://youtu.be/abc123");
  assert.equal(b.fiche.sujet, base.sujet); // null n'efface pas
  assert.equal(b.fiche._cree_le, "2026-12-11T10:00:00Z");
  const c = fusionner(b.fiche, { ...base, url_youtube: null });
  assert.equal(c.statut, "inchangee");
});

test("le titre corrigé ne change pas l'adresse", () => {
  const a = fusionner(null, base).fiche;
  const b = fusionner(a, { id: 153, sujet: "Titre corrigé" }).fiche;
  assert.equal(b.slug, a.slug);
});

test("fiches invalides refusées", () => {
  assert.throws(() => fusionner(null, { ...base, id: "abc" }), /id/);
  assert.throws(() => fusionner(null, { id: 5 }), /sujet/);
  assert.throws(() => fusionner(null, { ...base, date_publication: "11/12/2026" }), /date_publication/);
  assert.equal(fusionner(null, { ...base, id: "153" }).fiche.id, 153);
});

test("catégories", () => {
  const cat = (pilier) => categorieDe({ pilier }, reglages).slug;
  assert.equal(cat("IA / Corps & Santé"), "intelligence-artificielle");
  assert.equal(cat("Intelligence Artificielle"), "intelligence-artificielle");
  assert.equal(cat("Lieux anciens & énigmes"), "civilisations-perdues");
  assert.equal(cat("Archéologie"), "civilisations-perdues");
  assert.equal(cat("Archives / Guerre froide"), "archives-declassifiees");
  assert.equal(cat("Documents déclassifiés"), "archives-declassifiees");
  assert.equal(cat("Phénomène étrange"), "phenomenes-inexpliques");
  assert.equal(cat("OVNI"), "phenomenes-inexpliques");
  assert.equal(cat("Cuisine"), "autres");
  assert.equal(cat(""), "autres");
  assert.equal(categorieDe({ pilier: "Cuisine", categorie: "archives-declassifiees" }, reglages).slug, "archives-declassifiees");
});

test("phrases propres à l'email retirées", () => {
  const t = "Titre\n\nUne phrase utile. Réponds à cet email pour me le dire ! Autre phrase utile.\n\nLa suite est juste en dessous.\n- Point gardé. Voir ci-dessous.";
  const r = retirerPhrasesEmail(t, reglages.phrases_email_a_retirer);
  assert.equal(r, "Titre\n\nUne phrase utile. Autre phrase utile.\n\n- Point gardé.");
});

test("structure : titres détectés", () => {
  const r = structurer("Mon titre\n\nTexte.\n\n1. Les faits établis\n- a");
  assert.match(r, /^# Mon titre/);
  assert.match(r, /## 1\. Les faits établis/);
  assert.equal(structurer("Une vraie phrase.\n\nTexte."), "Une vraie phrase.\n\nTexte.");
});

test("utilitaires", () => {
  assert.equal(slugifier("L'œil d'Horus : « mystère » !"), "l-oeil-d-horus-mystere");
  assert.equal(idYoutube("https://www.youtube.com/shorts/XyZ_123"), "XyZ_123");
  assert.equal(idYoutube("https://youtu.be/XyZ_123?si=a"), "XyZ_123");
  assert.equal(idYoutube("https://www.youtube.com/watch?v=XyZ_123"), "XyZ_123");
  assert.equal(idYoutube("https://facebook.com/x"), null);
});

test("bout en bout : envoi n8n, second envoi, import", () => {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), "nm-"));
  const env = { ...process.env, NEOMYSTERE_CONTENU: dossier };
  const lancer = (script, args = [], payload) =>
    execFileSync("node", [path.join(racine, "scripts", script), ...args], { env: { ...env, ...(payload ? { PAYLOAD: payload } : {}) }, encoding: "utf8" });
  // Envoi au format du contrat (ce que GitHub transmet : client_payload).
  assert.match(lancer("publier.js", [], JSON.stringify({ fiche: base })), /créée/);
  assert.match(lancer("publier.js", [], JSON.stringify({ fiche: base })), /inchangée/);
  assert.match(lancer("publier.js", [], JSON.stringify({ fiche: { id: 153, url_youtube: "https://youtu.be/zz" } })), /mise à jour/);
  assert.deepEqual(fs.readdirSync(dossier), ["153.json"]);
  const f = JSON.parse(fs.readFileSync(path.join(dossier, "153.json"), "utf8"));
  assert.equal(f.url_youtube, "https://youtu.be/zz");
  assert.equal(f.dossier_patreon, base.dossier_patreon);
  // Import d'un fichier d'essai (avec un doublon et une fiche déjà présente).
  const essai = path.join(dossier, "essai.json");
  fs.writeFileSync(essai, JSON.stringify([base, { ...base, id: 154, sujet: "Autre" }, { ...base, id: 154, accroche: "Corrigée" }]));
  const sortie = lancer("importer.js", [essai]);
  assert.match(sortie, /1 créée\(s\), 1 mise\(s\) à jour, 1 inchangée\(s\), 0 erreur/);
  assert.equal(JSON.parse(fs.readFileSync(path.join(dossier, "154.json"), "utf8")).accroche, "Corrigée");
  fs.rmSync(dossier, { recursive: true });
});

test("rubriques argent et arnaques", () => {
  const cat = (pilier) => categorieDe({ pilier }, reglages).slug;
  assert.equal(cat("Contrôle financier"), "argent-surveillance");
  assert.equal(cat("Traçage / Euro numérique"), "argent-surveillance");
  assert.equal(cat("Arnaque"), "arnaques");
  assert.equal(cat("IA / Corps & Santé"), "intelligence-artificielle");
  assert.equal(cat("Prophéties"), "phenomenes-inexpliques");
});

test("compteur d'inscrits arrondi vers le bas et masqué sous le seuil", async () => {
  const { compteurInscrits } = await import("../lib/fiche.js");
  assert.equal(compteurInscrits(42), null);
  assert.equal(compteurInscrits("abc"), null);
  assert.equal(compteurInscrits(347).arrondi, 340);
  assert.equal(compteurInscrits(1289).arrondi, 1200);
  assert.equal(compteurInscrits(1289).texte, "1\u202f200");
  assert.equal(compteurInscrits(80, 50).arrondi, 80);
});
