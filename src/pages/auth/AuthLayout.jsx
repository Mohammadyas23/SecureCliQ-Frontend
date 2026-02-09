import React from "react";
import { Outlet, Link } from "react-router-dom";
import { Building2 } from "lucide-react";

export default function AuthLayout() {
  return (
    <div className="relative min-h-screen w-full text-white overflow-hidden">
      {/* 🔹 Background image (served from /public) */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-[1.03]"
        style={{ backgroundImage: "url(/securecliq-bg.jpg)" }}
      />

      {/* 🔹 Dark overlay + slight blur for readability */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-[1.5px]" />

      {/* 🔹 Content */}
      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4">
        <div className="grid w-full grid-cols-1 md:grid-cols-2 gap-8">
          {/* LEFT INFO */}
          <div className="hidden md:flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-12 w-12 rounded-2xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center">
                <Building2 className="h-6 w-6 text-sky-300" />
              </div>
              <div>
                <div className="text-xl font-semibold">SecureCliQ Bank</div>
                <div className="text-sm text-white/70">Secure digital banking platform</div>
              </div>
            </div>

            <h1 className="text-4xl font-bold leading-tight">
              Secure banking.
              <br />
              Built for trust.
            </h1>

            <p className="mt-4 text-white/70 max-w-md">
              SecureCliQ provides modern digital banking with real-time transactions,
              fraud protection, and enterprise-grade security.
            </p>

            <ul className="mt-6 space-y-2 text-sm text-white/80">
              <li>✓ Encrypted transactions</li>
              <li>✓ SecureCliQ protected transfers</li>
              <li>✓ Trusted digital experience</li>
            </ul>

            <div className="mt-8 text-xs text-white/50">
              By continuing, you agree to our{" "}
              <Link to="/login" className="underline hover:text-white">
                Terms
              </Link>{" "}
              &{" "}
              <Link to="/login" className="underline hover:text-white">
                Privacy
              </Link>
              .
            </div>
          </div>

          {/* RIGHT: Auth Pages via Outlet */}
          <div className="flex items-center justify-center">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
