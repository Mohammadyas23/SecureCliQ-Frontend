import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiDeposit, apiHistory, apiTransfer, apiWithdraw } from '../../api/transactionApi.js'
import { apiMyAccounts } from '../../api/accountApi.js'
import { useUI } from '../../context/UIContext.jsx'
import { fmtMoney, fmtDateTime, normalizeType } from '../../lib/format.js'
import { ArrowDownLeft, ArrowUpRight, Repeat2, Printer, RefreshCw } from 'lucide-react'

function withinRange(ts, from, to) {
  if (!from && !to) return true
  const d = new Date(ts)
  if (from) {
    const f = new Date(from + 'T00:00:00')
    if (d < f) return false
  }
  if (to) {
    const t = new Date(to + 'T23:59:59')
    if (d > t) return false
  }
  return true
}

export default function TransactionsPage() {
  const { pushToast } = useUI()
  const nav = useNavigate()
  const [accounts, setAccounts] = useState([])
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  const [filter, setFilter] = useState({
    type: 'ALL',
    from: '',
    to: '',
    min: '',
    max: '',
    q: '',
  })

  const [ops, setOps] = useState({
    deposit: '',
    withdraw: '',
    toAccount: '',
    transferAmount: '',
  })

  const load = async () => {
    setLoading(true)
    try {
      const acc = await apiMyAccounts()
      setAccounts(acc || [])
      const h = await apiHistory()
      setHistory(Array.isArray(h) ? h : [])
    } catch (err) {
      pushToast('error', err?.response?.data?.message || 'Failed to load history')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    return history
      .filter(t => filter.type === 'ALL' ? true : normalizeType(t.type) === filter.type)
      .filter(t => withinRange(t.timestamp, filter.from, filter.to))
      .filter(t => {
        const amt = Number(t.amount || 0)
        if (filter.min && amt < Number(filter.min)) return false
        if (filter.max && amt > Number(filter.max)) return false
        return true
      })
      .filter(t => {
        if (!filter.q) return true
        const q = filter.q.toLowerCase()
        return String(t.id).includes(q) || String(t.type).toLowerCase().includes(q) || String(t.accountNumber || '').includes(q)
      })
      .slice()
      .reverse()
  }, [history, filter])

  const doDeposit = async () => {
    const amount = Number(ops.deposit)
    if (!amount || amount <= 0) return pushToast('error', 'Enter a valid deposit amount')
    try {
      await apiDeposit(amount)
      pushToast('success', 'Deposit done')
      setOps(o => ({ ...o, deposit: '' }))
      await load()
    } catch (err) { pushToast('error', err?.response?.data?.message || 'Deposit failed') }
  }

  const doWithdraw = async () => {
    const amount = Number(ops.withdraw)
    if (!amount || amount <= 0) return pushToast('error', 'Enter a valid withdraw amount')
    try {
      await apiWithdraw(amount)
      pushToast('success', 'Withdraw done')
      setOps(o => ({ ...o, withdraw: '' }))
      await load()
    } catch (err) { pushToast('error', err?.response?.data?.message || 'Withdraw failed') }
  }

  const doTransfer = async () => {
    const amount = Number(ops.transferAmount)
    if (!ops.toAccount) return pushToast('error', 'Enter destination account number')
    if (!amount || amount <= 0) return pushToast('error', 'Enter a valid transfer amount')
    try {
      await apiTransfer({ toAccount: ops.toAccount, amount })
      pushToast('success', 'Transfer done')
      setOps(o => ({ ...o, toAccount: '', transferAmount: '' }))
      await load()
    } catch (err) { pushToast('error', err?.response?.data?.message || 'Transfer failed') }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-2xl font-extrabold">Transactions</div>
          <div className="text-sm text-white/65 mt-1">Filter, print, and manage operations.</div>
        </div>
        <button onClick={load} className="btn-ghost"><RefreshCw size={18} /> Refresh</button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="glass p-5 space-y-4">
          <div className="font-extrabold">Quick operations</div>

          <div className="rounded-xl bg-white/5 border border-white/10 p-4">
            <div className="flex items-center gap-2 font-semibold"><ArrowDownLeft size={18} /> Deposit</div>
            <div className="mt-3 flex gap-2">
              <input className="input" value={ops.deposit} onChange={e=>setOps(o=>({...o, deposit:e.target.value}))} placeholder="amount" />
              <button className="btn-primary" onClick={doDeposit}>Go</button>
            </div>
          </div>

          <div className="rounded-xl bg-white/5 border border-white/10 p-4">
            <div className="flex items-center gap-2 font-semibold"><ArrowUpRight size={18} /> Withdraw</div>
            <div className="mt-3 flex gap-2">
              <input className="input" value={ops.withdraw} onChange={e=>setOps(o=>({...o, withdraw:e.target.value}))} placeholder="amount" />
              <button className="btn-primary" onClick={doWithdraw}>Go</button>
            </div>
          </div>

          <div className="rounded-xl bg-white/5 border border-white/10 p-4">
            <div className="flex items-center gap-2 font-semibold"><Repeat2 size={18} /> Transfer (internal)</div>
            <div className="mt-3 space-y-2">
              <input className="input" value={ops.toAccount} onChange={e=>setOps(o=>({...o, toAccount:e.target.value}))} placeholder="toAccount (account number)" />
              <div className="flex gap-2">
                <input className="input" value={ops.transferAmount} onChange={e=>setOps(o=>({...o, transferAmount:e.target.value}))} placeholder="amount" />
                <button className="btn-primary" onClick={doTransfer}>Go</button>
              </div>
              <div className="text-xs text-white/45">
                These endpoints operate on your authenticated user (service chooses the user’s account).
              </div>
            </div>
          </div>
        </div>

        <div className="glass p-5 xl:col-span-2 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="font-extrabold">History</div>
              <div className="text-xs text-white/55">{filtered.length} items</div>
            </div>
            <button className="btn-ghost" onClick={() => nav('/print/statement')}><Printer size={18} /> Print statement</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
            <select className="input md:col-span-1" value={filter.type} onChange={e=>setFilter(f=>({...f, type:e.target.value}))}>
              <option value="ALL">All</option>
              <option value="DEPOSIT">Deposit</option>
              <option value="WITHDRAW">Withdraw</option>
              <option value="TRANSFER">Transfer</option>
            </select>
            <input className="input md:col-span-1" type="date" value={filter.from} onChange={e=>setFilter(f=>({...f, from:e.target.value}))} />
            <input className="input md:col-span-1" type="date" value={filter.to} onChange={e=>setFilter(f=>({...f, to:e.target.value}))} />
            <input className="input md:col-span-1" value={filter.min} onChange={e=>setFilter(f=>({...f, min:e.target.value}))} placeholder="min" />
            <input className="input md:col-span-1" value={filter.max} onChange={e=>setFilter(f=>({...f, max:e.target.value}))} placeholder="max" />
          </div>
          <input className="input" value={filter.q} onChange={e=>setFilter(f=>({...f, q:e.target.value}))} placeholder="search: id / type / account" />

          <div className="overflow-auto rounded-2xl border border-white/10">
            <table className="min-w-full text-sm">
              <thead className="bg-white/5 text-white/70">
                <tr>
                  <th className="text-left p-3">ID</th>
                  <th className="text-left p-3">Type</th>
                  <th className="text-left p-3">Amount</th>
                  <th className="text-left p-3">Previous</th>
                  <th className="text-left p-3">Current</th>
                  <th className="text-left p-3">When</th>
                  <th className="text-left p-3">Print</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr><td className="p-3 text-white/60" colSpan={7}>Loading...</td></tr>
                )}
                {!loading && filtered.length === 0 && (
                  <tr><td className="p-3 text-white/60" colSpan={7}>No transactions.</td></tr>
                )}
                {!loading && filtered.map(t => (
                  <tr key={t.id} className="border-t border-white/10 hover:bg-white/5">
                    <td className="p-3 font-semibold">{t.id}</td>
                    <td className="p-3">{normalizeType(t.type)}</td>
                    <td className="p-3 font-extrabold">{fmtMoney(t.amount)}</td>
                    <td className="p-3">{fmtMoney(t.previousBalance)}</td>
                    <td className="p-3">{fmtMoney(t.currentBalance)}</td>
                    <td className="p-3 text-white/65">{fmtDateTime(t.timestamp)}</td>
                    <td className="p-3">
                      <button className="btn-ghost" onClick={() => nav(`/print/transaction/${t.id}`)}>
                        <Printer size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="text-xs text-white/45">
            Important: account selection for history depends on your backend implementation. If history looks “shared”, fix backend to filter by the authenticated user’s account_number.
          </div>
        </div>
      </div>
    </div>
  )
}
