import React, { useEffect, useMemo, useState } from "react";
import { apiStatement } from "../api/endpoints";
import { extractError } from "../api/http";
import { Card, CardDesc, CardTitle } from "../ui/Card";
import Button from "../ui/Button";
import { useToast } from "../state/ToastContext";
import {
    PieChart,
    Pie,
    Tooltip,
    ResponsiveContainer,
    Cell,
} from "recharts";

export default function Statement() {
    const toast = useToast();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);

    // ======================
    // Chart Data
    // ======================
    const chartData = useMemo(() => {
        const dep = Number(data?.totalDeposits || 0);
        const w = Number(data?.totalWithdrawals || 0);
        return [
            { name: "Incoming", value: dep },   // Deposits
            { name: "Outgoing", value: w },     // Withdrawals
        ];
    }, [data]);

    async function load() {
        setLoading(true);
        try {
            const res = await apiStatement();
            setData(res.data || null);
        } catch (err) {
            toast.error(extractError(err));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load();
    }, []);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-end justify-between gap-3">
                <div>
                    <h1 className="text-xl font-semibold">Account Statement</h1>
                </div>
                <Button variant="ghost" onClick={load} disabled={loading}>
                    {loading ? "Loading..." : "Refresh"}
                </Button>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {/* Summary Card */}
                <Card>
                    <CardTitle>Summary</CardTitle>

                    {!data && !loading && (
                        <div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-4 text-sm text-slate-300">
                            No statement data.
                        </div>
                    )}

                    {data && (
                        <div className="mt-4 space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                                    <div className="text-xs text-slate-400">Account Number</div>
                                    <div className="mt-1 font-semibold">{data.accountNumber}</div>
                                </div>

                                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                                    <div className="text-xs text-slate-400">Bank</div>
                                    <div className="mt-1 font-semibold">{data.bankName}</div>
                                </div>

                                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                                    <div className="text-xs text-slate-400">Current Balance</div>
                                    <div className="mt-1 text-lg font-semibold">
                                        {Number(data.currentBalance).toFixed(2)} JD
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                                    <div className="text-xs text-slate-400">Transactions</div>
                                    <div className="mt-1 text-lg font-semibold">
                                        {data.transactionCount}
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                                    <div className="text-xs text-slate-400">Total Deposits</div>
                                    <div className="mt-1 text-lg font-semibold text-emerald-400">
                                        {Number(data.totalDeposits).toFixed(2)} JD
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                                    <div className="text-xs text-slate-400">Total Withdrawals</div>
                                    <div className="mt-1 text-lg font-semibold text-red-400">
                                        {Number(data.totalWithdrawals).toFixed(2)} JD
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </Card>

                {/* Chart Card */}
                <Card className="min-h-[340px]">
                    <CardTitle>Incoming vs Outgoing</CardTitle>

                    <div className="mt-4 h-[280px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={chartData}
                                    dataKey="value"
                                    nameKey="name"
                                    outerRadius={95}
                                    innerRadius={55}   // Doughnut style
                                >
                                    <Cell fill="#22c55e" /> {/* Incoming - Green */}
                                    <Cell fill="#ef4444" /> {/* Outgoing - Red */}
                                </Pie>

                                <Tooltip
                                    formatter={(value) =>
                                        `${Number(value).toFixed(2)} JD`
                                    }
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>
        </div>
    );
}
