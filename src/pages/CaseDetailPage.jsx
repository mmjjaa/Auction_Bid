import { useParams, useNavigate } from 'react-router-dom'
import { useCases } from '../context/CasesContext'
import { calcProfitability } from '../utils/calculator'
import { getRiskLevel } from '../utils/scoring'
import RiskScoreDisplay from '../components/checklist/RiskScoreDisplay'
import ProfitResult from '../components/calculator/ProfitResult'

const CHECKLIST_META = [
  { key: 'q1', label: '말소되지 않는 권리 없음', risk: 'HIGH' },
  { key: 'q2', label: '선순위 임차인 없음', risk: 'HIGH' },
  { key: 'q3', label: '입찰가 시세 85% 이하', risk: 'HIGH', auto: true },
  { key: 'q4', label: '제한물권 말소 예정', risk: 'MED' },
  { key: 'q5', label: '체납 관리비 500만 원 이하', risk: 'MED' },
  { key: 'q6', label: '명도 난이도 낮음', risk: 'MED' },
  { key: 'q7', label: '공시지가 감정가 대비 60% 이상', risk: 'LOW' },
]

const RISK_BADGE = {
  HIGH: 'bg-red-100 text-red-600',
  MED: 'bg-yellow-100 text-yellow-600',
  LOW: 'bg-gray-100 text-gray-500',
}

function formatWon(n) {
  if (!n) return '0원'
  if (n >= 100_000_000) {
    const eok = Math.floor(n / 100_000_000)
    const man = Math.floor((n % 100_000_000) / 10_000)
    return man > 0 ? `${eok}억 ${man.toLocaleString()}만원` : `${eok}억원`
  }
  if (n >= 10_000) return `${Math.floor(n / 10_000).toLocaleString()}만원`
  return `${n.toLocaleString()}원`
}

export default function CaseDetailPage() {
  const { id } = useParams()
  const { getCaseById, removeCase } = useCases()
  const navigate = useNavigate()
  const c = getCaseById(id)

  if (!c) {
    return (
      <div className="p-4 text-center text-gray-400 pt-16">
        <p>물건을 찾을 수 없습니다.</p>
        <button onClick={() => navigate('/')} className="mt-4 text-blue-600 text-sm">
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

  function handleDelete() {
    if (confirm('이 물건을 삭제할까요?')) {
      removeCase(id)
      navigate('/')
    }
  }

  return (
    <div className="p-4 space-y-6 pb-24">

      {/* 헤더 */}
      <div>
        <div className="flex justify-between items-start">
          <h2 className="text-base font-bold text-gray-900 flex-1 pr-2">{c.address}</h2>
          <button onClick={handleDelete} className="text-xs text-red-400 shrink-0 px-2 py-1">
            삭제
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-1">
          {c.propertyType} · {new Date(c.createdAt).toLocaleDateString('ko-KR')} 저장
        </p>
      </div>

      {/* 기본 정보 */}
      <section>
        <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">기본 정보</h2>
        <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
          {[
            { label: '감정가', value: formatWon(c.appraisedValue) },
            { label: '입찰 예정가', value: formatWon(c.bidPrice) },
            { label: '현재 시세', value: formatWon(c.marketValue) },
            { label: '점유 현황', value: c.vacancyStatus?.replace('_', ' ') ?? '-' },
            { label: '체납 관리비', value: c.managementFee ? formatWon(c.managementFee) : '없음' },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between px-4 py-2.5 text-sm">
              <span className="text-gray-500">{label}</span>
              <span className="font-medium text-gray-900">{value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 체크리스트 결과 */}
      <section>
        <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">체크리스트 결과</h2>
        <div className="space-y-2">
          {CHECKLIST_META.map((item, i) => {
            const passed = c.checks?.[item.key] ?? false
            return (
              <div key={item.key} className={`flex items-center justify-between rounded-xl border px-4 py-3 ${passed ? 'border-green-200 bg-green-50' : 'border-red-100 bg-red-50'}`}>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-400">Q{i + 1}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${RISK_BADGE[item.risk]}`}>{item.risk}</span>
                  {item.auto && <span className="text-xs px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-600 font-medium">자동</span>}
                  <span className="text-sm text-gray-700">{item.label}</span>
                </div>
                <span className={`text-sm font-bold ${passed ? 'text-green-600' : 'text-red-500'}`}>
                  {passed ? '✓' : '✗'}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      {/* 위험도 점수 */}
      <section>
        <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">위험도 점수</h2>
        <RiskScoreDisplay score={c.riskScore} />
      </section>

      {/* 수익성 분석 */}
      <section>
        <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">수익성 분석</h2>
        <ProfitResult bidPrice={c.bidPrice} result={profitResult} marketValue={c.marketValue} />
      </section>

      {/* 메모 */}
      {c.memo && (
        <section>
          <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">메모</h2>
          <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 whitespace-pre-wrap">
            {c.memo}
          </div>
        </section>
      )}

      {/* 하단 버튼 */}
      <div className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto p-4 bg-white border-t border-gray-100">
        <button
          onClick={() => navigate('/')}
          className="w-full bg-gray-100 text-gray-700 font-bold py-3.5 rounded-xl text-sm"
        >
          목록으로
        </button>
      </div>
    </div>
  )
}
