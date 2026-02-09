import React, { useEffect, useState } from 'react'
import { apiMyAccounts } from '../../api/accountApi.js'
import { useUI } from '../../context/UIContext.jsx'
import { fmtMoney } from '../../lib/format.js'
import { Copy, RefreshCw } from 'lucide-react'

export default function AccountsPage() {
  const { pushToast } = useUI()
  const [accounts, setAccounts] = useState([])
  const [selected, setSelected] = useState(localStorage.getItem('securecliq_selected_acc') || '')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const acc = await apiMyAccounts()
      setAccounts(acc || [])
      if (!selected && acc?.[0]?.accountNumber) setSelected(acc[0].accountNumber)
    } catch (err) {
      pushToast('error', err?.response?.data?.message || 'Failed to load accounts')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  useEffect(() => {
    if (selected) localStorage.setItem('securecliq_selected_acc', selected)
  }, [selected])

  const copy = async (txt) => {
    try { await navigator.clipboard.writeText(String(txt)); pushToast('success', 'Copied') }
    catch { pushToast('error', 'Copy failed') }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-2xl font-extrabold">Your accounts</div>
          <div className="text-sm text-white/65 mt-1">Choose an account for SecureCliQ transfers.</div>
        </div>
        <button onClick={load} className="btn-ghost"><RefreshCw size={18} /> Refresh</button>
      </div>

      <div className="glass p-5">
        <div className="text-sm text-white/70 mb-2">Active account</div>
        <select className="input" value={selected} onChange={e=>setSelected(e.target.value)}>
          {accounts.map(a => (
            <option key={a.accountNumber} value={a.accountNumber}>
              {a.accountNumber} • Balance {fmtMoney(a.balance)}
            </option>
          ))}
        </select>
        <div className="text-xs text-white/45 mt-2">
          Note: your backend deposit/withdraw/history are per-user (service picks the first account). Secure transfers need explicit account number.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {loading && <div className="text-sm text-white/60">Loading...</div>}
        {!loading && accounts.length === 0 && <div className="text-sm text-white/60">No accounts.</div>}

        {accounts.map(a => (
          <div key={a.accountNumber} className="glass p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-white/55">Account number</div>
                <div className="text-lg font-extrabold">{a.accountNumber}</div>
              </div>
              <button className="btn-ghost" onClick={() => copy(a.accountNumber)} title="Copy">
                <Copy size={18} />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                <div className="text-xs text-white/55">Balance</div>
                <div className="text-xl font-extrabold mt-1">{fmtMoney(a.balance)}</div>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                <div className="text-xs text-white/55">Bank ID</div>
                <div className="text-xl font-extrabold mt-1">{a.bankId}</div>
              </div>
            </div>

            <div className="mt-4 text-xs text-white/45">
              Owner: {a.ownerId}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
