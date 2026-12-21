// Logique commune : lecture/écriture des fiches, fusion (sans doublon),
// rangement par catégorie, nettoyage des textes destinés à l'email.
// Utilisée par le site (src/_data/videos.js), la publication automatique
// (scripts/publier.js) et l'import (scripts/importer.js).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// NEOMYSTERE_CONTENU sert uniquement aux tests automatiques.
export const DOSSIER_VIDEOS = process.env.NEOMYSTERE_CONTENU || path.join(RACINE, "contenu", "videos");

// Compteur d'inscrits à la newsletter : contenu/abonnes.json, écrit par n8n ({ "total": 1234, "maj": "..." }).
// Le chiffre est arrondi vers le bas (dizaine sous 1 000, centaine au-delà) et masqué sous le seuil.
export function compteurInscrits(total, seuil = 100) {
  const n = Number(total);
  if (!Number.isFinite(n) || n < seuil) return null;
  const pas = n < 1000 ? 10 : 100;
  const arrondi = Math.floor(n / pas) * pas;
  return { total: n, arrondi, texte: arrondi.toLocaleString("fr-FR").replace(/\s/g, "\u202f") };
}

export function lireAbonnes() {
  const chemin = path.join(RACINE, "contenu", "abonnes.json");
  try { return JSON.parse(fs.readFileSync(chemin, "utf8")); } catch { return null; }
}

export function lireReglages() {
  return JSON.parse(fs.readFileSync(path.join(RACINE, "reglages.json"), "utf8"));
}

// Ordre des champs dans les fichiers (les champs inconnus sont gardés, à la fin).
const ORDRE_CHAMPS = [
  "id", "date_publication", "pilier", "categorie", "sujet", "slug", "accroche",
  "titre_youtube", "script", "patreon_gratuit", "dossier_patreon", "legende_facebook",
  "source", "date_fait", "nom_fort", "url_youtube", "url_facebook", "masque", "exemple",
  "_cree_le", "_modifie_le",
];

const CHAMPS_SYSTEME = new Set(["_cree_le", "_modifie_le"]);

