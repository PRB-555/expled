import React, { useEffect, useMemo, useState } from 'react'
import Header from './components/Header'
import AddTransaction from './components/AddTransaction'
import Controls from './components/Controls'
import TransactionsList from './components/TransactionsList'
import Analytics from './components/Analytics'
import { loadTxns, saveTxns, uid } from './utils/storage'
import { exportToCSV, parseCSV } from './utils/csv'

const DEFAULT_CATEGORIES = ['Food', 'Travel', 'Bills', 'Shopping', 'Other']

function startOfWeek(date) {
  const d = new Date(date); const day = d.getDay(); const diff = d.getDate() - day + (day === 0 ? -6 : 1); d.setDate(diff); d.setHours(0,0,0,0); return d
}
function endOfWeek(date) {
  const s = startOfWeek(date); s.setDate(s.getDate() + 6); s.setHours(23,59,59,999); return s
}

export default function App() {
  const [transactions, setTransactions] = useState(() => loadTxns())
  const [categories, setCategories] = useState(() => {
    const c = new Set(DEFAULT_CATEGORIES)
    loadTxns().forEach(t => c.add(t.category || 'Other'))
    return Array.from(c)
  })

  // UI states
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('date_desc')
  const [filterRange, setFilterRange] = useState('month')
  const [customFrom, setCustomFrom] = useState('')
  const [customTo, setCustomTo] = useState('')

  useEffect(() => { saveTxns(transactions) }, [transactions])

  // Derived filtered list
  const filtered = useMemo(() => {
    let list = transactions.slice()
    
    // 1. Search Filter
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter(t => 
        (t.note || '').toLowerCase().includes(q) || 
        String(t.amount).includes(q) || 
        (t.category || '').toLowerCase().includes(q)
      )
    }

    // 2. Date Range Filter
    const now = new Date()
    if (filterRange === 'day') {
      const ymd = new Date().toISOString().slice(0, 10)
      list = list.filter(t => t.date === ymd)
    } else if (filterRange === 'week') {
      const s = startOfWeek(now), e = endOfWeek(now)
      list = list.filter(t => { const d = new Date(t.date); return d >= s && d <= e })
    } else if (filterRange === 'month') {
      const mm = now.getMonth(), yyyy = now.getFullYear()
      list = list.filter(t => { const d = new Date(t.date); return d.getMonth() === mm && d.getFullYear() === yyyy })
    } else if (filterRange === 'custom' && customFrom && customTo) {
      const s = new Date(customFrom), e = new Date(customTo); e.setHours(23,59,59,999)
      list = list.filter(t => { const d = new Date(t.date); return d >= s && d <= e })
    }

    // 3. Sorting
    if (sort === 'date_desc') list.sort((a, b) => new Date(b.date) - new Date(a.date))
    else if (sort === 'date_asc') list.sort((a, b) => new Date(a.date) - new Date(b.date))
    else if (sort === 'amount_desc') list.sort((a, b) => b.amount - a.amount)
    else if (sort === 'amount_asc') list.sort((a, b) => a.amount - b.amount)
    
    return list
  }, [transactions, query, sort, filterRange, customFrom, customTo])

  // FIX: Calculate totals based on 'filtered' view, not all 'transactions'
  const totals = useMemo(() => {
    let income = 0, expense = 0
    filtered.forEach(t => { 
      if (t.type === 'income') income += Number(t.amount || 0); 
      else expense += Number(t.amount || 0) 
    })
    return { income, expense, net: income - expense }
  }, [filtered]) // Dependent on filtered now

  function addTransaction(txn) {
    const t = { id: uid(), ...txn }
    setTransactions(prev => [t, ...prev])
    if (!categories.includes(t.category)) setCategories(prev => [t.category, ...prev])
  }

  function deleteTransaction(id) {
    if(window.confirm("Are you sure you want to delete this transaction?")) {
        setTransactions(prev => prev.filter(t => t.id !== id))
    }
  }

  function addCategory(cat) {
    if (!categories.includes(cat)) setCategories(prev => [cat, ...prev])
  }

  function handleExport() {
    const csv = exportToCSV(transactions)
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = `expled_export_${new Date().toISOString().slice(0,10)}.csv`; a.click(); URL.revokeObjectURL(url)
  }

  function handleImport(file) {
    const reader = new FileReader()
    reader.onload = e => {
      try {
        const parsed = parseCSV(e.target.result)
        if(!parsed || parsed.length === 0) throw new Error("No valid data")
        
        setTransactions(prev => {
          // Merge logic: Map by ID to prevent duplicates
          const map = new Map(prev.map(p => [p.id, p]))
          parsed.forEach(p => map.set(p.id || uid(), p))
          return Array.from(map.values())
        })
        
        // Update categories from import
        const cats = new Set(categories)
        parsed.forEach(p => cats.add(p.category || 'Other'))
        setCategories(Array.from(cats))
        
        alert(`Successfully imported ${parsed.length} transactions.`)
      } catch (err) { 
        console.error(err)
        alert('Failed to parse CSV. Check console for details.') 
      }
    }
    reader.readAsText(file)
  }

  return (
    <main className="max-w-6xl mx-auto p-4 md:p-6 pb-20">
      <Header onExport={handleExport} onImport={(f) => handleImport(f)} />
      
      {/* Summary Cards */}
      <section className="grid grid-cols-3 gap-4 mb-6">
        <div className="card p-4 flex flex-col justify-center">
          <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">Income</div>
          <div className="text-xl md:text-2xl font-bold text-expled-ink">₹ {totals.income.toFixed(2)}</div>
        </div>
        <div className="card p-4 flex flex-col justify-center">
          <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">Expense</div>
          <div className="text-xl md:text-2xl font-bold text-expled-accent-dark">₹ {totals.expense.toFixed(2)}</div>
        </div>
        <div className="card p-4 flex flex-col justify-center">
          <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">Net Balance</div>
          <div className={`text-xl md:text-2xl font-bold ${totals.net >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            ₹ {totals.net.toFixed(2)}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
            <AddTransaction categories={categories} onAdd={addTransaction} addCategory={addCategory} />
            <Controls 
                query={query} setQuery={setQuery} 
                sort={sort} setSort={setSort}
                filterRange={filterRange} setFilterRange={setFilterRange}
                customFrom={customFrom} setCustomFrom={setCustomFrom}
                customTo={customTo} setCustomTo={setCustomTo}
            />
        </div>
        
        <div className="lg:col-span-2 space-y-6">
            {/* FIX: Pass filtered transactions to Analytics so charts match the list */}
            <Analytics transactions={filtered} />
            <TransactionsList items={filtered} onDelete={deleteTransaction} />
        </div>
      </div>

      <footer className="mt-12 text-center text-sm text-gray-400">
        EXPLED v1.0 • Local Storage Only • Data is safe on your device
      </footer>
    </main>
  )
}