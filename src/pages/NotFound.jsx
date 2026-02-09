import React from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-950 grid place-items-center px-4">
      <div className="max-w-lg rounded-3xl border border-white/10 bg-white/5 p-8 text-center shadow-soft">
        <div className="text-2xl font-semibold">404</div>
        <div className="mt-2 text-sm text-slate-300">Page not found</div>
        <Link to="/login" className="mt-6 inline-block rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm hover:bg-white/10">
          Go to login
        </Link>
      </div>
    </div>
  );
}
