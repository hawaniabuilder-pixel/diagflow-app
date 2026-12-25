// SCORE DE MATURITÉ VIZION (sur 100) : calculé par le CODE à partir de l'analyse, jamais inventé par l'IA.
// Il se recalcule tout seul quand le consultant modifie le diagnostic en relecture.
//
// Principe (simple et explicable au dirigeant) :
//  - 5 piliers, chacun relié aux catégories des points de friction ;
//  - un pilier sans aucun point relevé est « non évalué » : il n'est ni noté, ni compté dans la moyenne ;
//  - les autres partent de 85 ;
//  - chaque point de friction retire des points selon son urgence et le temps qu'il fait perdre ;
//  - « après le plan » : pour les points couverts par une solution conseillée, la pénalité d'urgence
//    est divisée par deux et les heures perdues sont réduites des heures que les solutions font gagner.
import type { DiagnosticIA, PointFriction, Recommandation } from './diagnostic-schema'
import { compteDansLesGains } from './calcul-financier'

export type PilierId = 'processus' | 'outils' | 'commercial' | 'communication' | 'rh'

export const PILIERS: { id: PilierId; libelle: string; court: string }[] = [
  { id: 'processus', libelle: 'Administratif et processus', court: 'Processus' },
  { id: 'outils', libelle: 'Outils numériques', court: 'Outils' },
  { id: 'commercial', libelle: 'Ventes et relation client', court: 'Clients' },
  { id: 'communication', libelle: 'Communication et accueil', court: 'Communication' },
  { id: 'rh', libelle: 'Équipe et organisation', court: 'Équipe' },
]

const BASE = 85
const PLANCHER = 10
const PENALITE_URGENCE = { faible: 8, moyenne: 15, élevée: 25 } as const
const PENALITE_PAR_HEURE = 1.5
const PENALITE_HEURES_MAX = 15

export type ScorePilier = { id: PilierId; libelle: string; court: string; actuel: number; apres: number; nbPoints: number }
export type ScoreMaturite = { actuel: number; apres: number; piliers: ScorePilier[]; niveau: string; niveauApres: string }

export function niveauDeScore(s: number): string {
  if (s >= 80) return 'Avancé'
  if (s >= 60) return 'Bien engagé'
  if (s >= 40) return 'En progression'
  return 'À structurer'
}

const pilierDe = (f: PointFriction): PilierId =>
  f.categorie === 'autre' || !PILIERS.some((p) => p.id === f.categorie) ? 'processus' : (f.categorie as PilierId)

const nombre = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : 0)

function penalite(urgence: PointFriction['urgence'], heures: number, divisionUrgence = 1) {
  const u = (PENALITE_URGENCE[urgence] ?? PENALITE_URGENCE.moyenne) / divisionUrgence
  return u + Math.min(PENALITE_HEURES_MAX, heures * PENALITE_PAR_HEURE)
}

export function calculerScoreMaturite(d: Pick<DiagnosticIA, 'points_friction' | 'recommandations'>): ScoreMaturite {
  const frictions = Array.isArray(d.points_friction) ? d.points_friction : []
  const recos: Recommandation[] = (Array.isArray(d.recommandations) ? d.recommandations : []).filter(compteDansLesGains)

  const piliers = PILIERS.map((p) => {
    const points = frictions.filter((f) => pilierDe(f) === p.id)
    let perteActuelle = 0
    let perteApres = 0
    for (const f of points) {
      const heures = nombre(f.impact_heures_semaine)
      const solutions = recos.filter((r) => r.friction_id === f.id)
      const gagne = solutions.reduce((s, r) => s + nombre(r.heures_economisees_semaine), 0)
      perteActuelle += penalite(f.urgence, heures)
      perteApres += solutions.length > 0 ? penalite(f.urgence, Math.max(0, heures - gagne), 2) : penalite(f.urgence, heures)
    }
    const borne = (x: number) => Math.round(Math.max(PLANCHER, Math.min(100, x)))
    return { ...p, actuel: borne(BASE - perteActuelle), apres: borne(BASE - perteApres), nbPoints: points.length }
  })

  const evalues = piliers.filter((p) => p.nbPoints > 0)
  const moyenne = (cle: 'actuel' | 'apres') => (evalues.length ? Math.round(evalues.reduce((s, p) => s + p[cle], 0) / evalues.length) : BASE)
  const actuel = moyenne('actuel')
  const apres = Math.max(actuel, moyenne('apres'))
  return { actuel, apres, piliers, niveau: niveauDeScore(actuel), niveauApres: niveauDeScore(apres) }
}
