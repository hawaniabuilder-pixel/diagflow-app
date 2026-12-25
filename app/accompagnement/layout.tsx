import type { Metadata } from 'next'

// La page est « interactive » (use client) : son titre Google se règle ici.
export const metadata: Metadata = {
  title: 'Audit digital PME et accompagnement du dirigeant',
  description:
    'Audit Flash pour dirigeants de PME sous 48 h ouvrées après entretien, puis coaching mensuel, kickoff 90 jours ou transformation complète : un plan d’action digital chiffré, avec un suivi.',
  alternates: { canonical: '/accompagnement' },
}

export default function LayoutAccompagnement({ children }: { children: React.ReactNode }) {
  return children
}
