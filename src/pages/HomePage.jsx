import { useNavigate } from 'react-router-dom'
import { useCases } from '../context/CasesContext'
import { getRiskLevel } from '../utils/scoring'

const RISK_COLOR = {
  green:  'bg-green-100 text-green-700',
  yellow: 'bg-yellow-100 text-yellow-700',
  red:    'bg-red-100 text-red-600',
}

export default function HomePage() {
  const { cases, removeAll } = useCases()
  const navigate = useNavigate()

  if (cases.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-400 gap-3">
        <p className="text-4xl">📋</p>
        <p className="text-sm">저장된 물건이 없습니다</p>
        <button
          onClick={() => navigate('/new')}
          className="mt-2 bg-blue-600 text-white text-sm px-5 py-2 rounded-lg"
        >
          첫 물건 체크하기
        </button>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-3">
      <div className="flex justify-between items-center">
        <p className="text-xs text-gray-400">총 {cases.length}건</p>
        <button
          onClick={() => { if (confirm('전체 삭제할까요?')) removeAll() }}
          className="text-xs text-red-400 px-2 py-1"
        >
          전체 삭제
        </button>
      </div>

      {cases.map(c => {
        const { label, color } = getRiskLevel(c.riskScore)
        return (
          <div
            key={c.id}
            onClick={() => navigate(`/case/${c.id}`)}
            className="bg-white border border-gray-200 rounded-xl p-4 cursor-pointer active:bg-gray-50"
          >
            <div className="flex justify-between items-start gap-2">
              <p className="font-semibold text-gray-900 text-sm flex-1 truncate">{c.address}</p>
              <span className={`shrink-0 text-xs font-bold px-2 py-0.5 rounded-full ${RISK_COLOR[color]}`}>
                {label}
              </span>
            </div>
            <div className="flex gap-3 mt-2 text-xs text-gray-400">
              <span>위험도 {c.riskScore}점</span>
              <span>·</span>
              <span>입찰가 {(c.bidPrice / 100_000_000).toFixed(1)}억</span>
              <span>·</span>
              <span>{new Date(c.createdAt).toLocaleDateString('ko-KR')}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
