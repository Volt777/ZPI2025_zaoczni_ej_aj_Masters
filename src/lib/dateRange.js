import { formatDate } from './dateUtils'

/**
 * Builds a date range ending today based on the selected period.
 * @param {'1W'|'2W'|'1M'|'1Q'|'6M'|'1Y'} period
 * @returns {{ from: string, to: string }}
 */
export function rangeFromPeriod(period) {
  const to = new Date()
  const from = new Date(to)
  switch (period) {
    case '1W': from.setDate(from.getDate() - 7); break
    case '2W': from.setDate(from.getDate() - 14); break
    case '1M': from.setMonth(from.getMonth() - 1); break
    case '1Q': from.setMonth(from.getMonth() - 3); break
    case '6M': from.setMonth(from.getMonth() - 6); break
    case '1Y': from.setFullYear(from.getFullYear() - 1); break
    default: from.setDate(from.getDate() - 7)
  }
  return { from: formatDate(from), to: formatDate(to) }
}

/**
 * Builds a date range ending today for a histogram granularity.
 * @param {'MONTHLY'|'QUARTERLY'} granularity
 * @returns {{ from: string, to: string }}
 */
export function rangeForGranularity(granularity) {
  const to = new Date()
  const from = new Date(to)
  if (granularity === 'MONTHLY') from.setMonth(from.getMonth() - 1)
  else from.setMonth(from.getMonth() - 3)
  return { from: formatDate(from), to: formatDate(to) }
}
