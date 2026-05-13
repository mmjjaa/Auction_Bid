const RISK_BADGE = {
  HIGH: 'bg-red-100 text-red-600',
  MED: 'bg-yellow-100 text-yellow-600',
  LOW: 'bg-gray-100 text-gray-500',
}

export default function ChecklistItem({ index, label, criterion, risk, checked, onChange, auto, autoValue }) {
  return (
    <div className={`rounded-xl border p-4 transition-colors ${checked ? 'border-blue-300 bg-blue-50' : 'border-gray-200 bg-white'}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold text-gray-400">Q{index}</span>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${RISK_BADGE[risk]}`}>{risk}</span>
            {auto && (
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-purple-100 text-purple-600">자동</span>
            )}
          </div>
          <p className="text-sm font-semibold text-gray-900">{label}</p>
          <p className="text-xs text-gray-400 mt-0.5">{criterion}</p>
        </div>

        {auto ? (
          <div className={`shrink-0 text-sm font-bold px-3 py-1.5 rounded-lg ${autoValue ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
            {autoValue ? '충족' : '미충족'}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onChange(!checked)}
            className={`shrink-0 w-14 h-8 rounded-full transition-colors relative ${checked ? 'bg-blue-500' : 'bg-gray-200'}`}
          >
            <span className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow transition-all ${checked ? 'left-7' : 'left-1'}`} />
          </button>
        )}
      </div>
    </div>
  )
}
