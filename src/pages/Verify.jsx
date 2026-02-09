import React, { useMemo, useState } from "react";
import Input from "../ui/Input";
import Button from "../ui/Button";
import { apiVerify } from "../api/endpoints";
import { extractError } from "../api/http";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useToast } from "../state/ToastContext";

export default function Verify() {
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const toast = useToast();

  const defaultUsername = useMemo(() => sp.get("username") || "", [sp]);
  const [username, setUsername] = useState(defaultUsername);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiVerify({ username, code });
      toast.success(res.message || "Verified");
      nav("/login");
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-xl font-semibold">Verify email</h1>
      <p className="mt-1 text-sm text-slate-300">Enter the 6-digit code from your email.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label className="text-xs text-slate-300">Username</label>
          <Input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="username" />
        </div>
        <div>
          <label className="text-xs text-slate-300">Code</label>
          <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="123456" />
        </div>
        <Button disabled={loading} className="w-full">
          {loading ? "Verifying..." : "Verify"}
        </Button>
      </form>
    </div>
  );
}
