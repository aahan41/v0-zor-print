"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { ArrowLeft, FileBadge, Loader2, Send } from "lucide-react"
import { supabase } from "@/lib/supabase"

// Ye naam Admin > Services me exactly aise hi add hona chahiye (rate wahin se aata hai)
const SERVICE_NAME = "LMS Certificate"
const SERVICE_CATEGORY = "Certificate Services"

const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
]

type UserRow = {
  id: string
  mobile: string | null
  name: string | null
  balance: number | null
  status: string | null
}

function ageFromDob(dob: string): number {
  const d = new Date(dob)
  if (Number.isNaN(d.getTime())) return -1
  const now = new Date()
  let age = now.getFullYear() - d.getFullYear()
  const m = now.getMonth() - d.getMonth()
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--
  return age
}

const inputCls =
  "w-full rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
const labelCls = "mb-1.5 block text-xs font-bold uppercase text-orange-600"

function Field({
  label,
  className = "",
  children,
}: {
  label: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={className}>
      <label className={labelCls}>{label}</label>
      {children}
    </div>
  )
}

export function LmsCertificateForm({ userMobile }: { userMobile: string }) {
  const [user, setUser] = useState<UserRow | null>(null)
  const [charge, setCharge] = useState(0)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [name, setName] = useState("")
  const [fatherName, setFatherName] = useState("")
  const [motherName, setMotherName] = useState("")
  const [email, setEmail] = useState("")
  const [aadhaar, setAadhaar] = useState("")
  const [address, setAddress] = useState("")
  const [district, setDistrict] = useState("")
  const [dob, setDob] = useState("")
  const [stateName, setStateName] = useState("")
  const [contactMobile, setContactMobile] = useState("")
  const [notes, setNotes] = useState("")

  useEffect(() => {
    async function load() {
      try {
        if (userMobile) {
          const { data } = await supabase
            .from("users")
            .select("id,mobile,name,balance,status")
            .eq("mobile", userMobile)
            .maybeSingle()
          setUser((data as UserRow) ?? null)
        }

        const { data: svc } = await supabase
          .from("services")
          .select("name,rate,charge,active")
          .eq("name", SERVICE_NAME)
          .maybeSingle()

        if (svc && (svc as any).active !== false) {
          setCharge(Number((svc as any).rate ?? (svc as any).charge ?? 0))
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [userMobile])

  function goBack() {
    window.location.href = "/dashboard"
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!user) {
      alert("User data nahi mila. Dobara login karein.")
      return
    }
    if (user.status === "Blocked") {
      alert("Aapka account blocked hai. Admin se contact karein.")
      return
    }
    if (charge <= 0) {
      alert(`"${SERVICE_NAME}" ka rate set nahi hai. Admin se Services me ye service add karwayein.`)
      return
    }
    if (Number(user.balance ?? 0) < charge) {
      alert(`Wallet balance kam hai. Service charge ₹${charge} hai. Pehle Add Balance karein.`)
      return
    }
    if (
      !name.trim() || !fatherName.trim() || !motherName.trim() || !dob || !address.trim() ||
      !stateName || !district.trim() || contactMobile.length !== 10 || aadhaar.length !== 12 || !/^\S+@\S+\.\S+$/.test(email.trim())
    ) {
      alert("Sabhi * wale fields sahi bharo (10 digit Mobile, 12 digit Aadhaar aur sahi Email ID).")
      return
    }

    const age = ageFromDob(dob)
    if (age < 0) {
      alert("Date of Birth sahi nahi hai.")
      return
    }
    if (age < 18) {
      alert("LMS Certificate sirf 18 saal ya usse upar ki age ke liye hai.")
      return
    }

    setSubmitting(true)

    try {
      const details = [
        `Service: ${SERVICE_NAME} (Age 18 Years and Above)`,
        `Name: ${name}`,
        `Father Name: ${fatherName}`,
        `Mother Name: ${motherName}`,
        `Date of Birth: ${dob}`,
        `Mobile: ${contactMobile}`,
        `Email ID: ${email.trim()}`,
        `Aadhaar Number: ${aadhaar}`,
        `Full Address: ${address}`,
        `District: ${district}`,
        `State: ${stateName}`,
        `Notes: ${notes || "-"}`,
      ].join("\n")

      const newBalance = Math.max(0, Number(user.balance ?? 0) - charge)
      const { error: balanceError } = await supabase.from("users").update({ balance: newBalance }).eq("id", user.id)
      if (balanceError) throw balanceError

      const { error: requestError } = await supabase.from("service_requests").insert({
        user_id: user.id,
        service: SERVICE_NAME,
        service_name: SERVICE_NAME,
        category: SERVICE_CATEGORY,
        details,
        amount: charge,
        charge,
        mobile: user.mobile,
        status: "Pending",
      })

      if (requestError) {
        await supabase.from("users").update({ balance: user.balance }).eq("id", user.id)
        throw requestError
      }

      alert(`Request submit ho gayi. ₹${charge} wallet se deduct ho gaya.`)
      window.location.href = "/dashboard"
    } catch (err: any) {
      alert(err?.message || "Request submit nahi hui. Dobara try karein.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-100">
      <div className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
          <p className="text-sm font-bold text-slate-900">LMS Certificate</p>
          <p className="text-xs font-semibold text-slate-600">
            {loading ? "Loading…" : `Balance ₹${Number(user?.balance ?? 0)}`}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6 px-4 py-6">
        <div className="flex items-center gap-4 rounded-2xl border border-orange-200 bg-orange-50 p-4">
          <FileBadge className="h-8 w-8 shrink-0 text-orange-600" aria-hidden="true" />
          <div>
            <p className="text-sm font-bold text-slate-900">LMS Certificate</p>
          </div>
          <p className="ml-auto text-lg font-extrabold text-orange-700">
            {charge > 0 ? `₹${charge}` : "Rate set nahi"}
          </p>
        </div>

        <section className="rounded-2xl border border-orange-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-bold text-slate-900">Application Details</h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="नाम / Name *">
              <input className={inputCls} value={name} onChange={(e) => setName(e.target.value.toUpperCase())} placeholder="EX. RAJA KUMAR" />
            </Field>

            <Field label="पिता का नाम / Father Name *">
              <input className={inputCls} value={fatherName} onChange={(e) => setFatherName(e.target.value.toUpperCase())} placeholder="EX. RAM PRASAD" />
            </Field>

            <Field label="माता का नाम / Mother Name *">
              <input className={inputCls} value={motherName} onChange={(e) => setMotherName(e.target.value.toUpperCase())} placeholder="EX. SITA DEVI" />
            </Field>

            <Field label="जन्म तिथि / Date of Birth *">
              <input type="date" className={inputCls} value={dob} onChange={(e) => setDob(e.target.value)} />
            </Field>

            <Field label="State / राज्य *">
              <select className={inputCls} value={stateName} onChange={(e) => setStateName(e.target.value)}>
                <option value="">Select State</option>
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Mobile Number *">
              <input
                type="tel"
                className={inputCls}
                value={contactMobile}
                onChange={(e) => setContactMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                placeholder="10 DIGIT MOBILE"
              />
            </Field>

            <Field label="आधार नंबर / Aadhaar Number *">
              <input
                type="tel"
                inputMode="numeric"
                className={inputCls}
                value={aadhaar}
                onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, "").slice(0, 12))}
                placeholder="12 DIGIT AADHAAR"
              />
            </Field>

            <Field label="Email ID *">
              <input type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="example@gmail.com" />
            </Field>

            <Field label="ज़िला / District *">
              <input className={inputCls} value={district} onChange={(e) => setDistrict(e.target.value.toUpperCase())} placeholder="EX. VARANASI" />
            </Field>

            <Field label="पूरा पता / Full Address *" className="md:col-span-2">
              <textarea className={inputCls} rows={3} value={address} onChange={(e) => setAddress(e.target.value.toUpperCase())} placeholder="HOUSE NO, VILLAGE / MOHALLA, POST, PIN CODE" />
            </Field>

            <Field label="Notes (optional)">
              <input className={inputCls} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Koi extra detail" />
            </Field>
          </div>
        </section>

        <button
          type="submit"
          disabled={submitting || loading || charge <= 0}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-yellow-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
          {charge > 0 ? `Submit Request (₹${charge})` : "Rate load nahi hua"}
        </button>
      </form>
    </main>
  )
}
