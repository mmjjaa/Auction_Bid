const WEIGHTS = {
  q1: 30, // 말소되지 않는 권리 없음 (HIGH)
  q2: 30, // 선순위 임차인 없음 (HIGH)
  q3: 30, // 입찰가 시세 85% 이하 (HIGH - 자동)
  q4: 13, // 제한물권 말소 예정 (MED)
  q5: 13, // 체납 관리비 500만 원 이하 (MED)
  q6: 13, // 명도 난이도 낮음 (MED)
  q7: 4,  // 공시지가 감정가 대비 60% 이상 (LOW)
}

const MAX_RAW = 133

// q3은 bidPrice, marketValue로 자동 계산
export function computeChecks(checks, bidPrice, marketValue) {
  const q3Auto = marketValue > 0 ? bidPrice <= marketValue * 0.85 : false
  return { ...checks, q3: q3Auto }
}

export function calcRiskScore(checks) {
  const raw = Object.entries(WEIGHTS).reduce((sum, [key, weight]) => {
    return sum + (checks[key] ? weight : 0)
  }, 0)
  return Math.round((raw / MAX_RAW) * 100)
}

export function getRiskLevel(score) {
  if (score >= 80) return { label: '입찰 유력', color: 'green' }
  if (score >= 50) return { label: '주의 필요', color: 'yellow' }
  return { label: '위험', color: 'red' }
}
