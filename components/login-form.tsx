"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react"
import { loginAction, type LoginState } from "@/lib/auth-actions"
import type { Role } from "@/lib/auth"

const initialState: LoginState = {}

export function LoginForm({
  defaultRole = "retailer",
}: {
  defaultRole?: Role
}) {
  const [state, formAction, pending] = useActionState(loginAction, initialState)
  const [showPwd, setShowPwd] = useState(false)
  const [forgotOpen, setForgotOpen] = useState(false)

  const isAdmin = defaultRole === "admin"

  return (
    <div className="w-full max-w-[380px]">
      <div className="overflow-hidden rounded-2xl border border-cyan-400/20 bg-[#13243a]/95 shadow-2xl shadow-cyan-950/40 backdrop-blur">
        <div className="px-9 pb-7 pt-9 text-center">
          <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-cyan-400 text-4xl shadow-[0_0_30px_rgba(34,211,238,.35)]">
            ⭐
          </div>

          <h1 className="text-2xl font-black tracking-tight text-white">
            ZOR PRINT
          </h1>

          <p className="mt-1 text-sm font-medium text-sky-200/80">
            Your Trusted Service Partner
          </p>
        </div>

        <form action={formAction} className="space-y-4 px-9 pb-9">
          <input type="hidden" name="role" value={defaultRole} />

          <div>
            <label
              htmlFor="mobile"
              className="mb-1.5 block text-xs font-extrabold uppercase text-sky-200/80"
            >
              Email / Phone / User ID
            </label>

            <input
              id="mobile"
              name="mobile"
              type="tel"
              inputMode="numeric"
              autoComplete="username"
              maxLength={10}
              placeholder="Enter mobile number"
              className="w-full rounded-lg border border-sky-500/30 bg-sky-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/50"
              required
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-extrabold uppercase text-sky-200/80"
            >
              Password
            </label>

            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPwd ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Password"
                className="w-full rounded-lg border border-sky-500/30 bg-sky-50 px-4 py-3 pr-11 text-sm font-medium text-slate-900 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/50"
                required
              />

              <button
                type="button"
                onClick={() => setShowPwd((s) => !s)}
                aria-label={showPwd ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
              >
                {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-sky-200/80">
            <input
              type="checkbox"
              name="remember"
              defaultChecked
              className="h-3.5 w-3.5 rounded border-cyan-400/40 bg-slate-900 accent-cyan-400"
            />
            I agree to the{" "}
            <span className="font-bold text-cyan-300">Terms & Privacy</span>
          </label>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setForgotOpen((o) => !o)}
              className="text-xs font-semibold text-cyan-300 hover:text-cyan-200"
            >
              Forgot password?
            </button>
          </div>

          {forgotOpen && (
            <p className="rounded-lg border border-cyan-400/25 bg-cyan-400/10 px-3 py-2 text-xs text-cyan-100">
              Password reset ke liye ZOR PRINT admin se WhatsApp par contact karein.
            </p>
          )}

          {state.error && (
            <p
              className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-300"
              role="alert"
            >
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-500 py-3 text-sm font-extrabold text-white shadow-[0_12px_30px_rgba(34,211,238,.30)] transition hover:bg-cyan-400 active:scale-[.99] disabled:opacity-60"
          >
            {pending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            {pending ? "Signing in..." : "Sign In"}
          </button>

          {!isAdmin && (
            <p className="pt-1 text-center text-xs text-sky-200/80">
              Don&apos;t have account?{" "}
              <Link href="/register" className="font-bold text-cyan-300 hover:text-cyan-200">
                Register here
              </Link>
            </p>
          )}
        </form>
      </div>
    </div>
  )
}
