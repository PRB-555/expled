export const STORAGE_KEY = 'expled_txns_v1'

export function loadTxns() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch (e) {
    console.error('loadTxns error', e)
    return []
  }
}

export function saveTxns(txns) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(txns))
  } catch (e) {
    console.error('saveTxns error', e)
    // Handle QuotaExceededError if necessary in future
  }
}

export function uid() {
  // Use modern crypto API for collision-resistant IDs
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  // Fallback for older environments
  return 'id_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
}