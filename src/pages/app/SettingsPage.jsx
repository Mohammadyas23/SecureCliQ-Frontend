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
        bankId: '',          // ✅ بدل bankName
        username: '',
    })

    useEffect(() => {
        ;(async () => {
            try {
                const res = await apiGetBanks()
                if (Array.isArray(res?.data)) {
                    setBanks(res.data)
                }
            } catch (e) {
                console.error('Failed to load banks', e)
                setBanks([])
            }
        })()
    }, [])

    const onSubmit = async (e) => {
        e.preventDefault()

        if (!form.bankId) {
            pushToast('error', 'Please select a bank')
            return
        }

        setLoading(true)
        try {
            await apiSignup(form)   // 🔥 يبعث bankId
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
        >
            <form onSubmit={onSubmit} className="space-y-4">
                <div>
                    <div className="label mb-2 flex items-center gap-2">
                        <User size={16} /> Full name
                    </div>
                    <input
                        className="input"
                        value={form.fullName}
                        onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))}
                        required
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                        <div className="label mb-2 flex items-center gap-2">
                            <Mail size={16} /> Email
                        </div>
                        <input
                            className="input"
                            value={form.email}
                            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                            required
                        />
                    </div>

                    <div>
                        <div className="label mb-2 flex items-center gap-2">
                            <IdCard size={16} /> National ID
                        </div>
                        <input
                            className="input"
                            value={form.nationalId}
                            onChange={e => setForm(f => ({ ...f, nationalId: e.target.value }))}
                            required
                        />
                    </div>
                </div>

                {/* ✅ BANK SELECT (يعرض الاسم – يبعث ID) */}
                <div>
                    <div className="label mb-2 flex items-center gap-2">
                        <Landmark size={16} /> Bank
                    </div>
                    <select
                        className="input"
                        value={form.bankId}
                        onChange={e =>
                            setForm(f => ({ ...f, bankId: Number(e.target.value) }))
                        }
                        required
                    >
                        <option value="">Select Bank</option>
                        {banks.map(bank => (
                            <option key={bank.bankId} value={bank.bankId}>
                                {bank.bankName}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                        <div className="label mb-2 flex items-center gap-2">
                            <User size={16} /> Username
                        </div>
                        <input
                            className="input"
                            value={form.username}
                            onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                            required
                        />
                    </div>

                    <div>
                        <div className="label mb-2 flex items-center gap-2">
                            <Lock size={16} /> Password
                        </div>
                        <input
                            className="input"
                            type="password"
                            value={form.password}
                            onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                            required
                        />
                    </div>
                </div>

                <button disabled={loading} className="btn-primary w-full">
                    {loading ? 'Creating...' : 'Create account'}
                </button>
            </form>

            <div className="mt-5 text-sm text-white/70">
                Already have an account?{' '}
                <Link className="text-indigo-200 hover:text-indigo-100" to="/login">
                    Login
                </Link>
            </div>
        </AuthLayout>
    )
}
