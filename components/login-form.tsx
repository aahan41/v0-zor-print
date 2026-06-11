"use client"

import { useActionState, useState } from "react"
import { Lock, Phone, Eye, EyeOff, ShieldCheck, Store, Loader2 } from "lucide-react"
import { loginAction, type LoginState } from "@/lib/auth-actions"
import type { Role } from "@/lib/auth"

const initialState: LoginState = {}

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState)
  const [role, setRole] = useState<Role>("retailer")
  const [showPwd, setShowPwd] = useState(false)
  const [forgotOpen, setForgotOpen] = useState(false)

  return (
    <div className="w-full max-w-md">
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70 shadow-2xl backdrop-blur">
        {/* Brand head */}
        <div className="flex flex-col items-center gap-3 border-b border-white/10 bg-gradient-to-br from-blue-700 to-blue-900 px-8 py-8 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-2xl font-extrabold text-white shadow-lg ring-1 ring-white/20">
            Z
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">Zor Print</h1>
            <p className="text-sm text-blue-100/80">Secure Portal Login</p>
          </div>
        </div>

        <form action={formAction} className="space-y-5 px-8 py-7">
          <input type="hidden" name="role" value={role} />

          {/* Role toggle */}
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-800/80 p-1">
            <button
              type="button"
              onClick={() => setRole("retailer")}
              className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                role === "retailer" ? "bg-blue-600 text-white shadow" : "text-slate-300 hover:text-white"
              }`}
              aria-pressed={role === "retailer"}
            >
              <Store className="h-4 w-4" aria-hidden="true" />
              Retailer
            </button>
            <button
              type="button"
              onClick={() => setRole("admin")}
              className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                role === "admin" ? "bg-blue-600 text-white shadow" : "text-slate-300 hover:text-white"
              }`}
              aria-pressed={role === "admin"}
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Admin
            </button>
          </div>

          {/* Mobile */}
          <div className="space-y-1.5">
            <label htmlFor="mobile" className="text-sm font-medium text-slate-200">
              Mobile Number
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                id="mobile"
                name="mobile"
                type="tel"
                inputMode="numeric"
                autoComplete="username"
                maxLength={10}
                placeholder="10-digit mobile number"
                className="w-full rounded-xl border border-white/10 bg-slate-800/80 py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label htmlFor="password" className="text-sm font-medium text-slate-200">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                id="password"
                name="password"
                type={showPwd ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                className="w-full rounded-xl border border-white/10 bg-slate-800/80 py-2.5 pl-10 pr-10 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40"
                required
              />
              <button
                type="button"
                onClick={() => setShowPwd((s) => !s)}
                aria-label={showPwd ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-200"
              >
                {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Remember + forgot */}
          <div className="flex items-center justify-between">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
              <input
                type="checkbox"
                name="remember"
                className="h-4 w-4 rounded border-white/20 bg-slate-800 text-blue-600 accent-blue-600"
              />
              Remember Me
            </label>
            <button
              type="button"
              onClick={() => setForgotOpen((o) => !o)}
              className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
            >
              Forgot Password?
            </button>
          </div>

          {forgotOpen && (
            <p className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-xs text-blue-200">
              Please contact your Zor Print administrator on WhatsApp to reset your password.
            </p>
          )}

          {state.error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm font-medium text-red-300" role="alert">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-900/40 transition hover:opacity-95 disabled:opacity-60"
          >
            {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            {pending ? "Signing in…" : `Login as ${role === "admin" ? "Admin" : "Retailer"}`}
          </button>
        </form>
      </div>

      <p className="mt-5 text-center text-xs text-slate-400">
        Protected portal. Unauthorized access is prohibited.
      </p>
    </div>
  )
}
