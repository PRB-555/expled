import React from 'react'

export default function TransactionsList({ items, onDelete }) {
  return (
    <div className="card p-4 mb-6">
      <h3 className="font-semibold mb-3">Transactions ({items.length})</h3>
      <div className="space-y-2 max-h-64 overflow-auto">
        {items.map(t => (
          <div key={t.id} className="flex items-center justify-between p-2 border rounded">
            <div>
              <div className="font-semibold">{t.note || t.category}</div>
              <div className="text-xs text-gray-500">{t.category} • {t.date}</div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="font-bold" style={{ color: t.type === 'income' ? 'var(--expled-ink)' : 'var(--expled-accent-dark)' }}>₹ {Number(t.amount).toFixed(2)}</div>
                <div className="text-xs text-gray-500">{t.type}</div>
              </div>
              <button onClick={() => onDelete(t.id)} className="px-3 py-1 rounded text-sm border">Delete</button>
            </div>
          </div>
        ))}
        {items.length === 0 && <div className="text-sm text-gray-500">No transactions in this range.</div>}
      </div>
    </div>
  )
}
