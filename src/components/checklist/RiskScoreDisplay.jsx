import { getRiskLevel } from '../../utils/scoring'

const COLOR = {
  green:  { bar: 'bg-green-500',  text: 'text-green-600',  bg: 'bg-green-50',  border: 'border-green-200' },
  yellow: { bar: 'bg-amber-400',  text: 'text-amber-600',  bg: 'bg-amber-50',  border: 'border-amber-200' },
  red:    { bar: 'bg-red-500',    text: 'text-red-600',    bg: 'bg-red-50',    border: 'border-red-200' },
}

const MARKERS = [
  { pos: 0,   label: '0' },
  { pos: 50,  label: '50' },
  { pos: 80,  label: '80' },
  { pos: 100, label: '100' },
]

export default function RiskScoreDisplay({ score }) {
  const { label, color } = getRiskLevel(score)
  const c = COLOR[color]

  return (
    <div className={`rounded-2xl border p-5 ${c.bg} ${c.border}`}>
      <div className="flex items-end justify-between mb-4">
        <div>
          <p className="text-xs font-semibold text-text-sub mb-1">위험도 점수</p>
          <p className={`text-4xl font-black ${c.text}`}>{score}<span className="text-lg font-bold ml-0.5">점</span></p>
        </div>
        <span className={`text-sm font-bold px-4 py-2 rounded-full border ${c.text} ${c.border} bg-white`}>
          {label}
        </span>
      </div>

      <div className="relative">
        <div className="w-full bg-white rounded-full h-3 overflow-hidden border border-white/60">
          <div
            className={`h-full rounded-full transition-all duration-700 ease-out ${c.bar}`}
            style={{ width: `${score}%` }}
          />
        </div>
        <div className="flex justify-between mt-1.5">
          {MARKERS.map(m => (
            <span key={m.pos} className="text-[10px] text-text-muted">{m.label}</span>
          ))}
        </div>
      </div>
    </div>
  )
}
