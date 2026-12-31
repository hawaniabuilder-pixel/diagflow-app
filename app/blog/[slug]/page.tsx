// Page PUBLIQUE : un article du blog (contenu dans app/lib/articles.ts).
// Pour le référencement : titre et description propres à l'article, adresse canonique,
// définition courte (position 0), sommaire, intertitres H2/H3, appel à l'action au milieu et à la fin,
// données structurées Article + FAQ + fil d'Ariane.
import type { Metadata } from 'next'
import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'
import { notFound } from 'next/navigation'
import PiedDePageLegal from '../../components/PiedDePageLegal'
import { ARTICLES, articleParSlug, dateFr, texteBrut, type Bloc } from '../../lib/articles'
import { IMAGE_PARTAGE, SITE_URL } from '../../lib/seo'

export const dynamicParams = false

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const a = articleParSlug(slug)
  if (!a) return {}
  return {
    title: { absolute: a.titreSeo },
    description: a.description,
    alternates: { canonical: `/blog/${a.slug}` },
    authors: [{ name: a.auteur }],
    openGraph: {
      type: 'article',
      title: a.titre,
      description: a.description,
      url: `/blog/${a.slug}`,
      publishedTime: a.date,
      modifiedTime: a.dateMaj ?? a.date,
      locale: 'fr_FR',
      siteName: 'Vizion Scan',
      images: [IMAGE_PARTAGE],
    },
  }
}

// Identifiant d'ancre pour le sommaire : « Étape 1 : préparer… » → « etape-1-preparer… »
const ancre = (t: string) =>
  t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)

// Mise en forme légère : **gras** et [texte](lien). Lien externe → nouvel onglet ; lien interne → Link.
function Riche({ t }: { t: string }) {
  const morceaux: ReactNode[] = []
  const re = /\*\*(.+?)\*\*|\[(.+?)\]\((.+?)\)/g
  let dernier = 0
  let m: RegExpExecArray | null
  let i = 0
  while ((m = re.exec(t))) {
    if (m.index > dernier) morceaux.push(t.slice(dernier, m.index))
    if (m[1]) morceaux.push(<strong key={i++} className="font-semibold text-white">{m[1]}</strong>)
    else if (m[3].startsWith('http'))
      morceaux.push(<a key={i++} href={m[3]} target="_blank" rel="noopener" className="text-blue-300 underline hover:text-white">{m[2]}</a>)
    else morceaux.push(<Link key={i++} href={m[3]} className="text-blue-300 underline hover:text-white">{m[2]}</Link>)
    dernier = re.lastIndex
  }
  if (dernier < t.length) morceaux.push(t.slice(dernier))
  return <>{morceaux.map((x, k) => <Fragment key={k}>{x}</Fragment>)}</>
}

