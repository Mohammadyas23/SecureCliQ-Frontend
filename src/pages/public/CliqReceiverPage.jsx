import React, { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import hero from '../../assets/hero.svg'
import { apiSecureConfirm, apiSecureInfo } from '../../api/cliqApi.js'
import { useUI } from '../../context/UIContext.jsx'
import { fmtMoney } from '../../lib/format.js'
import { Shield, KeyRound } from 'lucide-react'

export default function CliqReceiverPage() {
  const { pushToast } = useUI()
  const [params] = useSearchParams()
  const token = params.get('token') || ''
  const [info, setInfo] = useState(null)
  const [pin, setPin] = useState('')
  const [loading, setLoading] = useState(true)
  const [confirming, setConfirming] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await apiSecureInfo(token)
      setInfo(res)
    } catch (err) {
      pushToast('error', err?.response?.data?.message || 'Invalid/expired token')
      setInfo(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { if (token) load() }, [token])

  const confirm = async () => {
    if (!pin) return pushToast('error', 'Enter PIN')
    setConfirming(true)
    try {
      const res = await apiSecureConfirm({ token, pin })
      pushToast('success', res.message || 'Confirmed')
      await load()
    } catch (err) {
      pushToast('error', err?.response?.data?.message || 'Confirm failed')
    } finally {
      setConfirming(false)
    }
  }

  return (
    <div className="min-h-screen text-white bg-[#070a14] relative overflow-hidden">
      <img src={hero} alt="" className="absolute inset-0 w-full h-full object-cover opacity-70 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/60 to-black pointer-events-none" />
      <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-lg glass p-6 md:p-8 shadow-glow">
          <div className="flex items-center gap-2">
            <Shield className="text-indigo-300" />
            <div>
              <div className="text-xl font-extrabold">SecureCliQ Receiver</div>
              <div className="text-xs text-white/55">Confirm transfer using your PIN</div>
            </div>
          </div>

          {!token && (
            <div className="mt-6 text-sm text-white/70">
              Missing token. Ask the sender to share the correct link.
            </div>
          )}

          {token && (
            <>
              <div className="mt-6 rounded-xl bg-white/5 border border-white/10 p-4">
                {loading && <div className="text-white/60">Loading...</div>}
                {!loading && !info && <div className="text-white/60">No info.</div>}
                {info && (
                  <div className="space-y-1 text-sm">
                    <div className="text-white/60 text-xs">Status</div>
                    <div className="font-extrabold">{info.status}</div>

                    <div className="mt-2 text-white/60 text-xs">Amount</div>
                    <div className="font-extrabold">{fmtMoney(info.amount)}</div>

                    <div className="mt-2 text-white/60 text-xs">From account</div>
                    <div className="font-semibold">{info.fromAccountNumber}</div>

                    <div className="mt-2 text-white/60 text-xs">Sender</div>
                    <div className="font-semibold">{info.fromFullName}</div>
                  </div>
                )}
              </div>

              <div className="mt-4">
                <div className="label mb-2 flex items-center gap-2"><KeyRound size={16} /> PIN</div>
                <input className="input" value={pin} onChange={e=>setPin(e.target.value)} placeholder="enter your PIN" />
                <button disabled={confirming} className="btn-primary w-full mt-3" onClick={confirm}>
                  {confirming ? 'Confirming...' : 'Confirm transfer'}
                </button>
              </div>
            </>
          )}

          <div className="mt-5 text-xs text-white/55">
            Back to <Link className="text-indigo-200 hover:text-indigo-100" to="/login">Login</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
