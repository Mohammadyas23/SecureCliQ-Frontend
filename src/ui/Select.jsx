import React from "react";
import { cn } from "./cn";

export default function Select({ className, children, ...props }) {
  return (
    <select
      className={cn(
        "w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2 text-sm " +
          "focus:outline-none focus:ring-2 focus:ring-sky-400/40",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}
