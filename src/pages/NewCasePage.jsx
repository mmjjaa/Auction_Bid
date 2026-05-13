import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCases } from '../context/CasesContext'
import { computeChecks, calcRiskScore } from '../utils/scoring'
import { calcProfitability } from '../utils/calculator'
import { generateId } from '../utils/uuid'
import ChecklistItem from '../components/checklist/ChecklistItem'
import RiskScoreDisplay from '../components/checklist/RiskScoreDisplay'
import ProfitResult from '../components/calculator/ProfitResult'

const CHECKLIST = [
  { key: 'q1', label: '말소되지 않는 권리 없음', criterion: '유치권·법정지상권·분묘기지권 확인', risk: 'HIGH' },
  { key: 'q2', label: '선순위 임차인 없음', criterion: '전입일 vs 근저당 설정일 비교', risk: 'HIGH' },
  { key: 'q3', label: '입찰가 시세 85% 이하', criterion: 'bidPrice ≤ marketValue × 0.85 (자동)', risk: 'HIGH', auto: true },
  { key: 'q4', label: '제한물권 말소 예정', criterion: '지상권·전세권·지역권 소멸 여부', risk: 'MED' },
  { key: 'q5', label: '체납 관리비 500만 원 이하', criterion: '관리사무소 미납 관리비 조회', risk: 'MED' },
  { key: 'q6', label: '명도 난이도 낮음', criterion: '공실 또는 협조적 임차인 여부', risk: 'MED' },
  { key: 'q7', label: '공시지가 감정가 대비 60% 이상', criterion: '토지 가치 안정성 간접 확인', risk: 'LOW' },
]

const PROPERTY_TYPES = ['아파트', '단독주택', '오피스텔', '상업용건물']
const VACANCY_OPTIONS = [
  { value: '공실',           label: '공실',         sub: '명도비 0원' },
  { value: '임차인_협조',    label: '임차인 협조',   sub: '명도비 100만원' },
  { value: '임차인_비협조',  label: '임차인 비협조', sub: '명도비 300만원' },
]

function parseNum(v) {
  const n = Number(String(v).replace(/,/g, ''))
  return isNaN(n) ? 0 : n
}

