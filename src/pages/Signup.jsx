import React, { useEffect, useState } from "react";
import Input from "../ui/Input";
import Button from "../ui/Button";
import { apiSignup, apiGetBanks } from "../api/endpoints";
import { extractError } from "../api/http";
import { useNavigate } from "react-router-dom";
import { useToast } from "../state/ToastContext";

export default function Signup() {
    const nav = useNavigate();
    const toast = useToast();
    const [loading, setLoading] = useState(false);
    const [banks, setBanks] = useState([]);

    const [form, setForm] = useState({
        username: "",
        fullName: "",
        email: "",
        nationalId: "",
        bankName: "",   // ✅ نرسل اسم البنك (حسب تصميم الباك)
        password: "",
    });

    function set(k, v) {
        setForm((p) => ({ ...p, [k]: v }));
    }

    // ✅ جلب البنوك من DB (public endpoint)
    useEffect(() => {
        (async () => {
            try {
                const res = await apiGetBanks(); // GET /banks/public
                if (Array.isArray(res?.data)) {
                    setBanks(res.data);
                }
            } catch (e) {
                console.error("Failed to load banks", e);
                setBanks([]);
            }
        })();
    }, []);

    async function onSubmit(e) {
        e.preventDefault();

        if (!form.bankName) {
            toast.error("Please select a bank");
            return;
        }

        setLoading(true);
        try {
            const res = await apiSignup(form);
            toast.success(res.message || "Signup successful. Check your email for code.");
            nav(`/verify?username=${encodeURIComponent(form.username)}`);
        } catch (err) {
            toast.error(extractError(err));
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <h1 className="text-xl font-semibold">Create account</h1>


            <form onSubmit={onSubmit} className="mt-6 grid grid-cols-1 gap-4">
                <div>
                    <label className="text-xs text-slate-300">Username</label>
                    <Input
                        value={form.username}
                        onChange={(e) => set("username", e.target.value)}
                        placeholder="username"
                        required
                    />
                </div>

                <div>
                    <label className="text-xs text-slate-300">Full name</label>
                    <Input
                        value={form.fullName}
                        onChange={(e) => set("fullName", e.target.value)}
                        placeholder="First Last"
                        required
                    />
                </div>

                <div>
                    <label className="text-xs text-slate-300">Email</label>
                    <Input
                        value={form.email}
                        onChange={(e) => set("email", e.target.value)}
                        placeholder="name@email.com"
                        required
                    />
                </div>

                <div>
                    <label className="text-xs text-slate-300">National ID</label>
                    <Input
                        value={form.nationalId}
                        onChange={(e) => set("nationalId", e.target.value)}
                        placeholder="numbers only"
                        required
                    />
                </div>

                {/* ✅ BANK SELECT (من DB فقط) */}
                <div>
                    <label className="text-xs text-slate-300">Bank</label>
                    <select
                        className="w-full rounded-md bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
                        value={form.bankName}
                        onChange={(e) => set("bankName", e.target.value)}
                        required
                    >
                        <option value="">Select bank</option>

                        <option value="Arab Bank">Arab Bank</option>
                        <option value="Cairo Amman Bank">Cairo Amman Bank</option>
                        <option value="Bank of Jordan">Bank of Jordan</option>
                        <option value="Capital Bank">Capital Bank</option>
                        <option value="Jordan Kuwait Bank">Jordan Kuwait Bank</option>
                        <option value="Islamic Arab Bank">Islamic Arab Bank</option>
                        <option value="Housing Bank">Housing Bank</option>
                        <option value="Safwa Islamic Bank">Safwa Islamic Bank</option>
                        <option value="Union Bank">Union Bank</option>
                        <option value="Orange Money">Orange Money</option>
                        <option value="Zain Cash">Zain Cash</option>

                    </select>
                </div>


                <div>
                    <label className="text-xs text-slate-300">Password</label>
                    <Input
                        type="password"
                        value={form.password}
                        onChange={(e) => set("password", e.target.value)}
                        placeholder="min 8 chars"
                        required
                    />
                </div>

                <Button disabled={loading} className="w-full">
                    {loading ? "Creating..." : "Sign up"}
                </Button>
            </form>
        </div>
    );
}
