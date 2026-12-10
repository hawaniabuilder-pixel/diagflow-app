'use client'
// Formulaire du QUESTIONNAIRE PRÉALABLE, rempli par le dirigeant (page publique, sans compte).
// Rien n'est enregistré sans la case d'accord cochée. L'envoi passe par /api/questionnaire.
import { useState } from 'react'
import { QUESTIONS, type ReponsesQuestionnaire } from '../lib/questionnaire'
import { ENTREPRISE } from '../lib/entreprise'

export default function FormulaireQuestionnaire({ jeton, consultant, couleur, texteBouton }: {
  jeton: string
  consultant: string
  couleur: string
  texteBouton: string
}) {
  const [reponses, setReponses] = useState<ReponsesQuestionnaire>({})
  const [consentement, setConsentement] = useState(false)
  const [piege, setPiege] = useState('')
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'ok'>('saisie')
  const [erreur, setErreur] = useState('')

  const maj = (id: string, v: string | string[]) => setReponses((r) => ({ ...r, [id]: v }))
  // Re-cliquer sur un choix déjà sélectionné le retire (aucune valeur vide n'est envoyée)
  const retirer = (id: string) => setReponses((r) => { const { [id]: _retire, ...reste } = r; void _retire; return reste })
  const basculer = (id: string, option: string) => {
    const actuelles = Array.isArray(reponses[id]) ? (reponses[id] as string[]) : []
    maj(id, actuelles.includes(option) ? actuelles.filter((o) => o !== option) : [...actuelles, option])
  }
  const nbRepondues = QUESTIONS.filter((q) => {
    const v = reponses[q.id]
    return Array.isArray(v) ? v.length > 0 : typeof v === 'string' && v.trim() !== ''
  }).length

  async function envoyer(e: React.FormEvent) {
    e.preventDefault()
    if (nbRepondues < 3) { setErreur('Répondez à au moins 3 questions : cela aidera vraiment votre consultant.'); return }
    if (!consentement) { setErreur('Cochez la case pour donner votre accord.'); return }
    setEtat('envoi'); setErreur('')
    try {
      const r = await fetch('/api/questionnaire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jeton, reponses, consentement: true, site_web_2: piege }),
      })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(j.error || 'Envoi impossible.')
      setEtat('ok')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setEtat('saisie'); setErreur(err instanceof Error ? err.message : 'Envoi impossible.')
    }
  }

  if (etat === 'ok') {
    return (
      <div className="rounded-xl border border-green-700 bg-green-950/40 p-8 text-center">
        <p className="text-4xl" aria-hidden>✅</p>
        <h2 className="mt-3 text-2xl font-bold">Merci, c’est envoyé !</h2>
        <p className="mt-2 text-gray-300">{consultant || 'Votre consultant'} a bien reçu vos réponses et pourra préparer votre entretien. Vous pouvez fermer cette page.</p>
      </div>
    )
  }

  const champ = 'mt-2 w-full rounded-lg border border-gray-600 bg-gray-900 px-3 py-2.5 text-white outline-none focus:ring-2'
  return (
    <form onSubmit={envoyer} className="space-y-5">
      {QUESTIONS.map((q, n) => (
        <fieldset key={q.id} className="rounded-xl border border-gray-700 bg-gray-800 p-5">
          <legend className="sr-only">{q.question}</legend>
          <p className="font-semibold"><span className="mr-2 text-gray-400">{n + 1}.</span>{q.question}</p>
          {q.aide && <p className="mt-1 text-sm text-gray-400">{q.aide}</p>}

          {q.type === 'texte' && (q.lignes && q.lignes > 1
            ? <textarea rows={q.lignes} maxLength={q.max} className={champ} aria-label={q.question}
                value={(reponses[q.id] as string) ?? ''} onChange={(e) => maj(q.id, e.target.value)} />
            : <input maxLength={q.max} className={champ} aria-label={q.question}
                value={(reponses[q.id] as string) ?? ''} onChange={(e) => maj(q.id, e.target.value)} />)}

          {q.type === 'choix' && (
            <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label={q.question}>
              {q.options.map((o) => {
                const actif = reponses[q.id] === o
                return (
                  <button key={o} type="button" role="radio" aria-checked={actif} onClick={() => (actif ? retirer(q.id) : maj(q.id, o))}
                    className={`rounded-full border px-4 py-2 text-sm transition ${actif ? 'font-semibold' : 'border-gray-600 text-gray-200 hover:bg-gray-700'}`}
                    style={actif ? { backgroundColor: couleur, borderColor: couleur, color: texteBouton } : undefined}>
                    {o}
                  </button>
                )
              })}
            </div>
          )}

          {q.type === 'multiple' && (
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {q.options.map((o) => (
                <label key={o} className="flex items-center gap-2 rounded-lg border border-gray-700 px-3 py-2 text-sm text-gray-200 hover:bg-gray-700/50">
                  <input type="checkbox" checked={Array.isArray(reponses[q.id]) && (reponses[q.id] as string[]).includes(o)}
                    onChange={() => basculer(q.id, o)} />
                  {o}
                </label>
              ))}
            </div>
          )}
        </fieldset>
      ))}

      {/* Champ piège invisible : les robots le remplissent, les humains ne le voient pas */}
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={piege} onChange={(e) => setPiege(e.target.value)} />

      <div className="rounded-xl border border-gray-700 bg-gray-800 p-5">
        <label className="flex items-start gap-3 text-sm text-gray-300">
          <input type="checkbox" className="mt-1" checked={consentement} onChange={(e) => setConsentement(e.target.checked)} />
          <span>
            J’accepte que mes réponses soient transmises à {consultant || 'mon consultant'} pour préparer mon diagnostic,
            et analysées avec l’aide d’un outil d’intelligence artificielle. Elles ne sont utilisées pour rien d’autre.
            Je peux demander leur suppression à mon consultant ou à {ENTREPRISE.email}.
          </span>
        </label>
        {erreur && <p role="alert" className="mt-3 text-sm text-red-300">{erreur}</p>}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-400">{nbRepondues} / {QUESTIONS.length} questions répondues</p>
          <button type="submit" disabled={etat === 'envoi'}
            className="rounded-lg px-6 py-3 font-semibold transition hover:opacity-90 disabled:opacity-60"
            style={{ backgroundColor: couleur, color: texteBouton }}>
            {etat === 'envoi' ? 'Envoi…' : 'Envoyer mes réponses'}
          </button>
        </div>
      </div>
    </form>
  )
}
