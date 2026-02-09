import React from "react";
import { cn } from "./cn";

export default function Button({ className, variant="primary", ...props }) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition " +
    "focus:outline-none focus:ring-2 focus:ring-sky-400/50 disabled:opacity-60 disabled:cursor-not-allowed";
  const styles = {
    primary: "bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-soft",
    ghost: "bg-white/5 hover:bg-white/10 text-slate-100 border border-white/10",
    danger: "bg-rose-500 hover:bg-rose-400 text-slate-950 shadow-soft",
  };
  return <button className={cn(base, styles[variant], className)} {...props} />;
}
