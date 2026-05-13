import { useParams, useNavigate } from 'react-router-dom'
import { useCases } from '../context/CasesContext'
import { calcProfitability } from '../utils/calculator'
import { getRiskLevel } from '../utils/scoring'
import RiskScoreDisplay from '../components/checklist/RiskScoreDisplay'
import ProfitResult from '../components/calculator/ProfitResult'

const CHECKLIST_META = [
  { key: 'q1', label: '말소되지 않는 권리 없음', risk: 'HIGH' },
  { key: 'q2', label: '선순위 임차인 없음',       risk: 'HIGH' },
  { key: 'q3', label: '입찰가 시세 85% 이하',     risk: 'HIGH', auto: true },
  { key: 'q4', label: '제한물권 말소 예정',        risk: 'MED' },
  { key: 'q5', label: '체납 관리비 500만 원 이하', risk: 'MED' },
  { key: 'q6', label: '명도 난이도 낮음',          risk: 'MED' },
  { key: 'q7', label: '공시지가 감정가 대비 60% 이상', risk: 'LOW' },
]

const RISK_BADGE = {
  HIGH: 'bg-red-100 text-red-500',
  MED:  'bg-amber-100 text-amber-600',
  LOW:  'bg-gray-100 text-gray-500',
}

const RISK_LABEL_STYLE = {
  green:  'bg-green-100 text-green-700',
  yellow: 'bg-amber-100 text-amber-700',
  red:    'bg-red-100 text-red-600',
}

function won(n) {
  if (!n) return '0원'
  if (n >= 100_000_000) {
    const eok = Math.floor(n / 100_000_000)
    const man = Math.floor((n % 100_000_000) / 10_000)
    return man > 0 ? `${eok}억 ${man.toLocaleString()}만원` : `${eok}억원`
  }
  if (n >= 10_000) return `${Math.floor(n / 10_000).toLocaleString()}만원`
  return `${n.toLocaleString()}원`
}

function SectionTitle({ children }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <div className="w-1 h-4 bg-primary rounded-full" />
      <h2 className="text-sm font-bold text-text-main">{children}</h2>
    </div>
  )
}

export default function CaseDetailPage() {
  const { id } = useParams()
  const { getCaseById, removeCase } = useCases()
  const navigate = useNavigate()
  const c = getCaseById(id)

  if (!c) {
    return (
      <div className="p-4 text-center pt-20">
        <p className="text-text-muted text-sm">물건을 찾을 수 없습니다.</p>
        <button onClick={() => navigate('/')} className="mt-4 text-primary text-sm font-semibold">
          목록으로 돌아가기
        </button>
      </div>
    )
  }

  const profitResult = calcProfitability({
    bidPrice: c.bidPrice,
    marketValue: c.marketValue,
    propertyType: c.propertyType,
    vacancyStatus: c.vacancyStatus,
    managementFee: c.managementFee,
  })

  const { label, color } = getRiskLevel(c.riskScore)

  function handleDelete() {
    if (confirm('이 물건을 삭제할까요?')) {
      removeCase(id)
      navigate('/')
    }
  }

  return (
    <div className="p-4 space-y-6 pb-28">

      {/* 물건 헤더 카드 */}
      <div className="bg-white border border-border rounded-2xl p-4">
        <div className="flex justify-between items-start mb-3">
          <p className="font-bold text-text-main text-base flex-1 pr-2 leading-snug">{c.address}</p>
          <button onClick={handleDelete} className="text-xs text-red-400 font-medium shrink-0">삭제</button>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${RISK_LABEL_STYLE[color]}`}>{label}</span>
          <span className="text-xs text-text-muted">{c.propertyType}</span>
          <span className="text-xs text-text-muted">·</span>
          <span className="text-xs text-text-muted">{new Date(c.createdAt).toLocaleDateString('ko-KR')} 저장</span>
        </div>
      </div>

      {/* 기본 정보 */}
      <section>
        <SectionTitle>기본 정보</SectionTitle>
        <div className="bg-white border border-border rounded-2xl divide-y divide-border">
          {[
            { label: '감정가',      value: won(c.appraisedValue) },
            { label: '입찰 예정가', value: won(c.bidPrice) },
            { label: '현재 시세',   value: won(c.marketValue) },
            { label: '점유 현황',   value: c.vacancyStatus?.replace('_', ' ') ?? '-' },
            { label: '체납 관리비', value: c.managementFee ? won(c.managementFee) : '없음' },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between px-4 py-3 text-sm">
              <span className="text-text-sub">{label}</span>
              <span className="font-semibold text-text-main">{value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 체크리스트 결과 */}
      <section>
        <SectionTitle>체크리스트 결과</SectionTitle>
        <div className="space-y-2">
          {CHECKLIST_META.map((item, i) => {
            const passed = c.checks?.[item.key] ?? false
            return (
              <div
                key={item.key}
                className={`relative flex items-center justify-between rounded-2xl border overflow-hidden px-4 py-3 ${
                  passed ? 'border-green-200 bg-green-50' : 'border-red-100 bg-red-50'
                }`}
              >
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${passed ? 'bg-green-400' : 'bg-red-400'}`} />
                <div className="flex items-center gap-2 pl-1">
                  <span className="text-[10px] font-bold text-text-muted">Q{i + 1}</span>
                  <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${RISK_BADGE[item.risk]}`}>{item.risk}</span>
                  {item.auto && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary-light text-primary font-semibold">자동</span>}
                  <span className="text-sm text-text-main">{item.label}</span>
                </div>
                <span className={`text-base font-black shrink-0 ${passed ? 'text-green-500' : 'text-red-400'}`}>
                  {passed ? '✓' : '✗'}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      {/* 위험도 점수 */}
      <section>
        <SectionTitle>위험도 점수</SectionTitle>
        <RiskScoreDisplay score={c.riskScore} />
      </section>

      {/* 수익성 분석 */}
      <section>
        <SectionTitle>수익성 분석</SectionTitle>
        <ProfitResult bidPrice={c.bidPrice} result={profitResult} marketValue={c.marketValue} />
      </section>

      {/* 메모 */}
      {c.memo && (
        <section>
          <SectionTitle>메모</SectionTitle>
          <div className="bg-white border border-border rounded-2xl px-4 py-3 text-sm text-text-main whitespace-pre-wrap leading-relaxed">
            {c.memo}
          </div>
        </section>
      )}

      {/* 하단 버튼 */}
      <div className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto px-4 py-4 bg-app-bg border-t border-border">
        <button
          onClick={() => navigate('/')}
          className="w-full bg-white border border-border text-text-main font-bold py-4 rounded-full text-sm"
        >
          목록으로
        </button>
      </div>
    </div>
  )
}
