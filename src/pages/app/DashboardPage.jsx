import React, { useEffect, useMemo, useState } from 'react'
import { apiMyAccounts } from '../../api/accountApi.js'
import { apiHistory } from '../../api/transactionApi.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { useUI } from '../../context/UIContext.jsx'
import { fmtMoney, fmtDateTime, normalizeType } from '../../lib/format.js'
import { ArrowDownLeft, ArrowUpRight, Repeat2, Wallet, RefreshCw } from 'lucide-react'
import { Line } from 'react-chartjs-2'
import 'chart.js/auto'

function Stat({ title, value, sub, icon:Icon }) {
  return (
    <div className="glass p-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-white/60">{title}</div>
        <Icon size={18} className="opacity-70" />
      </div>
      <div className="mt-2 text-2xl font-extrabold">{value}</div>
      {sub && <div className="mt-1 text-xs text-white/50">{sub}</div>}
    </div>
  )
}

export default function DashboardPage() {
  const { user, setUser } = useAuth()
  const { pushToast } = useUI()
  const [accounts, setAccounts] = useState([])
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const acc = await apiMyAccounts()
      setAccounts(acc || [])
      // refresh header user data if backend returns it somewhere else? keep as-is.
      if (Array.isArray(acc) && acc.length) {
        setUser(prev => ({ ...prev, accountNumber: acc[0].accountNumber ?? prev?.accountNumber, balance: acc[0].balance ?? prev?.balance }))
      }
      const h = await apiHistory()
      setHistory(Array.isArray(h) ? h : [])
    } catch (err) {
      pushToast('error', err?.response?.data?.message || 'Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const totals = useMemo(() => {
    let dep = 0, wit = 0, tr = 0
    for (const t of history) {
      const type = normalizeType(t.type)
      const amt = Number(t.amount || 0)
      if (type === 'DEPOSIT') dep += amt
      else if (type === 'WITHDRAW') wit += amt
      else if (type === 'TRANSFER') tr += amt
    }
    return { dep, wit, tr }
  }, [history])

  const chartData = useMemo(() => {
    const last = [...history].slice(-12)
    return {
      labels: last.map(x => fmtDateTime(x.timestamp)).map(s => s.split(',')[0]),
      datasets: [
        {
          label: 'Current Balance',
          data: last.map(x => Number(x.currentBalance ?? x.current_balance ?? x.current_balance ?? x.currentBalance ?? 0)),
          tension: 0.35,
        },
      ],
    }
  }, [history])

  const lastTx = useMemo(() => [...history].slice(-6).reverse(), [history])

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-2xl md:text-3xl font-extrabold tracking-tight">Hi {user?.fullName || user?.username} 👋</div>
          <div className="text-sm text-white/65 mt-1">Here’s a quick overview of your banking activity.</div>
        </div>
        <button onClick={load} className="btn-ghost no-print"><RefreshCw size={18} /> Refresh</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Stat title="Accounts" value={accounts?.length ?? 0} sub="From /accounts/my" icon={Wallet} />
        <Stat title="Total Deposits" value={fmtMoney(totals.dep)} sub="From /transactions/history" icon={ArrowDownLeft} />
        <Stat title="Total Withdrawals" value={fmtMoney(totals.wit)} sub="From /transactions/history" icon={ArrowUpRight} />
        <Stat title="Total Transfers" value={fmtMoney(totals.tr)} sub="From /transactions/history" icon={Repeat2} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="glass p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-extrabold">Balance trend</div>
              <div className="text-xs text-white/55">Last 12 movements</div>
            </div>
          </div>
          <div className="mt-4 h-[260px]">
            <Line data={chartData} options={{ maintainAspectRatio:false, plugins:{legend:{labels:{color:'#fff'}}}, scales:{x:{ticks:{color:'#b7b7c7'}}, y:{ticks:{color:'#b7b7c7'}}} }} />
          </div>
        </div>

        <div className="glass p-5">
          <div className="font-extrabold">Latest transactions</div>
          <div className="text-xs text-white/55 mt-1">Newest first</div>

          <div className="mt-4 space-y-2">
            {loading && <div className="text-sm text-white/60">Loading...</div>}
            {!loading && lastTx.length === 0 && <div className="text-sm text-white/60">No transactions yet.</div>}
            {lastTx.map(t => (
              <div key={t.id} className="flex items-center justify-between rounded-xl bg-white/5 border border-white/10 px-3 py-2">
                <div>
                  <div className="text-sm font-semibold">{normalizeType(t.type)}</div>
                  <div className="text-xs text-white/55">{fmtDateTime(t.timestamp)}</div>
                </div>
                <div className="text-sm font-extrabold">{fmtMoney(t.amount)}</div>
              </div>
            ))}
          </div>

          <div className="mt-4 text-xs text-white/45">
            If you ever see transactions for a new user, that usually means the backend is returning history for a shared/default account.
            This UI always relies on your authenticated endpoints, but your backend should filter by the logged-in user’s account.
          </div>
        </div>
      </div>
    </div>
  )
}
