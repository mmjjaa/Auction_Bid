const TAX_RATES = {
  아파트: 0.011,
  단독주택: 0.011,
  오피스텔: 0.035,
  상업용건물: 0.046,
}

function getLegalFee(bidPrice) {
  if (bidPrice <= 100_000_000) return 500_000
  if (bidPrice <= 300_000_000) return 800_000
  if (bidPrice <= 500_000_000) return 1_200_000
  return 1_500_000
}

function getEvictionFee(vacancyStatus) {
  if (vacancyStatus === '공실') return 0
  if (vacancyStatus === '임차인_협조') return 1_000_000
  if (vacancyStatus === '임차인_비협조') return 3_000_000
  return 0
}

export function calcProfitability({ bidPrice, marketValue, propertyType, vacancyStatus, managementFee = 0 }) {
  const acquisitionTax = Math.round(bidPrice * (TAX_RATES[propertyType] ?? 0.011))
  const legalFee = getLegalFee(bidPrice)
  const evictionFee = getEvictionFee(vacancyStatus)
  const totalCost = bidPrice + acquisitionTax + legalFee + evictionFee + managementFee
  const margin = marketValue > 0
    ? Math.round(((marketValue - totalCost) / marketValue) * 1000) / 10
    : 0

  return { acquisitionTax, legalFee, evictionFee, totalCost, margin }
}
