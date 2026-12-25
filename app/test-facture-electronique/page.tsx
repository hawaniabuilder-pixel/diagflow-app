// Page PUBLIQUE et gratuite : un dirigeant de petite entreprise vérifie s'il est prêt pour la facture électronique.
// Les questions et les règles sont dans app/lib/test-facture.ts.
import type { Metadata } from 'next'
import Link from 'next/link'
import PiedDePageLegal from '../components/PiedDePageLegal'
import TestFacture from '../components/TestFacture'
import { ENTREPRISE } from '../lib/entreprise'
import { SITE_URL } from '../lib/seo'
import { DATE_VERIFICATION, SOURCES } from '../lib/test-facture'

const TITRE = 'Test facture électronique gratuit : êtes-vous prêt ?'
const DESCRIPTION = 'Micro-entreprise, TPE ou PME : répondez à quelques questions et voyez ce qu’il vous reste à faire pour la facture électronique. Gratuit, sans inscription.'

export const metadata: Metadata = {
  title: TITRE,
  description: DESCRIPTION,
  alternates: { canonical: '/test-facture-electronique' },
  openGraph: { type: 'website', locale: 'fr_FR', siteName: 'Vizion Scan', title: TITRE, description: DESCRIPTION, url: `${SITE_URL}/test-facture-electronique` },
}

const FAQ = [
  { q: 'Un PDF envoyé par e-mail est-il une facture électronique ?', r: 'Non. C’est une facture dématérialisée, mais pas une facture électronique au sens de la réforme. Une facture électronique contient des données que les logiciels savent lire, dans un format reconnu (Factur-X, UBL ou CII), et passe par une plateforme agréée.' },
  { q: 'Je suis micro-entrepreneur sans TVA : suis-je concerné ?', r: 'Oui. Les entreprises en franchise de TVA sont aussi concernées. Elles doivent pouvoir recevoir des factures électroniques depuis le 1er septembre 2026, et devront en envoyer à leurs clients professionnels à partir du 1er septembre 2027.' },
  { q: 'Je travaille seulement avec des particuliers : que dois-je faire ?', r: 'Vous n’avez pas à envoyer de facture électronique à un particulier. En revanche, vous devez pouvoir recevoir celles de vos fournisseurs, et certaines données de vente devront être transmises à l’administration à partir du 1er septembre 2027 pour les petites entreprises.' },
  { q: 'Comment choisir une plateforme agréée ?', r: 'Demandez d’abord à votre comptable et à l’éditeur de votre logiciel s’ils en proposent une. Vérifiez ensuite qu’elle figure sur la liste officielle, puis comparez le prix, l’envoi, la réception et la transmission des données de vente.' },
]

const DONNEES = [
  { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Test facture électronique', url: `${SITE_URL}/test-facture-electronique`, applicationCategory: 'BusinessApplication', operatingSystem: 'Web', inLanguage: 'fr-FR', description: DESCRIPTION, offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' }, publisher: { '@type': 'Organization', name: ENTREPRISE.nomCommercial, url: SITE_URL } },
  { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.r } })) },
]

export default function TestFactureElectroniquePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(DONNEES).replace(/</g, '\\u003c') }} />
      <header className="container mx-auto px-6 py-6">
        <nav className="flex flex-wrap items-center justify-between gap-4" aria-label="Navigation principale">
          <Link href="/" className="text-2xl font-bold text-blue-400">Vizion Scan</Link>
          <div className="flex items-center gap-4 sm:gap-6">
            <Link href="/exemple" className="text-gray-300 transition hover:text-white">Exemple de diagnostic</Link>
            <Link href="/blog" className="text-gray-300 transition hover:text-white">Blog</Link>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-3xl px-6 pb-16 pt-6">
        <h1 className="text-4xl font-bold sm:text-5xl">Facture électronique : <span className="whitespace-nowrap">êtes-vous prêt ?</span></h1>
        <p className="mt-4 text-lg text-gray-300">
          Répondez à quelques questions simples. Vous saurez ce qui est déjà en ordre et ce qu’il vous reste à faire. C’est gratuit, sans inscription, et vos réponses restent sur votre appareil.
        </p>

        <section aria-label="Le test" className="mt-8 rounded-xl border border-gray-700 bg-gray-800 p-6 sm:p-8">
          <TestFacture email={ENTREPRISE.email} />
        </section>
        <p className="mt-3 text-sm text-gray-400">
          Règles vérifiées le {DATE_VERIFICATION}. Ce test donne des repères et ne remplace pas l’avis d’un expert-comptable.
        </p>

        <section className="mt-16">
          <h2 className="text-3xl font-bold">Les deux dates à retenir</h2>
          <dl className="mt-6 space-y-6">
            <div>
              <dt className="text-xl font-semibold text-orange-300">1er septembre 2026 : recevoir</dt>
              <dd className="mt-1 text-gray-300">Toutes les entreprises concernées doivent pouvoir recevoir des factures électroniques. Les plus grandes doivent aussi en envoyer.</dd>
            </div>
            <div>
              <dt className="text-xl font-semibold text-blue-300">1er septembre 2027 : envoyer</dt>
              <dd className="mt-1 text-gray-300">Les petites et moyennes entreprises et les micro-entreprises doivent à leur tour envoyer des factures électroniques à leurs clients professionnels.</dd>
            </div>
          </dl>
        </section>

        <section className="mt-16">
          <h2 className="text-3xl font-bold">Questions fréquentes</h2>
          <div className="mt-6 divide-y divide-gray-700 border-y border-gray-700">
            {FAQ.map((x) => (
              <details key={x.q} className="group py-4">
                <summary className="cursor-pointer list-none font-semibold"><span className="mr-2 inline-block transition group-open:rotate-90" aria-hidden>›</span>{x.q}</summary>
                <p className="mt-3 text-gray-300">{x.r}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-3xl font-bold">Et le reste de votre organisation ?</h2>
          <p className="mt-4 text-gray-300">
            La facture n’est souvent qu’une partie du temps perdu : commandes recopiées, plannings par messages, relances oubliées. Un diagnostic numérique montre par où commencer.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/exemple?format=express" className="rounded-lg bg-orange-500 px-6 py-3 font-semibold transition hover:bg-orange-600">Voir un exemple de diagnostic</Link>
            <Link href="/accompagnement" className="rounded-lg border border-gray-600 px-6 py-3 font-semibold transition hover:border-gray-400">Faire diagnostiquer mon entreprise</Link>
          </div>
          <p className="mt-4 text-gray-400">
            Vous êtes consultant ou expert-comptable ? <Link href="/" className="text-blue-300 underline underline-offset-4 hover:text-white">Créez ces diagnostics pour vos clients</Link>.
          </p>
        </section>

        <section className="mt-16 text-sm text-gray-400">
          <h2 className="text-lg font-semibold text-gray-200">Sources</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5">
            {SOURCES.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-white">{s.nom}</a></li>)}
          </ul>
        </section>
      </main>
      <div className="container mx-auto px-6"><PiedDePageLegal /></div>
    </div>
  )
}
