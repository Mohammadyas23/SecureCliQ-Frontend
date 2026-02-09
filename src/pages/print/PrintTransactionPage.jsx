import React, { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import PrintLayout from './PrintLayout.jsx'
import { apiHistory } from '../../api/transactionApi.js'
import { useUI } from '../../context/UIContext.jsx'
import { fmtMoney, fmtDateTime, normalizeType } from '../../lib/format.js'

export default function PrintTransactionPage() {
  const { id } = useParams()
  const { pushToast } = useUI()
  const [tx, setTx] = useState(null)

  useEffect(() => {
    ;(async () => {
      try {
        const list = await apiHistory()
        const found = (Array.isArray(list) ? list : []).find(x => String(x.id) === String(id))
        setTx(found || null)
        if (!found) pushToast('error', 'Transaction not found in history')
      } catch (err) {
        pushToast('error', err?.response?.data?.message || 'Failed to load history')
      }
    })()
  }, [id])

  const rows = useMemo(() => ([
    ['Transaction ID', tx?.id],
    ['Type', normalizeType(tx?.type)],
    ['Amount', fmtMoney(tx?.amount)],
    ['Previous balance', fmtMoney(tx?.previousBalance)],
    ['Current balance', fmtMoney(tx?.currentBalance)],
    ['Timestamp', fmtDateTime(tx?.timestamp)],
  ]), [tx])

  return (
    <PrintLayout title={`Transaction #${id}`}>
      {!tx && <div className="text-white/70">Loading...</div>}
      {tx && (
        <div className="space-y-4">
          <div className="text-xl font-extrabold">SecureCliQ Transaction Receipt</div>
          <div className="text-sm text-white/60">Generated on {new Date().toLocaleString()}</div>

          <div className="rounded-2xl border border-white/10 overflow-hidden">
            <table className="min-w-full text-sm">
              <tbody>
                {rows.map(([k,v]) => (
                  <tr key={k} className="border-t border-white/10">
                    <td className="p-3 text-white/60 w-[220px]">{k}</td>
                    <td className="p-3 font-semibold">{v ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="text-xs text-white/50">
            This is a UI receipt. For audit, rely on backend logs and database records.
          </div>
        </div>
      )}
    </PrintLayout>
  )
}
