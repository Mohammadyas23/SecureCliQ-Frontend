export function fmtMoney(v) {
  const n = Number(v ?? 0)
  return n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
export function fmtDateTime(ts) {
  if (!ts) return '-'
  try {
    const d = typeof ts === 'string' ? new Date(ts) : new Date(ts)
    return d.toLocaleString()
  } catch {
    return String(ts)
  }
}
export function normalizeType(t) {
  const s = String(t || '').toUpperCase()
  if (s.includes('WITH')) return 'WITHDRAW'
  if (s.includes('DEP')) return 'DEPOSIT'
  if (s.includes('TRANS')) return 'TRANSFER'
  return s || 'UNKNOWN'
}
