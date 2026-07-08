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
      <div className="overflow-hidden rounded-2xl border border-orange-200 bg-white/95 shadow-2xl shadow-orange-900/10 backdrop-blur">
        <div className="px-9 pb-7 pt-9 text-center">
          <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-orange-500 to-orange-700 text-3xl font-black text-white shadow-[0_0_30px_rgba(245,134,12,.35)] ring-1 ring-orange-200">
            Z
          </div>

          <h1 className="text-2xl font-black tracking-tight text-gray-900">
            ZOR PRINT
          </h1>

          <p className="mt-1 text-sm font-medium text-orange-600/90">
            Your Trusted Service Partner
          </p>
        </div>

        <form action={formAction} className="space-y-4 px-9 pb-9">
          <input type="hidden" name="role" value={defaultRole} />

          <div>
            <label
              htmlFor="mobile"
              className="mb-1.5 block text-xs font-extrabold uppercase text-orange-700"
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
              className="w-full rounded-lg border border-orange-200 bg-orange-50/40 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-400/40"
              required
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-extrabold uppercase text-orange-700"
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
                className="w-full rounded-lg border border-orange-200 bg-orange-50/40 px-4 py-3 pr-11 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-400/40"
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

          <label className="flex cursor-pointer items-center gap-2 text-xs text-gray-600">
            <input
              type="checkbox"
              name="remember"
              defaultChecked
              className="h-3.5 w-3.5 rounded border-orange-300 bg-white accent-blue-600"
            />
            I agree to the{" "}
            <span className="font-bold text-blue-600">Terms & Privacy</span>
          </label>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setForgotOpen((o) => !o)}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Forgot password?
            </button>
          </div>

          {forgotOpen && (
            <p className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-700">
              Password reset ke liye ZOR PRINT admin se WhatsApp par contact karein.
            </p>
          )}

          {state.error && (
            <p
              className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm font-semibold text-red-600"
              role="alert"
            >
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 py-3 text-sm font-extrabold text-white shadow-[0_12px_30px_rgba(23,71,224,.30)] transition hover:opacity-95 active:scale-[.99] disabled:opacity-60"
          >
            {pending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            {pending ? "Signing in..." : isAdmin ? "Login as Admin" : "Sign In"}
          </button>

          {!isAdmin && (
            <p className="pt-1 text-center text-xs text-gray-600">
              Don&apos;t have account?{" "}
              <Link href="/register" className="font-bold text-blue-600 hover:text-blue-700">
                Register here
              </Link>
            </p>
          )}
        </form>
      </div>
    </div>
  )
}
