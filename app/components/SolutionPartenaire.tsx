// Encadré « Solution partenaire » affiché à la fin du rapport (voir app/lib/partenaire.ts pour les règles).
// - mode "consultant" : aperçu (le bouton de demande est inactif) ;
// - mode "client"     : le dirigeant peut demander à être recontacté (avec son accord explicite).
import { PARTENAIRE } from '../lib/partenaire'
import DemandePartenaire from './DemandePartenaire'

export default function SolutionPartenaire({ mode, lienRapport }: { mode: 'consultant' | 'client'; lienRapport?: string }) {
  return (
    <section className="break-inside-avoid rounded-xl border border-teal-700/70 bg-gray-800 p-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">🤝 Solution partenaire · hors analyse</p>
      <h3 className="mt-1 text-lg font-semibold">Pour les appels manqués : {PARTENAIRE.nom}</h3>
      <p className="mt-3 text-gray-300">{PARTENAIRE.accroche}</p>
      <ul className="mt-3 space-y-1 text-sm text-gray-200">
        {PARTENAIRE.points.map((p) => <li key={p}>✓ {p}</li>)}
      </ul>
      <p className="mt-3 text-sm text-gray-300">{PARTENAIRE.prix}</p>
      <div className="mt-4 flex flex-wrap gap-3 print:hidden">
        <a href={PARTENAIRE.demo} target="_blank" rel="noopener noreferrer"
          className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-500">
          🎧 Écouter la démo
        </a>
        <a href={PARTENAIRE.site} target="_blank" rel="noopener noreferrer"
          className="rounded-lg border border-teal-600 px-4 py-2 text-sm font-semibold text-teal-200 hover:bg-teal-950/50">
          Voir le site
        </a>
      </div>
      <p className="mt-2 hidden text-sm text-gray-300 print:block">Site : mon-secretariat-ia.fr</p>

      {mode === 'client' && lienRapport
        ? <DemandePartenaire lienRapport={lienRapport} />
        : <p className="mt-4 rounded-lg border border-dashed border-gray-600 p-3 text-xs text-gray-400 print:hidden">
            Aperçu : dans le rapport envoyé, le dirigeant pourra demander à être recontacté par {PARTENAIRE.nom} (formulaire avec son accord explicite).
            Vous pouvez masquer cet encadré dans l’écran de relecture.
          </p>}

      <p className="mt-4 text-xs italic text-gray-400">ℹ️ {PARTENAIRE.mention} Cet encadré ne fait pas partie de l’analyse et n’entre pas dans les gains calculés.</p>
    </section>
  )
}
