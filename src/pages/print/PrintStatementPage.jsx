import React, { useEffect, useState } from 'react'
import PrintLayout from './PrintLayout.jsx'
import { apiStatement } from '../../api/transactionApi.js'
import { useUI } from '../../context/UIContext.jsx'
import { fmtMoney, fmtDateTime, normalizeType } from '../../lib/format.js'

export default function PrintStatementPage() {
  const { pushToast } = useUI()
  const [s, setS] = useState(null)

  useEffect(() => {
    ;(async () => {
      try {
        const res = await apiStatement()
        setS(res)
      } catch (err) {
        pushToast('error', err?.response?.data?.message || 'Failed to load statement')
      }
    })()
  }, [])

  return (
    <PrintLayout title="Bank Statement">
      {!s && <div className="text-white/70">Loading...</div>}
      {s && (
        <div className="space-y-4">
          <div className="text-xl font-extrabold">SecureCliQ Bank Statement</div>
          <div className="text-sm text-white/60">Generated on {new Date().toLocaleString()}</div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white/5 border border-white/10 p-3">
              <div className="text-xs text-white/55">Account</div>
              <div className="font-extrabold">{s.accountNumber}</div>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-3">
              <div className="text-xs text-white/55">Balance</div>
              <div className="font-extrabold">{fmtMoney(s.balance)}</div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 overflow-hidden">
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
                {(s.transactions || []).slice().reverse().map((t, idx) => (
                  <tr key={idx} className="border-t border-white/10">
                    <td className="p-3">{normalizeType(t.type)}</td>
                    <td className="p-3 font-semibold">{fmtMoney(t.amount)}</td>
                    <td className="p-3">{fmtMoney(t.previousBalance)}</td>
                    <td className="p-3">{fmtMoney(t.currentBalance)}</td>
                    <td className="p-3">{fmtDateTime(t.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="text-xs text-white/50">
            Statement uses endpoint /transactions/statement.
          </div>
        </div>
      )}
    </PrintLayout>
  )
}
