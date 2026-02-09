import React, { useState } from "react";
import Input from "../ui/Input";
import Button from "../ui/Button";
import { apiResetRequest } from "../api/endpoints";
import { extractError } from "../api/http";
import { useNavigate } from "react-router-dom";
import { useToast } from "../state/ToastContext";

export default function ResetRequest() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const toast = useToast();

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiResetRequest({ email });
      toast.success(res.message || "Reset code sent");
      nav("/reset/confirm");
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-xl font-semibold">Reset password</h1>
      <p className="mt-1 text-sm text-slate-300">We will email you a reset code.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label className="text-xs text-slate-300">Email</label>
          <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@email.com" />
        </div>
        <Button disabled={loading} className="w-full">
          {loading ? "Sending..." : "Send reset code"}
        </Button>
      </form>
    </div>
  );
}
