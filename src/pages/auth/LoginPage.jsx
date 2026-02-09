import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from './AuthLayout.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useUI } from '../../context/UIContext.jsx'
import { Shield, Lock, User } from 'lucide-react'

export default function LoginPage() {
  const { login } = useAuth()
  const { pushToast } = useUI()
  const nav = useNavigate()
  const loc = useLocation()
  const [form, setForm] = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(form)
      pushToast('success', 'Logged in successfully')
      nav(loc.state?.from || '/app', { replace: true })
    } catch (err) {
      pushToast('error', err?.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to SecureCliQ"
      right={
        <div>
          <div className="flex items-center gap-2 text-white/90">
            <Shield className="text-indigo-300" />
            <div className="font-extrabold text-xl">SecureCliQ</div>
          </div>
          <div className="text-sm text-white/65 mt-3 leading-relaxed">
            Banking UI built exactly for your backend endpoints:
            <div className="mt-2 text-xs text-white/55">
              /users/login • /accounts/my • /transactions/* • /cliq/* • /secure/*
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
            <div className="glass p-3">
              <div className="font-semibold">Basic Auth</div>
              <div className="text-white/60 mt-1">Auto header + saved session</div>
            </div>
            <div className="glass p-3">
              <div className="font-semibold">Print-ready</div>
              <div className="text-white/60 mt-1">Statement & transaction</div>
            </div>
          </div>
        </div>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <div className="label mb-2 flex items-center gap-2"><User size={16} /> Username</div>
          <input className="input" value={form.username} onChange={e=>setForm(f=>({...f, username:e.target.value}))} placeholder="your username" autoFocus />
        </div>
        <div>
          <div className="label mb-2 flex items-center gap-2"><Lock size={16} /> Password</div>
          <input className="input" type="password" value={form.password} onChange={e=>setForm(f=>({...f, password:e.target.value}))} placeholder="••••••••" />
        </div>
        <button disabled={loading} className="btn-primary w-full">{loading ? 'Signing in...' : 'Sign in'}</button>
      </form>

      <div className="mt-5 flex items-center justify-between text-sm">
        <Link className="text-indigo-200 hover:text-indigo-100" to="/reset">Forgot password ?</Link>
        <Link className="text-white/70 hover:text-white" to="/signup">Create account</Link>
      </div>

      <div className="mt-3 text-xs text-white/55">
        After signup, verify your email code from <Link to="/verify" className="text-indigo-200 hover:text-indigo-100">Verify page</Link>.
      </div>
    </AuthLayout>
  )
}