function Contenu({ b }: { b: Bloc }) {
  return (
    <>
      {b.paragraphes?.map((p, i) => <p key={i} className="mt-4 leading-relaxed text-gray-300"><Riche t={p} /></p>)}
      {b.liste && (b.numerotee ? (
        <ol className="mt-4 list-decimal space-y-2 pl-6 text-gray-300">{b.liste.map((l) => <li key={l}><Riche t={l} /></li>)}</ol>
      ) : (
        <ul className="mt-4 list-disc space-y-2 pl-6 text-gray-300">{b.liste.map((l) => <li key={l}><Riche t={l} /></li>)}</ul>
      ))}
      {b.tableau && (
        <div className="mt-5 overflow-x-auto rounded-xl border border-gray-700">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-gray-800 text-gray-200">
              <tr>{b.tableau.colonnes.map((c) => <th key={c} scope="col" className="px-4 py-3 font-semibold">{c}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-gray-800 text-gray-300">
              {b.tableau.lignes.map((l, r) => (
                <tr key={r}>{l.map((c, i) => (i === 0 ? <th key={i} scope="row" className="px-4 py-3 font-medium text-gray-200">{c}</th> : <td key={i} className="px-4 py-3">{c}</td>))}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {b.apres?.map((p, i) => <p key={i} className="mt-4 leading-relaxed text-gray-300"><Riche t={p} /></p>)}
    </>
  )
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const a = articleParSlug(slug)
  if (!a) notFound()

  const url = `${SITE_URL}/blog/${a.slug}`
  const jsonld = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: a.titre,
      description: a.description,
      datePublished: a.date,
      dateModified: a.dateMaj ?? a.date,
      inLanguage: 'fr-FR',
      mainEntityOfPage: url,
      url,
      keywords: [a.motCle, ...a.motsClesSecondaires].join(', '),
      author: { '@type': 'Person', name: a.auteur.split(',')[0], jobTitle: 'Fondateur de Vizion Scan' },
      publisher: { '@type': 'Organization', name: 'Vizion Scan', url: SITE_URL, logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon.svg` } },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: a.faq.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: texteBrut(x.r) } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
        { '@type': 'ListItem', position: 3, name: a.titre, item: url },
      ],
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonld).replace(/</g, '\\u003c') }} />
      <header className="container mx-auto px-6 py-6">
        <nav className="flex flex-wrap items-center justify-between gap-4" aria-label="Navigation principale">
          <Link href="/" className="text-2xl font-bold text-blue-400">Vizion Scan</Link>
          <div className="flex items-center gap-4 sm:gap-6">
            <Link href="/blog" className="text-gray-300 transition hover:text-white">Blog</Link>
            <Link href="/signup" className="rounded-lg bg-orange-500 px-4 py-2 font-semibold transition hover:bg-orange-600">S’inscrire</Link>
          </div>
        </nav>
      </header>

      <main className="container mx-auto max-w-3xl px-6 py-10">
        <nav aria-label="Fil d’Ariane" className="text-sm text-gray-400">
          <Link href="/" className="hover:text-white">Accueil</Link> <span aria-hidden>›</span>{' '}
          <Link href="/blog" className="hover:text-white">Blog</Link> <span aria-hidden>›</span>{' '}
          <span className="text-gray-300">{a.motCle}</span>
        </nav>

        <article>
          <h1 className="mt-6 text-3xl font-bold leading-tight sm:text-4xl">{a.titre}</h1>
          <p className="mt-4 text-sm text-gray-400">
            Par {a.auteur} · Publié le <time dateTime={a.date}>{dateFr(a.date)}</time>
            {a.dateMaj && <> · Mis à jour le <time dateTime={a.dateMaj}>{dateFr(a.dateMaj)}</time></>} · {a.lecture} min de lecture
          </p>

          {/* Définition courte : la réponse que Google peut afficher en position 0 */}
          <p className="mt-8 border-l-4 border-orange-500 pl-4 text-lg leading-relaxed text-gray-100">{a.definition}</p>

          <aside className="mt-8 rounded-xl border border-blue-800 bg-blue-950/40 p-6" aria-label="En bref">
            <p className="font-bold text-blue-200">En bref</p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-gray-200">{a.enBref.map((l) => <li key={l}><Riche t={l} /></li>)}</ul>
          </aside>

          {a.introduction.map((p, i) => <p key={i} className="mt-6 text-lg leading-relaxed text-gray-300"><Riche t={p} /></p>)}

          <nav aria-label="Sommaire" className="mt-8 rounded-xl border border-gray-700 bg-gray-800 p-6">
            <p className="font-bold">Sommaire</p>
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-gray-300">
              {a.sections.map((s) => <li key={s.titre}><a href={`#${ancre(s.titre)}`} className="hover:text-white">{s.titre}</a></li>)}
              <li><a href="#faq" className="hover:text-white">Questions fréquentes</a></li>
            </ol>
          </nav>

          {a.sections.map((s) => (
            <Fragment key={s.titre}>
              <section className="mt-12" aria-labelledby={ancre(s.titre)}>
                <h2 id={ancre(s.titre)} className="scroll-mt-8 text-2xl font-bold text-white">{s.titre}</h2>
                <Contenu b={s} />
                {s.sousSections?.map((ss) => (
                  <div key={ss.titre} className="mt-8">
                    <h3 id={ancre(ss.titre)} className="scroll-mt-8 text-xl font-semibold text-white">{ss.titre}</h3>
                    <Contenu b={ss} />
                  </div>
                ))}
              </section>
              {s.appelApres && (
                <div className="mt-10 flex flex-col items-center gap-4 rounded-xl border border-orange-500/40 bg-orange-500/10 p-6 text-center sm:flex-row sm:text-left">
                  <p className="flex-1 text-gray-200">{a.appelMilieu.texte}</p>
                  <Link href={a.appelMilieu.lien} className="whitespace-nowrap rounded-lg bg-orange-500 px-5 py-3 font-semibold transition hover:bg-orange-600">
                    {a.appelMilieu.bouton}
                  </Link>
                </div>
              )}
            </Fragment>
          ))}

          <section className="mt-12" aria-labelledby="faq">
            <h2 id="faq" className="scroll-mt-8 text-2xl font-bold">Questions fréquentes</h2>
            <div className="mt-5 space-y-5">
              {a.faq.map((x) => (
                <div key={x.q}>
                  <h3 className="text-lg font-semibold text-white">{x.q}</h3>
                  <p className="mt-2 leading-relaxed text-gray-300"><Riche t={x.r} /></p>
                </div>
              ))}
            </div>
          </section>
        </article>

        <div className="mt-14 rounded-xl border border-orange-500/50 bg-orange-500/10 p-8 text-center">
          <p className="text-2xl font-bold">{a.appel.titre}</p>
          <p className="mx-auto mt-3 max-w-xl text-gray-300">{a.appel.texte}</p>
          <Link href={a.appel.lien} className="mt-6 inline-block rounded-lg bg-orange-500 px-8 py-4 font-semibold transition hover:bg-orange-600">
            {a.appel.bouton}
          </Link>
          <p className="mt-3 text-sm text-gray-400"><Link href="/exemple" className="underline hover:text-white">Voir un exemple de rapport</Link></p>
        </div>
      </main>

      <div className="container mx-auto px-6">
        <PiedDePageLegal />
      </div>
    </div>
  )
}
