"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Phone, Lock, Eye, EyeOff, UserPlus, Store, ShieldCheck } from "lucide-react"

type RegisteredAccount = {
  name: string
  mobile: string
  password: string
  userType: "retailer" | "distributor"
  balance: number
  status: "Active" | "Blocked"
  createdAt: string
}

function getCookie(name: string) {
  if (typeof document === "undefined") return null

  const value = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`))
    ?.split("=")[1]

  return value ?? null
}

function getAccounts(): RegisteredAccount[] {
  const raw = getCookie("zor_accounts")
  if (!raw) return []

  try {
    return JSON.parse(decodeURIComponent(raw)) as RegisteredAccount[]
  } catch {
    return []
  }
}

function saveAccounts(accounts: RegisteredAccount[]) {
  document.cookie = `zor_accounts=${encodeURIComponent(
    JSON.stringify(accounts),
  )}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`
}

export default function RegisterPage() {
  const router = useRouter()

  const [showPw, setShowPw] = useState(false)
  const [showCpw, setShowCpw] = useState(false)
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

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setError("")

    const name = form.name.trim()
    const mobile = form.mobile.trim()
    const password = form.password
    const confirmPassword = form.confirmPassword
    const userType = form.userType as "retailer" | "distributor"

    if (!name || !mobile || !password || !confirmPassword || !userType) {
      setError("Sab fields bharo")
      return
    }

    if (!/^\d{10}$/.test(mobile)) {
      setError("Valid 10 digit mobile number dalo")
      return
    }

    if (password.length < 6) {
      setError("Password minimum 6 character ka hona chahiye")
      return
    }

    if (password !== confirmPassword) {
      setError("Passwords match nahi kar rahe")
      return
    }

    const existing = getAccounts()

    const alreadyExists = existing.some((account) => account.mobile === mobile)

    if (alreadyExists) {
      setError("Is mobile number se account already registered hai")
      return
    }

    const newAccount: RegisteredAccount = {
      name,
      mobile,
      password,
      userType,
      balance: 0,
      status: "Active",
      createdAt: new Date().toISOString(),
    }

    saveAccounts([...existing, newAccount])

    router.push("/login")
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,theme(colors.blue.900/0.5),transparent_60%)]"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70 shadow-2xl backdrop-blur">
          <div className="flex flex-col items-center gap-3 border-b border-white/10 bg-gradient-to-br from-blue-700 to-blue-900 px-8 py-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-2xl font-extrabold text-white shadow-lg ring-1 ring-white/20">
              Z
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-white">
                Zor Print
              </h1>
              <p className="text-sm text-blue-100/80">Create Your Account</p>
            </div>
          </div>

          <form onSubmit={submit} className="space-y-4 px-8 py-7">
            {error && (
              <p
                className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm font-medium text-red-300"
                role="alert"
              >
                {error}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-200">
                  Full Name *
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handle}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-white/10 bg-slate-800/80 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-200">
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
                    className="w-full rounded-xl border border-white/10 bg-slate-800/80 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-200">
                User Type *
              </label>

              <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-800/80 p-1">
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, userType: "retailer" }))}
                  className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                    form.userType === "retailer"
                      ? "bg-blue-600 text-white shadow"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  <Store className="h-4 w-4" />
                  Retailer
                </button>

                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, userType: "distributor" }))}
                  className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                    form.userType === "distributor"
                      ? "bg-blue-600 text-white shadow"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  <ShieldCheck className="h-4 w-4" />
                  Distributor
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-200">
                  Password *
                </label>

                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <input
                    name="password"
                    type={showPw ? "text" : "password"}
                    value={form.password}
                    onChange={handle}
                    placeholder="Password"
                    className="w-full rounded-xl border border-white/10 bg-slate-800/80 py-2.5 pl-9 pr-9 text-sm text-white placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  >
                    {showPw ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-200">
                  Confirm Password *
                </label>

                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <input
                    name="confirmPassword"
                    type={showCpw ? "text" : "password"}
                    value={form.confirmPassword}
                    onChange={handle}
                    placeholder="Confirm"
                    className="w-full rounded-xl border border-white/10 bg-slate-800/80 py-2.5 pl-9 pr-9 text-sm text-white placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40"
                  />

                  <button
                    type="button"
                    onClick={() => setShowCpw(!showCpw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  >
                    {showCpw ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-900/40 transition hover:opacity-95"
            >
              <UserPlus className="h-4 w-4" />
              Create Account
            </button>
          </form>
        </div>

        <p className="mt-4 text-center text-sm text-slate-400">
          Already have an account?{" "}
          <a
            href="/login"
            className="font-semibold text-blue-400 transition hover:text-blue-300"
          >
            Login Here
          </a>
        </p>
      </div>
    </main>
  )
}
