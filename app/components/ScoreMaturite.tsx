// Score de maturité Vizion + radar à 5 branches (SVG pur : s'affiche aussi à l'impression et dans le PDF).
// Le calcul est dans app/lib/score-maturite.ts (fait par le code, pas par l'IA).
import type { DiagnosticIA } from '../lib/diagnostic-schema'
import { calculerScoreMaturite, type ScorePilier } from '../lib/score-maturite'

const TAILLE = 320
const CENTRE = TAILLE / 2
const RAYON = 105

function point(i: number, n: number, valeur: number) {
  const angle = -Math.PI / 2 + (2 * Math.PI * i) / n
  const r = (RAYON * valeur) / 100
  return { x: CENTRE + r * Math.cos(angle), y: CENTRE + r * Math.sin(angle), angle }
}

const polygone = (piliers: ScorePilier[], cle: 'actuel' | 'apres') =>
  piliers.map((p, i) => { const { x, y } = point(i, piliers.length, p[cle]); return `${x.toFixed(1)},${y.toFixed(1)}` }).join(' ')

function Radar({ piliers }: { piliers: ScorePilier[] }) {
  const n = piliers.length
  return (
    <svg viewBox={`-70 -10 ${TAILLE + 140} ${TAILLE + 20}`} className="mx-auto w-full max-w-[420px]" role="img"
      aria-label={`Radar de maturité : ${piliers.map((p) => `${p.libelle} ${p.actuel} sur 100, ${p.apres} après le plan`).join(' ; ')}`}>
      {/* Grille : 25, 50, 75, 100 */}
      {[25, 50, 75, 100].map((v) => (
        <polygon key={v} points={piliers.map((_, i) => { const { x, y } = point(i, n, v); return `${x},${y}` }).join(' ')}
          fill="none" stroke="#4b5563" strokeWidth={v === 100 ? 1.2 : 0.6} />
      ))}
      {piliers.map((_, i) => { const { x, y } = point(i, n, 100); return <line key={i} x1={CENTRE} y1={CENTRE} x2={x} y2={y} stroke="#4b5563" strokeWidth="0.6" /> })}
      {/* Après le plan (pointillés verts) puis aujourd'hui (orange) */}
      <polygon points={polygone(piliers, 'apres')} fill="rgba(34,197,94,0.12)" stroke="#22c55e" strokeWidth="2" strokeDasharray="5 4" />
      <polygon points={polygone(piliers, 'actuel')} fill="rgba(249,115,22,0.28)" stroke="#f97316" strokeWidth="2.2" />
      {piliers.map((p, i) => { const { x, y } = point(i, n, p.actuel); return <circle key={p.id} cx={x} cy={y} r="3.5" fill="#f97316" /> })}
      {/* Libellés */}
      {piliers.map((p, i) => {
        const { x, y, angle } = point(i, n, 122)
        const cos = Math.cos(angle)
        const ancre = Math.abs(cos) < 0.2 ? 'middle' : cos > 0 ? 'start' : 'end'
        return (
          <text key={p.id} x={x} y={y} textAnchor={ancre} dominantBaseline="middle" fontSize="12" fill="#e5e7eb">
            <tspan x={x} dy={angle < -Math.PI / 4 ? -4 : 0} fontWeight="600">{p.court}</tspan>
            <tspan x={x} dy="14" fill="#9ca3af">{p.actuel}{p.apres > p.actuel ? ` → ${p.apres}` : ''}</tspan>
          </text>
        )
      })}
    </svg>
  )
}

function couleurScore(s: number) {
  if (s >= 80) return 'text-green-400'
  if (s >= 60) return 'text-lime-300'
  if (s >= 40) return 'text-amber-300'
  return 'text-orange-400'
}

export default function ScoreMaturite({ d }: { d: DiagnosticIA }) {
  const s = calculerScoreMaturite(d)
  if (!d.points_friction?.length) return null
  const gain = s.apres - s.actuel
  const evalues = s.piliers.filter((p) => p.nbPoints > 0)
  const plusFaible = [...evalues].sort((a, b) => a.actuel - b.actuel)[0]

  return (
    <section className="break-inside-avoid rounded-xl border border-gray-700 bg-gray-800 p-6">
      <div className="grid items-center gap-6 md:grid-cols-[1fr_1.1fr]">
        <div>
          <h3 className="text-lg font-semibold">Votre score de maturité numérique</h3>
          <div className="mt-4 flex items-end gap-6">
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-400">Aujourd’hui</p>
              <p className={`text-5xl font-bold ${couleurScore(s.actuel)}`}>{s.actuel}<span className="text-xl text-gray-400">/100</span></p>
              <p className="text-sm text-gray-300">{s.niveau}</p>
            </div>
            {gain > 0 && (
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-400">Après le plan</p>
                <p className={`text-5xl font-bold ${couleurScore(s.apres)}`}>{s.apres}<span className="text-xl text-gray-400">/100</span></p>
                <p className="text-sm text-green-300">+{gain} points · {s.niveauApres}</p>
              </div>
            )}
          </div>
          <ul className="mt-5 space-y-2 text-sm">
            {s.piliers.map((p) => (
              <li key={p.id}>
                <div className="flex justify-between text-gray-300">
                  <span>{p.libelle}</span>
                  {p.nbPoints > 0
                    ? <span className="tabular-nums">{p.actuel}{p.apres > p.actuel && <span className="text-green-300"> → {p.apres}</span>}</span>
                    : <span className="text-gray-400">non évalué</span>}
                </div>
                <div className="relative mt-1 h-1.5 rounded-full bg-gray-700">
                  {p.nbPoints > 0 && <>
                    <div className="absolute inset-y-0 left-0 rounded-full bg-green-500/40" style={{ width: `${p.apres}%` }} />
                    <div className="absolute inset-y-0 left-0 rounded-full bg-orange-500" style={{ width: `${p.actuel}%` }} />
                  </>}
                </div>
              </li>
            ))}
          </ul>
          {plusFaible && plusFaible.nbPoints > 0 && (
            <p className="mt-4 text-sm text-gray-300">
              👉 Priorité : <strong className="text-white">{plusFaible.libelle.toLowerCase()}</strong>, le domaine où vous perdez le plus aujourd’hui.
            </p>
          )}
        </div>
        {/* Un radar a besoin d'au moins 3 domaines évalués */}
        {evalues.length >= 3 && <div>
          <Radar piliers={evalues} />
          <p className="mt-1 flex flex-wrap justify-center gap-4 text-xs text-gray-400">
            <span><span className="mr-1 inline-block h-2 w-4 rounded bg-orange-500 align-middle" />Aujourd’hui</span>
            <span><span className="mr-1 inline-block h-0 w-4 border-t-2 border-dashed border-green-500 align-middle" />Après le plan</span>
          </p>
        </div>}
      </div>
      <details className="mt-4 text-xs text-gray-400">
        <summary className="cursor-pointer">ℹ️ Comment ce score est-il calculé ?</summary>
        <p className="mt-2">
          Un domaine dont l’entretien n’a fait ressortir aucune difficulté est « non évalué » : il ne compte pas dans le score.
          Les autres partent de 85/100. Chaque point de friction relevé pendant
          l’entretien retire des points selon son urgence et le temps qu’il fait perdre chaque semaine. Le score « après le plan » tient compte
          des solutions conseillées et du temps qu’elles font gagner. C’est un repère pour mesurer vos progrès, pas une note absolue :
          il pourra être recalculé lors d’un point de suivi.
        </p>
      </details>
    </section>
  )
}
