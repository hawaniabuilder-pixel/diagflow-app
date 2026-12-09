'use client'

// MOT DE PASSE OUBLIÉ : envoie l'email avec le lien vers /reset-password.
// Cette page n'envoyait rien (« fonctionnalité bientôt disponible ») : impossible de récupérer un compte.
//
// Par sécurité, on affiche le même message que l'adresse existe ou non
// (on ne révèle pas qui a un compte).
import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '../lib/supabase'
import { champAuth, lienNouveauMotDePasse, traduireErreurAuth } from '../lib/erreurs-auth'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [envoye, setEnvoye] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const envoyer = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: lienNouveauMotDePasse() })
    setLoading(false)
    if (error) {
      setError(traduireErreurAuth(error.message))
      return
    }
    setEnvoye(true)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-gray-900 to-black px-4 text-white">
      <div className="w-full max-w-md rounded-xl bg-gray-800 p-8 shadow-lg">
        <Link href="/" className="block text-center text-sm font-semibold text-blue-400">Vizion</Link>
        <h1 className="mb-6 mt-2 text-center text-3xl font-bold">Mot de passe oublié</h1>

        {envoye ? (
          <div role="status" className="rounded-lg border border-green-700 bg-green-950/60 p-4 text-sm text-green-100">
            <p className="font-semibold">📧 Email envoyé</p>
            <p className="mt-2">
              Si un compte existe avec <strong>{email.trim()}</strong>, vous allez recevoir un lien pour choisir un nouveau mot de passe.
              Pensez à regarder dans les courriers indésirables. Le lien n’est valable qu’une fois.
            </p>
            <button type="button" onClick={() => setEnvoye(false)} className="mt-3 text-blue-300 hover:underline">
              Je n’ai rien reçu : renvoyer
            </button>
          </div>
        ) : (
          <form className="space-y-5" onSubmit={envoyer}>
            <p className="text-sm text-gray-300">Indiquez l’adresse email de votre compte : nous vous envoyons un lien pour choisir un nouveau mot de passe.</p>
            {error && (
              <p role="alert" className="rounded-lg border border-red-700 bg-red-950/70 p-3 text-sm text-red-200">⚠️ {error}</p>
            )}
            <div>
              <label htmlFor="email" className="mb-2 block text-gray-300">Email</label>
              <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className={champAuth} placeholder="ex. : prenom@cabinet.fr" required />
            </div>
            <button type="submit" disabled={loading}
              className="w-full rounded-lg bg-orange-500 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-50">
              {loading ? 'Envoi…' : 'Recevoir le lien'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-gray-400">
          <Link href="/login" className="text-blue-400 hover:underline">← Retour à la connexion</Link>
        </p>
      </div>
    </div>
  )
}
