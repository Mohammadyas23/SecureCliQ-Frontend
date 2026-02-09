import React, { useEffect, useMemo, useState } from 'react'
import {
    apiAliasCheck,
    apiAliasCreate,
    apiLookup,
    apiSecureCancel,
    apiSecureCreate,
    apiSecureInfo,
} from '../../api/cliqApi.js'
import { apiMyAccounts } from '../../api/accountApi.js'
import { useUI } from '../../context/UIContext.jsx'
import { fmtMoney } from '../../lib/format.js'
import { CheckCircle2, Copy, Link2, Shield, User, XCircle, Plane } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function CliqPage() {
    const navigate = useNavigate()
    const { pushToast } = useUI()

    const [accounts, setAccounts] = useState([])
    const [selectedAcc, setSelectedAcc] = useState(localStorage.getItem('securecliq_selected_acc') || '')
    const [aliasState, setAliasState] = useState(null)
    const [loadingAlias, setLoadingAlias] = useState(false)

    const [aliasForm, setAliasForm] = useState({ alias: '', phoneNumber: '' })
    const [lookup, setLookup] = useState({ aliasOrPhone: '' })
    const [lookupRes, setLookupRes] = useState(null)

    const [secure, setSecure] = useState({
        aliasOrPhone: '',
        fromAccountNumber: '',
        amount: '',
        pin: '',
    })

    const [secureRes, setSecureRes] = useState(null)
    const [tokenInfo, setTokenInfo] = useState(null)

    useEffect(() => {
        ;(async () => {
            try {
                const acc = await apiMyAccounts()
                setAccounts(acc || [])
                const def = selectedAcc || acc?.[0]?.accountNumber || ''
                setSelectedAcc(def)
                setSecure((s) => ({ ...s, fromAccountNumber: def }))
            } catch {}
        })()
    }, [])

    useEffect(() => {
        if (selectedAcc) localStorage.setItem('securecliq_selected_acc', selectedAcc)
    }, [selectedAcc])

    const checkAlias = async () => {
        setLoadingAlias(true)
        try {
            const res = await apiAliasCheck()
            setAliasState(res)
        } catch (err) {
            pushToast('error', err?.response?.data?.message || 'Alias check failed')
        } finally {
            setLoadingAlias(false)
        }
    }

    useEffect(() => {
        checkAlias()
    }, [])

    const createAlias = async () => {
        if (!aliasForm.alias || !aliasForm.phoneNumber) return pushToast('error', 'Enter alias + phone')
        try {
            await apiAliasCreate(aliasForm)
            pushToast('success', 'Alias created')
            setAliasForm({ alias: '', phoneNumber: '' })
            await checkAlias()
        } catch (err) {
            pushToast('error', err?.response?.data?.message || 'Alias create failed')
        }
    }

    const doLookup = async () => {
        if (!lookup.aliasOrPhone) return pushToast('error', 'Enter alias or phone')
        try {
            const res = await apiLookup(lookup)
            setLookupRes(res)
            pushToast('success', 'Lookup success')
        } catch (err) {
            pushToast('error', err?.response?.data?.message || 'Lookup failed')
            setLookupRes(null)
        }
    }

    const doSecure = async () => {
        const amount = Number(secure.amount)

        if (!secure.aliasOrPhone) return pushToast('error', 'Enter receiver alias/phone')
        if (!secure.fromAccountNumber) return pushToast('error', 'Select from account')
        if (!amount || amount <= 0) return pushToast('error', 'Enter valid amount')
        if (!secure.pin) return pushToast('error', 'Enter PIN')

        try {
            const res = await apiSecureCreate({ ...secure, amount })
            setSecureRes(res)
            pushToast('success', 'Secure transfer created — token generated')
            setSecure((s) => ({ ...s, amount: '', pin: '' }))

            // fetch info for UI
            const info = await apiSecureInfo(res.token)
            setTokenInfo(info)
        } catch (err) {
            pushToast('error', err?.response?.data?.message || 'Secure create failed')
        }
    }

    const copy = async (txt) => {
        try {
            await navigator.clipboard.writeText(String(txt))
            pushToast('success', 'Copied')
        } catch {
            pushToast('error', 'Copy failed')
        }
    }

    const receiverLink = useMemo(() => {
        if (!secureRes?.token) return ''
        const url = new URL(window.location.origin + '/cliq/receiver')
        url.searchParams.set('token', secureRes.token)
        return url.toString()
    }, [secureRes])

    const journeyLink = useMemo(() => {
        if (!secureRes?.token) return ''
        return `/app/securecliq/journey/${secureRes.token}`
    }, [secureRes])

    const cancel = async () => {
        if (!secureRes?.token) return
        try {
            await apiSecureCancel(secureRes.token)
            pushToast('success', 'Canceled')
            setTokenInfo(null)
        } catch (err) {
            pushToast('error', err?.response?.data?.message || 'Cancel failed')
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <div className="text-2xl font-extrabold flex items-center gap-2">
                    <Shield className="text-indigo-300" /> SecureCliQ
                </div>
                <div className="text-sm text-white/65 mt-1">Alias, lookup, and secure transfer with PIN.</div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                {/* Alias */}
                <div className="glass p-5 space-y-4">
                    <div className="font-extrabold">Your Alias</div>
                    <button className="btn-ghost" onClick={checkAlias} disabled={loadingAlias}>
                        {loadingAlias ? 'Checking...' : 'Refresh status'}
                    </button>

                    <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                        {aliasState?.hasAlias ? (
                            <div>
                                <div className="flex items-center gap-2 text-emerald-200 font-semibold">
                                    <CheckCircle2 size={18} /> Alias active
                                </div>
                                <div className="mt-2 text-sm">
                                    <div className="text-white/60 text-xs">Alias</div>
                                    <div className="font-extrabold">{aliasState.alias}</div>
                                </div>
                                <div className="mt-2 text-sm">
                                    <div className="text-white/60 text-xs">Phone</div>
                                    <div className="font-extrabold">{aliasState.phoneNumber}</div>
                                </div>
                            </div>
                        ) : (
                            <div>
                                <div className="flex items-center gap-2 text-white/80 font-semibold">
                                    <XCircle size={18} /> No alias yet
                                </div>
                                <div className="text-xs text-white/55 mt-2">Create one below.</div>
                            </div>
                        )}
                    </div>

                    <div className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-2">
                        <div className="font-semibold">Create alias</div>
                        <input
                            className="input"
                            value={aliasForm.alias}
                            onChange={(e) => setAliasForm((f) => ({ ...f, alias: e.target.value }))}
                            placeholder="alias (unique)"
                        />
                        <input
                            className="input"
                            value={aliasForm.phoneNumber}
                            onChange={(e) => setAliasForm((f) => ({ ...f, phoneNumber: e.target.value }))}
                            placeholder="phone number"
                        />
                        <button className="btn-primary w-full" onClick={createAlias}>
                            Create
                        </button>
                    </div>
                </div>

                {/* Lookup */}
                <div className="glass p-5 space-y-4">
                    <div className="font-extrabold">Lookup receiver</div>
                    <div className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-2">
                        <div className="text-xs text-white/55">alias or phone</div>
                        <div className="flex gap-2">
                            <input
                                className="input"
                                value={lookup.aliasOrPhone}
                                onChange={(e) => setLookup((s) => ({ ...s, aliasOrPhone: e.target.value }))}
                                placeholder="e.g. ali123 OR 079..."
                            />
                            <button className="btn-primary" onClick={doLookup}>
                                Lookup
                            </button>
                        </div>

                        {lookupRes && (
                            <div className="mt-3 rounded-xl bg-white/5 border border-white/10 p-3 text-sm">
                                <div className="flex items-center gap-2">
                                    <User size={16} /> <span className="font-semibold">{lookupRes.fullName}</span>
                                </div>
                                <div className="text-xs text-white/55 mt-1">Bank: {lookupRes.bankName}</div>
                            </div>
                        )}
                    </div>

                    <div className="text-xs text-white/45">Endpoint: /cliq/lookup</div>
                </div>

                {/* Secure */}
                <div className="glass p-5 space-y-4">
                    <div className="font-extrabold">Create secure transfer</div>

                    <div className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-2">
                        <div className="text-xs text-white/55">From account</div>
                        <select
                            className="input"
                            value={secure.fromAccountNumber || selectedAcc}
                            onChange={(e) => {
                                setSelectedAcc(e.target.value)
                                setSecure((s) => ({ ...s, fromAccountNumber: e.target.value }))
                            }}
                        >
                            {accounts.map((a) => (
                                <option key={a.accountNumber} value={a.accountNumber}>
                                    {a.accountNumber} • {fmtMoney(a.balance)}
                                </option>
                            ))}
                        </select>

                        <div className="text-xs text-white/55 mt-2">Receiver</div>
                        <input
                            className="input"
                            value={secure.aliasOrPhone}
                            onChange={(e) => setSecure((s) => ({ ...s, aliasOrPhone: e.target.value }))}
                            placeholder="alias or phone"
                        />

                        <div className="text-xs text-white/55 mt-2">Amount</div>
                        <input
                            className="input"
                            value={secure.amount}
                            onChange={(e) => setSecure((s) => ({ ...s, amount: e.target.value }))}
                            placeholder="amount"
                        />

                        <div className="text-xs text-white/55 mt-2">PIN (user enters)</div>
                        <input
                            className="input"
                            value={secure.pin}
                            onChange={(e) => setSecure((s) => ({ ...s, pin: e.target.value }))}
                            placeholder="4-10 digits"
                        />

                        <button className="btn-primary w-full" onClick={doSecure}>
                            Create token
                        </button>
                    </div>

                    {secureRes?.token && (
                        <div className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-2">
                            <div className="font-semibold flex items-center gap-2">
                                <Link2 size={18} /> Token
                            </div>

                            <div className="flex items-center justify-between gap-2">
                                <div className="text-sm font-mono break-all">{secureRes.token}</div>
                                <button className="btn-ghost" onClick={() => copy(secureRes.token)} title="Copy token">
                                    <Copy size={18} />
                                </button>
                            </div>

                            <div className="text-xs text-white/55 mt-2">Receiver link (PUBLIC)</div>
                            <div className="flex items-center justify-between gap-2">
                                <div className="text-xs break-all">{receiverLink}</div>
                                <button className="btn-ghost" onClick={() => copy(receiverLink)} title="Copy link">
                                    <Copy size={18} />
                                </button>
                            </div>

                            {/* ✅ Sender-only Journey */}
                            <button
                                className="btn-primary w-full flex items-center justify-center gap-2"
                                onClick={() => navigate(journeyLink)}
                            >
                                <Plane size={18} /> Open Journey (Sender)
                            </button>

                            {tokenInfo && (
                                <div className="mt-3 rounded-xl bg-white/5 border border-white/10 p-3 text-sm">
                                    <div className="font-semibold">Status: {tokenInfo.status}</div>
                                    <div className="text-xs text-white/55 mt-1">Amount: {fmtMoney(tokenInfo.amount)}</div>
                                    <div className="text-xs text-white/55">From: {tokenInfo.senderMasked}</div>
                                    <div className="text-xs text-white/55">To: {tokenInfo.receiverMasked}</div>
                                    {tokenInfo.fraudRiskLevel && (
                                        <div className="text-xs text-white/55">
                                            Risk: <span className="font-semibold">{tokenInfo.fraudRiskLevel}</span> • Score: {tokenInfo.fraudScore}
                                        </div>
                                    )}
                                </div>
                            )}

                            <button className="btn-ghost w-full" onClick={cancel}>
                                Cancel token (sender)
                            </button>
                        </div>
                    )}

                    <div className="text-xs text-white/45">
                        Endpoints: /secure/create • /secure/info • /secure/cancel/{'{'}token{'}'}
                    </div>
                </div>
            </div>
        </div>
    )
}
