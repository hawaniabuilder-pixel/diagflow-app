// CONTRÔLE AVANT ENVOI : compare le rapport à l'entretien, par le CODE (gratuit, sans IA).
// L'IA peut déformer une citation, inventer un chiffre, annoncer une fonction non vérifiée ou dépasser le budget.
// Ce contrôle ne décide rien : il montre au consultant ce qu'il doit regarder avant d'envoyer.
// Limite : il compare des mots et des nombres, il ne « comprend » pas le texte. La relecture reste nécessaire.
import type { DiagnosticIA } from './diagnostic-schema'
import { compteDansLesGains } from './calcul-financier'

export type TypeAlerte = 'corriger' | 'verifier' | 'demander'
export type Alerte = {
  cle: string // stable tant que le texte ne change pas : une modification redemande une vérification
  type: TypeAlerte
  ou: string
  message: string
  extrait?: string
  preuve?: string // la phrase la plus proche dans l'entretien
  lien?: string
}

export type Entretien = {
  disponible: boolean
  texte: string // tout l'entretien, simplifié (sans accents ni ponctuation)
  dirigeant: string // seulement les réponses du dirigeant (les citations doivent en venir)
  phrases: { texte: string; mots: string[] }[] // les phrases du dirigeant, avec leurs mots déjà simplifiés
  nombres: Set<number>
  durees: number[] // durées citées, en heures et en minutes
  budget: number | null
  appelsParJour: number | null
}