function formatWon(v) {
  if (!v) return ''
  const n = parseNum(v)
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

function FieldLabel({ children }) {
  return <label className="block text-xs font-semibold text-text-sub mb-1.5">{children}</label>
}

function TextInput({ placeholder, value, onChange, maxLength, type = 'text' }) {
  return (
    <input
      type={type}
      maxLength={maxLength}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full border border-border rounded-xl px-3.5 py-3 text-sm text-text-main bg-white focus:outline-none focus:border-primary transition-colors placeholder:text-text-muted"
    />
  )
}

export default function NewCasePage() {
  const navigate = useNavigate()
  const { createCase } = useCases()

  const [form, setForm] = useState({
    address: '',
    propertyType: '아파트',
    appraisedValue: '',
    bidPrice: '',
    marketValue: '',
    managementFee: '',
    vacancyStatus: '공실',
    memo: '',
    checks: { q1: false, q2: false, q4: false, q5: false, q6: false, q7: false },
  })

  const bidPrice    = parseNum(form.bidPrice)
  const marketValue = parseNum(form.marketValue)
  const managementFee = parseNum(form.managementFee)

  const fullChecks = useMemo(
    () => computeChecks(form.checks, bidPrice, marketValue),
    [form.checks, bidPrice, marketValue]
  )
  const score = useMemo(() => calcRiskScore(fullChecks), [fullChecks])
  const profitResult = useMemo(() => {
    if (!bidPrice || !marketValue) return null
    return calcProfitability({ bidPrice, marketValue, propertyType: form.propertyType, vacancyStatus: form.vacancyStatus, managementFee })
  }, [bidPrice, marketValue, form.propertyType, form.vacancyStatus, managementFee])

  const set = (key, value) => setForm(f => ({ ...f, [key]: value }))
  const setCheck = (key, value) => setForm(f => ({ ...f, checks: { ...f.checks, [key]: value } }))

  function handleSave() {
    if (!form.address.trim()) { alert('주소를 입력해 주세요.'); return }
    if (!bidPrice || !marketValue || !parseNum(form.appraisedValue)) {
      alert('감정가, 입찰 예정가, 현재 시세를 모두 입력해 주세요.')
      return
    }
    const now = new Date().toISOString()
    createCase({
      id: generateId(),
      address: form.address.trim(),
      propertyType: form.propertyType,
      appraisedValue: parseNum(form.appraisedValue),
      bidPrice, marketValue, managementFee,
      vacancyStatus: form.vacancyStatus,
      memo: form.memo,
      checks: fullChecks,
      riskScore: score,
      createdAt: now, updatedAt: now,
    })
    navigate('/')
  }

  return (
    <div className="p-4 space-y-6 pb-28">

      {/* 기본 정보 */}
      <section>
        <SectionTitle>기본 정보</SectionTitle>
        <div className="space-y-4">

          <div>
            <FieldLabel>물건 주소 *</FieldLabel>
            <TextInput
              placeholder="예) 서울시 강남구 역삼동 123-4"
              value={form.address}
              maxLength={100}
              onChange={e => set('address', e.target.value)}
            />
          </div>

          <div>
            <FieldLabel>물건 유형 *</FieldLabel>
            <div className="grid grid-cols-4 gap-2">
              {PROPERTY_TYPES.map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => set('propertyType', type)}
                  className={`py-2.5 text-xs font-semibold rounded-xl border transition-colors ${
                    form.propertyType === type
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-text-sub border-border'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {[
            { key: 'appraisedValue', label: '감정가 (원) *',     placeholder: '예) 500000000' },
            { key: 'bidPrice',       label: '입찰 예정가 (원) *', placeholder: '예) 400000000' },
            { key: 'marketValue',    label: '현재 시세 (원) *',   placeholder: '예) 480000000' },
          ].map(({ key, label, placeholder }) => (
            <div key={key}>
              <FieldLabel>{label}</FieldLabel>
              <TextInput
                type="number"
                placeholder={placeholder}
                value={form[key]}
                onChange={e => set(key, e.target.value)}
              />
              {form[key] && (
                <p className="text-xs text-primary font-medium mt-1">{formatWon(form[key])}</p>
              )}
            </div>
          ))}

          <div>
            <FieldLabel>점유 현황 *</FieldLabel>
            <div className="space-y-2">
              {VACANCY_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => set('vacancyStatus', opt.value)}
                  className={`w-full flex justify-between items-center px-4 py-3 rounded-xl border text-sm transition-colors ${
                    form.vacancyStatus === opt.value
                      ? 'bg-primary-light border-primary text-primary-dark'
                      : 'bg-white border-border text-text-sub'
                  }`}
                >
                  <span className="font-semibold">{opt.label}</span>
                  <span className="text-xs text-text-muted">{opt.sub}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <FieldLabel>체납 관리비 (원)</FieldLabel>
            <TextInput
              type="number"
              placeholder="없으면 빈칸"
              value={form.managementFee}
              onChange={e => set('managementFee', e.target.value)}
            />
            {form.managementFee && (
              <p className="text-xs text-primary font-medium mt-1">{formatWon(form.managementFee)}</p>
            )}
          </div>

        </div>
      </section>

      {/* 체크리스트 */}
      <section>
        <SectionTitle>체크리스트</SectionTitle>
        <div className="space-y-2">
          {CHECKLIST.map((item, i) => (
            <ChecklistItem
              key={item.key}
              index={i + 1}
              label={item.label}
              criterion={item.criterion}
              risk={item.risk}
              auto={item.auto}
              autoValue={fullChecks[item.key]}
              checked={fullChecks[item.key]}
              onChange={v => setCheck(item.key, v)}
            />
          ))}
        </div>
      </section>

      {/* 위험도 점수 */}
      <section>
        <SectionTitle>위험도 점수</SectionTitle>
        <RiskScoreDisplay score={score} />
      </section>

      {/* 수익성 분석 */}
      <section>
        <SectionTitle>수익성 분석</SectionTitle>
        {profitResult ? (
          <ProfitResult bidPrice={bidPrice} result={profitResult} marketValue={marketValue} />
        ) : (
          <div className="bg-white border border-border rounded-2xl p-6 text-center">
            <p className="text-sm text-text-muted leading-relaxed">
              입찰 예정가와 현재 시세를 입력하면<br />수익성이 자동 계산됩니다
            </p>
          </div>
        )}
      </section>

      {/* 메모 */}
      <section>
        <SectionTitle>메모</SectionTitle>
        <div className="relative">
          <textarea
            rows={4}
            maxLength={500}
            placeholder="자유롭게 메모를 남겨 보세요"
            value={form.memo}
            onChange={e => set('memo', e.target.value)}
            className="w-full border border-border rounded-xl px-3.5 py-3 text-sm text-text-main bg-white focus:outline-none focus:border-primary transition-colors resize-none placeholder:text-text-muted"
          />
          <span className="absolute bottom-2.5 right-3.5 text-[11px] text-text-muted">{form.memo.length}/500</span>
        </div>
      </section>

      {/* 저장 버튼 */}
      <div className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto px-4 py-4 bg-app-bg border-t border-border">
        <button
          type="button"
          onClick={handleSave}
          className="w-full bg-primary text-white font-bold py-4 rounded-full text-sm shadow-sm"
        >
          저장하기
        </button>
      </div>
    </div>
  )
}
