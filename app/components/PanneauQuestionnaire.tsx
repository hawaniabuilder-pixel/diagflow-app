'use client'
// Côté CONSULTANT : envoyer le questionnaire préalable au dirigeant, puis lire ses réponses.
// Le lien est créé ici (identifiant aléatoire, 30 jours) ; le dirigeant répond sur /questionnaire/<lien>.
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { chargerProfil, finEmail, PROFIL_DEFAUT, type Profil } from '../lib/profil'
import { lienMailto } from '../lib/relances'
import { DUREE_QUESTIONNAIRE_JOURS, reponsesLisibles, type ReponsesQuestionnaire } from '../lib/questionnaire'

type Etat = {
  questionnaire_jeton: string | null
  questionnaire_expires_at: string | null
  questionnaire_reponses: ReponsesQuestionnaire | null
  questionnaire_rempli_at: string | null
  email_client: string | null
}

const dateFr = (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })

export default function PanneauQuestionnaire({ diagnosticId, entreprise }: { diagnosticId: string | null; entreprise: string }) {
  const [etat, setEtat] = useState<Etat | null>(null)
  const [nonInstalle, setNonInstalle] = useState(false)
  const [profil, setProfil] = useState<Profil>(PROFIL_DEFAUT)
  const [email, setEmail] = useState('')
  const [enCours, setEnCours] = useState(false)
  const [erreur, setErreur] = useState('')
  const [copie, setCopie] = useState(false)

  const charger = useCallback(async () => {
    if (!diagnosticId) return
    const { data, error } = await supabase
      .from('diagnostics')
      .select('questionnaire_jeton, questionnaire_expires_at, questionnaire_reponses, questionnaire_rempli_at, email_client')
      .eq('id', diagnosticId)
      .maybeSingle()
    if (error) {
      if (/questionnaire/i.test(error.message)) setNonInstalle(true)
      return
    }
    if (data) {
      setEtat(data as Etat)
      if ((data as Etat).email_client) setEmail((e) => e || ((data as Etat).email_client as string))
    }
  }, [diagnosticId])

  useEffect(() => {
    // Lecture après le rendu (les mises à jour d'état arrivent au retour de Supabase)
    const t = setTimeout(() => { void charger() }, 0)
    chargerProfil().then(setProfil)
    return () => clearTimeout(t)
  }, [charger])

  if (nonInstalle) return null // script supabase/14_questionnaire.sql pas encore exécuté

  const lienValide = Boolean(etat?.questionnaire_jeton && etat.questionnaire_expires_at && new Date(etat.questionnaire_expires_at) > new Date())
  const url = etat?.questionnaire_jeton && typeof window !== 'undefined' ? `${window.location.origin}/questionnaire/${etat.questionnaire_jeton}` : ''
  const reponses = reponsesLisibles(etat?.questionnaire_reponses)

  async function creerLien(): Promise<string | null> {
    if (!diagnosticId) return null
    if (lienValide && url) return url
    setEnCours(true); setErreur('')
    const jeton = crypto.randomUUID()
    const expiration = new Date(Date.now() + DUREE_QUESTIONNAIRE_JOURS * 86_400_000).toISOString()
    const { error } = await supabase.from('diagnostics')
      .update({ questionnaire_jeton: jeton, questionnaire_expires_at: expiration })
      .eq('id', diagnosticId)
    setEnCours(false)
    if (error) {
      setErreur('Création du lien impossible. Réessayez.')
      return null
    }
    setEtat((e) => ({ ...(e ?? { questionnaire_reponses: null, questionnaire_rempli_at: null, email_client: null }), questionnaire_jeton: jeton, questionnaire_expires_at: expiration }))
    return `${window.location.origin}/questionnaire/${jeton}`
  }

  async function preparerEmail() {
    const lien = await creerLien()
    if (!lien) return
    const objet = `${entreprise || 'Votre entreprise'} — 5 minutes pour préparer notre entretien`
    const corps = `Bonjour,

Pour que notre entretien soit le plus utile possible, pourriez-vous répondre à ces quelques questions avant notre rendez-vous ? Cela prend environ 5 minutes, et vous pouvez laisser une question vide.

👉 ${lien}
(lien personnel, valable ${DUREE_QUESTIONNAIRE_JOURS} jours)

Merci d’avance, et à très bientôt.

Bien cordialement,${finEmail(profil)}`
    window.location.href = lienMailto(email.trim() || null, objet, corps)
  }

  async function copierLien() {
    const lien = await creerLien()
    if (!lien) return
    try {
      await navigator.clipboard.writeText(lien)
      setCopie(true)
      setTimeout(() => setCopie(false), 2500)
    } catch {
      setErreur('La copie a été bloquée par le navigateur.')
    }
  }

  return (
    <section id="questionnaire" className="rounded-xl border border-teal-800 bg-teal-950/30 p-6">
      <h2 className="text-lg font-semibold">📋 Questionnaire préalable <span className="text-sm font-normal text-gray-400">(facultatif)</span></h2>

      {!diagnosticId ? (
        <p className="mt-2 text-sm text-gray-400">Saisissez le nom de l’entreprise : le questionnaire sera disponible dès l’enregistrement du brouillon.</p>
      ) : etat?.questionnaire_rempli_at ? (
        <>
          <p className="mt-2 text-sm text-teal-200">
            ✅ Le dirigeant a répondu le {dateFr(etat.questionnaire_rempli_at)}. Ses réponses seront jointes automatiquement à l’analyse IA.
          </p>
          <dl className="mt-4 space-y-3 text-sm">
            {reponses.map((r) => (
              <div key={r.question} className="rounded-lg bg-gray-900/60 p-3">
                <dt className="text-xs text-gray-400">{r.question}</dt>
                <dd className="mt-1 whitespace-pre-line text-gray-100">{r.reponse}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : (
        <>
          <p className="mt-2 text-sm text-gray-300">
            Envoyez 10 questions au dirigeant <strong>avant</strong> le rendez-vous (5 minutes pour lui, sans compte) : outils utilisés,
            tâches chronophages, appels manqués, délais de devis, priorité… L’entretien est plus court et le rapport plus précis.
          </p>
          {lienValide && (
            <p className="mt-2 text-xs text-teal-200">🔗 Lien créé, valable jusqu’au {dateFr(etat!.questionnaire_expires_at!)} · en attente de réponse (vous serez notifié 🔔).</p>
          )}
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <label className="min-w-56 flex-1 text-xs text-gray-400">Email du dirigeant (facultatif)
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="dirigeant@entreprise.fr"
                className="mt-1 w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white" />
            </label>
            <button type="button" onClick={preparerEmail} disabled={enCours}
              className="rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-500 disabled:opacity-60">
              ✉️ Préparer l’email
            </button>
            <button type="button" onClick={copierLien} disabled={enCours}
              className="rounded-lg border border-gray-600 px-4 py-2.5 text-sm text-gray-200 hover:bg-gray-800 disabled:opacity-60">
              {copie ? '✓ Lien copié' : '🔗 Copier le lien'}
            </button>
            {lienValide && url && (
              <a href={url} target="_blank" rel="noopener noreferrer" className="py-2.5 text-sm text-teal-300 underline hover:text-teal-200">Voir comme le dirigeant</a>
            )}
          </div>
          {erreur && <p role="alert" className="mt-2 text-sm text-red-300">{erreur}</p>}
        </>
      )}
    </section>
  )
}
