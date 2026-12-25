'use client'

// Liste « Contrôle avant envoi » de l'écran de relecture (règles : app/lib/controle-rapport.ts).
// Chaque point disparaît quand le texte est corrigé, ou quand le consultant coche « C'est vérifié ».
import { useState } from 'react'
import { alertesRestantes, type Alerte, type TypeAlerte } from '../lib/controle-rapport'

// Un guillemet ne doit jamais se retrouver seul en début ou en fin de ligne
const fr = (t: string) => t.replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»')

const GROUPES: { type: TypeAlerte; titre: string; aide: string; bord: string; texte: string }[] = [
  { type: 'corriger', titre: '🔴 À corriger', aide: 'Le rapport dit autre chose que l’entretien, ou promet trop.', bord: 'border-red-700', texte: 'text-red-300' },
  { type: 'demander', titre: '📞 À demander au dirigeant', aide: 'Des questions sont restées sans réponse.', bord: 'border-blue-700', texte: 'text-blue-300' },
  { type: 'verifier', titre: '🟠 À vérifier', aide: 'Prix, fonctions des outils et estimations de l’IA.', bord: 'border-amber-700', texte: 'text-amber-300' },
]

export default function ControleAvantEnvoi({ alertes, faites, entretienDisponible, onChange }: {
  alertes: Alerte[]
  faites: string[]
  entretienDisponible: boolean
  onChange: (faites: string[]) => void
}) {
  const [copie, setCopie] = useState(false)
  const restantes = alertesRestantes(alertes, faites)
  const vues = alertes.filter((a) => faites.includes(a.cle))
  const questions = restantes.filter((a) => a.type === 'demander')

  async function copierQuestions() {
    try {
      await navigator.clipboard.writeText(questions.map((q, i) => `${i + 1}. ${q.extrait}`).join('\n'))
      setCopie(true)
      setTimeout(() => setCopie(false), 2500)
    } catch {
      window.alert('La copie a été bloquée par le navigateur. Sélectionnez les questions à la main.')
    }
  }

  return (
    <section aria-label="Contrôle avant envoi" className="mb-6 rounded-xl border border-gray-700 bg-gray-900 p-5">
      <h2 className="text-lg font-bold">🛡️ Contrôle avant envoi</h2>
      <p role="status" className={`mt-1 font-semibold ${restantes.length ? 'text-amber-300' : 'text-green-400'}`}>
        {restantes.length ? `${restantes.length} point${restantes.length > 1 ? 's' : ''} à voir avant d’envoyer` : '✅ Plus aucun point à voir'}
      </p>
      <p className="mt-1 text-sm text-gray-400">
        {entretienDisponible
          ? 'Le rapport est comparé mot à mot avec l’entretien. Ce contrôle aide la relecture, il ne la remplace pas.'
          : 'L’entretien n’est pas disponible : les citations et les chiffres ne peuvent pas être comparés.'}
      </p>

      {GROUPES.map((g) => {
        const liste = restantes.filter((a) => a.type === g.type)
        if (!liste.length) return null
        return (
          <details key={g.type} open={g.type !== 'verifier'} className={`mt-4 rounded-lg border ${g.bord} p-4`}>
            <summary className={`cursor-pointer font-semibold ${g.texte}`}>{g.titre} ({liste.length})</summary>
            <p className="mt-1 text-sm text-gray-400">{g.aide}</p>
            {g.type === 'demander' && (
              <button type="button" onClick={copierQuestions} className="mt-3 rounded-lg border border-gray-600 px-3 py-2 text-sm font-semibold hover:border-gray-300">
                {copie ? '✅ Copié' : '📋 Copier les questions'}
              </button>
            )}
            <ul className="mt-3 space-y-3">
              {liste.map((a) => (
                <li key={a.cle} className="rounded-lg bg-gray-800 p-3 text-sm">
                  <p className="break-words font-semibold text-white">{fr(a.ou)}</p>
                  {a.extrait && <p className="mt-1 break-words text-gray-200">{fr(a.extrait)}</p>}
                  <p className="mt-1 text-gray-300">{fr(a.message)}</p>
                  {a.preuve && <p className="mt-1 break-words text-green-300">{fr(`Dans l’entretien : « ${a.preuve} »`)}</p>}
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <button type="button" onClick={() => onChange([...faites, a.cle])} aria-label={`C’est vérifié : ${a.ou}, ${a.extrait ?? a.message}`}
                      className="rounded-lg border border-gray-600 px-3 py-1.5 font-semibold hover:border-green-400">
                      ✓ C’est vérifié
                    </button>
                    {a.lien && <a href={a.lien} target="_blank" rel="noopener noreferrer" className="text-blue-300 underline">Ouvrir le site de l’éditeur</a>}
                  </div>
                </li>
              ))}
            </ul>
          </details>
        )
      })}

      {vues.length > 0 && (
        <details className="mt-4 text-sm text-gray-400">
          <summary className="cursor-pointer">Déjà vérifiés ({vues.length})</summary>
          <ul className="mt-2 space-y-2">
            {vues.map((a) => (
              <li key={a.cle} className="flex flex-wrap items-center gap-2">
                <span className="break-words">✓ {a.ou} : {a.extrait ?? a.message}</span>
                <button type="button" className="underline" onClick={() => onChange(faites.filter((c) => c !== a.cle))} aria-label={`Remettre dans la liste : ${a.ou}, ${a.extrait ?? a.message}`}>Remettre dans la liste</button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  )
}
