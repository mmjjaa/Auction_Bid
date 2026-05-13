import { useNavigate } from 'react-router-dom'
import { useCases } from '../context/CasesContext'
import { getRiskLevel } from '../utils/scoring'

const RISK_STYLE = {
  green:  { badge: 'bg-green-100 text-green-700',  dot: 'bg-green-500' },
  yellow: { badge: 'bg-amber-100 text-amber-700',  dot: 'bg-amber-400' },
  red:    { badge: 'bg-red-100 text-red-600',      dot: 'bg-red-500' },
}

function formatBidPrice(n) {
  if (!n) return '-'
  if (n >= 100_000_000) return `${(n / 100_000_000).toFixed(1)}억원`
  if (n >= 10_000) return `${Math.floor(n / 10_000).toLocaleString()}만원`
  return `${n.toLocaleString()}원`
}

export default function HomePage() {
  const { cases, removeAll } = useCases()
  const navigate = useNavigate()

  if (cases.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[65vh] px-8 gap-5">
        <div className="w-20 h-20 bg-primary-light rounded-full flex items-center justify-center text-3xl">
          🏠
        </div>
        <div className="text-center">
          <p className="font-bold text-text-main text-base mb-2">저장된 물건이 없습니다</p>
          <p className="text-sm text-text-sub leading-relaxed">
            법원경매정보 사이트에서 물건 정보를<br />확인한 뒤 체크리스트를 작성해 보세요
          </p>
        </div>
        <button
          onClick={() => navigate('/new')}
          className="w-full max-w-xs bg-primary text-white font-bold py-3.5 rounded-full text-sm shadow-sm"
        >
          + 첫 물건 체크하기
        </button>
      </div>
    )
  }

  return (
    <div className="p-4 pb-8">
      <div className="flex justify-between items-center mb-4">
        <p className="text-sm font-semibold text-text-sub">전체 <span className="text-primary font-bold">{cases.length}</span>건</p>
        <button
          onClick={() => { if (confirm('저장된 물건을 모두 삭제할까요?')) removeAll() }}
          className="text-xs text-red-400 font-medium"
        >
          전체 삭제
        </button>
      </div>

      <div className="space-y-3">
        {cases.map(c => {
          const { label, color } = getRiskLevel(c.riskScore)
          const s = RISK_STYLE[color]
          return (
            <div
              key={c.id}
              onClick={() => navigate(`/case/${c.id}`)}
              className="bg-white border border-border rounded-2xl p-4 cursor-pointer active:scale-[0.99] transition-transform"
            >
              <div className="flex justify-between items-start gap-2 mb-2.5">
                <p className="font-bold text-text-main text-sm flex-1 leading-snug">{c.address}</p>
                <span className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-full ${s.badge}`}>
                  {label}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-text-muted">
                <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                <span className="font-semibold text-text-sub">{c.riskScore}점</span>
                <span>·</span>
                <span>입찰 {formatBidPrice(c.bidPrice)}</span>
                <span>·</span>
                <span>{new Date(c.createdAt).toLocaleDateString('ko-KR')}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
