// Test gratuit « facture électronique » : les questions, et les règles qui donnent le résultat.
// Tout se passe dans le navigateur : aucune réponse n'est envoyée ni enregistrée.
// ⚠️ Ne rien ajouter ici sans source officielle. Règles vérifiées le 25 décembre 2026 (voir SOURCES).

export const DATE_VERIFICATION = '25 décembre 2026'

export const SOURCES = [
  { nom: 'Service-Public : calendrier et territoires concernés', url: 'https://entreprendre.service-public.gouv.fr/actualites/A15683' },
  { nom: 'Service-Public : obligations de facturation électronique', url: 'https://entreprendre.service-public.gouv.fr/vosdroits/F39785' },
  { nom: 'Service-Public : mentions obligatoires d’une facture', url: 'https://entreprendre.service-public.gouv.fr/vosdroits/F31808' },
  { nom: 'Liste officielle des plateformes agréées', url: 'https://entreprendre.service-public.gouv.fr/vosdroits/R74145' },
  { nom: 'CCI Seine-et-Marne : questions des petites entreprises', url: 'https://www.seineetmarne.cci.fr/actualites/facturation-electronique-ce-que-les-tpe-pme-doivent-anticiper-des-maintenant' },
]

export type Reponses = Record<string, string[]>

export interface Question {
  id: string
  titre: string
  aide?: string
  multiple?: boolean
  choix: { id: string; texte: string }[]
  /** Question posée seulement si cette condition est vraie */
  si?: (r: Reponses) => boolean
}

const a = (r: Reponses, q: string, c: string) => (r[q] ?? []).includes(c)
const horsZone = (r: Reponses) => a(r, 'lieu', 'autre')

export const QUESTIONS: Question[] = [
  {
    id: 'lieu',
    titre: 'Où est établie votre entreprise ?',
    choix: [
      { id: 'metropole', texte: 'France métropolitaine' },
      { id: 'dom', texte: 'Guadeloupe, Martinique ou La Réunion' },
      { id: 'autre', texte: 'Guyane, Mayotte ou un autre territoire d’outre-mer' },
    ],
  },
  {
    id: 'taille',
    titre: 'Quelle est la taille de votre entreprise ?',
    si: (r) => !horsZone(r),
    choix: [
      { id: 'micro', texte: 'Je suis micro-entrepreneur' },
      { id: 'pme', texte: 'Moins de 250 salariés' },
      { id: 'grande', texte: '250 salariés ou plus' },
    ],
  },
  {
    id: 'tva',
    titre: 'Et la TVA ?',
    si: (r) => !horsZone(r),
    choix: [
      { id: 'oui', texte: 'Je facture la TVA' },
      { id: 'franchise', texte: 'Je ne la facture pas (« TVA non applicable, art. 293 B »)' },
      { id: 'exoneree', texte: 'Mon activité est exonérée (par exemple : soins, enseignement)' },
      { id: 'nsp', texte: 'Je ne sais pas' },
    ],
  },
  {
    id: 'clients',
    titre: 'Qui sont vos clients ?',
    aide: 'Plusieurs réponses possibles.',
    multiple: true,
    si: (r) => !horsZone(r),
    choix: [
      { id: 'pro', texte: 'Des entreprises en France' },
      { id: 'particuliers', texte: 'Des particuliers' },
      { id: 'etranger', texte: 'Des clients à l’étranger' },
      { id: 'public', texte: 'Des mairies, écoles, hôpitaux ou autres organismes publics' },
    ],
  },
  {
    id: 'plateforme',
    titre: 'Avez-vous choisi une plateforme agréée pour recevoir vos factures ?',
    aide: 'C’est un service autorisé par l’État. Il peut être relié à votre logiciel de facturation ou proposé par votre comptable.',
    si: (r) => !horsZone(r),
    choix: [
      { id: 'oui', texte: 'Oui, c’est fait' },
      { id: 'non', texte: 'Non, pas encore' },
      { id: 'nsp', texte: 'Je ne sais pas' },
    ],
  },
  {
    id: 'outil',
    titre: 'Comment faites-vous vos factures aujourd’hui ?',
    si: (r) => !horsZone(r),
    choix: [
      { id: 'logiciel', texte: 'Avec un logiciel de facturation' },
      { id: 'word', texte: 'Avec Word ou Excel, puis en PDF' },
      { id: 'papier', texte: 'Sur papier' },
      { id: 'comptable', texte: 'Quelqu’un s’en occupe pour moi' },
    ],
  },
  {
    id: 'compatible',
    titre: 'Votre logiciel est-il relié à une plateforme agréée ?',
    aide: 'L’éditeur l’indique en général dans son aide ou dans vos réglages.',
    si: (r) => !horsZone(r) && a(r, 'outil', 'logiciel'),
    choix: [
      { id: 'oui', texte: 'Oui, j’ai vérifié' },
      { id: 'non', texte: 'Non' },
      { id: 'nsp', texte: 'Je ne sais pas' },
    ],
  },
  {
    id: 'siren',
    titre: 'Avez-vous le numéro Siren de vos clients professionnels ?',
    aide: 'Ce numéro à 9 chiffres devra figurer sur vos factures aux entreprises.',
    si: (r) => !horsZone(r) && a(r, 'clients', 'pro'),
    choix: [
      { id: 'oui', texte: 'Oui, pour tous' },
      { id: 'partie', texte: 'Pour une partie' },
      { id: 'non', texte: 'Non' },
    ],
  },
]

