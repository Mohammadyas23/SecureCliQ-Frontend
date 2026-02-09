import React, { useEffect, useMemo, useState } from "react";
import { apiMyAccounts, apiSecureCancel, apiSecureCreate } from "../api/endpoints";
import { extractError } from "../api/http";
import { Card, CardDesc, CardTitle } from "../ui/Card";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import { useToast } from "../state/ToastContext";
import { Copy, ShieldCheck, XCircle, Plane } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function SecureCliq() {
    const toast = useToast();
    const navigate = useNavigate(); // ✅ مهم

    const [accounts, setAccounts] = useState([]);
    const [loadingAcc, setLoadingAcc] = useState(true);

    const [form, setForm] = useState({
        aliasOrPhone: "",
        fromAccountNumber: "",
        amount: "",
        pin: ""
    });

    const [result, setResult] = useState(null);

    const receiverLink = useMemo(() => {
        if (!result?.token) return "";
        return `${window.location.origin}/cliq/receiver?token=${result.token}`;
    }, [result]);

    async function loadAccounts() {
        setLoadingAcc(true);
        try {
            const res = await apiMyAccounts();
            const arr = res.data || [];
            setAccounts(arr);
            if (!form.fromAccountNumber && arr.length > 0) {
                setForm((p) => ({ ...p, fromAccountNumber: arr[0].accountNumber }));
            }
        } catch (err) {
            toast.error(extractError(err));
        } finally {
            setLoadingAcc(false);
        }
    }

    useEffect(() => {
        loadAccounts();
    }, []);

    function setField(k, v) {
        setForm((p) => ({ ...p, [k]: v }));
    }

    async function onCreate() {
        const amount = Number(form.amount);

        if (!form.aliasOrPhone.trim()) return toast.error("Enter alias or phone");
        if (!form.fromAccountNumber) return toast.error("Select from account");
        if (!amount || amount <= 0) return toast.error("Amount must be positive");
        if (!form.pin || form.pin.trim().length < 4)
            return toast.error("PIN must be at least 4 digits");

        try {
            const payload = {
                aliasOrPhone: form.aliasOrPhone.trim(),
                fromAccountNumber: form.fromAccountNumber,
                amount,
                pin: form.pin.trim()
            };

            const res = await apiSecureCreate(payload);
            setResult(res.data || null);
            toast.success(res.message || "Pending transfer created");
            setField("pin", "");
        } catch (err) {
            toast.error(extractError(err));
        }
    }

    async function onCopy() {
        try {
            await navigator.clipboard.writeText(receiverLink);
            toast.success("Receiver link copied");
        } catch {
            toast.error("Failed to copy");
        }
    }

    async function onCancel() {
        if (!result?.token) return;
        try {
            await apiSecureCancel(result.token);
            toast.success("Transfer canceled");
            setResult(null);
        } catch (err) {
            toast.error(extractError(err));
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-xl font-semibold">SecureCliQ Transfer</h1>
                <p className="mt-1 text-sm text-slate-300">
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {/* ================= Create ================= */}
                <Card>
                    <CardTitle className="flex items-center gap-2">
                        <ShieldCheck size={18} /> Create Transfer
                    </CardTitle>
                    <CardDesc className="mt-1">
                    </CardDesc>

                    <div className="mt-4 space-y-3">
                        <div>
                            <label className="text-xs text-slate-300">
                                Alias or phone (receiver)
                            </label>
                            <Input
                                value={form.aliasOrPhone}
                                onChange={(e) => setField("aliasOrPhone", e.target.value)}
                                placeholder="alias or phone number"
                            />
                        </div>

                        <div>
                            <label className="text-xs text-slate-300">
                                From account (select)
                            </label>
                            <Select
                                value={form.fromAccountNumber}
                                onChange={(e) =>
                                    setField("fromAccountNumber", e.target.value)
                                }
                                disabled={loadingAcc}
                            >
                                {accounts.map((a) => (
                                    <option key={a.accountNumber} value={a.accountNumber}>
                                        {a.bankName} • {a.accountNumber}
                                    </option>
                                ))}
                            </Select>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs text-slate-300">Amount (JD)</label>
                                <Input
                                    value={form.amount}
                                    onChange={(e) => setField("amount", e.target.value)}
                                    placeholder="e.g. 50"
                                />
                            </div>
                            <div>
                                <label className="text-xs text-slate-300">
                                    PIN (4-10 digits)
                                </label>
                                <Input
                                    value={form.pin}
                                    onChange={(e) => setField("pin", e.target.value)}
                                    placeholder="e.g. 1234"
                                />
                            </div>
                        </div>

                        <Button className="w-full" onClick={onCreate}>
                            Create pending transfer
                        </Button>
                    </div>
                </Card>

                {/* ================= Result ================= */}
                <Card>
                    <CardTitle>Result</CardTitle>
                    <CardDesc className="mt-1">
                        Cancel and journey.
                    </CardDesc>

                    {!result && (
                        <div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-4 text-sm text-slate-300">
                            Create a transfer to see the result.
                        </div>
                    )}

                    {result && (
                        <div className="mt-4 space-y-3">
                            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                                <div className="text-xs text-slate-400">Status</div>
                                <div className="mt-1 text-lg font-semibold">
                                    {result.status}
                                </div>

                                <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                                    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                                        <div className="text-slate-400">Token</div>
                                        <div className="mt-1 break-all text-slate-100">
                                            {result.token}
                                        </div>
                                    </div>
                                    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                                        <div className="text-slate-400">Expires In</div>
                                        <div className="mt-1 text-slate-100">
                                            {result.expiresInSeconds} sec
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-3 rounded-xl border border-white/10 bg-white/5 p-3 text-xs">
                                    <div className="text-slate-400">Receiver Link</div>
                                    <div className="mt-1 break-all text-slate-100">
                                        {receiverLink}
                                    </div>
                                </div>

                                <div className="mt-3 flex flex-wrap gap-2">
                                    <Button variant="ghost" onClick={onCopy}>
                                        <Copy size={16} /> Copy link
                                    </Button>
                                    <Button variant="danger" onClick={onCancel}>
                                        <XCircle size={16} /> Cancel
                                    </Button>
                                </div>

                                {/* ✅ زر الرحلة */}
                                <Button
                                    className="w-full mt-3"
                                    onClick={() =>
                                        navigate(`/app/securecliq/journey/${result.token}`)
                                    }
                                >
                                    <Plane size={16} className="mr-2" />
                                    Open Transfer Journey
                                </Button>
                            </div>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}
