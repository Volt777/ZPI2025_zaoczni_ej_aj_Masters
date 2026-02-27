import React from 'react'

/**
 * Labeled select input.
 * @param {{ label: string, value: string, onChange: (value: string) => void, options: { value: string, label: string }[] }} props
 * @returns {JSX.Element}
 */
export function Select({ label, value, onChange, options }) {
  return (
    <div>
      <label>{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)}>
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  )
}

/**
 * Labeled read-only input.
 * @param {{ label: string, value: string }} props
 * @returns {JSX.Element}
 */
export function Readonly({ label, value }) {
  return (
    <div>
      <label>{label}</label>
      <input value={value} readOnly />
    </div>
  )
}
