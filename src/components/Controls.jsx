import React from 'react'

export default function Controls({ query, setQuery, sort, setSort, filterRange, setFilterRange, customFrom, setCustomFrom, customTo, setCustomTo }) {
  return (
    <div className="card p-4 mb-6">
      <div className="flex gap-3 items-end">
        <div className="flex-1">
          <label className="text-xs font-semibold">Search</label>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search note, category or amount" className="mt-1 w-full border rounded px-2 py-1" />
        </div>

        <div>
          <label className="text-xs font-semibold">Sort</label>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="mt-1 border rounded px-2 py-1">
            <option value="date_desc">Newest</option>
            <option value="date_asc">Oldest</option>
            <option value="amount_desc">Amount desc</option>
            <option value="amount_asc">Amount asc</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold">Range</label>
          <select value={filterRange} onChange={(e) => setFilterRange(e.target.value)} className="mt-1 border rounded px-2 py-1">
            <option value="day">Today</option>
            <option value="week">This week</option>
            <option value="month">This month</option>
            <option value="custom">Custom</option>
          </select>
        </div>

        {filterRange === 'custom' && (
          <div className="flex gap-2">
            <input type="date" value={customFrom} onChange={e => setCustomFrom(e.target.value)} className="mt-1 border rounded px-2 py-1" />
            <input type="date" value={customTo} onChange={e => setCustomTo(e.target.value)} className="mt-1 border rounded px-2 py-1" />
          </div>
        )}
      </div>
    </div>
  )
}
