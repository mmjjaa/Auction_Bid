import { useNavigate } from 'react-router-dom'
import { useCases } from '../context/CasesContext'

export default function HomePage() {
  const { cases } = useCases()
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
      {cases.map(c => (
        <div
          key={c.id}
          onClick={() => navigate(`/case/${c.id}`)}
          className="bg-white border border-gray-200 rounded-xl p-4 cursor-pointer"
        >
          <p className="font-medium text-gray-900 truncate">{c.address}</p>
          <p className="text-xs text-gray-400 mt-1">{new Date(c.createdAt).toLocaleDateString('ko-KR')}</p>
        </div>
      ))}
    </div>
  )
}
