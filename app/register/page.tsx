"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  Phone,
  Lock,
  Eye,
  EyeOff,
  UserPlus,
  Store,
  ShieldCheck,
} from "lucide-react"
import { supabase } from "@/lib/supabase"

export default function RegisterPage() {
  const router = useRouter()

  const [showPw, setShowPw] = useState(false)
  const [showCpw, setShowCpw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const [form, setForm] = useState({
    name: "",
    mobile: "",
    password: "",
    confirmPassword: "",
    userType: "",
  })

  function handle(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]:
        name === "mobile"
          ? value.replace(/\D/g, "").slice(0, 10)
          : value,
    }))
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)

    const name = form.name.trim()
    const mobile = form.mobile.trim()
    const password = form.password
    const confirmPassword = form.confirmPassword
    const userType = form.userType as "retailer" | "distributor"

    if (!name || !mobile || !password || !confirmPassword || !userType) {
      setError("Sab fields bharo")
      setLoading(false)
      return
    }

    if (!/^\d{10}$/.test(mobile)) {
      setError("Valid 10 digit mobile number dalo")
      setLoading(false)
      return
    }

    if (password.length < 6) {
      setError("Password minimum 6 character ka hona chahiye")
      setLoading(false)
      return
    }

    if (password !== confirmPassword) {
      setError("Passwords match nahi kar rahe")
      setLoading(false)
      return
    }

    const { data: existing, error: checkError } = await supabase
      .from("users")
      .select("id")
      .eq("mobile", mobile)
      .maybeSingle()

    if (checkError) {
      setError(checkError.message || "Mobile number check nahi ho paya")
      setLoading(false)
      return
    }

    if (existing) {
      setError("Is mobile number se account already registered hai")
      setLoading(false)
      return
    }

    const retailerId = `${
      userType === "distributor" ? "DST" : "RTL"
    }${Date.now().toString().slice(-6)}`

    const { error: insertError } = await supabase.from("users").insert({
      retailer_id: retailerId,
      name,
      mobile,
      password,
      email: "",
      balance: 0,
      status: "Active",
    })

    if (insertError) {
      setError(insertError.message || "Account create nahi ho paya")
      setLoading(false)
      return
    }

    router.push("/login")
    router.refresh()
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-r from-orange-600 via-orange-600 to-amber-700 px-4 py-8 text-slate-900">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.06),transparent_38%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(120,53,15,0.30),transparent_42%)]" />

      <div className="relative z-10 w-full max-w-md">
        <div className="overflow-hidden rounded-2xl border border-orange-300/60 bg-[#fff7f2] shadow-xl shadow-orange-950/20">
          <div className="flex flex-col items-center px-7 pb-5 pt-7 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 text-2xl font-extrabold text-white shadow-md shadow-orange-950/10">
              Z
            </div>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
              ZOR PRINT
            </h1>

            <p className="mt-1 text-sm font-medium text-orange-600">
              Create Your Account
            </p>
          </div>

          <form onSubmit={submit} className="space-y-4 px-6 pb-7 sm:px-8">
            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                {error}
              </p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wide text-orange-700">
                  Full Name *
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handle}
                  placeholder="Your name"
                  autoComplete="name"
                  className="w-full rounded-xl border border-orange-200 bg-[#eef3fb] px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:bg-[#f8fbff] focus:ring-4 focus:ring-orange-500/15"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wide text-orange-700">
                  Phone *
                </label>

                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <input
                    name="mobile"
                    value={form.mobile}
                    onChange={handle}
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="Mobile"
                    autoComplete="tel"
                    className="w-full rounded-xl border border-orange-200 bg-[#eef3fb] py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:bg-[#f8fbff] focus:ring-4 focus:ring-orange-500/15"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wide text-orange-700">
                User Type *
              </label>

              <div className="grid grid-cols-2 gap-2 rounded-xl border border-orange-200 bg-[#f7eee8] p-1">
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      userType: "retailer",
                    }))
                  }
                  className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                    form.userType === "retailer"
                      ? "bg-orange-500 text-white shadow-md shadow-orange-200"
                      : "text-slate-600 hover:bg-white hover:text-orange-700"
                  }`}
                >
                  <Store className="h-4 w-4" />
                  Retailer
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      userType: "distributor",
                    }))
                  }
                  className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                    form.userType === "distributor"
                      ? "bg-orange-500 text-white shadow-md shadow-orange-200"
                      : "text-slate-600 hover:bg-white hover:text-orange-700"
                  }`}
                >
                  <ShieldCheck className="h-4 w-4" />
                  Distributor
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <PasswordInput
                label="Password *"
                name="password"
                value={form.password}
                show={showPw}
                onChange={handle}
                onToggle={() => setShowPw((prev) => !prev)}
                autoComplete="new-password"
              />

              <PasswordInput
                label="Confirm Password *"
                name="confirmPassword"
                value={form.confirmPassword}
                show={showCpw}
                onChange={handle}
                onToggle={() => setShowCpw((prev) => !prev)}
                autoComplete="new-password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 py-3 text-sm font-bold text-white shadow-md shadow-blue-950/20 transition hover:from-blue-700 hover:to-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" />
              {loading ? "Creating..." : "Create Account"}
            </button>
          </form>
        </div>

        <p className="mt-4 text-center text-sm text-white/90">
          Already have an account?{" "}
          <a
            href="/login"
            className="font-bold text-white underline-offset-4 transition hover:underline"
          >
            Login Here
          </a>
        </p>
      </div>
    </main>
  )
}

function PasswordInput({
  label,
  name,
  value,
  show,
  onChange,
  onToggle,
  autoComplete,
}: {
  label: string
  name: string
  value: string
  show: boolean
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onToggle: () => void
  autoComplete?: string
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold uppercase tracking-wide text-orange-700">
        {label}
      </label>

      <div className="relative">
        <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

        <input
          name={name}
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={label.replace(" *", "")}
          autoComplete={autoComplete}
          className="w-full rounded-xl border border-orange-200 bg-[#eef3fb] py-2.5 pl-9 pr-9 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:bg-[#f8fbff] focus:ring-4 focus:ring-orange-500/15"
        />

        <button
          type="button"
          onClick={onToggle}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-orange-600"
        >
          {show ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  )
}
