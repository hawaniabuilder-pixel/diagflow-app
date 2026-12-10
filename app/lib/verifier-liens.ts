// ⚠️ SERVEUR UNIQUEMENT. Vérifie les sites des outils proposés par l'IA, juste après l'analyse.
// Une IA peut se tromper d'adresse (ou citer un outil qui a changé de nom) : un lien mort dans
// le rapport du client abîme la crédibilité du consultant. On retire donc les liens qui ne
// répondent pas, et on signale l'outil « à vérifier » dans l'écran de relecture.
//
// Prudence : beaucoup de sites refusent les robots (403, 429…). Seuls comptent comme « morts » :
// adresse introuvable, pas de réponse, ou page inexistante (404 / 410).
import type { Recommandation } from './diagnostic-schema'

const DELAI_MS = 5_000

async function lienMort(url: string): Promise<boolean> {
  if (!/^https?:\/\//i.test(url)) return true
  const essayer = (methode: 'HEAD' | 'GET') =>
    fetch(url, {
      method: methode,
      redirect: 'follow',
      signal: AbortSignal.timeout(DELAI_MS),
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; VizionLinkCheck/1.0)', Accept: 'text/html,*/*' },
    })
  try {
    let r = await essayer('HEAD')
    // Certains sites ne gèrent pas HEAD : on retente en GET avant de conclure
    if (r.status === 404 || r.status === 405 || r.status === 501) r = await essayer('GET')
    return r.status === 404 || r.status === 410
  } catch {
    return true // adresse introuvable, certificat invalide, délai dépassé…
  }
}

export type BilanLiens = { verifies: number; retires: string[] }

// Vérifie tous les liens en parallèle (quelques secondes au total) et retire ceux qui sont morts.
export async function verifierLiensOutils(recos: Recommandation[]): Promise<{ recos: Recommandation[]; bilan: BilanLiens }> {
  const adresses = [...new Set(recos.map((r) => r.lien_site?.trim()).filter(Boolean))] as string[]
  const morts = new Set<string>()
  await Promise.all(adresses.map(async (a) => { if (await lienMort(a)) morts.add(a) }))
  const retires: string[] = []
  const corrigees = recos.map((r) => {
    const lien = r.lien_site?.trim()
    if (!lien || !morts.has(lien)) return r
    retires.push(r.nom_outil)
    return { ...r, lien_site: '', lien_a_verifier: true }
  })
  return { recos: corrigees, bilan: { verifies: adresses.length, retires } }
}
