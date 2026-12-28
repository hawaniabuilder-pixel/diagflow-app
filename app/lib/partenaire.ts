// Solution partenaire : Mon Secrétariat IA (assistante téléphonique IA), éditée par le même fondateur que Vizion.
// Règles :
//  - l'encadré est SÉPARÉ de l'analyse de l'IA (l'IA ne le choisit pas, elle reste neutre) ;
//  - il n'apparaît que si l'entretien fait ressortir un problème d'appels ou d'accueil téléphonique ;
//  - il dit clairement que l'outil vient du même fondateur ;
//  - le consultant peut le masquer dans l'écran de relecture (diagnostic_json.partenaire_masque = true).
import type { DiagnosticIA } from './diagnostic-schema'

export const PARTENAIRE = {
  nom: 'Mon Secrétariat IA',
  accroche: 'Une assistante téléphonique IA qui répond aux appels au nom de l’entreprise, 24 h/24.',
  points: [
    'Répond à la place de l’équipe quand personne ne peut décrocher',
    'Repère les urgences et note les demandes de rendez-vous (réservation dans le planning : formule Pro, 129 € HT)',
    'Envoie un résumé de chaque appel',
    'L’entreprise garde son numéro (simple renvoi d’appel)',
  ],
  prix: 'Dès 79 € HT par mois, plus 149 € HT de mise en service (une seule fois). Sans engagement, 14 jours d’essai',
  mention: 'Solution éditée par le fondateur de Vizion : nous vous le signalons en toute transparence.',
  site: 'https://mon-secretariat-ia.fr/produits/?utm_source=vizion&utm_medium=rapport&utm_campaign=partenaire',
  siteAudit: 'https://mon-secretariat-ia.fr/produits/?utm_source=vizion&utm_medium=audit',
  sitePied: 'https://mon-secretariat-ia.fr/?utm_source=vizion&utm_medium=pied-de-page',
  demo: 'https://app.mon-secretariat-ia.fr/demo/f624f1cb',
} as const

// Mots qui signalent un problème d'appels ou d'accueil téléphonique dans l'analyse.
// Le simple mot « téléphone » ne suffit pas (« commandes par téléphone » n'est pas un problème d'appels) :
// on cherche des expressions qui décrivent un VRAI problème de réponse au téléphone.
const MOTS_TELEPHONE = [
  /appels?\s+(manqu|perdu|rat|en absence|non\s+(r[ée]pondu|d[ée]croch|trait))/i,
  /\b(rat|manqu|perd)\w*\s+(des\s+|les\s+|beaucoup\s+d['’]|trop\s+d['’])?appels?/i,
  /trop\s+d['’]appels|appels?\s+(incessants|en\s+continu|toute\s+la\s+journ[ée]e)/i,
  /r[ée]pondeur/i,
  /standard\s+t[ée]l[ée]phonique|standardiste/i,
  /secr[ée]tariat\s+(t[ée]l[ée]phonique|d[ée]bord)|pas\s+de\s+secr[ée]taire/i,
  /(pas|peu|jamais|rarement)\s+(le\s+temps\s+de\s+)?d[ée]croch|(peu[tx]?|pouvons|pouvez)\s+pas\s+d[ée]crocher|impossible\s+de\s+d[ée]crocher/i,
  /permanence\s+t[ée]l[ée]phonique/i,
  /injoignable|(difficile|impossible|dur)\s+[àa]\s+joindre/i,
  /accueil\s+t[ée]l[ée]phonique/i,
  /t[ée]l[ée]phone\s+(sonne|n['’]arr[êe]te\s+pas)/i,
]

export function contientMotTelephone(texte: string | undefined | null) {
  return !!texte && MOTS_TELEPHONE.some((m) => m.test(texte))
}

// Vrai si au moins un point de friction (ou le problème principal) parle d'appels ou d'accueil téléphonique.
export function besoinTelephoneDetecte(d: DiagnosticIA): boolean {
  const frictions = Array.isArray(d.points_friction) ? d.points_friction : []
  if (frictions.some((f) => contientMotTelephone(f?.titre) || contientMotTelephone(f?.description))) return true
  return contientMotTelephone(d.synthese?.probleme_principal)
}

// L'encadré s'affiche si le besoin est détecté ET que le consultant ne l'a pas masqué.
export function afficherPartenaire(d: DiagnosticIA & { partenaire_masque?: boolean }): boolean {
  return besoinTelephoneDetecte(d) && d.partenaire_masque !== true
}
