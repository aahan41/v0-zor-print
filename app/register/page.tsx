"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Phone, Lock, Eye, EyeOff, UserPlus, Store, ShieldCheck } from "lucide-react"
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
      [name]: name === "mobile" ? value.replace(/\D/g, "").slice(0, 10) : value,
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

    const retailerId = `${userType === "distributor" ? "DST" : "RTL"}${Date.now()
      .toString()
      .slice(-6)}`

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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-10 text-slate-900">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(37,99,235,0.12),transparent_55%)]" />

      <div className="relative z-10 w-full max-w-md">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-300/40">
          <div className="flex flex-col items-center gap-3 border-b border-blue-200 bg-gradient-to-br from-blue-600 to-blue-800 px-8 py-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-2xl font-extrabold text-white shadow-lg ring-1 ring-white/25">
              Z
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-white">Zor Print</h1>
              <p className="text-sm text-blue-100">Create Your Account</p>
            </div>
          </div>

          <form onSubmit={submit} className="space-y-4 bg-white px-6 py-7 sm:px-8">
            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                {error}
              </p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Full Name *</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handle}
                  placeholder="Your name"
                  autoComplete="name"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Phone *</label>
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
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">User Type *</label>

              <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, userType: "retailer" }))}
                  className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                    form.userType === "retailer"
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-transparent text-slate-600 hover:bg-white hover:text-slate-900"
                  }`}
                >
                  <Store className="h-4 w-4" />
                  Retailer
                </button>

                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, userType: "distributor" }))}
                  className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                    form.userType === "distributor"
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-transparent text-slate-600 hover:bg-white hover:text-slate-900"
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
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 py-3 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:from-blue-700 hover:to-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" />
              {loading ? "Creating..." : "Create Account"}
            </button>
          </form>
        </div>

        <p className="mt-4 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <a href="/login" className="font-semibold text-blue-600 transition hover:text-blue-700">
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
      <label className="text-sm font-semibold text-slate-700">{label}</label>

      <div className="relative">
        <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

        <input
          name={name}
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={label.replace(" *", "")}
          autoComplete={autoComplete}
          className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-9 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15"
        />

        <button
          type="button"
          onClick={onToggle}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  )
}
