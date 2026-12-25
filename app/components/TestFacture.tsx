'use client'
// Le test « facture électronique » : une question par écran, puis la liste des points à régler.
// Aucune réponse ne quitte le navigateur.
import { useEffect, useRef, useState } from 'react'
import { calculer, enTexte, LIBELLES, nettoyer, ORDRE, questionsPosees, type Etat, type Reponses } from '../lib/test-facture'

const STYLES: Record<Etat, string> = {
  maintenant: 'border-orange-500 text-orange-300',
  prevoir: 'border-blue-500 text-blue-300',
  pret: 'border-emerald-500 text-emerald-300',
  info: 'border-gray-500 text-gray-300',
}

export default function TestFacture({ email }: { email: string }) {
  const [reponses, setReponses] = useState<Reponses>({})
  const [etape, setEtape] = useState(0)
  const [message, setMessage] = useState('')
  const titre = useRef<HTMLHeadingElement>(null)
  const premier = useRef(true)

  // À chaque nouvel écran, le lecteur d'écran et le clavier repartent du titre
  useEffect(() => {
    if (premier.current) { premier.current = false; return }
    titre.current?.focus()
  }, [etape])

  const questions = questionsPosees(reponses)
  const fini = etape >= questions.length
  const boutonSecondaire = 'rounded-lg border border-gray-600 px-5 py-3 font-semibold transition hover:border-gray-400'

  function choisir(id: string, choix: string, multiple?: boolean) {
    setReponses((r) => {
      const avant = r[id] ?? []
      const apres = !multiple ? [choix] : avant.includes(choix) ? avant.filter((c) => c !== choix) : [...avant, choix]
      return nettoyer({ ...r, [id]: apres })
    })
  }

  if (fini) {
    const res = calculer(reponses)
    const texte = enTexte(res)
    const copier = async () => {
      try {
        await navigator.clipboard.writeText(texte)
        setMessage('Résultat copié. Vous pouvez le coller dans un e-mail à votre comptable.')
      } catch {
        setMessage('La copie n’a pas marché. Utilisez plutôt le bouton « Imprimer ».')
      }
    }
    return (
      <div>
        <h2 ref={titre} tabIndex={-1} className="text-3xl font-bold outline-none">{res.titre}</h2>
        <p className="mt-3 text-lg text-gray-300">{res.resume}</p>
        <div className="mt-8 space-y-8">
          {ORDRE.map((e) => {
            const points = res.points.filter((p) => p.etat === e)
            if (!points.length) return null
            return (
              <div key={e}>
                <h3 className={`text-lg font-semibold ${STYLES[e]}`}>{LIBELLES[e]}</h3>
                <ul className="mt-3 space-y-4">
                  {points.map((p) => (
                    <li key={p.titre} className={`border-l-4 pl-4 ${STYLES[e]}`}>
                      <p className="font-semibold text-white">{p.titre}</p>
                      <p className="mt-1 text-gray-300">{p.texte}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
        <div className="mt-8 flex flex-wrap gap-3 print-hidden">
          <button type="button" onClick={copier} className="rounded-lg bg-orange-500 px-5 py-3 font-semibold transition hover:bg-orange-600">Copier mon résultat</button>
          <button type="button" onClick={() => window.print()} className={boutonSecondaire}>Imprimer</button>
          <button type="button" onClick={() => { setReponses({}); setEtape(0); setMessage('') }} className={boutonSecondaire}>Recommencer</button>
        </div>
        <p role="status" className="mt-3 min-h-6 text-sm text-emerald-300 print-hidden">{message}</p>
        <div className="mt-6 rounded-xl border border-gray-700 p-5 print-hidden">
          <p className="font-semibold">Une question sur votre résultat ?</p>
          <p className="mt-1 text-gray-300">
            Copiez-le et envoyez-le à{' '}
            <a className="font-semibold text-blue-300 underline underline-offset-4 hover:text-white" href={`mailto:${email}?subject=${encodeURIComponent('Mon test facture électronique')}&body=${encodeURIComponent(`Bonjour,\n\nVoici mon résultat (à coller ici) :\n\n\nMa question : `)}`}>{email}</a>.
            {' '}La réponse est gratuite.
          </p>
        </div>
      </div>
    )
  }

  const q = questions[etape]
  const choisis = reponses[q.id] ?? []
  return (
    <form onSubmit={(ev) => { ev.preventDefault(); if (choisis.length) setEtape(etape + 1) }}>
      <p className="text-sm text-gray-400">Question {etape + 1}</p>
      <h2 ref={titre} tabIndex={-1} id={`q-${q.id}`} className="mt-1 text-2xl font-bold outline-none">{q.titre}</h2>
      {q.aide && <p id={`aide-${q.id}`} className="mt-2 text-gray-400">{q.aide}</p>}
      <div role={q.multiple ? 'group' : 'radiogroup'} aria-labelledby={`q-${q.id}`} aria-describedby={q.aide ? `aide-${q.id}` : undefined} className="mt-6 space-y-3">
        {q.choix.map((c) => {
          const actif = choisis.includes(c.id)
          return (
            <label key={c.id} className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition ${actif ? 'border-blue-400 bg-blue-500/20' : 'border-gray-600 hover:border-gray-400'}`}>
              <input type={q.multiple ? 'checkbox' : 'radio'} name={q.id} checked={actif} onChange={() => choisir(q.id, c.id, q.multiple)} className="h-5 w-5 shrink-0 accent-blue-500" />
              <span>{c.texte}</span>
            </label>
          )
        })}
      </div>
      <div className="mt-6 flex gap-3">
        {etape > 0 && <button type="button" onClick={() => setEtape(etape - 1)} className={boutonSecondaire}>Retour</button>}
        <button type="submit" disabled={!choisis.length} className="rounded-lg bg-orange-500 px-6 py-3 font-semibold transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50">Continuer</button>
      </div>
    </form>
  )
}
