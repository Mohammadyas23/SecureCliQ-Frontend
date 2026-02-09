import React, { useEffect, useMemo, useState } from 'react'
import { apiStatement } from '../../api/transactionApi.js'
import { useUI } from '../../context/UIContext.jsx'
import { fmtMoney, fmtDateTime, normalizeType } from '../../lib/format.js'
import { Pie } from 'react-chartjs-2'
import 'chart.js/auto'
import { Printer, RefreshCw } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function StatementPage() {
  const { pushToast } = useUI()
  const nav = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const s = await apiStatement()
      setData(s)
    } catch (err) {
      pushToast('error', err?.response?.data?.message || 'Failed to load statement')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const stats = useMemo(() => {
    const tx = data?.transactions || []
    let dep=0,wit=0,tr=0
    for (const t of tx) {
      const amt = Number(t.amount || 0)
      const type = normalizeType(t.type)
      if (type === 'DEPOSIT') dep += amt
      else if (type === 'WITHDRAW') wit += amt
      else if (type === 'TRANSFER') tr += amt
    }
    return { dep, wit, tr, count: tx.length }
  }, [data])

  const pieData = useMemo(() => ({
    labels: ['Deposits', 'Withdrawals', 'Transfers'],
    datasets: [{ data: [stats.dep, stats.wit, stats.tr] }],
  }), [stats])

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-2xl font-extrabold">Bank statement</div>
          <div className="text-sm text-white/65 mt-1">Summary + analytics.</div>
        </div>
        <div className="flex gap-2">
          <button className="btn-ghost" onClick={load}><RefreshCw size={18} /> Refresh</button>
          <button className="btn-ghost" onClick={() => nav('/print/statement')}><Printer size={18} /> Print</button>
        </div>
      </div>

      {loading && <div className="text-white/60">Loading...</div>}
      {!loading && !data && <div className="text-white/60">No statement.</div>}

      {data && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="glass p-5 xl:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-extrabold">Account</div>
                <div className="text-sm text-white/65 mt-1">{data.accountNumber}</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-white/55">Balance</div>
                <div className="text-3xl font-extrabold">{fmtMoney(data.balance)}</div>
              </div>
            </div>

            <div className="mt-4 overflow-auto rounded-2xl border border-white/10">
              <table className="min-w-full text-sm">
                <thead className="bg-white/5 text-white/70">
                  <tr>
                    <th className="text-left p-3">Type</th>
                    <th className="text-left p-3">Amount</th>
                    <th className="text-left p-3">Previous</th>
                    <th className="text-left p-3">Current</th>
                    <th className="text-left p-3">When</th>
                  </tr>
                </thead>
                <tbody>
                  {(data.transactions || []).slice().reverse().map((t, idx) => (
                    <tr key={idx} className="border-t border-white/10 hover:bg-white/5">
                      <td className="p-3">{normalizeType(t.type)}</td>
                      <td className="p-3 font-extrabold">{fmtMoney(t.amount)}</td>
                      <td className="p-3">{fmtMoney(t.previousBalance)}</td>
                      <td className="p-3">{fmtMoney(t.currentBalance)}</td>
                      <td className="p-3 text-white/65">{fmtDateTime(t.timestamp)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                <div className="text-xs text-white/55">Transactions</div>
                <div className="text-xl font-extrabold mt-1">{stats.count}</div>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                <div className="text-xs text-white/55">Deposits</div>
                <div className="text-xl font-extrabold mt-1">{fmtMoney(stats.dep)}</div>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                <div className="text-xs text-white/55">Withdrawals</div>
                <div className="text-xl font-extrabold mt-1">{fmtMoney(stats.wit)}</div>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                <div className="text-xs text-white/55">Transfers</div>
                <div className="text-xl font-extrabold mt-1">{fmtMoney(stats.tr)}</div>
              </div>
            </div>
          </div>

          <div className="glass p-5">
            <div className="font-extrabold">Distribution</div>
            <div className="text-xs text-white/55 mt-1">By transaction type</div>
            <div className="mt-4 h-[260px]">
              <Pie data={pieData} options={{ maintainAspectRatio:false, plugins:{legend:{labels:{color:'#fff'}}} }} />
            </div>
            <div className="text-xs text-white/45 mt-4">
              Endpoint: /transactions/statement
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
