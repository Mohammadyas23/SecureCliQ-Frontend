import React, { useState } from "react";
import Input from "../ui/Input";
import Button from "../ui/Button";
import { apiResetConfirm } from "../api/endpoints";
import { extractError } from "../api/http";
import { useToast } from "../state/ToastContext";
import { useNavigate } from "react-router-dom";

export default function ResetConfirm() {
  const [form, setForm] = useState({ username: "", code: "", newPassword: "" });
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const nav = useNavigate();

  function set(k, v) { setForm((p) => ({ ...p, [k]: v })); }

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiResetConfirm(form);
      toast.success(res.message || "Password updated");
      nav("/login");
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-xl font-semibold">Confirm reset</h1>
      <p className="mt-1 text-sm text-slate-300">Enter username, code, and new password.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label className="text-xs text-slate-300">Username</label>
          <Input value={form.username} onChange={(e) => set("username", e.target.value)} placeholder="username" />
        </div>
        <div>
          <label className="text-xs text-slate-300">Code</label>
          <Input value={form.code} onChange={(e) => set("code", e.target.value)} placeholder="123456" />
        </div>
        <div>
          <label className="text-xs text-slate-300">New password</label>
          <Input type="password" value={form.newPassword} onChange={(e) => set("newPassword", e.target.value)} placeholder="min 8 chars" />
        </div>
        <Button disabled={loading} className="w-full">
          {loading ? "Updating..." : "Update password"}
        </Button>
      </form>
    </div>
  );
}
