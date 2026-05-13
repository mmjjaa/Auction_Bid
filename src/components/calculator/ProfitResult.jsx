function won(n) {
  if (!n && n !== 0) return '-'
  if (n >= 100_000_000) {
    const eok = Math.floor(n / 100_000_000)
    const man = Math.floor((n % 100_000_000) / 10_000)
    return man > 0 ? `${eok}억 ${man.toLocaleString()}만원` : `${eok}억원`
  }
  if (n >= 10_000) return `${Math.floor(n / 10_000).toLocaleString()}만원`
  return `${n.toLocaleString()}원`
}

function Row({ label, value, highlight, sub }) {
  return (
    <div className={`flex justify-between items-center py-2.5 ${highlight ? 'border-t-2 border-gray-200 mt-1 pt-3' : 'border-b border-gray-100'}`}>
      <span className={`text-sm ${highlight ? 'font-bold text-gray-900' : 'text-gray-500'} ${sub ? 'pl-3 text-xs' : ''}`}>
        {sub && <span className="text-gray-300 mr-1">└</span>}
        {label}
      </span>
      <span className={`text-sm font-semibold ${highlight ? 'text-gray-900 text-base' : 'text-gray-700'}`}>
        {value}
      </span>
    </div>
  )
}

export default function ProfitResult({ bidPrice, result, marketValue }) {
  if (!bidPrice || !result) return null

  const { acquisitionTax, legalFee, evictionFee, totalCost, margin } = result
  const managementFee = totalCost - bidPrice - acquisitionTax - legalFee - evictionFee

  const marginPositive = margin >= 0

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="bg-gray-50 px-4 py-3 border-b border-gray-100">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">실질 취득 비용 분석</p>
      </div>

      <div className="px-4 py-1">
        <Row label="낙찰가" value={won(bidPrice)} />
        <Row label="취등록세" value={`+ ${won(acquisitionTax)}`} sub />
        <Row label="법무사 수수료" value={`+ ${won(legalFee)}`} sub />
        <Row label="명도비" value={`+ ${won(evictionFee)}`} sub />
        {managementFee > 0 && <Row label="체납 관리비" value={`+ ${won(managementFee)}`} sub />}
        <Row label="실질 취득가" value={won(totalCost)} highlight />
      </div>

      <div className={`mx-4 my-3 rounded-xl p-4 ${marginPositive ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
        <div className="flex justify-between items-center">
          <div>
            <p className="text-xs font-medium text-gray-500">시세 대비 마진</p>
            <p className="text-xs text-gray-400 mt-0.5">현재 시세 {won(marketValue)} 기준</p>
          </div>
          <p className={`text-2xl font-black ${marginPositive ? 'text-green-600' : 'text-red-600'}`}>
            {marginPositive ? '+' : ''}{margin}%
          </p>
        </div>
      </div>
    </div>
  )
}
