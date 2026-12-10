// Page PUBLIQUE du questionnaire préalable : le dirigeant l'ouvre avec le lien reçu de son consultant.
// Sécurité : lien aléatoire impossible à deviner, valable 30 jours, une seule réponse possible ;
// la fonction Supabase "get_questionnaire" ne renvoie que le nom de l'entreprise et le branding du consultant.
import type { Metadata } from 'next'
import { connection } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import FormulaireQuestionnaire from '../../components/FormulaireQuestionnaire'
import { couleurSure, couleurTexteSur, lienHttpsSur } from '../../lib/profil'

export const metadata: Metadata = {
  title: 'Préparons votre diagnostic',
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: 'no-referrer',
}

type Infos = {
  entreprise: string
  consultant_nom: string | null
  consultant_cabinet: string | null
  logo_url: string | null
  couleur_principale: string | null
  deja_rempli: boolean
}

const FORMAT_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function charger(jeton: string): Promise<Infos | null> {
  if (!FORMAT_UUID.test(jeton)) return null
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const cle = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !cle) return null
  const supabase = createClient(url, cle, { auth: { persistSession: false, autoRefreshToken: false } })
  const { data, error } = await supabase.rpc('get_questionnaire', { p_jeton: jeton })
  if (error) {
    console.error('[questionnaire] Lecture impossible :', error.message)
    return null
  }
  return ((data ?? []) as Infos[])[0] ?? null
}

function Message({ emoji, titre, texte }: { emoji: string; titre: string; texte: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-gray-900 to-black px-4 text-white">
      <div className="max-w-md rounded-xl border border-gray-700 bg-gray-800 p-8 text-center">
        <p className="text-4xl" aria-hidden>{emoji}</p>
        <h1 className="mt-4 text-2xl font-bold">{titre}</h1>
        <p className="mt-3 text-gray-400">{texte}</p>
      </div>
    </main>
  )
}

export default async function QuestionnairePage({ params }: { params: Promise<{ jeton: string }> }) {
  await connection()
  const { jeton } = await params
  const infos = await charger(jeton)

  if (!infos) {
    return <Message emoji="🔒" titre="Lien expiré ou invalide" texte="Ce questionnaire n’est plus disponible. Contactez votre consultant pour recevoir un nouveau lien." />
  }
  if (infos.deja_rempli) {
    return <Message emoji="✅" titre="Questionnaire déjà envoyé" texte="Vos réponses ont bien été transmises à votre consultant. Merci !" />
  }

  const couleur = couleurSure(infos.couleur_principale)
  const texteBouton = couleurTexteSur(couleur)
  const logo = lienHttpsSur(infos.logo_url)
  const consultant = [infos.consultant_nom, infos.consultant_cabinet].filter(Boolean).join(' · ')

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-900 to-black px-4 py-10 text-white sm:px-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 h-1.5 w-full rounded-full" style={{ backgroundColor: couleur }} />
        <header className="mb-8">
          {logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt={infos.consultant_cabinet ?? 'Logo du consultant'} className="mb-6 max-h-14 max-w-48 rounded bg-white/5 object-contain p-1" />
          )}
          <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: couleur }}>Préparation de votre diagnostic</p>
          <h1 className="mt-2 text-3xl font-bold">{infos.entreprise}</h1>
          <p className="mt-3 text-gray-300">
            {consultant ? `${consultant} vous` : 'Votre consultant vous'} propose ces quelques questions avant votre entretien.
            Comptez <strong>5 minutes</strong>. Répondez simplement : il n’y a pas de bonne ou de mauvaise réponse,
            et vous pouvez laisser une question vide.
          </p>
        </header>
        <FormulaireQuestionnaire jeton={jeton} consultant={consultant} couleur={couleur} texteBouton={texteBouton} />
        <p className="mt-8 text-center text-xs text-gray-500">Lien personnel · réponses confidentielles, réservées à votre consultant.</p>
      </div>
    </main>
  )
}
