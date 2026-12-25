// Garde-fous appliqués par le CODE à la réponse de l'IA, avant l'enregistrement du diagnostic.
// L'IA reçoit déjà ces consignes (prompt-diagnostic.ts), mais elle peut les oublier : ici, on vérifie.
import type { DiagnosticIA } from './diagnostic-schema'
import { contientMotTelephone } from './partenaire'

// Tous les pourcentages écrits dans un texte : « 80 % » → "80"
const pourcentages = (texte: string) =>
  [...texte.matchAll(/(\d+(?:[.,]\d+)?)\s*(?:%|pour\s?cent)/gi)].map((m) => m[1].replace(',', '.'))

// Retire les phrases qui contiennent un pourcentage que le dirigeant n'a jamais donné
// (ex. « 80 % des particuliers cherchent sur Google » : statistique sans source).
// Si tout le texte devait disparaître, on le garde : le consultant le verra en relecture.
export function retirerStatistiquesInventees(texte: string, entretien: string): string {
  if (!pourcentages(texte).length) return texte
  const connus = new Set(pourcentages(entretien))
  const phrases = texte.split(/(?<=[.!?…])\s+(?=[A-ZÀ-ÖØ-Þ«])/)
  const gardees = phrases.filter((p) => pourcentages(p).every((n) => connus.has(n)))
  return gardees.length ? gardees.join(' ') : texte
}

// « Permanence téléphonique (ex. : Société X ou équivalent) » → « Permanence téléphonique »
// Les sociétés citées en exemple n'ont pas de lien : rien ne prouve qu'elles font bien ce métier.
export const retirerExemplesDeSocietes = (nom: string) =>
  nom.replace(/\s*\((?:ex\b|exemples?\b|par ex|type\b|comme\b)[^)]*\)/gi, '').trim() || nom

// Promesses absolues les plus fréquentes sur les appels → formulation honnête
export function adoucirPromesses(texte: string): string {
  const casse = (modele: string, t: string) => (/^[A-ZÀ-Ý]/.test(modele) ? t[0].toUpperCase() + t.slice(1) : t)
  return texte
    .replace(/(?:z[ée]ro|plus aucun) appels? (perdu|manqu[ée]|rat[ée])s?/gi, (m, p: string) => casse(m, `moins d’appels ${p}s`))
    .replace(/ne (?:plus|jamais|plus jamais) (manquer|perdre|rater) (?:d['’]|un seul |aucun )appels?/gi, (m, v: string) => casse(m, `${v} moins d’appels`))
    .replace(/ne (?:plus|jamais|plus jamais) perdre (?:de |un seul |aucun |un )clients?/gi, (m) => casse(m, 'perdre moins de clients'))
}

export function fiabiliser(d: DiagnosticIA, entretien: string): DiagnosticIA {
  const net = (t: string) => adoucirPromesses(retirerStatistiquesInventees(t, entretien))
  return {
    ...d,
    synthese: {
      ...d.synthese,
      situation: net(d.synthese.situation),
      probleme_principal: net(d.synthese.probleme_principal),
      accroche: net(d.synthese.accroche),
      actions_prioritaires: d.synthese.actions_prioritaires.map(net),
    },
    points_friction: d.points_friction.map((f) => ({
      ...f,
      // Pas d'adoucissement ici : la description cite les mots exacts du dirigeant
      description: retirerStatistiquesInventees(f.description, entretien),
      // Des appels manqués comptent toujours dans « Communication et accueil » (score de maturité)
      categorie: contientMotTelephone(f.titre) ? 'communication' : f.categorie,
    })),
    recommandations: d.recommandations.map((r) => ({
      ...r,
      nom_outil: retirerExemplesDeSocietes(r.nom_outil),
      fonction: net(r.fonction),
      benefice_concret: net(r.benefice_concret),
    })),
    opportunites: d.opportunites.map((o) => ({ ...o, description: net(o.description) })),
    alertes_rgpd: d.alertes_rgpd.map((a) => ({ ...a, nom_outil: retirerExemplesDeSocietes(a.nom_outil) })),
  }
}
