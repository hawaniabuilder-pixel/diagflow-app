// Image affichée quand on partage le lien du test (LinkedIn, Facebook, WhatsApp).
import { ImageResponse } from 'next/og'

export const alt = 'Facture électronique : êtes-vous prêt ? Test gratuit et sans inscription, par Vizion Scan'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: '#111827', color: '#ffffff' }}>
        <div style={{ display: 'flex', fontSize: 38, fontWeight: 700, color: '#60a5fa' }}>Vizion Scan</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 92, fontWeight: 700, lineHeight: 1.1 }}>Facture électronique :</div>
          <div style={{ display: 'flex', fontSize: 92, fontWeight: 700, lineHeight: 1.1, color: '#fb923c' }}>êtes-vous prêt ?</div>
          <div style={{ display: 'flex', marginTop: 32, fontSize: 36, color: '#d1d5db' }}>Voyez en quelques questions ce qu’il vous reste à faire.</div>
        </div>
        <div style={{ display: 'flex' }}>
          <div style={{ display: 'flex', padding: '18px 34px', borderRadius: 14, background: '#f97316', color: '#111827', fontSize: 36, fontWeight: 700 }}>Test gratuit, sans inscription</div>
        </div>
      </div>
    ),
    size,
  )
}
