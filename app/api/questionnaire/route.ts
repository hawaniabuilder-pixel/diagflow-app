// API : POST /api/questionnaire — le dirigeant envoie ses réponses au questionnaire préalable.
// Sécurité et RGPD :
//  - le lien (identifiant aléatoire) doit exister et ne pas avoir expiré : vérifié par la fonction Supabase ;
//  - les réponses ne peuvent être envoyées qu'une fois ;
//  - seules les questions connues et des valeurs autorisées sont acceptées (zod) ;
//  - rien n'est enregistré sans l'accord explicite du dirigeant (case cochée).
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { questionnaireRequeteSchema } from '../../lib/questionnaire'

export const runtime = 'nodejs'

// Limite simple : 10 envois par heure et par adresse IP (par instance du serveur)
const essais = new Map<string, number[]>()
function tropDeDemandes(ip: string) {
  const maintenant = Date.now()
  const liste = (essais.get(ip) || []).filter((t) => maintenant - t < 60 * 60 * 1000)
  liste.push(maintenant)
  essais.set(ip, liste)
  if (essais.size > 5000) essais.clear()
  return liste.length > 10
}

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'inconnue'
  if (tropDeDemandes(ip)) return NextResponse.json({ error: 'Trop d’envois, réessayez plus tard.' }, { status: 429 })

  const lu = questionnaireRequeteSchema.safeParse(await request.json().catch(() => null))
  if (!lu.success) {
    return NextResponse.json({ error: 'Vérifiez vos réponses et cochez la case d’accord.' }, { status: 400 })
  }
  const { jeton, reponses, site_web_2 } = lu.data
  if (site_web_2) return NextResponse.json({ ok: true }) // robot

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const cleAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !cleAnon) return NextResponse.json({ error: 'Service momentanément indisponible.' }, { status: 503 })
  const supabase = createClient(url, cleAnon, { auth: { persistSession: false, autoRefreshToken: false } })

  const { data, error } = await supabase.rpc('enregistrer_questionnaire', { p_jeton: jeton, p_reponses: reponses })
  if (error) {
    console.error('[questionnaire] Enregistrement impossible :', error.message)
    return NextResponse.json({ error: 'Enregistrement impossible pour le moment. Réessayez plus tard.' }, { status: 503 })
  }
  if (!data) {
    return NextResponse.json({ error: 'Ce questionnaire a déjà été envoyé, ou son lien a expiré.' }, { status: 409 })
  }
  return NextResponse.json({ ok: true })
}
