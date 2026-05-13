import { getRiskLevel } from '../../utils/scoring'

const COLOR = {
  green:  { bar: 'bg-green-500', text: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' },
  yellow: { bar: 'bg-yellow-400', text: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200' },
  red:    { bar: 'bg-red-500', text: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' },
}

export default function RiskScoreDisplay({ score }) {
  const { label, color } = getRiskLevel(score)
  const c = COLOR[color]

  return (
    <div className={`rounded-xl border p-5 ${c.bg} ${c.border}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-semibold text-gray-700">위험도 점수</span>
        <span className={`text-2xl font-black ${c.text}`}>{score}점</span>
      </div>

      <div className="w-full bg-white rounded-full h-3 overflow-hidden border border-gray-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${c.bar}`}
          style={{ width: `${score}%` }}
        />
      </div>

      <div className="flex justify-between text-xs text-gray-400 mt-1">
        <span>0</span>
        <span>50</span>
        <span>80</span>
        <span>100</span>
      </div>

      <div className={`mt-3 text-center text-sm font-bold ${c.text}`}>
        {label}
      </div>
    </div>
  )
}
