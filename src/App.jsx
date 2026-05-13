import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { CasesProvider } from './context/CasesContext'
import Header from './components/layout/Header'
import HomePage from './pages/HomePage'
import NewCasePage from './pages/NewCasePage'
import CaseDetailPage from './pages/CaseDetailPage'
import './index.css'

export default function App() {
  return (
    <BrowserRouter>
      <CasesProvider>
        <div className="min-h-screen bg-gray-50 max-w-lg mx-auto">
          <Header />
          <main>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/new" element={<NewCasePage />} />
              <Route path="/case/:id" element={<CaseDetailPage />} />
            </Routes>
          </main>
        </div>
      </CasesProvider>
    </BrowserRouter>
  )
}
