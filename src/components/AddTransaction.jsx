import React, { useEffect, useState } from 'react'

export default function AddTransaction({ categories, onAdd, addCategory }) {
  const [type, setType] = useState('expense')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [category, setCategory] = useState(categories[0] || 'Other')
  const [newCat, setNewCat] = useState('')
  const [note, setNote] = useState('')

  useEffect(() => {
    // FIX: Only reset category if the current one is missing from list AND we aren't currently typing a new one
    if (categories.length > 0 && !categories.includes(category) && newCat === '') {
      setCategory(categories[0])
    }
  }, [categories, category, newCat])

  function submit(e) {
    e.preventDefault()
    const amt = Number(amount)
    if (!amt || amt <= 0) {
      alert('Enter a positive amount')
      return
    }
    
    // Logic: If newCat exists, use it. Otherwise use dropdown category.
    let finalCat = category
    if (newCat.trim()) {
      finalCat = newCat.trim()
      addCategory(finalCat) // Add to parent state
    }

    onAdd({
      type,
      amount: amt,
      category: finalCat,
      note,
      date
    })

    // Reset Form
    setAmount('')
    setNote('')
    setNewCat('')
    // Keep the current category or reset to top? Usually better to keep current or reset to top.
    // Let's reset to top to encourage categorization.
    setCategory(categories[0] || 'Other')
    setType('expense')
    // Keep date as today
    setDate(new Date().toISOString().slice(0, 10))
  }

  return (
    <form onSubmit={submit} className="card p-4">
        <h3 className="font-semibold mb-3 text-expled-ink">Add New</h3>
      <div className="flex flex-col gap-3">
        
        <div className="grid grid-cols-2 gap-3">
            <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Type</label>
                <div className="flex border rounded overflow-hidden">
                    <button type="button" onClick={() => setType('expense')} className={`flex-1 py-1 text-sm ${type === 'expense' ? 'bg-red-100 text-red-800 font-bold' : 'bg-gray-50'}`}>Exp</button>
                    <button type="button" onClick={() => setType('income')} className={`flex-1 py-1 text-sm ${type === 'income' ? 'bg-green-100 text-green-800 font-bold' : 'bg-gray-50'}`}>Inc</button>
                </div>
            </div>

            <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Amount (₹)</label>
                <input required value={amount} onChange={e => setAmount(e.target.value)} type="number" step="0.01" className="w-full border rounded px-2 py-1.5 focus:outline-none focus:border-expled-accent" placeholder="0.00" />
            </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
             <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Date</label>
                <input required value={date} onChange={e => setDate(e.target.value)} type="date" className="w-full border rounded px-2 py-1.5 focus:outline-none focus:border-expled-accent" />
             </div>
             <div>
                 <label className="block text-xs font-semibold text-gray-500 mb-1">Note (Opt)</label>
                 <input value={note} onChange={e => setNote(e.target.value)} placeholder="Lunch..." className="w-full border rounded px-2 py-1.5 focus:outline-none focus:border-expled-accent" />
             </div>
        </div>

        <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Category</label>
            <div className="flex gap-2">
                <select value={category} onChange={e => { setCategory(e.target.value); setNewCat('') }} className="flex-1 border rounded px-2 py-1.5 focus:outline-none focus:border-expled-accent bg-white">
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <input value={newCat} onChange={e => setNewCat(e.target.value)} placeholder="Or type new..." className="flex-1 border rounded px-2 py-1.5 focus:outline-none focus:border-expled-accent" />
            </div>
        </div>

        <button type="submit" className="mt-2 w-full py-2 rounded btn-primary font-semibold shadow-lg shadow-red-200">
            Add Transaction
        </button>
      </div>
    </form>
  )
}