/** Les questions à poser, selon les réponses déjà données */
export const questionsPosees = (r: Reponses) => QUESTIONS.filter((q) => !q.si || q.si(r))

/** Enlève les réponses aux questions qui ne se posent plus (après un retour en arrière) */
export function nettoyer(r: Reponses): Reponses {
  let courant = r
  for (;;) {
    const ids = new Set(questionsPosees(courant).map((q) => q.id))
    const garde = Object.entries(courant).filter(([id]) => ids.has(id))
    if (garde.length === Object.keys(courant).length) return courant
    courant = Object.fromEntries(garde)
  }
}

export type Etat = 'pret' | 'maintenant' | 'prevoir' | 'info'
export interface Point { etat: Etat; titre: string; texte: string }
export interface Resultat { titre: string; resume: string; points: Point[] }

export function calculer(r: Reponses): Resultat {
  if (horsZone(r)) {
    return {
      titre: 'Votre territoire n’est pas dans la réforme',
      resume: 'Selon Service-Public, la Guyane, Mayotte et les collectivités d’outre-mer ne sont pas concernées par cette réforme.',
      points: [{
        etat: 'info',
        titre: 'Si vous avez aussi un établissement en métropole',
        texte: 'Votre situation peut être différente. Demandez confirmation à votre comptable ou au service des impôts des entreprises.',
      }],
    }
  }

  const grande = a(r, 'taille', 'grande')
  const incertain = a(r, 'tva', 'exoneree') || a(r, 'tva', 'nsp')
  const pro = a(r, 'clients', 'pro')
  const emission: Etat = grande ? 'maintenant' : 'prevoir'
  const echeance = grande ? 'depuis le 1er septembre 2026' : 'à partir du 1er septembre 2027'
  const points: Point[] = []

  if (incertain) {
    points.push({
      etat: 'maintenant',
      titre: 'Faire confirmer votre situation de TVA',
      texte: a(r, 'tva', 'exoneree')
        ? 'Les opérations exonérées de TVA suivent des règles particulières. Demandez à votre comptable ou au service des impôts ce qui vous concerne. La suite de ce résultat est à lire avec prudence.'
        : 'Regardez une de vos factures, ou demandez à votre comptable. Même sans TVA sur vos factures (article 293 B), vous êtes concerné.',
    })
  }
  if (a(r, 'tva', 'franchise')) {
    points.push({
      etat: 'info',
      titre: 'Sans TVA sur vos factures, vous êtes quand même concerné',
      texte: 'La réforme vise aussi les entreprises en franchise de TVA, donc beaucoup de micro-entrepreneurs.',
    })
  }

  // 1. Recevoir
  points.push(a(r, 'plateforme', 'oui')
    ? { etat: 'pret', titre: 'Recevoir vos factures', texte: 'Vous avez choisi votre plateforme agréée. Vérifiez une fois que les factures de vos fournisseurs y arrivent bien.' }
    : { etat: 'maintenant', titre: 'Choisir une plateforme agréée pour recevoir', texte: 'C’est la priorité : depuis le 1er septembre 2026, toutes les entreprises concernées doivent pouvoir recevoir des factures électroniques. Demandez d’abord à votre comptable ou à votre logiciel actuel, puis comparez avec la liste officielle.' })

  // 2. Émettre aux entreprises
  if (pro) {
    if (a(r, 'outil', 'logiciel') && a(r, 'compatible', 'oui')) {
      points.push({ etat: 'pret', titre: 'Envoyer vos factures aux entreprises', texte: `Votre logiciel est relié à une plateforme agréée. L’envoi au format électronique est obligatoire ${echeance}.` })
    } else if (a(r, 'outil', 'logiciel')) {
      points.push({ etat: emission, titre: 'Interroger l’éditeur de votre logiciel', texte: `Posez-lui cette question : « À quelle plateforme agréée êtes-vous relié ? » L’envoi au format électronique est obligatoire ${echeance}.` })
    } else if (a(r, 'outil', 'comptable')) {
      points.push({ etat: emission, titre: 'Demander ce qui est prévu à la personne qui fait vos factures', texte: `Demandez-lui par quelle plateforme agréée vos factures passeront. L’envoi au format électronique est obligatoire ${echeance}.` })
    } else {
      points.push({
        etat: emission,
        titre: a(r, 'outil', 'papier') ? 'Remplacer la facture papier' : 'Remplacer Word, Excel et le PDF',
        texte: `${a(r, 'outil', 'papier') ? 'Une facture papier' : 'Un PDF envoyé par e-mail'} n’est pas une facture électronique au sens de la réforme. Pour vos clients professionnels, ${grande ? 'il faut' : 'il faudra'} passer par une plateforme agréée ${echeance}.`,
      })
    }
    points.push(a(r, 'siren', 'oui')
      ? { etat: 'pret', titre: 'Numéros Siren de vos clients', texte: 'Vous les avez déjà. Il ne reste qu’à les faire apparaître sur vos factures.' }
      : { etat: emission, titre: 'Compléter les numéros Siren de vos clients', texte: `Le Siren du client professionnel devient obligatoire sur la facture ${echeance}. Commencez par vos clients réguliers.` })
    points.push({
      etat: emission,
      titre: 'Ajouter les nouvelles mentions',
      texte: 'En plus du Siren : l’adresse de livraison si elle est différente, la nature de l’opération (vente, service ou les deux) et, si vous avez choisi cette option, « Option pour le paiement de la taxe d’après les débits ».',
    })
  }

  // 3. Particuliers et étranger : transmission de données
  if (a(r, 'clients', 'particuliers') || a(r, 'clients', 'etranger')) {
    const qui = [a(r, 'clients', 'particuliers') && 'aux particuliers', a(r, 'clients', 'etranger') && 'à l’étranger'].filter(Boolean).join(' et ')
    points.push({
      etat: emission,
      titre: `Vos ventes ${qui}`,
      texte: `Pas de facture électronique à envoyer à ces clients, mais certaines données de vente ${grande ? 'doivent' : 'devront'} être transmises à l’administration ${echeance}, par une plateforme agréée. Demandez si la vôtre le fait pour vous.`,
    })
  }
  if (a(r, 'clients', 'public')) {
    points.push({ etat: 'info', titre: 'Vos clients publics', texte: 'Les factures aux organismes publics passent par le portail Chorus Pro. Demandez à votre plateforme si elle peut s’en charger.' })
  }

  const urgents = points.filter((p) => p.etat === 'maintenant').length
  const aPrevoir = points.filter((p) => p.etat === 'prevoir').length
  const plusieurs = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`
  if (urgents > 0) {
    return {
      titre: `${plusieurs(urgents, 'point')} à régler maintenant`,
      resume: aPrevoir > 0
        ? `Et ${plusieurs(aPrevoir, 'point')} à préparer avant le 1er septembre 2027. Commencez par le haut de la liste.`
        : 'Commencez par le haut de la liste.',
      points,
    }
  }
  if (aPrevoir > 0) {
    return {
      titre: 'Vous avez bien avancé',
      resume: `Il reste ${plusieurs(aPrevoir, 'point')} à préparer avant le 1er septembre 2027.`,
      points,
    }
  }
  return { titre: 'Vous semblez prêt', resume: 'D’après vos réponses, l’essentiel est en place.', points }
}

export const LIBELLES: Record<Etat, string> = { maintenant: 'À faire maintenant', prevoir: 'À préparer', pret: 'Prêt', info: 'À savoir' }
export const ORDRE: Etat[] = ['maintenant', 'prevoir', 'pret', 'info']

/** Le résultat en texte simple, pour le copier ou l'envoyer à son comptable */
export function enTexte(res: Resultat): string {
  const blocs = ORDRE.flatMap((e) => {
    const l = res.points.filter((p) => p.etat === e)
    return l.length ? [`${LIBELLES[e].toUpperCase()}\n${l.map((p) => `- ${p.titre} : ${p.texte}`).join('\n')}`] : []
  })
  return `Test facture électronique - ${res.titre}\n${res.resume}\n\n${blocs.join('\n\n')}\n\nRègles vérifiées le ${DATE_VERIFICATION}. Ce test ne remplace pas l’avis d’un expert-comptable.`
}
