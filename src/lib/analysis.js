import { buildHistogram, coefVar, median, mode, round4, stdDev } from './math'

/**
 * Computes session counts and statistical measures for a rate series.
 * @param {{ date: string, rate: number }[]} points
 * @returns {{
 *   sessions: { up: number, flat: number, down: number },
 *   stats: { median: number|null, mode: number|null, stdDev: number|null, coefVar: number|null }
 * }}
 */
export function computeSessionsAndStats(points) {
  const rates = points.map(p => round4(p.rate))

  let up = 0
  let down = 0
  let flat = 0
  for (let i = 1; i < rates.length; i++) {
    if (rates[i] > rates[i - 1]) up++
    else if (rates[i] < rates[i - 1]) down++
    else flat++
  }

  return {
    sessions: { up, flat, down },
    stats: {
      median: median(rates),
      mode: mode(rates),
      stdDev: stdDev(rates),
      coefVar: coefVar(rates),
    },
  }
}

/**
 * Computes histogram bins for daily rate changes.
 * @param {{ date: string, rate: number }[]} points
 * @param {number} [binCount=12]
 * @returns {{ bins: { binStart: number, binEnd: number, binCenter: number, count: number }[], ticks: number[] }}
 */
export function computeHistogram(points, binCount = 12) {
  const rates = points.map(p => round4(p.rate))
  const deltas = []
  for (let i = 1; i < rates.length; i++) deltas.push(round4(rates[i] - rates[i - 1]))

  return buildHistogram(deltas, binCount)
}
