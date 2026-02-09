import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../state/AuthContext";
import { setAuthHeader } from "../api/http";
import {
    Building2,
    LayoutDashboard,
    Repeat2,
    FileText,
    ShieldCheck,
    LogOut,
    BadgeCheck,
} from "lucide-react";

function Item({ to, icon: Icon, label }) {
    return (
        <NavLink
            to={to}
            className={({ isActive }) =>
                [
                    "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition",
                    isActive ? "bg-white/10 border border-white/10" : "hover:bg-white/5",
                ].join(" ")
            }
        >
            <Icon size={18} className="opacity-90" />
            <span>{label}</span>
        </NavLink>
    );
}

export default function AppShell() {
    const nav = useNavigate();
    const { username, logout } = useAuth();

    function onLogout() {
        logout();
        setAuthHeader(null);
        nav("/login");
    }

    return (
        <div className="min-h-screen bg-slate-950">
            <div className="absolute inset-0 bg-grid opacity-20" />
            <div className="absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-sky-500/20 blur-3xl" />

            <div className="relative mx-auto max-w-7xl px-4 py-6">
                <header className="mb-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-11 w-11 rounded-2xl bg-sky-500/20 border border-sky-500/30 grid place-items-center">
                            <Building2 size={20} className="text-sky-300" />
                        </div>
                        <div>
                            <div className="text-lg font-semibold">SecureCliQ Bank</div>
                            <div className="text-xs text-slate-400">
                                Signed in as <span className="text-slate-200">{username}</span>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={onLogout}
                        className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm hover:bg-white/10"
                    >
                        <LogOut size={16} />
                        Logout
                    </button>
                </header>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-[260px_1fr]">
                    <aside className="rounded-2xl border border-white/10 bg-white/5 p-3 shadow-soft">
                        <div className="mb-2 px-2 text-xs font-semibold text-slate-400">
                            MENU
                        </div>
                        <nav className="flex flex-col gap-1">
                            <Item to="/app/dashboard" icon={LayoutDashboard} label="Dashboard" />
                            <Item to="/app/transactions" icon={Repeat2} label="Transactions" />
                            <Item to="/app/statement" icon={FileText} label="Statement" />
                            <Item to="/app/cliq" icon={BadgeCheck} label="CliQ Alias" />
                            <Item
                                to="/app/securecliq"
                                icon={ShieldCheck}
                                label="SecureCliQ Transfer"
                            />
                        </nav>
                    </aside>

                    <main className="min-w-0">
                        <Outlet />
                    </main>
                </div>
            </div>
        </div>
    );
}
