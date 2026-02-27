import React, { useMemo, useState } from 'react'
import { CURRENCIES, GRANULARITIES } from '../lib/constants'
import { computeHistogram } from '../lib/analysis'
import { rangeForGranularity } from '../lib/dateRange'
import { resolveErrorMessage } from '../lib/errorHandling'
import { realSeries } from '../lib/nbpClient'
import { Readonly, Select } from './FormControls'
import HistogramChart from './HistogramChart'

/**
 * Section B: histogram generation.
 * @param {{ onError?: (message: string) => void }} props
 * @returns {JSX.Element}
 */
export default function SectionB({ onError }) {
  const [base, setBase] = useState('EUR')
  const [quote, setQuote] = useState('PLN')
  const [granularity, setGranularity] = useState('MONTHLY')
  const range = useMemo(() => rangeForGranularity(granularity), [granularity])
  const [loading, setLoading] = useState(false)
  const [hist, setHist] = useState(null)

  /**
   * Runs the API request and computes histogram bins.
   * @returns {Promise<void>}
   */
  async function runHistogram() {
    onError?.('')
    setLoading(true)
    setHist(null)
    try {
      const points = await realSeries({ from: range.from, to: range.to, base, quote })
      setHist(computeHistogram(points))
    } catch (err) {
      const message = resolveErrorMessage(err)
      if (message) onError?.(message)
      else throw err
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bottom-panel card">
      <div className="headerRow">
        <div>
          <span className="badge">Section B</span> Histogram (12 equal-width bins)
        </div>
        <button onClick={runHistogram} disabled={loading}>
          {loading ? 'Generating...' : 'Generate histogram'}
        </button>
      </div>

      <div className="controls">
        <Select label="Base currency" value={base} onChange={setBase} options={CURRENCIES} />
        <Select label="Quote currency" value={quote} onChange={setQuote} options={CURRENCIES} />
        <Select label="Analysis period" value={granularity} onChange={setGranularity} options={GRANULARITIES} />
        <Readonly label="To date" value={range.to} />
        <div />
        <div />
      </div>

      <div className="card card-muted">
        <HistogramChart bins={hist?.bins} ticks={hist?.ticks} height={360} />
      </div>

      <div className="smallNote">
        Changes are computed as differences between exchange-rate values from consecutive trading sessions. The
        histogram shows frequency per interval; the X axis shows bin start points, and 0 is marked on the chart.
      </div>
    </div>
  )
}
