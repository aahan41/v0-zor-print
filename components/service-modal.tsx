"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Lock, X, Download } from "lucide-react"

export type ActiveService = { service: string; category: string }

export type ServiceSubmitPayload = {
  details: string
  dob?: string
  password?: string
  mobile?: string
  stateName?: string
  userFileName?: string
  userFileUrl?: string
}

type ServiceModalProps = {
  active: ActiveService | null
  onClose: () => void
  onSubmit: (charge: number, payload: ServiceSubmitPayload) => void
  serviceRate?: number  // Supabase se aata hai — optional for backward compat
}

const INDIAN_STATES = [
  "Andhra Pradesh","Bihar","Delhi","Gujarat","Haryana","Jharkhand",
  "Madhya Pradesh","Maharashtra","Punjab","Rajasthan","Uttar Pradesh",
  "Uttarakhand","West Bengal",
]

const SERVICE_FIELDS: Record<string, { label: string; placeholder: string; maxLength: number }> = {
  "Voter Mobile Link":      { label: "EPIC Number",         placeholder: "ENTER EPIC NUMBER",       maxLength: 12 },
  "Voter PDF Original":     { label: "EPIC Number",         placeholder: "ENTER EPIC NUMBER",       maxLength: 12 },
  "Learning Licence PDF":   { label: "Application Number",  placeholder: "Enter Application Number", maxLength: 20 },
}

const DEFAULT_FIELD = {
  label: "Document Number",
  placeholder: "Enter number / detail",
  maxLength: 30,
}

export function ServiceModal({ active, onClose, onSubmit, serviceRate }: ServiceModalProps) {
  const [value, setValue] = useState("")
  const [dob, setDob] = useState("")
  const [password, setPassword] = useState("")
  const [mobile, setMobile] = useState("")
  const [stateName, setStateName] = useState("")
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  // Rate: Supabase prop se, warna 0
  const charge = serviceRate ?? 0

  useEffect(() => {
    if (active) {
      setValue("")
      setDob("")
      setPassword("")
      setMobile("")
      setStateName("")
      setLoading(false)
      setDone(false)
    }
  }, [active])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onClose])

  if (!active) return null

  const field = SERVICE_FIELDS[active.service] ?? DEFAULT_FIELD
  const isLLExamPass = active.service === "LL Exam Pass"

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setValue(e.target.value.toUpperCase().slice(0, field.maxLength))
  }

  function handleProceed() {
    if (isLLExamPass) {
      if (!value || !dob || !password || mobile.length !== 10 || !stateName) {
        alert("Please fill all required fields")
        return
      }
    } else if (!value) {
      alert(`${field.label} enter karo`)
      return
    }

    setLoading(true)

    onSubmit(charge, {
      details: value,
      dob,
      password,
      mobile,
      stateName,
    })

    setTimeout(() => {
      setLoading(false)
      setDone(true)
    }, 1500)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm"
      onClick={(e: React.MouseEvent) => { if (e.target === e.currentTarget) onClose() }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between bg-gradient-to-r from-blue-700 to-sky-500 px-6 py-4 text-white">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/75">
              {active.category}
            </p>
            <h3 id="service-modal-title" className="mt-0.5 text-xl font-extrabold">
              {active.service}
            </h3>
          </div>
          <button onClick={onClose} aria-label="Close" className="text-white/80 hover:text-white">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-5">
          {done ? (
            /* ── Success State ───────────────────────────────────────── */
            <div className="space-y-4">
              <div className="py-4 text-center">
                <div className="mb-2 text-5xl">✅</div>
                <p className="text-lg font-bold text-gray-800">Request Submit Ho Gayi!</p>
                <p className="mt-1 text-sm text-gray-500">
                  {active.service} — {value}
                </p>
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-center text-sm text-blue-700">
                ⏳ Admin PDF upload karega — Transaction Report mein Download button dikhega
              </div>

              <p className="text-center text-xs text-orange-500">
                💰 ₹{charge} wallet se deduct ho gaye
              </p>

              <button
                onClick={() => { setDone(false); setValue("") }}
                className="w-full rounded-xl border border-blue-200 py-2.5 text-sm text-blue-600 transition hover:bg-blue-50"
              >
                🔄 Doosra request karein
              </button>
            </div>
          ) : (
            /* ── Form State ──────────────────────────────────────────── */
            <>
              {isLLExamPass ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
                    Service Charge: ₹{charge}
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <h4 className="mb-4 text-sm font-bold text-slate-800">LL Exam — Application Details</h4>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <TextInput label="Application Number *" value={value} onChange={handleChange} placeholder="Application No." />
                      <TextInput label="Date of Birth *" value={dob} onChange={(e) => setDob(e.target.value)} type="date" />
                      <TextInput label="Password *" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="PASSWORD" />
                      <TextInput
                        label="Mobile Number *"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                        placeholder="10 Digit Mobile"
                        type="tel"
                      />
                      <div className="md:col-span-2">
                        <label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">State / UT *</label>
                        <select
                          value={stateName}
                          onChange={(e) => setStateName(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                        >
                          <option value="">-- State Select Karein --</option>
                          {INDIAN_STATES.map((state) => (
                            <option key={state} value={state}>{state}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <label htmlFor="modal-field" className="mb-1.5 block text-sm font-semibold text-slate-800">
                    {field.label}
                  </label>
                  <input
                    id="modal-field"
                    value={value}
                    onChange={handleChange}
                    type="text"
                    placeholder={field.placeholder}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm uppercase outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                  />
                </>
              )}

              {/* Charge Row */}
              <div className="mt-5 flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
                <span className="text-sm font-medium text-slate-600">Service Charge</span>
                <span className="font-extrabold text-blue-700">
                  {charge > 0 ? `₹${charge}` : <span className="text-slate-400 text-xs">Rate load ho raha hai...</span>}
                </span>
              </div>

              <button
                onClick={handleProceed}
                disabled={loading || charge === 0}
                className="mt-5 w-full rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 py-3.5 font-bold text-white shadow-lg shadow-blue-500/25 transition hover:opacity-90 active:scale-[.98] disabled:opacity-60"
              >
                {loading
                  ? "Processing..."
                  : charge === 0
                  ? "Rate load ho raha hai..."
                  : isLLExamPass
                  ? `Application Submit Karein (₹${charge})`
                  : `Proceed → (₹${charge})`}
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                <Lock className="h-3 w-3" /> Secure request • Amount wallet se deduct hoga
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function TextInput({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  placeholder?: string
  type?: string
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">{label}</label>
      <input
        value={value}
        onChange={onChange}
        type={type}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm uppercase outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
      />
    </div>
  )
}
