const RISK_STYLE = {
  HIGH: { badge: 'bg-red-100 text-red-500',    bar: 'bg-red-400' },
  MED:  { badge: 'bg-amber-100 text-amber-600', bar: 'bg-amber-400' },
  LOW:  { badge: 'bg-gray-100 text-gray-500',   bar: 'bg-gray-300' },
}

export default function ChecklistItem({ index, label, criterion, risk, checked, onChange, auto, autoValue }) {
  const s = RISK_STYLE[risk]

  return (
    <div className={`relative rounded-2xl border overflow-hidden transition-all ${
      checked ? 'border-primary bg-primary-light' : 'border-border bg-white'
    }`}>
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${checked ? 'bg-primary' : s.bar}`} />

      <div className="pl-4 pr-4 py-3.5 flex items-center justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-[10px] font-bold text-text-muted">Q{index}</span>
            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${s.badge}`}>{risk}</span>
            {auto && (
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-primary-light text-primary">자동</span>
            )}
          </div>
          <p className={`text-sm font-semibold ${checked ? 'text-primary-dark' : 'text-text-main'}`}>
            {label}
          </p>
          <p className="text-xs text-text-muted mt-0.5 truncate">{criterion}</p>
        </div>

        {auto ? (
          <div className={`shrink-0 text-xs font-bold px-3 py-1.5 rounded-full ${
            autoValue ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-500'
          }`}>
            {autoValue ? '✓ 충족' : '✗ 미충족'}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onChange(!checked)}
            className={`shrink-0 w-12 h-6 rounded-full transition-colors relative ${
              checked ? 'bg-primary' : 'bg-gray-200'
            }`}
          >
            <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-all ${
              checked ? 'left-6' : 'left-0.5'
            }`} />
          </button>
        )}
      </div>
    </div>
  )
}
