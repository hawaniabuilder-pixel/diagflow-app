// sitemap.xml : la liste des pages publiques à présenter à Google (les articles du blog s'ajoutent tout seuls).
import type { MetadataRoute } from 'next'
import { SITE_URL } from './lib/seo'
import { ARTICLES } from './lib/articles'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/exemple`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/test-facture-electronique`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/accompagnement`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/blog`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/contact`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${SITE_URL}/signup`, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${SITE_URL}/mentions-legales`, changeFrequency: 'yearly', priority: 0.1 },
    { url: `${SITE_URL}/cgv`, changeFrequency: 'yearly', priority: 0.1 },
    { url: `${SITE_URL}/confidentialite`, changeFrequency: 'yearly', priority: 0.1 },
  ]
  const articles: MetadataRoute.Sitemap = ARTICLES.map((a) => ({
    url: `${SITE_URL}/blog/${a.slug}`,
    lastModified: new Date(a.dateMaj ?? a.date),
    changeFrequency: 'monthly',
    priority: 0.7,
  }))
  return [...pages, ...articles]
}
