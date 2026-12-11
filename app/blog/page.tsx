// Page PUBLIQUE : la liste des articles du blog (les articles se remplissent dans app/lib/articles.ts).
import type { Metadata } from 'next'
import Link from 'next/link'
import PiedDePageLegal from '../components/PiedDePageLegal'
import { ARTICLES, dateFr } from '../lib/articles'

export const metadata: Metadata = {
  title: 'Blog : diagnostic digital et transformation numérique des PME',
  description:
    'Méthodes et conseils pour les consultants qui accompagnent des PME : diagnostic digital, audit numérique, plan d’action et outils adaptés aux entreprises françaises.',
  alternates: { canonical: '/blog' },
}

export default function BlogPage() {
  const articles = [...ARTICLES].sort((a, b) => b.date.localeCompare(a.date))
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white">
      <header className="container mx-auto px-6 py-6">
        <nav className="flex flex-wrap items-center justify-between gap-4" aria-label="Navigation principale">
          <Link href="/" className="text-2xl font-bold text-blue-400">Vizion Scan</Link>
          <div className="flex items-center gap-4 sm:gap-6">
            <Link href="/#tarifs" className="text-gray-300 transition hover:text-white">Tarifs</Link>
            <Link href="/login" className="text-gray-300 transition hover:text-white">Connexion</Link>
            <Link href="/signup" className="rounded-lg bg-orange-500 px-4 py-2 font-semibold transition hover:bg-orange-600">S’inscrire</Link>
          </div>
        </nav>
      </header>

      <main className="container mx-auto max-w-4xl px-6 py-12">
        <h1 className="text-4xl font-bold">Blog Vizion Scan</h1>
        <p className="mt-4 max-w-2xl text-lg text-gray-400">
          Diagnostic digital, audit numérique et transformation des PME : des méthodes concrètes pour les consultants, experts-comptables et coachs.
        </p>

        <div className="mt-10 space-y-6">
          {articles.map((a) => (
            <article key={a.slug} className="rounded-xl border border-gray-700 bg-gray-800 p-6 transition hover:border-blue-500">
              <p className="text-sm text-gray-400">
                <time dateTime={a.date}>{dateFr(a.date)}</time> · {a.lecture} min de lecture
              </p>
              <h2 className="mt-2 text-2xl font-bold">
                <Link href={`/blog/${a.slug}`} className="hover:text-blue-300">{a.titre}</Link>
              </h2>
              <p className="mt-3 text-gray-300">{a.description}</p>
              <Link href={`/blog/${a.slug}`} className="mt-4 inline-block font-semibold text-orange-400 hover:text-orange-300">
                Lire l’article →
              </Link>
            </article>
          ))}
        </div>
      </main>

      <div className="container mx-auto px-6">
        <PiedDePageLegal />
      </div>
    </div>
  )
}
