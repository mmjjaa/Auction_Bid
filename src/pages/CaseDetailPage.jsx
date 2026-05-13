import { useParams, useNavigate } from 'react-router-dom'
import { useCases } from '../context/CasesContext'

export default function CaseDetailPage() {
  const { id } = useParams()
  const { getCaseById } = useCases()
  const navigate = useNavigate()
  const caseData = getCaseById(id)

  if (!caseData) {
    return (
      <div className="p-4 text-center text-gray-400">
        <p>물건을 찾을 수 없습니다.</p>
        <button onClick={() => navigate('/')} className="mt-4 text-blue-600 text-sm">
          목록으로 돌아가기
        </button>
      </div>
    )
  }

  return (
    <div className="p-4">
      <h2 className="text-lg font-bold text-gray-900 mb-2">{caseData.address}</h2>
      <p className="text-gray-400 text-sm">상세 화면 구현 예정</p>
    </div>
  )
}
