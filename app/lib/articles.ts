// 📝 LES ARTICLES DU BLOG (pages /blog et /blog/[slug]).
// Pour ajouter un article : copier un bloc { ... } dans ARTICLES et le remplir. Il apparaît tout seul
// dans le blog, dans le sitemap envoyé à Google et dans les données structurées.
//
// Méthode de rédaction (référencement Google + moteurs IA) :
// - un mot-clé principal par article : dans le titre, la description, l'introduction et un intertitre ;
// - titre SEO de 50 à 60 caractères, description de 150 à 160 caractères ;
// - chaque H2 répond à UNE question et se comprend seul (une IA peut n'en citer qu'un morceau) ;
// - une définition courte au début (position 0), un « En bref », une FAQ, des listes et des tableaux ;
// - un appel à l'action au milieu et à la fin ; 3 liens internes et 1 lien externe de confiance ;
// - aucun chiffre inventé : les exemples et fourchettes sont présentés comme tels.
//
// Mise en forme dans les textes : **gras** et [texte du lien](/adresse).

export type Bloc = {
  paragraphes?: string[]
  liste?: string[]
  numerotee?: boolean
  tableau?: { colonnes: string[]; lignes: string[][] }
  apres?: string[] // paragraphes après la liste ou le tableau
}

export type SousSection = Bloc & { titre: string }

export type Section = Bloc & {
  titre: string
  sousSections?: SousSection[] // intertitres H3
  appelApres?: boolean // affiche l'appel à l'action du milieu après cette section
}

export type Article = {
  slug: string
  titre: string // titre affiché (H1)
  titreSeo: string // balise <title> : 50 à 60 caractères
  description: string // extrait Google : 150 à 160 caractères
  motCle: string
  motsClesSecondaires: string[]
  date: string // AAAA-MM-JJ
  dateMaj?: string
  auteur: string
  lecture: number // minutes
  definition: string // réponse courte (40 à 60 mots) pour la position 0 de Google
  enBref: string[]
  introduction: string[]
  sections: Section[]
  faq: { q: string; r: string }[]
  appelMilieu: { texte: string; bouton: string; lien: string }
  appel: { titre: string; texte: string; bouton: string; lien: string }
}

