import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from './AuthLayout.jsx'
import { apiVerify } from '../../api/authApi.js'
import { useUI } from '../../context/UIContext.jsx'
import { KeyRound, User } from 'lucide-react'

export default function VerifyPage() {
  const { pushToast } = useUI()
  const nav = useNavigate()
  const loc = useLocation()
  const [form, setForm] = useState({
    username: loc.state?.username || '',
    code: '',
  })
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await apiVerify(form)
      pushToast('success', 'Verified! You can login now.')
      nav('/login', { replace: true })
    } catch (err) {
      pushToast('error', err?.response?.data?.message || 'Verification failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="Enter the code you received by email"
      right={
        <div className="space-y-3">
          <div className="glass p-4">
            <div className="font-semibold">Where is the code?</div>
            <div className="text-sm text-white/65 mt-2">
              Check your inbox/spam. The backend sends it via SMTP/SendGrid.
            </div>
          </div>
          <div className="text-xs text-white/55">Endpoint: /users/verify</div>
        </div>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <div className="label mb-2 flex items-center gap-2"><User size={16} /> Username</div>
          <input className="input" value={form.username} onChange={e=>setForm(f=>({...f, username:e.target.value}))} placeholder="your username" />
        </div>
        <div>
          <div className="label mb-2 flex items-center gap-2"><KeyRound size={16} /> Verification code</div>
          <input className="input" value={form.code} onChange={e=>setForm(f=>({...f, code:e.target.value}))} placeholder="6 digits" />
        </div>
        <button disabled={loading} className="btn-primary w-full">{loading ? 'Verifying...' : 'Verify'}</button>
      </form>

      <div className="mt-5 text-sm text-white/70">
        Back to <Link className="text-indigo-200 hover:text-indigo-100" to="/login">Login</Link>
      </div>
    </AuthLayout>
  )
}
