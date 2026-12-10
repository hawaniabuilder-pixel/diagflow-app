// Le dirigeant demande, depuis son rapport, à être recontacté par Mon Secrétariat IA.
// Sécurité et RGPD :
//  - le rapport doit exister et être partagé (même vérification que la page publique, sans compter de vue) ;
//  - rien n'est transmis sans l'accord explicite (case cochée) ;
//  - seules ces données partent : nom, téléphone, email, entreprise, secteur, ville, nom du consultant ;
//    jamais la transcription ni le contenu du diagnostic ;
//  - l'envoi vers Mon Secrétariat IA se fait de serveur à serveur avec une clé secrète (MSIA_PARTNER_KEY).
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'

const MSIA_URL = process.env.MSIA_LEADS_URL || 'https://app.mon-secretariat-ia.fr/api/partenaires/leads'

const corpsSchema = z.object({
  lien: z.string().uuid(),
  nom: z.string().trim().min(1).max(120),
  telephone: z.string().trim().max(30).default(''),
  email: z.string().trim().max(120).refine((v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Email invalide').default(''),
  consentement: z.literal(true),
  site_web_2: z.string().optional(),
})

// Limite simple : 5 demandes par heure et par adresse IP (par instance du serveur)
const essais = new Map<string, number[]>()
function tropDeDemandes(ip: string) {
  const maintenant = Date.now()
  const liste = (essais.get(ip) || []).filter((t) => maintenant - t < 60 * 60 * 1000)
  liste.push(maintenant)
  essais.set(ip, liste)
  if (essais.size > 5000) essais.clear()
  return liste.length > 5
}

type RapportPartage = { entreprise: string; secteur: string; consultant_nom: string | null; consultant_cabinet: string | null; diagnostic_json: { ville?: string } | null }

export async function POST(request: Request) {
  const cle = process.env.MSIA_PARTNER_KEY
  if (!cle) return NextResponse.json({ error: 'Service momentanément indisponible.' }, { status: 503 })

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'inconnue'
  if (tropDeDemandes(ip)) return NextResponse.json({ error: 'Trop de demandes, réessayez plus tard.' }, { status: 429 })

  const brut = await request.json().catch(() => null)
  const lu = corpsSchema.safeParse(brut)
  if (!lu.success) return NextResponse.json({ error: 'Vérifiez le formulaire et cochez la case d’accord.' }, { status: 400 })
  const b = lu.data
  if (b.site_web_2) return NextResponse.json({ ok: true }) // robot
  if (!b.telephone && !b.email) return NextResponse.json({ error: 'Indiquez un téléphone ou un email.' }, { status: 400 })

  // Le rapport doit être un vrai rapport partagé et encore valide
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const cleAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !cleAnon) return NextResponse.json({ error: 'Service momentanément indisponible.' }, { status: 503 })
  const supabase = createClient(url, cleAnon, { auth: { persistSession: false, autoRefreshToken: false } })
  let { data, error } = await supabase.rpc('get_rapport_partage', { p_lien: b.lien, p_compter: false })
  if (error) {
    // Script 06 pas encore exécuté dans Supabase : version à 1 paramètre (comme app/rapport/[id]/page.tsx)
    ;({ data, error } = await supabase.rpc('get_rapport_partage', { p_lien: b.lien }))
  }
  if (error) console.error('[partenaire/demande] Lecture du rapport impossible :', error.message)
  const rapport = (error ? null : (data ?? [])[0]) as RapportPartage | null
  if (!rapport) return NextResponse.json({ error: 'Ce rapport n’est plus disponible.' }, { status: 404 })

  const consultant = [rapport.consultant_nom, rapport.consultant_cabinet].filter(Boolean).join(' · ')
  const reponse = await fetch(MSIA_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cle}` },
    body: JSON.stringify({
      nom: b.nom,
      telephone: b.telephone,
      email: b.email,
      entreprise: rapport.entreprise,
      metier: rapport.secteur,
      consultant,
      consentementLe: new Date().toISOString(),
      reference: b.lien.slice(0, 8), // court repère, pas le lien complet du rapport
    }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null)

  if (!reponse?.ok) {
    console.error('[partenaire] Envoi vers Mon Secrétariat IA impossible :', reponse?.status)
    return NextResponse.json({ error: 'Envoi impossible pour le moment. Réessayez plus tard.' }, { status: 502 })
  }
  return NextResponse.json({ ok: true })
}