export const ARTICLES: Article[] = [
  {
    slug: 'audit-digital-pme',
    titre: 'Audit digital PME : la méthode complète, avec un exemple et un modèle',
    titreSeo: 'Audit digital PME : méthode, exemple et modèle gratuit',
    description:
      'Comment réaliser l’audit digital d’une PME en 5 étapes : questions à poser, calcul du temps perdu, exemple chiffré, modèle gratuit, prix et RGPD. Guide 2026.',
    motCle: 'audit digital PME',
    motsClesSecondaires: ['diagnostic digital', 'audit digital exemple', 'audit digital gratuit', 'audit IA entreprise', 'diagnostic numérique gratuit'],
    date: '2026-12-11',
    auteur: 'Faouzi Ahamada, fondateur de Vizion Scan',
    lecture: 11,
    definition:
      'Un audit digital de PME (ou diagnostic digital) est un état des lieux de la façon dont l’entreprise utilise le numérique : outils, tâches répétitives, temps perdu et risques. Il se termine par un plan d’action priorisé et une estimation des gains en heures et en euros.',
    enBref: [
      'Un audit digital se réalise en **un rendez-vous d’environ une heure** avec le dirigeant, préparé par un questionnaire de 5 minutes.',
      'Il suit **5 étapes** : questionnaire, entretien, chiffrage du temps perdu, plan d’action priorisé, rapport et restitution.',
      'Le cœur de l’audit est le **chiffrage** : heures perdues × taux horaire × semaines travaillées.',
      'Les prix vont de **gratuit** (autodiagnostic en ligne) à **plus de 1 000 € HT** pour un audit complet avec accompagnement.',
      'Les données du dirigeant doivent être traitées **dans le respect du RGPD** : accord, accès limité, suppression possible.',
    ],
    introduction: [
      'Devis rédigés le soir, appels manqués, factures relancées à la main, fichiers Excel ressaisis dans la comptabilité : dans beaucoup de PME, le temps perdu ne se voit pas, mais il coûte cher. L’**audit digital** sert à le rendre visible, chiffres à l’appui.',
      'Ce guide s’adresse aux **dirigeants de PME** qui veulent savoir à quoi s’attendre, et aux **consultants, experts-comptables et coachs** qui réalisent ces audits. Vous y trouverez la méthode en 5 étapes, un exemple chiffré, un modèle gratuit à copier, les prix pratiqués et les règles RGPD à respecter.',
    ],
    sections: [
      {
        titre: 'Qu’est-ce qu’un audit digital de PME ?',
        paragraphes: [
          'Un audit digital de PME est un **état des lieux** de la façon dont l’entreprise travaille au quotidien : quels outils elle utilise, quelles tâches sont faites à la main, combien d’heures partent dans l’administratif, et quels risques existent (perte de données, RGPD, dépendance à une seule personne).',
          'Ce n’est **pas un audit technique** du parc informatique. L’audit digital part des problèmes du dirigeant (devis trop lents, appels manqués, impayés, ressaisies) et cherche les solutions numériques les plus simples pour les régler.',
        ],
        sousSections: [
          {
            titre: 'Audit digital, diagnostic numérique, audit IA : quelles différences ?',
            paragraphes: ['Ces termes sont souvent utilisés l’un pour l’autre. Voici comment les distinguer :'],
            tableau: {
              colonnes: ['Terme', 'Ce qu’il examine', 'Résultat'],
              lignes: [
                ['Audit digital / diagnostic digital', 'Organisation, outils, temps perdu, processus', 'Plan d’action chiffré'],
                ['Diagnostic numérique', 'Même périmètre, terme employé par les organismes publics', 'Bilan de maturité numérique'],
                ['Audit IA entreprise', 'Tâches qui peuvent être aidées par l’intelligence artificielle', 'Cas d’usage IA priorisés'],
                ['Audit informatique', 'Matériel, réseau, sauvegardes, sécurité technique', 'Liste de corrections techniques'],
                ['Audit marketing digital', 'Site web, référencement, réseaux sociaux, publicité', 'Plan d’acquisition de clients'],
              ],
            },
          },
        ],
      },
      {
        titre: 'Pourquoi réaliser un audit digital dans une PME ?',
        liste: [
          '**Voir le temps perdu** : le dirigeant découvre combien d’heures partent chaque semaine dans des tâches répétitives.',
          '**Prioriser** : au lieu de comparer seul des dizaines de logiciels, il sait par quoi commencer.',
          '**Décider avec des chiffres** : chaque action a un coût et un gain estimés, ce qui facilite la décision.',
          '**Mesurer les progrès** : l’audit sert de point de départ ; trois ou six mois plus tard, on compare.',
        ],
        apres: [
          'Pour un consultant, l’audit digital est aussi une **offre d’entrée** facile à vendre, qui débouche naturellement sur une mission d’accompagnement : mise en place des outils, formation, suivi.',
        ],
      },
      {
        titre: 'Comment réaliser un audit digital de PME en 5 étapes ?',
        paragraphes: ['La méthode tient en un rendez-vous et cinq étapes :'],
        numerotee: true,
        liste: [
          'Envoyer un questionnaire avant le rendez-vous.',
          'Mener l’entretien avec le dirigeant.',
          'Chiffrer le temps et l’argent perdus.',
          'Construire un plan d’action priorisé.',
          'Rédiger le rapport et le présenter.',
        ],
        sousSections: [
          {
            titre: 'Étape 1 : envoyer un questionnaire avant le rendez-vous',
            paragraphes: [
              'Un court questionnaire, rempli en 5 minutes sur téléphone, permet d’arriver au rendez-vous en connaissant déjà l’essentiel : l’activité, les outils, les tâches qui pèsent et le problème prioritaire du dirigeant. Les questions sont dans le [modèle gratuit plus bas](#modele-gratuit-la-grille-d-audit-digital-a-copier).',
            ],
          },
          {
            titre: 'Étape 2 : mener l’entretien avec le dirigeant',
            paragraphes: [
              'L’entretien dure **45 minutes à 1 heure**. On ne parle pas d’outils : on fait décrire une semaine type. D’où viennent les clients ? Comment un devis est-il préparé ? Qui relance les factures ?',
            ],
            liste: [
              'Demander des **exemples concrets** : « racontez-moi le dernier devis envoyé ».',
              'Faire préciser **durées et fréquences** : « combien de fois par semaine ? combien de temps ? ».',
              'Enregistrer ou noter l’échange, **avec l’accord du dirigeant**.',
            ],
          },
          {
            titre: 'Étape 3 : chiffrer le temps et l’argent perdus',
            paragraphes: [
              'La formule de base : **heures perdues par semaine × taux horaire chargé × semaines travaillées**. Le taux horaire est celui de la personne qui fait la tâche (dirigeant ou salarié). Les montants restent des estimations, à faire valider par le dirigeant.',
            ],
          },
          {
            titre: 'Étape 4 : construire un plan d’action priorisé',
            liste: [
              '**Gains rapides** (moins d’un mois, peu coûteux) : modèles de devis, relances automatiques, agenda en ligne.',
              '**Chantiers à 3 mois** : logiciel de devis et facturation relié à la comptabilité, gestion des appels.',
              '**Projets à 6 à 12 mois** : gestion de la relation client, automatisations, usages de l’IA, formation de l’équipe.',
            ],
            apres: ['Pour chaque action : le problème réglé, l’outil proposé (avec des alternatives, dont des solutions françaises), son coût approximatif et le gain attendu.'],
          },
          {
            titre: 'Étape 5 : rédiger le rapport et le présenter',
            paragraphes: [
              'Le rapport commence par **une page de synthèse** (situation, gain total estimé), puis détaille les points de friction, les recommandations et le plan d’action. La restitution se fait de vive voix ou en visio : le dirigeant valide les chiffres et choisit ses priorités. Pour voir le résultat attendu, consultez cet [exemple de rapport d’audit digital](/exemple).',
            ],
          },
        ],
        appelApres: true,
      },
      {
        titre: 'Exemple d’audit digital : une entreprise de plomberie',
        paragraphes: [
          '**Cas fictif**, construit à partir de situations fréquentes. Une entreprise de plomberie-chauffage de 3 personnes près de Nanterre. Le dirigeant rédige ses devis le soir, rate des appels pendant les chantiers et relance ses impayés à la main.',
        ],
        tableau: {
          colonnes: ['Point de friction', 'Temps perdu / semaine', 'Coût sur 45 semaines (taux 40 €/h)', 'Action proposée', 'Délai'],
          lignes: [
            ['Devis rédigés le soir', '3 h', '5 400 €', 'Logiciel de devis avec modèles', 'Gain rapide'],
            ['Relances d’impayés à la main', '1 h 30', '2 700 €', 'Relances automatiques par e-mail', 'Gain rapide'],
            ['Appels manqués sur chantier', '2 h de rappels', '3 600 €', 'Secrétariat ou assistante téléphonique', '3 mois'],
            ['Ressaisie Excel → comptabilité', '1 h', '1 800 €', 'Facturation reliée à la comptabilité', '3 mois'],
          ],
        },
        apres: [
          '**Total estimé : 7 h 30 par semaine, soit environ 13 500 € par an.** Le dirigeant choisit de commencer par les devis et les relances (deux gains rapides), puis de traiter les appels manqués dans les trois mois.',
          'Ce qui rend cet exemple utile : chaque problème a **un coût, une action et un délai**. C’est ce format qui transforme un audit en décision.',
        ],
      },
      {
        titre: 'Modèle gratuit : la grille d’audit digital à copier',
        paragraphes: ['Copiez ces **9 questions** dans votre questionnaire préalable ou votre trame d’entretien :'],
        numerotee: true,
        liste: [
          'Que fait l’entreprise, en une phrase ?',
          'Quels outils utilisez-vous au quotidien (papier, Excel, logiciel de facturation, agenda partagé…) ?',
          'Quelles tâches vous font perdre le plus de temps chaque semaine ?',
          'Combien d’heures par semaine partent dans l’administratif ?',
          'Vous arrive-t-il de manquer des appels de clients ?',
          'En combien de temps envoyez-vous un devis après une demande ?',
          'Les retards de paiement sont-ils un problème ?',
          'Si vous pouviez régler un seul problème dans les 3 prochains mois, lequel serait-ce ?',
          'Quel budget mensuel pourriez-vous consacrer à de nouveaux outils ?',
        ],
        apres: [
          'Puis remplissez cette **grille de chiffrage** pour chaque tâche citée :',
        ],
        sousSections: [
          {
            titre: 'Grille de chiffrage',
            tableau: {
              colonnes: ['Tâche', 'Qui la fait', 'Heures / semaine', 'Taux horaire', 'Coût annuel', 'Priorité'],
              lignes: [
                ['…', '…', '…', '… €', 'heures × taux × 45', 'Rapide / 3 mois / 12 mois'],
              ],
            },
            apres: ['La question 8 est la plus importante : la réponse du dirigeant devient en général **la première action du plan**.'],
          },
        ],
      },
      {
        titre: 'Combien coûte un audit digital pour une PME ?',
        paragraphes: ['Les prix dépendent de la profondeur de l’audit. Fourchettes **indicatives** constatées sur le marché :'],
        tableau: {
          colonnes: ['Type d’audit', 'Contenu', 'Prix indicatif'],
          lignes: [
            ['Autodiagnostic en ligne', 'Questionnaire, score de maturité, conseils généraux', 'Gratuit'],
            ['Audit express', 'Entretien court, rapport de quelques pages', 'Quelques centaines d’euros HT'],
            ['Audit complet', 'Entretien, chiffrage, plan d’action détaillé, restitution', 'Souvent 1 000 € HT ou plus'],
            ['Audit + accompagnement', 'Audit puis mise en place des outils sur plusieurs mois', 'Sur devis'],
          ],
        },
        apres: [
          'Côté public, le programme [France Num](https://www.francenum.gouv.fr) de l’État propose des ressources gratuites et un autodiagnostic en ligne pour les TPE et PME. C’est un bon point de départ ; un consultant apporte en plus l’entretien, le chiffrage et l’accompagnement. Beaucoup de consultants **déduisent le prix de l’audit** de la mission qui suit.',
          'Vous êtes dirigeant et voulez un audit rapide ? Découvrez notre [audit digital pour dirigeants de PME en 48 h](/accompagnement).',
        ],
      },
      {
        titre: 'Un audit digital est-il conforme au RGPD ?',
        paragraphes: [
          'Oui, à condition de respecter quelques règles. Pendant un audit, le consultant recueille des informations sur l’entreprise, et parfois sur ses salariés ou ses clients. Le RGPD s’applique.',
        ],
        liste: [
          '**Accord du dirigeant** avant d’enregistrer l’entretien ou de collecter ses réponses.',
          '**Données minimales** : pas de noms de clients ni de données de santé si ce n’est pas nécessaire.',
          '**Accès limité** : seul le consultant (et son équipe, si besoin) voit le dossier.',
          '**Durée de conservation** définie, et suppression possible à tout moment.',
          '**Transparence** sur les outils utilisés, notamment si une IA traite les informations et où elle est hébergée.',
        ],
        apres: [
          'Dans Vizion Scan, chaque consultant ne voit que ses propres diagnostics (règle appliquée par la base de données), les données sont hébergées en Europe, et le consultant peut tout supprimer à tout moment. L’analyse fait appel à un fournisseur d’IA américain : ce transfert est indiqué et encadré dans notre politique de confidentialité, et les données ne servent pas à entraîner l’IA. Pour aller plus loin, la CNIL publie un guide [« RGPD : par où commencer »](https://www.cnil.fr/fr/rgpd-par-ou-commencer).',
        ],
      },
      {
        titre: 'Faut-il utiliser l’IA pour réaliser un audit digital ?',
        paragraphes: [
          'L’IA ne remplace pas l’entretien ni le jugement du consultant. En revanche, elle fait gagner beaucoup de temps sur **la rédaction**, souvent l’étape la plus longue : relire ses notes, structurer, chercher des outils adaptés, mettre en page.',
          'Vizion Scan a été conçu pour cela. Le consultant colle la transcription de l’entretien ; le logiciel produit un rapport structuré (points de friction, outils utilisés par les PME françaises, plan d’action, gains calculés à partir du taux horaire). Le consultant **relit, corrige et valide** chaque recommandation, puis envoie le rapport à son logo par un lien sécurisé. Les tarifs sont sur la [page Tarifs](/#tarifs).',
        ],
      },
    ],
    faq: [
      {
        q: 'Combien coûte un audit digital pour une PME ?',
        r: 'De gratuit pour un autodiagnostic en ligne, à quelques centaines d’euros HT pour un audit express, et souvent 1 000 € HT ou plus pour un audit complet avec plan d’action et restitution. Le prix est parfois déduit de la mission d’accompagnement qui suit.',
      },
      {
        q: 'Existe-t-il un audit digital gratuit ?',
        r: 'Oui. Le programme public France Num propose un autodiagnostic en ligne gratuit pour les TPE et PME. Il donne un premier niveau de maturité numérique, mais sans entretien ni chiffrage personnalisé.',
      },
      {
        q: 'Combien de temps dure un audit digital ?',
        r: 'La collecte d’informations tient en un rendez-vous d’environ une heure, préparé par un questionnaire de 5 minutes. La rédaction du rapport prend de quelques heures à une journée, ou quelques minutes de relecture avec un outil comme Vizion Scan.',
      },
      {
        q: 'Un audit digital est-il conforme au RGPD ?',
        r: 'Oui, si le consultant recueille l’accord du dirigeant, limite les données collectées, restreint l’accès au dossier, fixe une durée de conservation et indique les outils utilisés, notamment une IA.',
      },
      {
        q: 'Quelle différence entre un audit digital et un audit informatique ?',
        r: 'L’audit digital part des problèmes de l’entreprise (temps perdu, devis, factures, appels) et propose des solutions numériques. L’audit informatique vérifie le matériel, le réseau et la sécurité technique. Les deux sont complémentaires.',
      },
      {
        q: 'Faut-il être expert en informatique pour réaliser un audit digital ?',
        r: 'Non. Il faut surtout savoir écouter un dirigeant, chiffrer le temps perdu et connaître les grandes familles d’outils : devis et facturation, agenda, gestion des appels, relation client.',
      },
    ],
    appelMilieu: {
      texte: 'Vous réalisez des audits digitaux ? Vizion Scan transforme votre entretien en rapport chiffré à votre marque, en quelques minutes.',
      bouton: 'Tester Vizion Scan gratuitement',
      lien: '/signup',
    },
    appel: {
      titre: 'Produisez vos audits digitaux en quelques minutes',
      texte: 'Collez votre entretien, relisez, envoyez un rapport chiffré à votre marque. 3 analyses offertes, sans carte bancaire.',
      bouton: 'Essayer Vizion Scan gratuitement',
      lien: '/signup',
    },
  },
]

export const articleParSlug = (slug: string) => ARTICLES.find((a) => a.slug === slug)

// Date lisible en français : « 11 décembre 2026 »
export const dateFr = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' })

// Texte brut (pour les données structurées) : retire **gras** et [liens](url)
export const texteBrut = (t: string) => t.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[(.+?)\]\((.+?)\)/g, '$1')
