import React, { useMemo } from 'react'
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'
import { Pie, Line, Bar } from 'react-chartjs-2'

// Register ChartJS components globally
ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

export default function Analytics({ transactions }) {
  
  // 1. Pie Chart Data: Expense by Category
  const pieData = useMemo(() => {
    const catMap = {}
    transactions.forEach(t => {
      if (t.type === 'expense') {
        catMap[t.category] = (catMap[t.category] || 0) + Number(t.amount || 0)
      }
    })
    
    const labels = Object.keys(catMap)
    return {
      labels,
      datasets: [
        {
          data: Object.values(catMap),
          backgroundColor: labels.map((_, i) => 
            i % 2 ? 'rgba(200, 0, 54, 0.85)' : 'rgba(255, 105, 105, 0.85)'
          ),
          borderColor: '#fff',
          borderWidth: 1,
        },
      ],
    }
  }, [transactions])

  // 2. Bar Chart Data: Income vs Expense (Grouped by Date)
  const barData = useMemo(() => {
    // Group by Date first
    const dateMap = {}
    // Sort transactions by date ascending for the chart
    const sorted = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date))
    
    sorted.forEach(t => {
      if (!dateMap[t.date]) dateMap[t.date] = { income: 0, expense: 0 }
      if (t.type === 'income') dateMap[t.date].income += Number(t.amount)
      else dateMap[t.date].expense += Number(t.amount)
    })

    const labels = Object.keys(dateMap)
    
    return {
      labels,
      datasets: [
        {
          label: 'Expense',
          data: labels.map(d => dateMap[d].expense),
          backgroundColor: 'rgba(200, 0, 54, 0.8)',
          borderRadius: 4,
        },
        {
          label: 'Income',
          data: labels.map(d => dateMap[d].income),
          backgroundColor: '#0C1844',
          borderRadius: 4,
        }
      ]
    }
  }, [transactions])

  // 3. Line Chart: Net Cumulative (Balance trend over the filtered period)
  const lineData = useMemo(() => {
    const sorted = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date))
    let runningBalance = 0
    const dataPoints = sorted.map(t => {
      const amt = Number(t.amount)
      runningBalance += (t.type === 'income' ? amt : -amt)
      return runningBalance
    })

    return {
      labels: sorted.map(t => t.date), // Simple date labels
      datasets: [
        {
          label: 'Cumulative Balance Trend',
          data: dataPoints,
          borderColor: '#0C1844',
          backgroundColor: 'rgba(12, 24, 68, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 2
        }
      ]
    }
  }, [transactions])

  const options = {
    responsive: true,
    plugins: {
      legend: { position: 'bottom' },
    },
    scales: {
      y: { beginAtZero: true }
    }
  }

  if (transactions.length === 0) {
    return <div className="card p-6 text-center text-gray-500">No data available for charts within this range.</div>
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Category Breakdown */}
      <div className="card p-4 col-span-1">
        <h4 className="font-semibold mb-3 text-center">Expense Breakdown</h4>
        <div className="h-64 flex items-center justify-center">
          <Pie data={pieData} options={options} />
        </div>
      </div>

      <div className="col-span-1 md:col-span-2 space-y-4">
        {/* Income vs Expense Bar */}
        <div className="card p-4">
          <h4 className="font-semibold mb-3">Income vs Expense</h4>
          <div className="h-48">
             <Bar data={barData} options={{ ...options, maintainAspectRatio: false }} />
          </div>
        </div>

        {/* Balance Trend Line */}
        <div className="card p-4">
          <h4 className="font-semibold mb-3">Balance Trend</h4>
          <div className="h-48">
            <Line data={lineData} options={{ ...options, maintainAspectRatio: false }} />
          </div>
        </div>
      </div>
    </div>
  )
}