import { createContext, useContext, useState } from 'react'
import { loadCases, addCase, updateCase, deleteCase, clearCases } from '../utils/storage'

const CasesContext = createContext(null)

export function CasesProvider({ children }) {
  const [cases, setCases] = useState(() => loadCases())

  function createCase(newCase) {
    setCases(addCase(newCase))
  }

  function editCase(id, changes) {
    setCases(updateCase(id, changes))
  }

  function removeCase(id) {
    setCases(deleteCase(id))
  }

  function removeAll() {
    setCases(clearCases())
  }

  function getCaseById(id) {
    return cases.find(c => c.id === id) ?? null
  }

  return (
    <CasesContext.Provider value={{ cases, createCase, editCase, removeCase, removeAll, getCaseById }}>
      {children}
    </CasesContext.Provider>
  )
}

export function useCases() {
  return useContext(CasesContext)
}
