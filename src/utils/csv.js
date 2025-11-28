// simple CSV export / import for the txn format
export function exportToCSV(txns) {
  const header = ['id', 'type', 'amount', 'category', 'note', 'date']
  const rows = txns.map(t => [
    t.id,
    t.type,
    t.amount,
    t.category,
    `"${(t.note || '').replace(/"/g, '""')}"`,
    t.date
  ].join(','))
  return header.join(',') + '\n' + rows.join('\n')
}

export function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/)
  const out = []
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].match(/(".*?"|[^,]+)(?=\s*,|\s*$)/g).map(c => c.replace(/^"|"$/g, '').replace(/""/g, '"'))
    if (cols.length >= 6) {
      out.push({
        id: cols[0] || undefined,
        type: cols[1],
        amount: Number(cols[2] || 0),
        category: cols[3],
        note: cols[4] || '',
        date: cols[5]
      })
    }
  }
  return out
}
