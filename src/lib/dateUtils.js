/**
 * Formats a Date instance as YYYY-MM-DD.
 * @param {Date} d
 * @returns {string}
 */
export function formatDate(d) {
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

/**
 * Adds days to a YYYY-MM-DD string and returns the new date string.
 * @param {string} yyyyMmDd
 * @param {number} days
 * @returns {string}
 */
export function addDays(yyyyMmDd, days) {
  const d = new Date(`${yyyyMmDd}T00:00:00`)
  d.setDate(d.getDate() + days)
  return formatDate(d)
}

/**
 * Calculates full days between two YYYY-MM-DD dates.
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
export function daysBetween(a, b) {
  const da = new Date(`${a}T00:00:00`)
  const db = new Date(`${b}T00:00:00`)
  return Math.floor((db - da) / (1000 * 60 * 60 * 24))
}
