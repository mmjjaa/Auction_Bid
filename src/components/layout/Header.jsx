import { useNavigate, useLocation } from 'react-router-dom'

export default function Header() {
  const navigate = useNavigate()
  const location = useLocation()
  const isHome = location.pathname === '/'

  return (
    <header className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
      <button
        onClick={() => navigate('/')}
        className="text-base font-bold text-gray-900"
      >
        🏠 경매 체크리스트
      </button>
      {isHome && (
        <button
          onClick={() => navigate('/new')}
          className="bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg"
        >
          + 새 물건
        </button>
      )}
    </header>
  )
}
