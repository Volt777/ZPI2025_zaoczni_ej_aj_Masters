import React, { useMemo, useState } from 'react'
import { CURRENCIES, PERIODS } from '../lib/constants'
import { computeSessionsAndStats } from '../lib/analysis'
import { rangeFromPeriod } from '../lib/dateRange'
import { resolveErrorMessage } from '../lib/errorHandling'
import { to4 } from '../lib/math'
import { realSeries } from '../lib/nbpClient'
import { Readonly, Select } from './FormControls'

const EMPTY_VALUE = '-'
const NO_MODE = 'No mode'

/**
 * Displays session counts in a table.
 * @param {{ sessions?: { up?: number, flat?: number, down?: number } }} props
 * @returns {JSX.Element}
 */
function SessionsTable({ sessions }) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th>Upward</th>
          <th>Unchanged</th>
          <th>Downward</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style={{ textAlign: 'right' }}>{sessions?.up ?? EMPTY_VALUE}</td>
          <td style={{ textAlign: 'right' }}>{sessions?.flat ?? EMPTY_VALUE}</td>
          <td style={{ textAlign: 'right' }}>{sessions?.down ?? EMPTY_VALUE}</td>
        </tr>
      </tbody>
    </table>
  )
}

/**
 * Displays statistical measures for a rate series.
 * @param {{ stats?: { median?: number|null, mode?: number|null, stdDev?: number|null, coefVar?: number|null }, unit: string }} props
 * @returns {JSX.Element}
 */
function StatsTable({ stats, unit }) {
  const modeValue = !stats ? EMPTY_VALUE : (stats.mode === null ? NO_MODE : to4(stats.mode))

  return (
    <table className="table">
      <thead>
        <tr>
          <th>Median ({unit})</th>
          <th>Mode ({unit})</th>
          <th>Standard Deviation ({unit})</th>
          <th>Variation Coefficient (unitless)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>{stats ? to4(stats.median) : EMPTY_VALUE}</td>
          <td>{modeValue}</td>
          <td>{stats ? to4(stats.stdDev) : EMPTY_VALUE}</td>
          <td>{stats ? to4(stats.coefVar) : EMPTY_VALUE}</td>
        </tr>
      </tbody>
    </table>
  )
}

/**
 * Section A: session counts and statistics.
 * @param {{ onError?: (message: string) => void }} props
 * @returns {JSX.Element}
 */
export default function SectionA({ onError }) {
  const [base, setBase] = useState('EUR')
  const [quote, setQuote] = useState('PLN')
  const [period, setPeriod] = useState('1W')
  const range = useMemo(() => rangeFromPeriod(period), [period])
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const unit = `${quote}/${base}`

  /**
   * Runs the API request and computes session and stats output.
   * @returns {Promise<void>}
   */
  async function runAnalysis() {
    onError?.('')
    setLoading(true)
    setResult(null)
    try {
      const points = await realSeries({ from: range.from, to: range.to, base, quote })
      setResult(computeSessionsAndStats(points))
    } catch (err) {
      const message = resolveErrorMessage(err)
      if (message) onError?.(message)
      else throw err
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="panel-left card">
        <div className="headerRow">
          <div>
            <span className="badge">Section A</span> Analysis parameters + session counts
          </div>
          <button onClick={runAnalysis} disabled={loading}>
            {loading ? 'Calculating...' : 'Calculate'}
          </button>
        </div>

        <div className="controls">
          <Select label="Base currency" value={base} onChange={setBase} options={CURRENCIES} />
          <Select label="Quote currency" value={quote} onChange={setQuote} options={CURRENCIES} />
          <Select label="Analysis period" value={period} onChange={setPeriod} options={PERIODS} />
          <Readonly label="To date" value={range.to} />
          <div />
          <div />
        </div>

        <div className="card card-muted">
          <div style={{ marginBottom: 8 }} className="badge">
            1.1 Quotation sessions
          </div>
          <SessionsTable sessions={result?.sessions} />
          <div className="smallNote">
            Definitions: upward/downward/unchanged compared to the previous trading session.
          </div>
        </div>
      </div>

      <div className="panel-right card">
        <div className="headerRow">
          <div>
            <span className="badge">Section A</span> Statistical measures
          </div>
        </div>

        <div className="card card-muted card-muted-tight">
          <div style={{ marginBottom: 8 }} className="badge">
            1.2 Statistical measures (rounded to 4 decimals)
          </div>
          <StatsTable stats={result?.stats} unit={unit} />
          <div className="smallNote">
            All measures are computed from values rounded to 4 decimals. If no value occurs more frequently than the
            others, "No mode" is shown.
          </div>
        </div>
      </div>
    </>
  )
}
