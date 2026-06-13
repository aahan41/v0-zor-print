"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function RegisterPage() {
  const router = useRouter()
  const [showPw, setShowPw] = useState(false)
  const [showCpw, setShowCpw] = useState(false)
  const [error, setError] = useState("")
  const [form, setForm] = useState({
    name: "", mobile: "", password: "", confirmPassword: "", userType: ""
  })

  function handle(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    if (!form.name || !form.mobile || !form.password || !form.userType) {
      setError("Sab fields bharo"); return
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords match nahi kar rahe"); return
    }
    const existing = JSON.parse(
      document.cookie.split("zor_accounts=")[1]?.split(";")[0] ?? "[]"
    )
    const updated = [...existing, {
      mobile: form.mobile, password: form.password, name: form.name
    }]
    document.cookie = `zor_accounts=${JSON.stringify(updated)}; path=/`
    router.push("/login")
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <nav className="bg-white border-b border-slate-200 px-6 h-14 flex items-center justify-between">
        <span className="font-extrabold text-slate-800">ZorApp</span>
        <div className="flex gap-1">
          {([["Home","/"],["Register","/register"],["Forgot Password","/forgot-password"],["Contact","/contact"]] as const).map(([label, href]) => (
            <a key={href} href={href}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition
                ${href === "/register"
                  ? "bg-violet-100 text-violet-700"
                  : "text-slate-500 hover:bg-slate-100"}`}>
              {label}
            </a>
          ))}
        </div>
      </nav>

      <div className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-lg">
          <div className="bg-gradient-to-r from-violet-500 to-purple-500 px-8 py-7 text-center">
            <h1 className="text-2xl font-bold text-white">Create Account</h1>
            <p className="text-sm text-white/80 mt-1">Join us and start your journey</p>
          </div>

          <form onSubmit={submit} className="px-8 py-7 space-y-4">
            {error && (
              <p className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Full Name *</label>
                <input name="name" value={form.name} onChange={handle}
                  placeholder="Enter Your Name"
                  className="w-full h-10 border border-slate-200 rounded-lg px-3 text-sm outline-none focus:border-violet-500" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Phone *</label>
                <input name="mobile" value={form.mobile} onChange={handle}
                  placeholder="Phone Number"
                  className="w-full h-10 border border-slate-200 rounded-lg px-3 text-sm outline-none focus:border-violet-500" />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">Email Address *</label>
              <input name="email" placeholder="Email or Mobile"
                className="w-full h-10 border border-slate-200 rounded-lg px-3 text-sm outline-none focus:border-violet-500" />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">User Type *</label>
              <select name="userType" value={form.userType} onChange={handle}
                className="w-full h-10 border border-slate-200 rounded-lg px-3 text-sm outline-none focus:border-violet-500">
                <option value="">Please Select</option>
                <option value="retailer">Retailer</option>
                <option value="distributor">Distributor</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Password *</label>
                <div className="relative">
                  <input name="password" type={showPw ? "text" : "password"}
                    value={form.password} onChange={handle} placeholder="Password"
                    className="w-full h-10 border border-slate-200 rounded-lg px-3 pr-9 text-sm outline-none focus:border-violet-500" />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">
                    {showPw ? "🙈" : "👁"}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Confirm Password *</label>
                <div className="relative">
                  <input name="confirmPassword" type={showCpw ? "text" : "password"}
                    value={form.confirmPassword} onChange={handle} placeholder="Confirm Password"
                    className="w-full h-10 border border-slate-200 rounded-lg px-3 pr-9 text-sm outline-none focus:border-violet-500" />
                  <button type="button" onClick={() => setShowCpw(!showCpw)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">
                    {showCpw ? "🙈" : "👁"}
                  </button>
                </div>
              </div>
            </div>

            <button type="submit"
              className="w-full h-11 bg-gradient-to-r from-violet-500 to-purple-500 text-white font-semibold rounded-xl text-sm mt-2">
              👤 Create Account
            </button>

            <p className="text-center text-sm text-slate-500">
              Already have an account?{" "}
              <a href="/login" className="text-violet-600 font-semibold">Login Here</a>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}
