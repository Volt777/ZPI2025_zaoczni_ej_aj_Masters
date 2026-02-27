import { addDays, daysBetween } from './dateUtils'
import { round4 } from './math'
import { REQUEST_TIMEOUT_MESSAGE } from './errorHandling'

const MAX_DAYS_PER_REQUEST = 93
const NBP_BASE = 'https://api.nbp.pl/api'
const REQUEST_TIMEOUT_MS = 30000
export { REQUEST_TIMEOUT_MESSAGE }

/**
 * Fetches JSON from the NBP API with timeout support.
 * @param {string} url
 * @param {AbortSignal} signal
 * @returns {Promise<any>}
 */
async function fetchJson(url, signal) {
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' }, signal })
    if (!res.ok) {
      const text = await res.text().catch(() => '')
      throw new Error(`NBP ${res.status} ${text}`)
    }
    return res.json()
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error(REQUEST_TIMEOUT_MESSAGE)
    }
    throw err
  }
}

/**
 * Fetches a single NBP rate chunk for a currency code.
 * @param {string} code
 * @param {string} start
 * @param {string} end
 * @param {AbortSignal} signal
 * @returns {Promise<{ date: string, rate: number }[]>}
 */
async function fetchMidRatesChunk(code, start, end, signal) {
  const url = `${NBP_BASE}/exchangerates/rates/a/${code}/${start}/${end}/?format=json`
  const json = await fetchJson(url, signal)

  const rates = (json?.rates || []).map(r => ({
    date: r.effectiveDate,
    rate: round4(r.mid),
  }))

  return rates
}

/**
 * Fetches a currency rate range, split into NBP-sized chunks.
 * @param {string} code
 * @param {string} start
 * @param {string} end
 * @param {AbortSignal} signal
 * @returns {Promise<{ date: string, rate: number }[]>}
 */
async function fetchMidRatesRange(code, start, end, signal) {
  if (code === 'PLN') return []

  const out = []
  let curStart = start

  while (curStart <= end) {
    const chunkEnd = (() => {
      const maxEnd = addDays(curStart, MAX_DAYS_PER_REQUEST - 1)
      return maxEnd < end ? maxEnd : end
    })()

    const chunk = await fetchMidRatesChunk(code.toLowerCase(), curStart, chunkEnd, signal)
    out.push(...chunk)

    curStart = addDays(chunkEnd, 1)
  }

  return out
}

/**
 * Builds a real exchange-rate series for a base/quote pair.
 * @param {{ from: string, to: string, base: string, quote: string }} params
 * @returns {Promise<{ date: string, rate: number }[]>}
 */
export async function realSeries({ from, to, base, quote }) {
  const needBase = base !== 'PLN'
  const needQuote = quote !== 'PLN'

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const [basePln, quotePln] = await Promise.all([
      needBase ? fetchMidRatesRange(base, from, to, controller.signal) : Promise.resolve([]),
      needQuote ? fetchMidRatesRange(quote, from, to, controller.signal) : Promise.resolve([]),
    ])

    const mapBase = new Map(basePln.map(p => [p.date, p.rate]))
    const mapQuote = new Map(quotePln.map(p => [p.date, p.rate]))

    let dates = []

    if (base === 'PLN' && quote !== 'PLN') {
      dates = [...mapQuote.keys()].sort()
    } else if (base !== 'PLN' && quote === 'PLN') {
      dates = [...mapBase.keys()].sort()
    } else if (base !== 'PLN' && quote !== 'PLN') {
      dates = [...mapBase.keys()].filter(d => mapQuote.has(d)).sort()
    } else {
      const n = Math.max(0, daysBetween(from, to))
      dates = Array.from({ length: n + 1 }, (_, i) => addDays(from, i))
    }

    const points = dates.map(date => {
      let rate
      if (base === 'PLN' && quote !== 'PLN') {
        rate = round4(1 / mapQuote.get(date))
      } else if (base !== 'PLN' && quote === 'PLN') {
        rate = mapBase.get(date)
      } else if (base !== 'PLN' && quote !== 'PLN') {
        rate = round4(mapBase.get(date) / mapQuote.get(date))
      } else {
        rate = 1
      }

      return { date, rate: round4(rate) }
    })

    return points
  } finally {
    clearTimeout(timeoutId)
  }
}
