import React from "react";
import { cn } from "./cn";

export default function Input({ className, ...props }) {
  return (
    <input
      className={cn(
        "w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2 text-sm " +
          "placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400/40",
        className
      )}
      {...props}
    />
  );
}
