import React, { useEffect, useState } from "react";
import { apiAliasCheck, apiAliasCreate, apiCliqLookup } from "../api/endpoints";
import { extractError } from "../api/http";
import { Card, CardDesc, CardTitle } from "../ui/Card";
import Input from "../ui/Input";
import Button from "../ui/Button";
import { useToast } from "../state/ToastContext";

export default function CliqAlias() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [check, setCheck] = useState(null);

  const [create, setCreate] = useState({ alias: "", phoneNumber: "" });
  const [lookupKey, setLookupKey] = useState("");
  const [lookupRes, setLookupRes] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const res = await apiAliasCheck();
      setCheck(res.data || null);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function onCreate() {
    try {
      const res = await apiAliasCreate(create);
      toast.success(res.message || "Alias created");
      await load();
    } catch (err) {
      toast.error(extractError(err));
    }
  }

  async function onLookup() {
    if (!lookupKey.trim()) return toast.error("Enter alias or phone");
    try {
      const res = await apiCliqLookup(lookupKey.trim());
      setLookupRes(res.data || null);
      toast.success(res.message || "Lookup success");
    } catch (err) {
      toast.error(extractError(err));
    }
  }

  const hasAlias = !!check?.hasAlias;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">CliQ Alias</h1>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardTitle>My Alias</CardTitle>

          <div className="mt-4">
            {loading && <div className="text-sm text-slate-300">Loading...</div>}

            {!loading && !hasAlias && (
              <div className="space-y-4">
                <div className="rounded-xl border border-white/10 bg-black/20 p-4 text-sm text-slate-300">
                  You don't have a CliQ alias yet.
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-slate-300">Alias (optional, default = username)</label>
                    <Input value={create.alias} onChange={(e) => setCreate(p => ({...p, alias: e.target.value}))} placeholder="e.g. mohammad123" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-300">Phone number (optional)</label>
                    <Input value={create.phoneNumber} onChange={(e) => setCreate(p => ({...p, phoneNumber: e.target.value}))} placeholder="e.g. +9627..." />
                  </div>
                  <Button onClick={onCreate}>Create Alias</Button>
                </div>
              </div>
            )}

            {!loading && hasAlias && (
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4 text-sm">
                <div className="text-xs text-slate-400">Alias</div>
                <div className="font-semibold">{check.alias}</div>

                <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                    <div className="text-slate-400">Phone</div>
                    <div className="mt-1 text-slate-100">{check.phoneNumber || "—"}</div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                    <div className="text-slate-400">Account</div>
                    <div className="mt-1 text-slate-100">{check.accountNumber}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>

        <Card>
          <CardTitle>Lookup</CardTitle>

          <div className="mt-4 space-y-3">
            <div>
              <label className="text-xs text-slate-300">Alias or phone</label>
              <Input value={lookupKey} onChange={(e) => setLookupKey(e.target.value)} placeholder="alias or phone number" />
            </div>
            <Button onClick={onLookup}>Lookup</Button>

            {lookupRes && (
              <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 p-4 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-xs text-slate-400">Alias</div>
                    <div className="font-semibold">{lookupRes.alias}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Masked Name</div>
                    <div className="font-semibold">{lookupRes.maskedName}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Bank</div>
                    <div className="font-semibold">{lookupRes.bankName}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Bank Code</div>
                    <div className="font-semibold">{lookupRes.bankCode}</div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-xs text-slate-400">Masked Account</div>
                    <div className="font-semibold">{lookupRes.maskedAccount}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
