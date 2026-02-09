import React, { useEffect, useMemo, useState } from "react";
import { apiHistory } from "../api/endpoints";
import { extractError } from "../api/http";
import { Card, CardDesc, CardTitle } from "../ui/Card";
import Button from "../ui/Button";
import { useToast } from "../state/ToastContext";
import { Repeat2 } from "lucide-react";

function fmtInstant(iso) {
  try {
    return new Date(iso).toLocaleString();
  } catch { return iso; }
}

export default function Transactions() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);

  const stats = useMemo(() => {
    const deposits = rows.filter(r => r.type === "deposit" || r.type === "transfer_received").length;
    const withdrawals = rows.filter(r => r.type === "withdraw" || r.type === "transfer_sent").length;
    return { deposits, withdrawals, total: rows.length };
  }, [rows]);

  async function load() {
    setLoading(true);
    try {
      const res = await apiHistory();
      setRows(res.data || []);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Transactions</h1>
        </div>
        <Button variant="ghost" onClick={load} disabled={loading}>
          {loading ? "Loading..." : "Refresh"}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardTitle className="flex items-center gap-2"><Repeat2 size={18}/> Total</CardTitle>
          <div className="mt-3 text-2xl font-semibold">{stats.total}</div>
          <CardDesc className="mt-1">All transaction logs</CardDesc>
        </Card>
        <Card>
          <CardTitle>Deposits and Received</CardTitle>
          <div className="mt-3 text-2xl font-semibold">{stats.deposits}</div>
          <CardDesc className="mt-1">deposit and transfer received</CardDesc>
        </Card>
        <Card>
          <CardTitle>Withdraw and Sent</CardTitle>
          <div className="mt-3 text-2xl font-semibold">{stats.withdrawals}</div>
          <CardDesc className="mt-1">withdraw and transfer Sent</CardDesc>
        </Card>
      </div>

      <Card>
        <CardTitle>History table</CardTitle>

        <div className="mt-4 overflow-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-black/30 text-slate-300">
              <tr>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">Prev</th>
                <th className="px-4 py-3 font-semibold">Current</th>
                <th className="px-4 py-3 font-semibold">Time</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, idx) => (
                <tr key={idx} className="border-t border-white/10 hover:bg-white/5">
                  <td className="px-4 py-3">{r.type}</td>
                  <td className="px-4 py-3">{Number(r.amount).toFixed(2)} JD</td>
                  <td className="px-4 py-3">{Number(r.previousBalance).toFixed(2)} JD</td>
                  <td className="px-4 py-3">{Number(r.currentBalance).toFixed(2)} JD</td>
                  <td className="px-4 py-3 text-slate-300">{fmtInstant(r.timestamp)}</td>
                </tr>
              ))}
              {rows.length === 0 && !loading && (
                <tr>
                  <td className="px-4 py-6 text-slate-300" colSpan={5}>No transactions yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
