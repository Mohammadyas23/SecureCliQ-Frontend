import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { apiSecureConfirm, apiSecureInfo } from "../api/endpoints";
import { extractError } from "../api/http";
import { Card, CardDesc, CardTitle } from "../ui/Card";
import Input from "../ui/Input";
import Button from "../ui/Button";
import { useToast } from "../state/ToastContext";

function fmt(iso) {
  try { return new Date(iso).toLocaleString(); } catch { return iso; }
}

export default function ReceiverConfirm() {
  const toast = useToast();
  const [sp] = useSearchParams();
  const token = useMemo(() => sp.get("token") || "", [sp]);

  const [loading, setLoading] = useState(true);
  const [info, setInfo] = useState(null);
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    if (!token) return;
    setLoading(true);
    try {
      const res = await apiSecureInfo(token);
      setInfo(res.data || null);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [token]);

  async function onConfirm() {
    if (!pin.trim()) return toast.error("Enter PIN");
    setBusy(true);
    try {
      const res = await apiSecureConfirm({ token, pin: pin.trim() });
      toast.success(res.message || "Done");
      setPin("");
      await load();
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setBusy(false);
    }
  }

  const canConfirm = info?.status === "PENDING";

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="absolute inset-0 bg-grid opacity-20" />
      <div className="absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-sky-500/20 blur-3xl" />

      <div className="relative mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-2xl font-semibold">SecureCliQ Receiver</h1>
        <p className="mt-2 text-sm text-slate-300">
        </p>

        {!token && (
          <Card className="mt-6">
            <CardTitle>Missing token</CardTitle>
            <CardDesc className="mt-1">Open this page with <code>?token=...</code></CardDesc>
          </Card>
        )}

        {token && (
          <Card className="mt-6">
            <CardTitle>Transfer Info</CardTitle>
            <CardDesc className="mt-1">Token: <span className="text-slate-200 break-all">{token}</span></CardDesc>

            <div className="mt-4">
              {loading && <div className="text-sm text-slate-300">Loading...</div>}

              {!loading && info && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                      <div className="text-xs text-slate-400">Amount</div>
                      <div className="mt-1 text-lg font-semibold">{Number(info.amount).toFixed(2)} JD</div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                      <div className="text-xs text-slate-400">Status</div>
                      <div className="mt-1 text-lg font-semibold">{info.status}</div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                      <div className="text-xs text-slate-400">Sender</div>
                      <div className="mt-1 font-semibold">{info.senderMasked}</div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                      <div className="text-xs text-slate-400">Receiver</div>
                      <div className="mt-1 font-semibold">{info.receiverMasked}</div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-black/20 p-4 md:col-span-2">
                      <div className="text-xs text-slate-400">Expires at</div>
                      <div className="mt-1 font-semibold">{fmt(info.expiresAt)}</div>
                      <div className="mt-1 text-xs text-slate-400">Attempts left: {info.attemptsLeft}</div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="text-sm font-semibold">Confirm</div>
                    <div className="mt-1 text-xs text-slate-400">
                      Enter the PIN chosen by the sender.
                    </div>

                    <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                      <Input value={pin} onChange={(e) => setPin(e.target.value)} placeholder="PIN" />
                      <Button disabled={!canConfirm || busy} onClick={onConfirm} className="sm:w-48">
                        {busy ? "Confirming..." : "Confirm"}
                      </Button>
                    </div>

                    {!canConfirm && (
                      <div className="mt-2 text-xs text-slate-400">
                        Confirmation disabled because status is <b>{info.status}</b>.
                      </div>
                    )}
                  </div>

                  <div className="text-[11px] text-slate-400">
                    If you see “Transfer not pending” or “Expired”, that's backend logic in SecureTransferService.
                  </div>
                </div>
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
