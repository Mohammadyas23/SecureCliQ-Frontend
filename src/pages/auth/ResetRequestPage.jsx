import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from './AuthLayout.jsx'
import { apiResetRequest } from '../../api/authApi.js'
import { useUI } from '../../context/UIContext.jsx'
import { Mail } from 'lucide-react'

export default function ResetRequestPage() {
  const { pushToast } = useUI()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await apiResetRequest({ email })
      pushToast('success', 'Reset code sent to email.')
      nav('/reset/confirm', { state: { email } })
    } catch (err) {
      pushToast('error', err?.response?.data?.message || 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Reset password"
      subtitle="Request a reset code by email"
      right={<div className="text-sm text-white/70">Endpoint: /users/reset/request</div>}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <div className="label mb-2 flex items-center gap-2"><Mail size={16} /> Email</div>
          <input className="input" value={email} onChange={e=>setEmail(e.target.value)} placeholder="your@email.com" />
        </div>
        <button disabled={loading} className="btn-primary w-full">{loading ? 'Sending...' : 'Send code'}</button>
      </form>

      <div className="mt-5 text-sm text-white/70">
        Remembered? <Link className="text-indigo-200 hover:text-indigo-100" to="/login">Login</Link>
      </div>
    </AuthLayout>
  )
}