// ---------------------------------------------------------------- Outils de texte
const sansAccents = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe')
const compacterNombres = (t: string) => t.replace(/(\d)[ \u00a0\u202f](?=\d{3}(?!\d))/g, '$1')
export const simplifier = (t: string) =>
  compacterNombres(sansAccents(t)).replace(/(\d),(\d)/g, '$1.$2').replace(/€/g, ' euros ').replace(/%/g, ' pour cent ')
    .replace(/[^a-z0-9.]+/g, ' ').replace(/\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim()

const decouper = (t: string) => t.split(/(?<=[.!?…])\s+(?=[A-ZÀ-ÖØ-Þ«À])|\n+/).map((p) => p.trim()).filter(Boolean)

const EN_LETTRES: Record<string, number> = {
  deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13,
  quatorze: 14, quinze: 15, seize: 16, vingt: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, cent: 100, mille: 1000,
}
const nombresDe = (t: string) => (simplifier(t).match(/\d+(?:\.\d+)?/g) ?? []).map(Number)
const nombresParles = (t: string) =>
  simplifier(t).split(' ').flatMap((m) => (/^\d+(?:\.\d+)?$/.test(m) ? [Number(m)] : m in EN_LETTRES ? [EN_LETTRES[m]] : []))

// 3 h 45 → aussi 3,75 ; 1 h 30 → aussi 1,5
const heuresMinutes = (t: string) =>
  [...t.matchAll(/(\d+)\s*h(?:eures?)?\s*(\d{2})\b/gi)].map((m) => Number(m[1]) + Number(m[2]) / 60)

const proche = (a: number, b: number) => Math.abs(a - b) <= Math.max(0.05, Math.abs(b) * 0.02)

// ---------------------------------------------------------------- Préparation de l'entretien (une seule fois)
export function preparerEntretien(transcription: string | null | undefined, questionnaire: Record<string, unknown> | null | undefined, effectif?: number | null): Entretien {
  const reponses = Object.values(questionnaire ?? {}).flat().filter((v): v is string => typeof v === 'string')
  const brut = [transcription ?? '', ...reponses].join('\n')
  const suite = [...nombresParles(brut), ...heuresMinutes(brut)]
  const nombres = new Set<number>(suite)
  if (effectif) nombres.add(effectif)
  // Calculs simples entre deux chiffres cités l'un près de l'autre (5 devis × 45 min = 3,75 h ; 4 sur 10 → 6 sur 10)
  suite.forEach((a, i) => {
    nombres.add(a * 22); nombres.add(a / 60); nombres.add(a * 4.33); nombres.add(a / 4.33); nombres.add(a * 5)
    for (const b of suite.slice(i + 1, i + 4)) {
      nombres.add(a * b); nombres.add((a * b) / 60); nombres.add(Math.abs(a - b)); nombres.add(a + b)
      nombres.add((a / b) * 100); nombres.add((b / a) * 100)
    }
  })
  // Les questions du consultant ne sont pas des paroles du dirigeant
  const reponsesSeules = brut.split('\n').filter((l) => !/^\s*(consultant|question|q)\s*:/i.test(l)).map((l) => l.replace(/^\s*[A-ZÀ-Ý][\wÀ-ÿ .'’-]{0,30}\s?:\s*/, '')).join('\n')
  const phrases = decouper(reponsesSeules).filter((p) => p.length > 3).map((texte) => ({ texte, mots: [...new Set(simplifier(texte).split(' '))] }))

  // Durées citées (« 45 minutes », « deux heures », « une demi-heure », « 5 à 10 h »), et leur total (5 devis × 45 min)
  const durees: number[] = []
  const mots = simplifier(brut).replace(/(\d) ?(h|min)\b/g, '$1 $2').replace(/trois quarts? d heure/g, '45 minutes').replace(/quart d heure/g, '15 minutes').replace(/(?:une )?demi heure/g, '30 minutes').split(' ')
  const valeur = (m: string | undefined) => (m === undefined ? NaN : /^\d+(?:\.\d+)?$/.test(m) ? Number(m) : m === 'une' ? 1 : EN_LETTRES[m] ?? NaN)
  mots.forEach((m, i) => {
    const minutes = /^(minutes?|min)$/.test(m)
    if (!minutes && !/^(heures?|h)$/.test(m)) return
    const bornes = [valeur(mots[i - 1]), ...(mots[i - 2] === 'a' || mots[i - 2] === 'ou' ? [valeur(mots[i - 3])] : [])].filter((n) => !Number.isNaN(n))
    for (const n of bornes) {
      const h = minutes ? n / 60 : n
      durees.push(h, h * 60, h / 4.33, h * 5)
      for (const x of suite) if (x <= 100) durees.push(h * x)
    }
  })
  durees.push(...heuresMinutes(brut))

  // Budget : réponse du questionnaire, sinon une somme citée juste après le mot « budget »
  let budget: number | null = null
  const choix = typeof questionnaire?.budget === 'string' ? questionnaire.budget : ''
  if (/€/.test(choix) && !/plus de/i.test(choix)) budget = Math.max(...nombresDe(choix))
  if (budget === null) {
    const m = compacterNombres(brut).match(/budget[\s\S]{0,140}?(\d+)\s*(?:€|euros?)/i)
    if (m) budget = Number(m[1])
  }
  const appels = brut.match(/appels?[^\n]{0,80}(?:\n[^\n]{0,60}?)?\b(\d+)\s+(?:appels?\s+)?par jour/i)

  return {
    disponible: simplifier(brut).length > 50, texte: ` ${simplifier(brut)} `, dirigeant: ` ${simplifier(reponsesSeules)} `, phrases, nombres, durees, budget,
    appelsParJour: appels ? Number(appels[1]) : null,
  }
}

// La phrase de l'entretien qui ressemble le plus à un texte (mots en commun)
export function phraseLaPlusProche(texte: string, e: Entretien): string | undefined {
  const mots = new Set(simplifier(texte).split(' ').filter((m) => m.length > 3 || /\d/.test(m)))
  if (!mots.size) return undefined
  let meilleure: string | undefined
  let score = 0
  for (const p of e.phrases) {
    const s = p.mots.filter((m) => mots.has(m)).length
    if (s > score) { score = s; meilleure = p.texte }
  }
  return score >= 2 || score === mots.size ? meilleure : undefined
}

export const citations = (t: string) => [...t.matchAll(/«\s*([^»]+?)\s*»/g)].map((m) => m[1]).filter((c) => simplifier(c).split(' ').length >= 3)
export const citationExacte = (c: string, e: Entretien) =>
  c.split(/\s*(?:…|\.\.\.|\[[^\]]*\])\s*/).map(simplifier).filter(Boolean).every((m) => e.dirigeant.includes(` ${m} `))

// La preuve affichée sous chaque point de friction
export function preuveDansEntretien(description: string, e: Entretien): { phrase: string; exacte: boolean } | null {
  if (!e.disponible) return null
  const c = citations(description)[0]
  if (c && citationExacte(c, e)) return { phrase: c, exacte: true }
  const p = phraseLaPlusProche(c ?? description, e)
  return p ? { phrase: p, exacte: false } : null
}

// ---------------------------------------------------------------- Listes de mots
const PROMESSES = /\b(garanti(?:e|s|es)?|100\s?%|z[ée]ro (?:appel|erreur|oubli|perte|impay)\w*|plus jamais|plus (?:aucun|aucune) \w+|sans aucun risque|à coup sûr|ne (?:plus|jamais) (?:laisser|manquer|perdre|rater|oublier)(?: [^\s.;,]+){0,4})/i
const ABSENCES = /(?:\bsans|\bpas (?:de|d['’])|\baucune?|\babsence (?:de|d['’])|\bni)\s*(?:syst[èe]me de |outil de |vrai |v[ée]ritable )?(r[ée]pondeur|renvoi d['’]appel|relance|site (?:web|internet)|agenda|planning|crm|secr[ée]taire|filet de s[ée]curit[ée]|suivi client)/gi
const FONCTIONS = /\b(automatique(?:s|ment)?|sans (?:intervention|effort|que vous ayez)|compte gratuit|h[ée]berg[ée]e?s? en (?:france|europe|union))/i
const PRUDENCE = /v[ée]rifi|confirmer|demandez|si elle est|si la |si l['’]|selon/i
const JARGON: [RegExp, string][] = [
  [/\bquick[- ]?wins?\b/i, 'gain rapide'], [/\bCRM\b/, 'fichier clients'], [/\bROI\b/, 'gain net'], [/\bKPI\b/i, 'indicateur'],
  [/\bworkflows?\b/i, 'enchaînement de tâches'], [/\bSaaS\b/i, 'logiciel en ligne'], [/\bdashboards?\b/i, 'tableau de bord'],
  [/\bonboarding\b/i, 'prise en main'], [/\bAPI\b/, 'liaison entre logiciels'], [/\bno-?code\b/i, 'sans programmation'],
  [/\bpipeline\b/i, 'suivi des affaires en cours'], [/\btaux de transformation\b/i, 'part des devis acceptés'],
]

const empreinte = (t: string) => {
  let h = 5381
  for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0
  return h.toString(36)
}
const euros = (n: number) => `${n.toLocaleString('fr-FR')} €`

// ---------------------------------------------------------------- Le contrôle
export function controlerRapport(d: DiagnosticIA, e: Entretien): Alerte[] {
  const alertes: Alerte[] = []
  const ajouter = (famille: string, a: Omit<Alerte, 'cle'>) => {
    const cle = `${famille}-${empreinte(`${a.ou}|${a.message}|${a.extrait ?? ''}`)}`
    if (!alertes.some((x) => x.cle === cle)) alertes.push({ cle, ...a })
  }

  const express = d.template === 'express'
  const s = d.synthese
  // Ce que le rapport affirme sur l'entreprise
  const constats = [
    { ou: 'Situation', texte: s.situation }, { ou: 'Problème principal', texte: s.probleme_principal },
    ...(express ? [] : d.points_friction.map((f) => ({ ou: f.titre, texte: f.description }))),
  ]
  // Ce que le rapport conseille ou promet
  const conseils = [
    { ou: 'Accroche', texte: s.accroche },
    ...s.actions_prioritaires.map((t, i) => ({ ou: `Action prioritaire ${i + 1}`, texte: t })),
    ...d.recommandations.flatMap((r) => {
      const point = d.points_friction.find((f) => f.id === r.friction_id)
      const ou = point ? `${r.nom_outil} (pour « ${point.titre} »)` : r.nom_outil
      return [...(express ? [] : [{ ou, texte: r.fonction }]), { ou, texte: r.benefice_concret }]
    }),
    ...(express ? [] : d.plan_4_jours.flatMap((p) => [{ ou: `Plan, jour ${p.jour}`, texte: p.action }, { ou: `Plan, jour ${p.jour}`, texte: p.critere_succes }])),
    ...(express ? [] : d.opportunites.map((o) => ({ ou: o.titre, texte: `${o.titre}. ${o.description}` }))),
  ]
  const tous = [...constats, ...conseils].filter((x) => x.texte?.trim())

  if (e.disponible) {
    for (const { ou, texte } of constats) {
      // 1. Citations : les mots exacts du dirigeant
      for (const c of citations(texte)) {
        if (!citationExacte(c, e)) ajouter('citation', { type: 'corriger', ou, extrait: `« ${c} »`, preuve: phraseLaPlusProche(c, e),
          message: 'Ces mots ne sont pas dans l’entretien. Recopiez la phrase exacte, ou retirez les guillemets.' })
      }
      // 2. Chiffres absents de l'entretien (hors citations, déjà contrôlées)
      for (const phrase of decouper(texte.replace(/«[^»]*»/g, ' '))) {
        if (/^à confirmer/i.test(phrase)) continue
        const inconnus = [...nombresDe(phrase)].filter((n) => ![...e.nombres].some((k) => proche(n, k)))
        const horaires = heuresMinutes(phrase)
        if (inconnus.length && !horaires.some((n) => [...e.nombres].some((k) => proche(n, k)))) {
          ajouter('chiffre', { type: 'corriger', ou, extrait: phrase, message: `Chiffre introuvable dans l’entretien : ${inconnus.map((n) => n.toLocaleString('fr-FR')).join(', ')}. D’où vient-il ?` })
        }
      }
      // 3. « Il n'y a pas de… » alors que le sujet n'a jamais été abordé
      for (const phrase of decouper(texte)) {
        if (/confirmer|ne mentionne/i.test(phrase)) continue
        for (const m of phrase.matchAll(ABSENCES)) {
          const mot = simplifier(m[1])
          if (!e.texte.includes(` ${mot.split(' ')[0]}`)) ajouter('absence', { type: 'corriger', ou, extrait: phrase,
            message: `Le rapport affirme une absence (« ${m[0].trim()} »), mais le sujet n’apparaît pas dans l’entretien. Demandez, ou écrivez « À confirmer ».` })
        }
      }
    }
    // 4. Heures perdues jamais mesurées
    if (!express) for (const f of d.points_friction) {
      const h = Number(f.impact_heures_semaine)
      if (h > 0 && !e.durees.some((k) => proche(h, k))) ajouter('heures', { type: 'verifier', ou: f.titre, extrait: `${h.toLocaleString('fr-FR')} h perdues par semaine`,
        message: 'Cette durée n’a pas été donnée pendant l’entretien : c’est une estimation de l’IA. Demandez au dirigeant, ou mettez 0.' })
    }
    // 5. Durées ou pourcentages promis, sans source
    for (const { ou, texte } of conseils) for (const phrase of decouper(texte)) {
      const m = [...compacterNombres(phrase).matchAll(/(\d+(?:[.,]\d+)?)\s*(?:minutes?|min\b|heures?|h\b|%)/gi)].map((x) => Number(x[1].replace(',', '.')))
      if (m.some((n) => !e.durees.some((k) => proche(n, k))) && !/estimation|à mesurer|environ 7 jours/i.test(phrase)) {
        ajouter('promesse', { type: 'verifier', ou, extrait: phrase, message: 'Durée ou pourcentage avancé par l’IA. Gardez-le seulement si vous pouvez l’expliquer, et présentez-le comme une estimation.' })
      }
    }
    // 6. Budget
    const total = d.impact_financier.cout_outils_mensuel
    if (e.budget !== null && total > 0) {
      if (total > e.budget) ajouter('budget', { type: 'corriger', ou: 'Budget', extrait: `${euros(total)} par mois conseillés, budget annoncé : ${euros(e.budget)}`,
        message: 'Le total dépasse le budget du dirigeant. Retirez une solution, ou expliquez ce qui peut attendre.' })
      else if (total >= e.budget * 0.9) ajouter('budget', { type: 'verifier', ou: 'Budget', extrait: `${euros(total)} par mois conseillés, budget annoncé : ${euros(e.budget)}`,
        message: 'Le total est juste sous le budget : un prix un peu plus élevé suffit à le dépasser. Vérifiez chaque prix.' })
    }
    // 7. Forfait téléphonique et nombre d'appels
    const accueil = d.recommandations.find((r) => compteDansLesGains(r) && /permanence|standard|accueil t|secr[ée]tariat|assistante? t[ée]l/i.test(r.nom_outil))
    if (accueil && e.appelsParJour) ajouter('volume', { type: 'verifier', ou: accueil.nom_outil, extrait: `${e.appelsParJour} appels par jour, soit environ ${e.appelsParJour * 22} par mois`,
      message: `Le prix de ${euros(accueil.cout_mensuel_eur)} par mois couvre-t-il ce nombre d’appels ? Les forfaits sont souvent limités.` })
  }

  // 8. Promesses absolues
  for (const { ou, texte } of conseils) for (const phrase of decouper(texte)) {
    const m = phrase.match(PROMESSES)
    if (m) ajouter('absolu', { type: 'corriger', ou, extrait: phrase, message: `Promesse trop forte (« ${m[0].trim()} »). Écrivez plutôt « moins de… » ou « vous limitez… ».` })
  }

  // 9. Prix, fonctions et liens : à vérifier outil par outil, sur le site de l'éditeur
  const noms = [...new Set(d.recommandations.filter((r) => !express || compteDansLesGains(r)).map((r) => r.nom_outil.trim()))]
  for (const nom of noms) {
    const fiches = d.recommandations.filter((r) => r.nom_outil.trim() === nom)
    const lien = fiches.map((r) => r.lien_site).find((l) => /^https?:\/\//i.test(l))
    const payantes = fiches.filter((r) => r.cout_mensuel_eur > 0)
    if (payantes.length) ajouter('prix', { type: 'verifier', ou: nom, lien, extrait: `${euros(payantes[0].cout_mensuel_eur)} par mois HT`,
      message: lien ? 'Prix donné de mémoire par l’IA. Comparez avec le site de l’éditeur.' : 'Prix indicatif de l’IA. Comparez avec 2 ou 3 offres réelles.' })
    if (payantes.filter(compteDansLesGains).length > 1) ajouter('double', { type: 'corriger', ou: nom, extrait: payantes.map((r) => euros(r.cout_mensuel_eur)).join(' + '),
      message: 'Le prix de cet outil est compté plusieurs fois. Gardez-le sur une seule fiche, mettez 0 sur les autres.' })
    if (fiches.some((r) => r.lien_a_verifier)) ajouter('lien', { type: 'corriger', ou: nom,
      message: 'Le site proposé par l’IA ne répondait pas. Vérifiez que l’outil existe bien sous ce nom.' })
    const phrases = fiches.flatMap((r) => [r.fonction, r.benefice_concret].filter((t) => !PRUDENCE.test(t)).flatMap(decouper)).filter((p) => FONCTIONS.test(p))
    if (phrases.length) ajouter('fonction', { type: 'verifier', ou: nom, lien, extrait: phrases[0],
      message: `${phrases.length > 1 ? `${phrases.length} phrases annoncent` : 'Cette phrase annonce'} une fonction comme certaine. Existe-t-elle dans la formule conseillée ? Sinon, ajoutez « à vérifier auprès de l’éditeur ».` })
  }

  // 10. Cohérence après vos modifications
  for (const f of d.points_friction) {
    const liees = d.recommandations.filter((r) => r.friction_id === f.id && compteDansLesGains(r))
    const gagnees = liees.reduce((t, r) => t + (Number(r.heures_economisees_semaine) || 0), 0)
    if (gagnees > Number(f.impact_heures_semaine) + 0.01) ajouter('coherence', { type: 'corriger', ou: f.titre,
      extrait: `${gagnees.toLocaleString('fr-FR')} h gagnées pour ${Number(f.impact_heures_semaine).toLocaleString('fr-FR')} h perdues`,
      message: 'Le rapport promet de gagner plus de temps qu’il n’en est perdu.' })
  }

  // 11. Mots techniques
  for (const { ou, texte } of [...tous, ...(express ? [] : d.points_friction.map((f) => ({ ou: f.titre, texte: f.titre })))]) {
    for (const [mot, simple] of JARGON) {
      const m = texte.match(mot)
      if (m) ajouter('jargon', { type: 'verifier', ou, extrait: m[0], message: `Mot technique : le dirigeant comprendra mieux « ${simple} ».` })
    }
  }

  // 12. Questions restées ouvertes : à poser au dirigeant avant l'envoi
  for (const { ou, texte } of tous) for (const phrase of decouper(texte)) {
    const m = phrase.match(/^à confirmer\s*:?\s*(.+)$/i)
    if (m) ajouter('question', { type: 'demander', ou, extrait: m[1][0].toUpperCase() + m[1].slice(1), message: 'Posez la question, puis complétez le rapport.' })
  }

  const ordre: TypeAlerte[] = ['corriger', 'demander', 'verifier']
  return alertes.sort((a, b) => ordre.indexOf(a.type) - ordre.indexOf(b.type))
}

// Points encore à voir (ceux que le consultant n'a pas cochés « C'est vérifié »)
export const alertesRestantes = (alertes: Alerte[], faites: string[] | undefined) => alertes.filter((a) => !(faites ?? []).includes(a.cle))