/** Minuscules, sans accents, espaces simples. */
export function normaliser(texte) {
  return String(texte ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[’']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Adresse lisible à partir d'un titre : « Cette IA prédit… » -> « cette-ia-predit… » */
export function slugifier(texte, max = 70) {
  let s = normaliser(texte)
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (s.length > max) {
    s = s.slice(0, max);
    const coupe = s.lastIndexOf("-");
    if (coupe > 20) s = s.slice(0, coupe);
  }
  return s || "video";
}

// ---------------------------------------------------------------------------
// Catégories
// ---------------------------------------------------------------------------

function motCleCorrespond(texteNormalise, motCle) {
  const mc = normaliser(motCle).replace(/[^a-z0-9 ]/g, " ").trim();
  if (!mc) return false;
  const echappe = mc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // Mots-clés courts (« ia ») : mot entier. Plus longs : début de mot (« archeolog » -> « archéologie »).
  const motif = mc.length < 4 ? `(^|[^a-z0-9])${echappe}($|[^a-z0-9])` : `(^|[^a-z0-9])${echappe}`;
  return new RegExp(motif).test(texteNormalise);
}

/** Renvoie l'objet catégorie ({slug, nom, description}) d'une fiche. */
export function categorieDe(fiche, reglages) {
  const toutes = [...reglages.categories, reglages.categorie_autres];
  // 1. Catégorie forcée dans la fiche elle-même (champ facultatif « categorie »).
  if (fiche.categorie) {
    const forcee = toutes.find((c) => c.slug === fiche.categorie || normaliser(c.nom) === normaliser(fiche.categorie));
    if (forcee) return forcee;
  }
  const pilier = String(fiche.pilier ?? "");
  // 2. Pilier forcé dans reglages.json.
  const force = reglages.piliers_forces?.[pilier];
  if (force) {
    const c = toutes.find((x) => x.slug === force);
    if (c) return c;
  }
  // 3. Mots-clés.
  const p = normaliser(pilier).replace(/[^a-z0-9 ]/g, " ");
  for (const c of reglages.categories) {
    if ((c.mots_cles || []).some((m) => motCleCorrespond(p, m))) return c;
  }
  return reglages.categorie_autres;
}

// ---------------------------------------------------------------------------
// Nettoyage des textes (introduction, dossier)
// ---------------------------------------------------------------------------

const PREFIXE_MD = /^(\s*(?:[-*+]|\d+[.)]|#{1,6}|>)\s+)/;

/** Retire les phrases qui n'ont de sens que dans l'email. */
export function retirerPhrasesEmail(texte, expressions) {
  if (!texte) return "";
  const motifs = (expressions || []).map((e) => normaliser(e)).filter(Boolean);
  const lignes = String(texte).replace(/\r\n?/g, "\n").split("\n");
  const sortie = [];
  for (const ligne of lignes) {
    if (!ligne.trim()) { sortie.push(""); continue; }
    const m = ligne.match(PREFIXE_MD);
    const prefixe = m ? m[1] : "";
    const corps = ligne.slice(prefixe.length);
    const phrases = corps.split(/(?<=[.!?…])\s+(?=[«"“(A-ZÀ-ÖØ-Þ0-9-])/);
    const gardees = phrases.filter((ph) => {
      const n = normaliser(ph);
      return !motifs.some((mo) => n.includes(mo));
    });
    if (gardees.length === 0) continue; // ligne entièrement liée à l'email : supprimée
    sortie.push(prefixe + gardees.join(" "));
  }
  return sortie.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/**
 * Rend la structure du texte explicite pour le Markdown :
 * - première ligne courte sans point final -> titre de section ;
 * - ligne numérotée isolée (« 1. Les faits établis ») suivie d'un paragraphe ou
 *   d'une liste -> sous-titre.
 */
export function structurer(texte) {
  if (!texte) return "";
  const lignes = texte.split("\n");
  const premiere = lignes.findIndex((l) => l.trim());
  if (premiere >= 0) {
    const l = lignes[premiere].trim();
    const suivante = lignes[premiere + 1];
    if (!PREFIXE_MD.test(l) && l.length <= 140 && !/[.!?:;,]$/.test(l) && (suivante === undefined || !suivante.trim())) {
      lignes[premiere] = "# " + l;
    }
  }
  for (let i = 0; i < lignes.length; i++) {
    const l = lignes[i].trim();
    const avant = i === 0 ? "" : lignes[i - 1].trim();
    const apres = (lignes[i + 1] ?? "").trim();
    if (
      /^\d+[.)]\s+\S/.test(l) && l.length <= 100 && !/[.!?;,]$/.test(l) &&
      !/^\d+[.)]\s/.test(avant) && !/^\d+[.)]\s/.test(apres) && avant === ""
    ) {
      lignes[i] = "## " + l;
    }
  }
  return lignes.join("\n");
}

// ---------------------------------------------------------------------------
// Vidéo
// ---------------------------------------------------------------------------

export function idYoutube(url) {
  if (!url) return null;
  try {
    const u = new URL(url);
    const hote = u.hostname.replace(/^www\.|^m\./, "");
    if (hote === "youtu.be") return u.pathname.slice(1).split("/")[0] || null;
    if (hote === "youtube.com" || hote === "youtube-nocookie.com") {
      if (u.searchParams.get("v")) return u.searchParams.get("v");
      const m = u.pathname.match(/^\/(?:shorts|embed|live|v)\/([^/?#]+)/);
      if (m) return m[1];
    }
  } catch { /* adresse invalide */ }
  return null;
}

export function urlValide(url) {
  if (!url || typeof url !== "string") return false;
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Fichiers et fusion
// ---------------------------------------------------------------------------

export function cheminFiche(id) {
  return path.join(DOSSIER_VIDEOS, `${id}.json`);
}

export function lireToutesLesFiches() {
  if (!fs.existsSync(DOSSIER_VIDEOS)) return [];
  return fs.readdirSync(DOSSIER_VIDEOS)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      const brut = fs.readFileSync(path.join(DOSSIER_VIDEOS, f), "utf8");
      try {
        return JSON.parse(brut);
      } catch (e) {
        throw new Error(`Fichier illisible : contenu/videos/${f} (${e.message})`);
      }
    });
}

function ordonner(fiche) {
  const res = {};
  for (const k of ORDRE_CHAMPS) if (k in fiche) res[k] = fiche[k];
  for (const k of Object.keys(fiche)) if (!(k in res)) res[k] = fiche[k];
  return res;
}

function dateValide(s) {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + "T00:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

/** Convertit l'id reçu en entier positif, ou lève une erreur. */
export function lireId(brut) {
  const n = typeof brut === "string" && /^\s*\d+\s*$/.test(brut) ? Number(brut) : brut;
  if (!Number.isInteger(n) || n <= 0) throw new Error(`« id » doit être un nombre entier positif (reçu : ${JSON.stringify(brut)})`);
  return n;
}

/**
 * Fusionne une fiche reçue avec la fiche existante (si elle existe).
 * Règles : un champ absent ou null ne change rien ; toute autre valeur remplace
 * l'ancienne ("" vide un champ). L'adresse (slug) est fixée à la création.
 */
export function fusionner(existante, recue, maintenant = new Date().toISOString()) {
  if (!recue || typeof recue !== "object" || Array.isArray(recue)) throw new Error("La fiche doit être un objet JSON.");
  const id = lireId(recue.id ?? existante?.id);
  const resultat = { ...(existante || {}) };
  for (const [k, v] of Object.entries(recue)) {
    if (v === null || v === undefined || CHAMPS_SYSTEME.has(k)) continue;
    resultat[k] = v;
  }
  resultat.id = id;

  const erreurs = [];
  if (typeof resultat.sujet !== "string" || !resultat.sujet.trim()) erreurs.push("« sujet » est obligatoire");
  if (!dateValide(resultat.date_publication)) erreurs.push("« date_publication » est obligatoire, au format AAAA-MM-JJ");
  if (resultat.date_fait && !dateValide(resultat.date_fait)) erreurs.push("« date_fait » doit être au format AAAA-MM-JJ");
  if (erreurs.length) throw new Error(`Fiche ${id} refusée : ${erreurs.join(" ; ")}.`);

  if (!resultat.slug) resultat.slug = slugifier(resultat.sujet);
  else resultat.slug = slugifier(resultat.slug);

  const avant = existante ? JSON.stringify(ordonner({ ...existante, _modifie_le: null, _cree_le: null })) : null;
  const apres = JSON.stringify(ordonner({ ...resultat, _modifie_le: null, _cree_le: null }));
  if (avant === apres) return { fiche: ordonner(existante), statut: "inchangee" };

  resultat._cree_le = existante?._cree_le || maintenant;
  resultat._modifie_le = maintenant;
  return { fiche: ordonner(resultat), statut: existante ? "mise_a_jour" : "creee" };
}

/** Crée ou met à jour le fichier contenu/videos/<id>.json. */
export function enregistrer(recue) {
  const id = lireId(recue?.id);
  const chemin = cheminFiche(id);
  const existante = fs.existsSync(chemin) ? JSON.parse(fs.readFileSync(chemin, "utf8")) : null;
  const { fiche, statut } = fusionner(existante, recue);
  if (statut !== "inchangee") {
    fs.mkdirSync(DOSSIER_VIDEOS, { recursive: true });
    fs.writeFileSync(chemin, JSON.stringify(fiche, null, 2) + "\n", "utf8");
  }
  return { id, statut, fichier: path.relative(RACINE, chemin) };
}
