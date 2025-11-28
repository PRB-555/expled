import React from 'react'

export default function Header({ onExport, onImport }) {
  return (
    <header className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-2xl font-extrabold" style={{ color: 'var(--expled-ink)' }}>
          EXPLED <span className="ml-2 inline-block px-2 py-1 bg-red-50 text-expled-accent-dark font-semibold rounded-full">v1</span>
        </h1>
        <p className="text-sm text-gray-600">Track income & expenses • Charts • LocalStorage • CSV backup</p>
      </div>

      <div className="flex items-center gap-2">
        <button onClick={onExport} className="px-4 py-2 rounded btn-primary shadow">Export CSV</button>
        <label className="px-4 py-2 rounded bg-white border cursor-pointer">
          Import
          <input
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) onImport(e.target.files[0])
              e.target.value = null
            }}
          />
        </label>
      </div>
    </header>
  )
}
