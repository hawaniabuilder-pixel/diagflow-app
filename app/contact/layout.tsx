import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Une question sur Vizion Scan, le diagnostic digital des PME ou l’accompagnement des dirigeants ? Écrivez-nous à contact@vizionscan.com.',
  alternates: { canonical: '/contact' },
}

export default function LayoutContact({ children }: { children: React.ReactNode }) {
  return children
}
