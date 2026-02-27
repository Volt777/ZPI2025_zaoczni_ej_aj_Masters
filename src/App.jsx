import React, { useState } from 'react'
import SectionA from './components/SectionA'
import SectionB from './components/SectionB'

/**
 * Root application component.
 * @returns {JSX.Element}
 */
export default function App() {
  const [error, setError] = useState('')

  return (
    <div className="app-layout">
      <div className="card app-header">
        <h1>NBP currency spot exchange rate analysis system</h1>
        <div className="sub">Data is fetched from the NBP API each time.</div>
        {error && <div className="alert">{error}</div>}
      </div>

      <div className="top-panel">
        <SectionA onError={setError} />
      </div>

      <SectionB onError={setError} />
    </div>
  )
}
