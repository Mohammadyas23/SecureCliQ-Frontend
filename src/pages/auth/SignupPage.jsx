import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from './AuthLayout.jsx'
import { apiSignup } from '../../api/authApi.js'
import { apiGetBanks } from '../app/banksApiHelper.js'
import { useUI } from '../../context/UIContext.jsx'
import { Mail, User, Landmark, IdCard, Lock } from 'lucide-react'

export default function SignupPage() {
    const { pushToast } = useUI()
    const nav = useNavigate()
    const [loading, setLoading] = useState(false)
    const [banks, setBanks] = useState([])
    const [form, setForm] = useState({
        fullName: '',
        email: '',
        password: '',
        nationalId: '',
        bankName: '',
        username: '',
    })

    useEffect(() => {
        // banks endpoint requires auth in your backend, so signup uses manual bankName.
        // We'll keep it simple: user types bank name, but we also show a suggestions list.
        ;(async () => {
            try {
                const list = await apiGetBanks()
                if (Array.isArray(list)) setBanks(list)
            } catch {
                setBanks([])
            }
        })()
    }, [])

    const onSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        try {
            await apiSignup(form)
            pushToast('success', 'Signup successful. Check your email for verification code.')
            nav('/verify', { replace: true, state: { username: form.username } })
        } catch (err) {
            pushToast('error', err?.response?.data?.message || 'Signup failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <AuthLayout
            title="Create your SecureCliQ account"
            subtitle="Signup → Verify → Login"
            right={
                <div className="space-y-3 text-sm text-white/70">
                    <div className="glass p-4">
                        <div className="font-semibold text-white">How it works</div>
                        <ol className="mt-2 space-y-1 text-white/65 text-sm list-decimal list-inside">
                            <li>Fill signup info + bank name</li>
                            <li>Receive 6-digit code on email</li>
                            <li>Verify the code</li>
                            <li>Login and use banking operations</li>
                        </ol>
                    </div>
                    <div className="text-xs text-white/55">
                        Backend endpoints: /users/signup • /users/verify
                    </div>
                </div>
            }
        >
            <form onSubmit={onSubmit} className="space-y-4">
                <div>
                    <div className="label mb-2 flex items-center gap-2"><User size={16} /> Full name</div>
                    <input className="input" value={form.fullName} onChange={e=>setForm(f=>({...f, fullName:e.target.value}))} placeholder="e.g., Mohammad Yaseen" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                        <div className="label mb-2 flex items-center gap-2"><Mail size={16} /> Email</div>
                        <input className="input" value={form.email} onChange={e=>setForm(f=>({...f, email:e.target.value}))} placeholder="name@email.com" />
                    </div>
                    <div>
                        <div className="label mb-2 flex items-center gap-2"><IdCard size={16} /> National ID</div>
                        <input className="input" value={form.nationalId} onChange={e=>setForm(f=>({...f, nationalId:e.target.value}))} placeholder="digits only" />
                    </div>
                </div>

                <div>
                    <div className="label mb-2 flex items-center gap-2"><Landmark size={16} /> Bank name</div>
                    <input list="banks" className="input" value={form.bankName} onChange={e=>setForm(f=>({...f, bankName:e.target.value}))} placeholder="e.g., Arab Bank" />
                    <datalist id="banks">
                        {banks.map(b => <option key={b.bankId ?? b.id ?? b.bankCode} value={b.bankName} />)}
                    </datalist>
                    <div className="text-xs text-white/45 mt-1">Tip: you can type any bank name. Backend will create bank if missing.</div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                        <div className="label mb-2 flex items-center gap-2"><User size={16} /> Username</div>
                        <input className="input" value={form.username} onChange={e=>setForm(f=>({...f, username:e.target.value}))} placeholder="unique username" />
                    </div>
                    <div>
                        <div className="label mb-2 flex items-center gap-2"><Lock size={16} /> Password</div>
                        <input className="input" type="password" value={form.password} onChange={e=>setForm(f=>({...f, password:e.target.value}))} placeholder="min 8 chars" />
                    </div>
                </div>

                <button disabled={loading} className="btn-primary w-full">{loading ? 'Creating...' : 'Create account'}</button>
            </form>

            <div className="mt-5 text-sm text-white/70">
                Already have an account? <Link className="text-indigo-200 hover:text-indigo-100" to="/login">Login</Link>
            </div>
        </AuthLayout>
    )
}