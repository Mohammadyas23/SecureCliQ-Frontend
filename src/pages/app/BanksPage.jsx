import React, { useEffect, useState } from 'react'
import { apiGetBanks } from './banksApiHelper.js'
import { useUI } from '../../context/UIContext.jsx'
import { RefreshCw } from 'lucide-react'

export default function BanksPage() {
  const { pushToast } = useUI()
  const [banks, setBanks] = useState([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const b = await apiGetBanks()
      setBanks(Array.isArray(b) ? b : [])
    } catch (err) {
      pushToast('error', err?.response?.data?.message || 'Failed to load banks (requires auth)')
      setBanks([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-2xl font-extrabold">Banks</div>
          <div className="text-sm text-white/65 mt-1">List from /banks</div>
        </div>
        <button onClick={load} className="btn-ghost"><RefreshCw size={18} /> Refresh</button>
      </div>

      <div className="glass p-5">
        {loading && <div className="text-white/60">Loading...</div>}
        {!loading && banks.length === 0 && <div className="text-white/60">No banks or endpoint blocked.</div>}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {banks.map((b) => (
            <div key={b.bankId ?? b.id ?? b.bankCode ?? b.bankName} className="rounded-xl bg-white/5 border border-white/10 p-4">
              <div className="font-extrabold">{b.bankName}</div>
              <div className="text-xs text-white/55 mt-1">ID: {b.bankId ?? b.id}</div>
              {b.bankCode && <div className="text-xs text-white/55">Code: {b.bankCode}</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
