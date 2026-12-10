// QUESTIONNAIRE PRÉALABLE : les questions posées au dirigeant AVANT l'entretien.
// Une seule liste, utilisée par la page publique, l'écran du consultant et l'analyse IA.
import { z } from 'zod'

export const DUREE_QUESTIONNAIRE_JOURS = 30

type Base = { id: string; question: string; aide?: string }
export type Question =
  | (Base & { type: 'texte'; lignes?: number; max: number })
  | (Base & { type: 'choix'; options: readonly string[] })
  | (Base & { type: 'multiple'; options: readonly string[] })

export const QUESTIONS: readonly Question[] = [
  { id: 'activite', type: 'texte', max: 300, question: 'En une phrase, que fait votre entreprise ?', aide: 'Ex. « Plomberie et chauffage pour particuliers, autour de Nanterre ».' },
  {
    id: 'outils', type: 'multiple', question: 'Quels outils utilisez-vous au quotidien ?',
    options: ['Papier / carnet', 'Excel ou tableur', 'Logiciel de devis-facturation', 'Logiciel de comptabilité', 'Agenda partagé', 'CRM / fichier clients', 'Messagerie d’équipe (WhatsApp, Teams…)', 'Logiciel métier', 'Site internet avec réservation ou commande', 'IA (ChatGPT, Copilot…)'],
  },
  { id: 'taches', type: 'texte', lignes: 3, max: 1000, question: 'Quelles tâches vous font perdre le plus de temps chaque semaine ?', aide: 'Devis, factures, relances, appels, planning, saisie, recherche de documents…' },
  { id: 'heures_admin', type: 'choix', question: 'Combien d’heures par semaine passez-vous (vous ou votre équipe) sur l’administratif ?', options: ['Moins de 2 h', '2 à 5 h', '5 à 10 h', '10 à 20 h', 'Plus de 20 h'] },
  { id: 'appels', type: 'choix', question: 'Vous arrive-t-il de manquer des appels de clients ou de prospects ?', options: ['Jamais', 'Parfois', 'Souvent', 'Très souvent'] },
  { id: 'devis', type: 'choix', question: 'En combien de temps envoyez-vous un devis après une demande ?', options: ['Le jour même', '1 à 3 jours', 'Environ une semaine', 'Plus d’une semaine', 'Pas concerné'] },
  { id: 'impayes', type: 'choix', question: 'Les retards de paiement de vos clients sont-ils un problème ?', options: ['Non', 'Un peu', 'Oui, beaucoup', 'Pas concerné'] },
  { id: 'priorite', type: 'texte', lignes: 3, max: 1000, question: 'Si vous pouviez régler UN seul problème dans les 3 prochains mois, lequel serait-ce ?' },
  { id: 'budget', type: 'choix', question: 'Quel budget mensuel pourriez-vous consacrer à de nouveaux outils ?', options: ['Moins de 50 €', '50 à 150 €', '150 à 500 €', 'Plus de 500 €', 'Je ne sais pas'] },
  { id: 'remarque', type: 'texte', lignes: 3, max: 1000, question: 'Autre chose à signaler à votre consultant ? (facultatif)' },
] as const

export type ReponsesQuestionnaire = Record<string, string | string[]>

// Vérification serveur : seules les questions connues, des valeurs autorisées, des textes bornés.
export const reponsesSchema = z.object(
  Object.fromEntries(QUESTIONS.map((q) => {
    if (q.type === 'texte') return [q.id, z.string().trim().max(q.max).optional()]
    if (q.type === 'choix') return [q.id, z.enum(q.options as unknown as [string, ...string[]]).optional()]
    return [q.id, z.array(z.enum(q.options as unknown as [string, ...string[]])).max(q.options.length).optional()]
  })),
).strict()

export const questionnaireRequeteSchema = z.object({
  jeton: z.string().uuid(),
  reponses: reponsesSchema,
  consentement: z.literal(true),
  site_web_2: z.string().optional(), // piège à robots (champ caché)
})

// Lignes « question → réponse » (réponses vides ignorées), pour l'écran du consultant et l'IA
export function reponsesLisibles(r: ReponsesQuestionnaire | null | undefined): { question: string; reponse: string }[] {
  if (!r || typeof r !== 'object') return []
  return QUESTIONS.flatMap((q) => {
    const v = r[q.id]
    const texte = Array.isArray(v) ? v.join(', ') : typeof v === 'string' ? v.trim() : ''
    return texte ? [{ question: q.question, reponse: texte }] : []
  })
}

// Bloc ajouté au message envoyé à l'IA
export function texteQuestionnairePourIA(r: ReponsesQuestionnaire | null | undefined): string {
  const lignes = reponsesLisibles(r)
  if (lignes.length === 0) return ''
  return `RÉPONSES DU DIRIGEANT AU QUESTIONNAIRE PRÉALABLE (déclaratif, rempli avant l'entretien ; en cas de contradiction, l'entretien fait foi) :
${lignes.map((l) => `- ${l.question} → ${l.reponse}`).join('\n')}`
}
