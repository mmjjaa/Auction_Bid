const KEY = 'auction_cases'

export function loadCases() {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

export function saveCases(cases) {
  localStorage.setItem(KEY, JSON.stringify(cases))
}

export function addCase(newCase) {
  const cases = loadCases()
  const updated = [newCase, ...cases]
  saveCases(updated)
  return updated
}

export function updateCase(id, changes) {
  const cases = loadCases()
  const updated = cases.map(c =>
    c.id === id ? { ...c, ...changes, updatedAt: new Date().toISOString() } : c
  )
  saveCases(updated)
  return updated
}

export function deleteCase(id) {
  const updated = loadCases().filter(c => c.id !== id)
  saveCases(updated)
  return updated
}

export function clearCases() {
  saveCases([])
  return []
}
