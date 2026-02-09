import React, { useState } from "react";
import Input from "../ui/Input";
import Button from "../ui/Button";
import { apiLogin } from "../api/endpoints";
import { extractError, setAuthHeader } from "../api/http";
import { useAuth } from "../state/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { useToast } from "../state/ToastContext";

export default function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const auth = useAuth();
    const nav = useNavigate();
    const toast = useToast();

    async function onSubmit(e) {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await apiLogin({ username, password });

            // store creds for HTTP Basic
            auth.setCreds({ username, password });
            setAuthHeader("Basic " + btoa(`${username}:${password}`));

            toast.success(res.message || "Login successful");
            nav("/app/dashboard");
        } catch (err) {
            toast.error(extractError(err));
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <h1 className="text-xl font-semibold">Login</h1>
            <p className="mt-1 text-sm text-slate-300">
                Use your username & password.
            </p>

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
                <div>
                    <label className="text-xs text-slate-300">Username</label>
                    <Input
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="e.g. mohammad"
                        required
                    />
                </div>

                <div>
                    <label className="text-xs text-slate-300">Password</label>
                    <Input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                    />
                </div>

                <Button disabled={loading} className="w-full">
                    {loading ? "Signing in..." : "Sign in"}
                </Button>
            </form>

            {/* 🔹 Signup + Forgot Password */}
            <div className="mt-4 flex items-center justify-between text-sm text-slate-400">
                <Link
                    to="/signup"
                    className="hover:text-sky-400 transition"
                >
                    Create account
                </Link>

                <Link
                    to="/reset/request"
                    className="hover:text-sky-400 transition"
                >
                    Forgot password?
                </Link>
            </div>
        </div>
    );
}
