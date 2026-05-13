import { useNavigate, useLocation } from 'react-router-dom'

const TITLES = {
  '/new': '새 물건 체크',
}

export default function Header() {
  const navigate = useNavigate()
  const location = useLocation()
  const isHome = location.pathname === '/'
  const isCaseDetail = location.pathname.startsWith('/case/')
  const isBack = !isHome
  const title = isCaseDetail ? '물건 상세' : (TITLES[location.pathname] ?? '')

  return (
    <header className="sticky top-0 z-10 bg-white border-b border-[var(--color-border)] px-4 h-14 flex items-center gap-3">
      {isBack ? (
        <>
          <button
            onClick={() => navigate(-1)}
            className="text-[var(--color-text-sub)] p-1 -ml-1 rounded-lg"
            aria-label="뒤로가기"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M12.5 15L7.5 10L12.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <span className="flex-1 text-base font-bold text-[var(--color-text-main)]">{title}</span>
        </>
      ) : (
        <>
          <span className="flex-1 text-lg font-black text-primary">경매 체크리스트</span>
          <button
            onClick={() => navigate('/new')}
            className="bg-[var(--color-primary)] text-white text-sm font-semibold px-4 py-1.5 rounded-full"
          >
            + 새 물건
          </button>
        </>
      )}
    </header>
  )
}
