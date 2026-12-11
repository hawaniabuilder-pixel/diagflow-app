// robots.txt : dit à Google ce qu'il peut lire. Les espaces privés (comptes, rapports clients, liens secrets) sont exclus.
import type { MetadataRoute } from 'next'
import { SITE_URL } from './lib/seo'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/dashboard', '/diagnostic', '/rapport/', '/questionnaire/', '/invitation/', '/settings', '/reset-password', '/forgot-password'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
