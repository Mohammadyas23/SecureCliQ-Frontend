import React, { useEffect, useMemo, useState } from "react";
import { apiDeposit, apiMyAccounts, apiTransfer, apiWithdraw } from "../api/endpoints";
import { extractError } from "../api/http";
import { Card, CardDesc, CardTitle } from "../ui/Card";
import Input from "../ui/Input";
import Button from "../ui/Button";
import { useToast } from "../state/ToastContext";
import { CreditCard, Wallet, ArrowRightLeft } from "lucide-react";

function maskAcc(acc) {
  if (!acc) return "****";
  if (acc.length <= 4) return "****";
  return "****" + acc.slice(-4);
}

export default function Dashboard() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [accounts, setAccounts] = useState([]);
  const [amount, setAmount] = useState("");
  const [toAccount, setToAccount] = useState("");

  const primary = useMemo(() => accounts?.[0] || null, [accounts]);

  async function load() {
    setLoading(true);
    try {
      const res = await apiMyAccounts();
      setAccounts(res.data || []);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function doDeposit() {
    const a = Number(amount);
    if (!a || a <= 0) return toast.error("Amount must be positive");
    try {
      const res = await apiDeposit(a);
      toast.success(res.message || "Deposit successful");
      setAmount("");
      load();
    } catch (err) { toast.error(extractError(err)); }
  }

  async function doWithdraw() {
    const a = Number(amount);
    if (!a || a <= 0) return toast.error("Amount must be positive");
    try {
      const res = await apiWithdraw(a);
      toast.success(res.message || "Withdraw successful");
      setAmount("");
      load();
    } catch (err) { toast.error(extractError(err)); }
  }

  async function doTransfer() {
    const a = Number(amount);
    if (!toAccount) return toast.error("Enter receiver account number");
    if (!a || a <= 0) return toast.error("Amount must be positive");
    try {
      const res = await apiTransfer(toAccount, a);
      toast.success(res.message || "Transfer successful");
      setAmount("");
      setToAccount("");
      load();
    } catch (err) { toast.error(extractError(err)); }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-300">Your main account and quick actions.</p>
        </div>
        <Button variant="ghost" onClick={load} disabled={loading}>
          {loading ? "Loading..." : "Refresh"}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between">

          </div>

          <div className="mt-4 space-y-3">
            {accounts.length === 0 && !loading && (
              <div className="rounded-xl border border-white/10 bg-black/20 p-4 text-sm text-slate-300">
                No accounts found for this user.
              </div>
            )}

            {accounts.map((a) => (
              <div key={a.accountNumber} className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold">{a.bankName}</div>
                    <div className="mt-1 text-xs text-slate-400">Account: {maskAcc(a.accountNumber)} • Full: {a.accountNumber}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-400">Balance</div>
                    <div className="text-lg font-semibold">{Number(a.balance).toFixed(2)} JD</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardTitle className="flex items-center gap-2">
            <Wallet size={18} /> Quick Actions
          </CardTitle>

          <div className="mt-4 space-y-3">
            <div>
              <label className="text-xs text-slate-300">Amount (JD)</label>
              <Input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 25" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button onClick={doDeposit}>Deposit</Button>
              <Button variant="ghost" onClick={doWithdraw}>Withdraw</Button>
            </div>

            <div className="pt-3 border-t border-white/10">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <ArrowRightLeft size={16} /> Internal Transfer
              </div>
              <div className="mt-2">
                <label className="text-xs text-slate-300">To Account</label>
                <Input value={toAccount} onChange={(e) => setToAccount(e.target.value)} placeholder="Receiver account number" />
              </div>
              <Button className="mt-3 w-full" onClick={doTransfer}>Send Transfer</Button>

              {primary && (
                <div className="mt-2 rounded-xl border border-white/10 bg-black/20 p-3 text-xs text-slate-300">
                  Sender: <span className="text-slate-100">{primary.accountNumber}</span>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
