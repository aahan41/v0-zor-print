"use client"

import type React from "react"
import { useEffect, useMemo, useState } from "react"
import { ArrowLeft, Baby, FileBadge, Loader2, Send } from "lucide-react"
import { supabase } from "@/lib/supabase"

type OptionKey = "up-birth" | "lms"

type Option = {
  key: OptionKey
  kind: "birth" | "lms"
  // Ye naam Admin > Services me exactly aise hi add hona chahiye (rate wahin se aata hai)
  serviceName: string
  title: string
  description: string
  icon: typeof Baby
}

const SERVICE_CATEGORY = "Certificate Services"
// 19+ ka rate Admin > Rate List me is naam se set hota hai
const ADULT_BIRTH_SERVICE = "UP Birth Original 19+"

const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
]

const OPTIONS: Option[] = [
  {
    key: "up-birth",
    kind: "birth",
    serviceName: "UP Birth Original All State",
    title: "UP Birth Original – All State",
    description: "UP se banega, sabhi states ke liye. Form me 0–18 ya 18+ chunein",
    icon: Baby,
  },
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

export function CertificatesForm({ userMobile }: { userMobile: string }) {
  const [user, setUser] = useState<UserRow | null>(null)
  const [loadingUser, setLoadingUser] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [rates, setRates] = useState<Record<string, number>>({})

  const [selected, setSelected] = useState<OptionKey>("up-birth")
  const [birthAge, setBirthAge] = useState<"0-18" | "19+">("0-18")
  const [stateName, setStateName] = useState("")
  const [district, setDistrict] = useState("")

  const [name, setName] = useState("")
  const [gender, setGender] = useState("")
  const [dob, setDob] = useState("")
  const [placeOfBirth, setPlaceOfBirth] = useState("")
  const [fatherName, setFatherName] = useState("")
  const [motherName, setMotherName] = useState("")
  const [permanentAddress, setPermanentAddress] = useState("")
  const [birthAddress, setBirthAddress] = useState("")
  const [contactMobile, setContactMobile] = useState("")
  const [notes, setNotes] = useState("")
  const [childAadhaar, setChildAadhaar] = useState("")
  const [fatherAadhaar, setFatherAadhaar] = useState("")
  const [motherAadhaar, setMotherAadhaar] = useState("")

  const option = useMemo(() => OPTIONS.find((o) => o.key === selected)!, [selected])
  const isBirth = option.kind === "birth"
  const ageGroup: "0-18" | "19+" = isBirth ? birthAge : "19+"
  const serviceName = isBirth && birthAge === "19+" ? ADULT_BIRTH_SERVICE : option.serviceName
  const charge = rates[serviceName] ?? 0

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

        const { data: services } = await supabase
          .from("services")
          .select("name,rate,charge,active")
          .in(
            "name",
            [...OPTIONS.map((o) => o.serviceName), ADULT_BIRTH_SERVICE]
          )

        const map: Record<string, number> = {}
        for (const s of (services ?? []) as any[]) {
          if (s.active === false) continue
          map[s.name] = Number(s.rate ?? s.charge ?? 0)
        }
        setRates(map)
      } finally {
        setLoadingUser(false)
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
      alert(`"${serviceName}" ka rate set nahi hai. Admin se Services me ye service add karwayein.`)
      return
    }
    if (Number(user.balance ?? 0) < charge) {
      alert(`Wallet balance kam hai. Service charge ₹${charge} hai. Pehle Add Balance karein.`)
      return
    }

    if (isBirth) {
      if (
        !name.trim() ||
        !gender ||
        !dob ||
        !placeOfBirth.trim() ||
        !fatherName.trim() ||
        !motherName.trim() ||
        !stateName ||
        !district.trim() ||
        !permanentAddress.trim() ||
        !birthAddress.trim()
      ) {
        alert("Birth certificate form ke sabhi required fields bharo.")
        return
      }
    } else if (!name.trim() || !fatherName.trim() || !dob || !stateName || contactMobile.length !== 10) {
      alert("Name, Father Name, Date of Birth, State aur 10 digit Mobile bharo.")
      return
    }

    // Aadhaar optional hai, lekin dala ho to 12 digit hona chahiye
    if ([childAadhaar, fatherAadhaar, motherAadhaar].some((a) => a && a.length !== 12)) {
      alert("Aadhaar Number 12 digit ka dalein, ya khali chhod dein.")
      return
    }

    const age = ageFromDob(dob)
    if (age < 0) {
      alert("Date of Birth sahi nahi hai.")
      return
    }
    if (ageGroup === "0-18" && age > 18) {
      alert("0 se 18 saal option me age 18 se zyada nahi ho sakti. Age option badlein.")
      return
    }
    if (ageGroup === "19+" && age < 19) {
      alert("19 se any age option me age 19 saal ya usse upar honi chahiye. Age option badlein.")
      return
    }

    setSubmitting(true)

    try {
      const ageText = ageGroup === "0-18" ? "Age 0 to 18 Years" : "Age 19 Years and Above"
      const details = (
        isBirth
          ? [
              `Service: UP Birth Original All State (${ageText})`,
              `Name: ${name}`,
              `Gender: ${gender}`,
              `Date of Birth: ${dob}`,
              `Place of Birth: ${placeOfBirth}`,
              `Father Name: ${fatherName}`,
              `Mother Name: ${motherName}`,
              `State: ${stateName}`,
              `District: ${district}`,
              `Permanent Address: ${permanentAddress}`,
              `Address at time of Birth: ${birthAddress}`,
              `Child Aadhaar: ${childAadhaar || "-"}`,
              `Father Aadhaar: ${fatherAadhaar || "-"}`,
              `Mother Aadhaar: ${motherAadhaar || "-"}`,
            ]
          : [
              `Service: LMS Certificate (${ageText})`,
              `Name: ${name}`,
              `Father Name: ${fatherName}`,
              `Date of Birth: ${dob}`,
              `State: ${stateName}`,
              `Mobile: ${contactMobile}`,
              `Notes: ${notes || "-"}`,
            ]
      ).join("\n")

      const newBalance = Math.max(0, Number(user.balance ?? 0) - charge)
      const { error: balanceError } = await supabase.from("users").update({ balance: newBalance }).eq("id", user.id)
      if (balanceError) throw balanceError

      const { error: requestError } = await supabase.from("service_requests").insert({
        user_id: user.id,
        service: serviceName,
        service_name: serviceName,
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
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
          <p className="text-sm font-bold text-slate-900">Certificate Services</p>
          <p className="text-xs font-semibold text-slate-600">
            {loadingUser ? "Loading…" : `Balance ₹${Number(user?.balance ?? 0)}`}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-6 px-4 py-6">
        <section className="rounded-2xl border border-orange-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-bold text-slate-900">{option.title} — Details</h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {isBirth && (
              <Field label="Age Option / उम्र का विकल्प *" className="md:col-span-2">
                <select
                  className={inputCls}
                  value={birthAge}
                  onChange={(e) => setBirthAge(e.target.value as "0-18" | "19+")}
                >
                  <option value="0-18">{`0 se 18 saal tak — ₹${rates[option.serviceName] ?? "-"}`}</option>
                  <option value="19+">{`19 saal se any age — ₹${rates[ADULT_BIRTH_SERVICE] ?? "-"}`}</option>
                </select>
              </Field>
            )}

            <Field label="नाम / Name *">
              <input className={inputCls} value={name} onChange={(e) => setName(e.target.value.toUpperCase())} placeholder="EX. RAJA KUMAR" />
            </Field>

            {isBirth ? (
              <Field label="लिंग / Gender *">
                <select className={inputCls} value={gender} onChange={(e) => setGender(e.target.value)}>
                  <option value="">Select Gender</option>
                  <option value="Male">पुरुष / MALE</option>
                  <option value="Female">महिला / FEMALE</option>
                  <option value="Transgender">ट्रांसजेंडर / TRANSGENDER</option>
                </select>
              </Field>
            ) : (
              <Field label="पिता का नाम / Father Name *">
                <input className={inputCls} value={fatherName} onChange={(e) => setFatherName(e.target.value.toUpperCase())} placeholder="EX. RAM PRASAD" />
              </Field>
            )}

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

            {isBirth ? (
              <>
                <Field label="District / जिला *">
                  <input className={inputCls} value={district} onChange={(e) => setDistrict(e.target.value.toUpperCase())} placeholder="DISTRICT" />
                </Field>
                <Field label="Place of Birth *">
                  <input className={inputCls} value={placeOfBirth} onChange={(e) => setPlaceOfBirth(e.target.value.toUpperCase())} placeholder="PLACE OF BIRTH" />
                </Field>
                <Field label="पिता का नाम / Father Name *">
                  <input className={inputCls} value={fatherName} onChange={(e) => setFatherName(e.target.value.toUpperCase())} placeholder="EX. RAM PRASAD" />
                </Field>
                <Field label="माता का नाम / Mother Name *">
                  <input className={inputCls} value={motherName} onChange={(e) => setMotherName(e.target.value.toUpperCase())} placeholder="EX. SITA DEVI" />
                </Field>
                <Field label="स्थायी पता / Permanent Address *" className="md:col-span-2">
                  <input className={inputCls} value={permanentAddress} onChange={(e) => setPermanentAddress(e.target.value.toUpperCase())} placeholder="WARD NO, VILLAGE, POST, DISTRICT, STATE - PIN" />
                </Field>
                <Field label="जन्म के समय पता / Address at time of Birth *" className="md:col-span-2">
                  <input className={inputCls} value={birthAddress} onChange={(e) => setBirthAddress(e.target.value.toUpperCase())} placeholder="WARD NO, VILLAGE, POST, DISTRICT, STATE - PIN" />
                </Field>
                <Field label="बच्चे का आधार / Child Aadhaar (optional)">
                  <input type="tel" inputMode="numeric" className={inputCls} value={childAadhaar} onChange={(e) => setChildAadhaar(e.target.value.replace(/\D/g, "").slice(0, 12))} placeholder="12 DIGIT AADHAAR" />
                </Field>
                <Field label="पिता का आधार / Father Aadhaar (optional)">
                  <input type="tel" inputMode="numeric" className={inputCls} value={fatherAadhaar} onChange={(e) => setFatherAadhaar(e.target.value.replace(/\D/g, "").slice(0, 12))} placeholder="12 DIGIT AADHAAR" />
                </Field>
                <Field label="माता का आधार / Mother Aadhaar (optional)">
                  <input type="tel" inputMode="numeric" className={inputCls} value={motherAadhaar} onChange={(e) => setMotherAadhaar(e.target.value.replace(/\D/g, "").slice(0, 12))} placeholder="12 DIGIT AADHAAR" />
                </Field>
              </>
            ) : (
              <>
                <Field label="Mobile Number *">
                  <input
                    type="tel"
                    className={inputCls}
                    value={contactMobile}
                    onChange={(e) => setContactMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    placeholder="10 DIGIT MOBILE"
                  />
                </Field>
                <Field label="Notes (optional)" className="md:col-span-2">
                  <input className={inputCls} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Koi extra detail" />
                </Field>
              </>
            )}
          </div>
        </section>

        <button
          type="submit"
          disabled={submitting || loadingUser || charge <= 0}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-yellow-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
          {charge > 0 ? `Submit Request (₹${charge})` : "Rate load nahi hua"}
        </button>
      </form>
    </main>
  )
}
