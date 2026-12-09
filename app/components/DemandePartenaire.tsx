'use client'
// Formulaire « Être recontacté par Mon Secrétariat IA », dans le rapport envoyé au dirigeant.
// Rien n'est transmis sans la case d'accord cochée (RGPD). L'envoi passe par /api/partenaire/demande.
import { useState } from 'react'
import { PARTENAIRE } from '../lib/partenaire'

export default function DemandePartenaire({ lienRapport }: { lienRapport: string }) {
  const [ouvert, setOuvert] = useState(false)
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'ok' | 'erreur'>('saisie')
  const [erreur, setErreur] = useState('')
  const [f, setF] = useState({ nom: '', telephone: '', email: '', consentement: false, site_web_2: '' })

  async function envoyer(e: React.FormEvent) {
    e.preventDefault()
    if (!f.consentement) { setErreur('Cochez la case pour donner votre accord.'); return }
    if (!f.nom.trim() || (!f.telephone.trim() && !f.email.trim())) { setErreur('Indiquez votre nom et un téléphone ou un email.'); return }
    setEtat('envoi'); setErreur('')
    try {
      const r = await fetch('/api/partenaire/demande', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...f, lien: lienRapport }),
      })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(j.error || 'Envoi impossible.')
      setEtat('ok')
    } catch (err) {
      setEtat('erreur'); setErreur(err instanceof Error ? err.message : 'Envoi impossible.')
    }
  }

  if (etat === 'ok') {
    return <p className="mt-4 rounded-lg border border-teal-700 bg-teal-950/40 p-3 text-sm text-teal-100 print:hidden">
      ✅ Demande envoyée. {PARTENAIRE.nom} vous recontacte sous 2 jours ouvrés.
    </p>
  }
  if (!ouvert) {
    return <button type="button" onClick={() => setOuvert(true)}
      className="mt-4 rounded-lg border border-gray-600 px-4 py-2 text-sm text-gray-200 hover:bg-gray-700 print:hidden">
      📞 Être recontacté pour un essai
    </button>
  }

  const champ = 'mt-1 w-full rounded-lg border border-gray-600 bg-gray-900 px-3 py-2 text-sm text-white'
  return (
    <form onSubmit={envoyer} className="mt-4 space-y-3 rounded-lg bg-gray-900/60 p-4 print:hidden">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-xs text-gray-300">Nom<input className={champ} value={f.nom} maxLength={120} onChange={(e) => setF({ ...f, nom: e.target.value })} autoComplete="name" /></label>
        <label className="text-xs text-gray-300">Téléphone<input className={champ} value={f.telephone} maxLength={30} onChange={(e) => setF({ ...f, telephone: e.target.value })} autoComplete="tel" inputMode="tel" /></label>
        <label className="text-xs text-gray-300">Email<input className={champ} type="email" value={f.email} maxLength={120} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /></label>
      </div>
      {/* Champ piège invisible : les robots le remplissent, les humains ne le voient pas */}
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={f.site_web_2} onChange={(e) => setF({ ...f, site_web_2: e.target.value })} />
      <label className="flex items-start gap-2 text-xs text-gray-300">
        <input type="checkbox" className="mt-0.5" checked={f.consentement} onChange={(e) => setF({ ...f, consentement: e.target.checked })} />
        <span>J’accepte que mon nom, mes coordonnées, le nom et le secteur de mon entreprise soient transmis à {PARTENAIRE.nom} pour être recontacté au sujet d’un essai. Aucune autre donnée du diagnostic n’est transmise. Je peux demander la suppression à contact@mon-secretariat-ia.fr.</span>
      </label>
      {erreur && <p className="text-xs text-red-300">{erreur}</p>}
      <button type="submit" disabled={etat === 'envoi'}
        className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-500 disabled:opacity-60">
        {etat === 'envoi' ? 'Envoi…' : 'Envoyer ma demande'}
      </button>
    </form>
  )
}
