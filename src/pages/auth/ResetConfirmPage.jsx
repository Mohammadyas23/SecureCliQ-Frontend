import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from './AuthLayout.jsx'
import { apiResetConfirm } from '../../api/authApi.js'
import { useUI } from '../../context/UIContext.jsx'
import { KeyRound, Lock, User } from 'lucide-react'

export default function ResetConfirmPage() {
  const { pushToast } = useUI()
  const nav = useNavigate()
  const loc = useLocation()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    username: '',
    code: '',
    newPassword: '',
  })

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await apiResetConfirm(form)
      pushToast('success', 'Password updated. Login now.')
      nav('/login', { replace: true })
    } catch (err) {
      pushToast('error', err?.response?.data?.message || 'Reset failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Confirm reset"
      subtitle={loc.state?.email ? `Code sent to: ${loc.state.email}` : 'Enter your code + new password'}
      right={<div className="text-sm text-white/70">Endpoint: /users/reset/confirm</div>}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <div className="label mb-2 flex items-center gap-2"><User size={16} /> Username</div>
          <input className="input" value={form.username} onChange={e=>setForm(f=>({...f, username:e.target.value}))} placeholder="your username" />
        </div>
        <div>
          <div className="label mb-2 flex items-center gap-2"><KeyRound size={16} /> Code</div>
          <input className="input" value={form.code} onChange={e=>setForm(f=>({...f, code:e.target.value}))} placeholder="6 digits" />
        </div>
        <div>
          <div className="label mb-2 flex items-center gap-2"><Lock size={16} /> New password</div>
          <input className="input" type="password" value={form.newPassword} onChange={e=>setForm(f=>({...f, newPassword:e.target.value}))} placeholder="••••••••" />
        </div>
        <button disabled={loading} className="btn-primary w-full">{loading ? 'Updating...' : 'Update password'}</button>
      </form>

      <div className="mt-5 text-sm text-white/70">
        Back to <Link className="text-indigo-200 hover:text-indigo-100" to="/login">Login</Link>
      </div>
    </AuthLayout>
  )
}
