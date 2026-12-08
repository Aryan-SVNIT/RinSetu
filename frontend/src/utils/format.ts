const missing = '—'
const number = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 })
const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2,
})
const percent = new Intl.NumberFormat('en-IN', { style: 'percent', maximumFractionDigits: 1 })
const dateOptions = { timeZone: 'Asia/Kolkata', dateStyle: 'medium' } as const
const date = new Intl.DateTimeFormat('en-IN', dateOptions)
const dateTime = new Intl.DateTimeFormat('en-IN', { ...dateOptions, timeStyle: 'short' })

type Numeric = number | null | undefined

function displayNumber(value: Numeric, formatter: Intl.NumberFormat) {
  return typeof value === 'number' && Number.isFinite(value) ? formatter.format(value) : missing
}

export const formatIndianNumber = (value: Numeric) => displayNumber(value, number)
// Amounts are rupees. Convert paise before calling.
export const formatINR = (value: Numeric) => displayNumber(value, rupees)
// Input is a ratio: 0.345 displays as 34.5%.
export const formatPercent = (ratio: Numeric) => displayNumber(ratio, percent)

// Pass a Date, YYYY-MM-DD, or an ISO timestamp with an explicit offset.
export function formatDate(value: Date | string | null | undefined, withTime = false) {
  if (!value) return missing
  if (typeof value === 'string') {
    if (!/^\d{4}-\d\d-\d\d(?:T\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d))?$/.test(value)) return missing
    const day = value.slice(0, 10)
    const midnight = new Date(day)
    if (!Number.isFinite(midnight.getTime()) || midnight.toISOString().slice(0, 10) !== day) return missing
  }
  const instant = typeof value === 'string' ? new Date(value) : value
  if (!Number.isFinite(instant.getTime())) return missing
  return (withTime ? dateTime : date).format(instant)
}
