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
    slug: 'audit-ia-entreprise',
    titre: 'Audit IA en entreprise : trier les idées et garder les 3 qui valent le coup',
    titreSeo: 'Audit IA entreprise : méthode, prix et grille pour PME',
    description: 'Audit IA entreprise : comment repérer les tâches utiles à confier à l’IA, les noter avec une grille simple, chiffrer le gain et financer l’audit en 2026.',
    motCle: 'audit IA entreprise',
    motsClesSecondaires: ['audit IA pour entreprises', 'diagnostic IA entreprise', 'diagnostic numérique gratuit', 'Diag Data IA'],
    date: '2026-12-23',
    auteur: 'Faouzi Ahamada, fondateur de Vizion Scan',
    lecture: 9,
    definition: 'Un audit IA en entreprise est un état des lieux des tâches que l’intelligence artificielle peut accélérer, et de celles qu’il vaut mieux lui refuser. On y note chaque idée selon le temps gagné, les données disponibles et le risque d’erreur. Il se termine par deux ou trois essais chiffrés.',
    enBref: [
      'Un audit IA part **des tâches de la semaine**, jamais d’une liste de logiciels.',
      'Chaque idée reçoit **une note sur 12** : fréquence, travail sur du texte, données disponibles, risque en cas d’erreur.',
      'On garde **3 idées au maximum**, testées pendant 30 jours avec une mesure avant et après.',
      'Autodiagnostic public **gratuit en 15 minutes** ; Diag Data IA de Bpifrance à **6 000 € HT** après subvention, dès 10 salariés.',
      'Deux règles à vérifier avant l’essai : le **RGPD** et la **maîtrise de l’IA** par l’équipe, demandée par le règlement européen.',
    ],
    introduction: [
      'Le dirigeant a vu passer trois démonstrations d’IA ce mois-ci. Son assistante utilise déjà ChatGPT pour ses e-mails, sans l’avoir dit. Et personne ne sait répondre à la question simple : par quoi commence-t-on ? Un **audit IA entreprise** sert à y répondre en quelques heures, avec des chiffres.',
      'Selon l’Insee, [18 % des entreprises de 10 salariés ou plus](https://www.insee.fr/fr/statistiques/9025878) utilisaient au moins une technologie d’IA en 2025, et 15 % de celles qui ont entre 10 et 49 salariés. Parmi les entreprises qui n’en utilisent aucune, 71 % répondent qu’elles n’en voient pas l’utilité. Parfois, elles ont raison. Un bon audit doit pouvoir conclure « pas ici ».',
      'Ce guide s’adresse aux dirigeants de PME et aux consultants qui les accompagnent. Vous y trouverez la grille de notation, un exemple rempli, les prix et les aides vérifiés le 23 décembre 2026.',
    ],
    sections: [
      {
        titre: 'Que contient un audit IA entreprise ?',
        paragraphes: ['Un audit IA répond à trois questions, dans cet ordre :'],
        numerotee: true,
        liste: [
          '**Où part le temps ?** Les tâches répétées chaque semaine, avec leur durée et la personne qui les fait.',
          '**Où l’IA peut-elle aider ?** Une note pour chaque tâche, avec la raison.',
          '**Que teste-t-on en premier ?** Deux ou trois essais, un responsable, une date de fin et un chiffre à atteindre.',
        ],
        apres: [
          'Il ne remplace pas un état des lieux plus large. Si les devis sont encore sur papier, l’IA n’aura rien à lire : commencez par un [audit digital de PME](/blog/audit-digital-pme), qui regarde aussi les outils, les ressaisies et les appels manqués.',
        ],
        sousSections: [
          {
            titre: 'Audit IA ou diagnostic IA ?',
            paragraphes: [
              'Les deux expressions désignent souvent la même mission. « Diagnostic IA entreprise » est plutôt employé pour les formats courts ou publics, « audit IA » pour une mission payante avec entretiens et rapport. Regardez les livrables écrits sur le devis, pas le nom.',
            ],
          },
        ],
      },
      {
        titre: 'Comment faire un audit IA en 5 étapes ?',
        paragraphes: [
          'Pour une entreprise de 5 à 50 personnes, prévoyez deux entretiens d’une heure et une demi-journée d’analyse. C’est un ordre de grandeur, à ajuster selon le nombre de métiers.',
        ],
        sousSections: [
          {
            titre: 'Demander d’abord ce que l’équipe utilise déjà',
            paragraphes: [
              'Posez la question sans menace : « Quels outils d’IA avez-vous ouverts ce mois-ci, et pour quoi faire ? » Les réponses montrent les vrais besoins. Elles montrent aussi les risques, par exemple un fichier clients collé dans un compte gratuit.',
            ],
          },
          {
            titre: 'Lister 10 tâches répétées',
            paragraphes: [
              'Faites raconter la semaine dernière, jour par jour. Notez pour chaque tâche la durée, la fréquence et le document de départ : un e-mail, une photo, un tableau, un appel. Dix lignes suffisent.',
            ],
          },
          {
            titre: 'Noter chaque tâche sur 12',
            paragraphes: [
              'Appliquez la grille ci-dessous avec la personne qui fait le travail. Le dirigeant sous-estime souvent les corrections à faire après coup ; la personne concernée les connaît.',
            ],
          },
          {
            titre: 'Chiffrer les 3 meilleures',
            paragraphes: [
              'La formule : **heures par semaine × coût horaire × 45 semaines**, puis une part de temps gagné prudente. Retirez ensuite le prix des abonnements et le temps de relecture. Un gain qui disparaît avec 20 minutes de relecture par jour n’en est pas un.',
            ],
          },
          {
            titre: 'Tester 30 jours, puis décider',
            paragraphes: [
              'Une tâche, une ou deux personnes, une mesure avant et une mesure après. Au bout de 30 jours, trois issues : on garde, on corrige, on arrête. Écrivez la règle d’arrêt avant de commencer, sinon l’essai dure un an.',
            ],
          },
        ],
        appelApres: true,
      },
      {
        titre: 'La grille de notation à copier',
        paragraphes: ['Donnez de 1 à 3 points par critère. Le total va de 4 à 12.'],
        tableau: {
          colonnes: ['Critère', '1 point', '2 points', '3 points'],
          lignes: [
            ['Fréquence', 'Quelques fois par an', 'Chaque mois', 'Chaque semaine ou plus'],
            [
              'Travail sur du texte',
              'Geste, visite, négociation',
              'Texte et calculs mêlés',
              'Lire, résumer, rédiger, classer',
            ],
            [
              'Données disponibles',
              'Dans la tête de quelqu’un',
              'Éparpillées (papier, e-mails)',
              'Au même endroit, lisibles',
            ],
            [
              'Risque si l’IA se trompe',
              'Argent, sécurité ou droits d’une personne',
              'Client mécontent, rattrapable',
              'Erreur vue et corrigée à la relecture',
            ],
          ],
        },
        apres: [
          '**10 à 12 : à tester.** **7 à 9 : à préparer**, souvent parce que les données sont dispersées. **6 ou moins : à laisser de côté.** Une tâche qui obtient 1 point au dernier critère ne part jamais sans relecture humaine, quel que soit son total.',
        ],
      },
      {
        titre: 'Exemple d’audit IA dans une menuiserie de 12 personnes',
        paragraphes: [
          '**Cas fictif**, construit pour montrer la méthode. L’entreprise fabrique et pose des fenêtres. Le conducteur de travaux écrit ses comptes rendus le soir, et l’assistante répond aux demandes de devis entre deux appels.',
        ],
        tableau: {
          colonnes: ['Tâche', 'Fréquence', 'Texte', 'Données', 'Risque', 'Total', 'Décision'],
          lignes: [
            ['Comptes rendus de chantier', '3', '3', '2', '3', '11', 'À tester'],
            ['Premier jet des réponses aux demandes de devis', '3', '3', '3', '2', '11', 'À tester'],
            ['Résumé des appels d’offres', '2', '3', '3', '2', '10', 'À tester'],
            ['Chiffrage automatique des devis', '3', '1', '1', '1', '6', 'À laisser'],
            ['Tri des candidatures', '1', '2', '2', '1', '6', 'À laisser'],
          ],
        },
        apres: [
          'Le chiffrage paraissait pourtant être la meilleure idée au départ. Les prix de pose sont dans la tête du patron, et une erreur coûte un chantier. Quant au tri des candidatures, le recrutement figure parmi les usages que le règlement européen classe en principe « à haut risque ».',
        ],
        sousSections: [
          {
            titre: 'Le calcul du gain',
            tableau: {
              colonnes: ['Tâche retenue', 'Heures par semaine', 'Coût sur 45 semaines (35 €/h)', 'Si l’IA fait gagner la moitié'],
              lignes: [
                ['Comptes rendus', '4 h', '6 300 €', '3 150 €'],
                ['Réponses aux demandes', '3 h', '4 725 €', '2 362 €'],
                ['Appels d’offres', '2 h', '3 150 €', '1 575 €'],
                ['Total', '9 h', '14 175 €', 'Environ 7 090 €'],
              ],
            },
            apres: [
              'Avec 5 abonnements à 25 € par mois, soit 1 500 € par an, il reste environ 5 600 €. La moitié du temps gagnée est une hypothèse de travail : l’essai de 30 jours sert justement à la vérifier.',
            ],
          },
        ],
      },
      {
        titre: 'Combien coûte un audit IA pour une PME ?',
        paragraphes: [
          'Voici les repères publics relevés le 23 décembre 2026. Les tarifs privés viennent des sites de prestataires français et varient beaucoup selon le nombre d’entretiens.',
        ],
        tableau: {
          colonnes: ['Format', 'Contenu', 'Prix'],
          lignes: [
            ['Autodiag IA (Bpifrance)', '32 questions en ligne, 15 minutes', 'Gratuit'],
            [
              'Audit privé d’une journée',
              'Entretiens, idées classées, feuille de route',
              'À partir d’environ 1 300 € HT',
            ],
            [
              'Diag Data IA (Bpifrance)',
              '8 jours d’expert sur 3 mois maximum',
              '10 000 € HT, soit 6 000 € HT après subvention',
            ],
            [
              'Audit complet, ETI ou grand groupe',
              'Plusieurs sites, plusieurs métiers',
              '15 000 à 40 000 € selon un prestataire',
            ],
          ],
        },
        sousSections: [
          {
            titre: 'Quelles aides pour un diagnostic IA en 2026 ?',
            paragraphes: [
              'Le [Diag Data IA de Bpifrance](https://diag.bpifrance.fr/diag-data-ia) est subventionné à 40 % dans le cadre de France 2030. Il vise les entreprises françaises de 10 à 2 000 salariés, avec plus d’un million d’euros de chiffre d’affaires. L’expert est choisi et agréé par Bpifrance.',
              'En dessous de 10 salariés, commencez par l’[Autodiag IA présenté par France Num](https://www.francenum.gouv.fr/guides-et-conseils/strategie-numerique/diagnostic-numerique/autodiag-ia-evaluez-la-capacite-de). Il demande un compte gratuit chez Bpifrance et affiche le résultat tout de suite. Vos tâches n’y sont pas chiffrées : la grille plus haut complète bien ce premier résultat.',
            ],
          },
        ],
      },
      {
        titre: 'Que vérifier côté RGPD et règlement européen ?',
        liste: [
          '**Les données envoyées** : pas de fichier clients, de fiche de paie ni de donnée de santé dans un outil dont vous n’avez pas lu les conditions.',
          '**L’entraînement** : cherchez dans les réglages si vos textes servent à entraîner l’IA, et désactivez l’option si elle existe.',
          '**La relecture** : un nom, une personne, avant tout envoi à un client.',
          '**La formation** : l’article 4 du [règlement européen sur l’IA, modifié en juillet 2026](https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=OJ:L_202601744), demande aux entreprises qui utilisent l’IA de prendre des mesures pour développer la maîtrise de ces outils par leur personnel.',
        ],
        apres: [
          'Une page suffit pour commencer : outils autorisés, données interdites, personne à prévenir. France Num résume les [règles juridiques à respecter pour utiliser l’IA](https://www.francenum.gouv.fr/guides-et-conseils/intelligence-artificielle/regles-juridiques-ia-commercants-artisans) dans une petite entreprise. Pour un cas sensible, demandez l’avis d’un juriste.',
        ],
      },
      {
        titre: 'Que doit contenir le rapport ?',
        liste: [
          'Une page de synthèse que le dirigeant peut lire debout.',
          'La liste des tâches avec leur note et la raison de la note.',
          'Les idées **refusées**, avec l’explication. C’est la partie qui évite les achats inutiles.',
          'Trois essais au maximum : outil, coût mensuel, responsable, date de fin, chiffre à atteindre.',
          'Les règles d’usage pour l’équipe, sur une page.',
        ],
        apres: [
          'Méfiez-vous d’un rapport qui recommande dix outils et n’en écarte aucun. Pour voir une présentation claire, avec problèmes, gains estimés et plan d’action, ouvrez cet [exemple de rapport](/exemple).',
          'Vous êtes consultant ? Vizion Scan part de la transcription de votre entretien et prépare le rapport de diagnostic digital, avec les gains calculés à partir du taux horaire. Vous relisez, corrigez et validez avant l’envoi. Si vous êtes dirigeant et préférez confier le travail, voyez l’[accompagnement pour les PME](/accompagnement).',
        ],
      },
    ],
    faq: [
      {
        q: 'Combien coûte un audit IA en entreprise ?',
        r: 'L’Autodiag IA de Bpifrance est gratuit. Une journée d’audit privé démarre autour de 1 300 € HT d’après les tarifs affichés en décembre 2026. Le Diag Data IA de Bpifrance coûte 10 000 € HT, dont 40 % pris en charge : il reste 6 000 € HT à payer pour une entreprise éligible.',
      },
      {
        q: 'Existe-t-il un diagnostic IA gratuit ?',
        r: 'Oui. L’Autodiag IA, proposé par Bpifrance et présenté par France Num, pose 32 questions et prend environ 15 minutes. Il faut créer un compte gratuit. Le résultat situe votre entreprise par rapport aux autres répondants, sans entretien ni calcul du temps perdu sur vos propres tâches.',
      },
      {
        q: 'Combien de temps dure un audit IA ?',
        r: 'Pour une petite entreprise, comptez deux entretiens d’une heure et environ une demi-journée d’analyse. Le Diag Data IA est plus long : 8 jours d’expert, répartis sur 3 mois au maximum. Ajoutez ensuite 30 jours d’essai avant de décider si un outil reste ou non.',
      },
      {
        q: 'Un audit IA est-il obligatoire ?',
        r: 'Aucun texte n’impose un « audit IA » à toutes les PME. En revanche, le RGPD s’applique dès que l’outil traite des données personnelles, et le règlement européen sur l’IA demande des mesures pour former les personnes qui l’utilisent. L’audit aide à faire cette liste, sans remplacer un avis juridique.',
      },
      {
        q: 'Quelle différence entre un audit IA et un audit digital ?',
        r: 'L’audit digital regarde toute l’organisation : outils, ressaisies, devis, factures, appels manqués. De son côté, l’audit IA se limite aux tâches qu’une intelligence artificielle peut accélérer. Si vos informations sont encore sur papier ou dispersées dans des e-mails, commencez par l’audit digital, puis revenez à l’IA.',
      },
    ],
    appelMilieu: {
      texte: 'Vous réalisez des diagnostics pour des PME ? Vizion Scan transforme votre entretien en rapport chiffré à votre marque.',
      bouton: 'Tester Vizion Scan gratuitement',
      lien: '/signup',
    },
    appel: {
      titre: 'Passez de l’entretien au rapport chiffré',
      texte: 'Collez votre entretien, relisez, envoyez le rapport à votre marque. 3 analyses offertes, sans carte bancaire.',
      bouton: 'Essayer Vizion Scan gratuitement',
      lien: '/signup',
    },
  },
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
          'Vous êtes dirigeant et voulez un audit rapide ? Découvrez notre [audit digital pour dirigeants de PME en 48 h ouvrées](/accompagnement).',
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
          'Pour savoir quelles tâches de l’entreprise confier à l’IA, voyez notre [méthode d’audit IA en entreprise](/blog/audit-ia-entreprise). Ici, on parle de l’audit lui-même.',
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
