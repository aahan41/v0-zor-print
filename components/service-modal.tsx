"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { X, Lock } from "lucide-react"
import { prices, DEFAULT_PRICE } from "@/lib/services-data"

export type ActiveService = { service: string; category: string }

type ServiceModalProps = {
  active: ActiveService | null
  onClose: () => void
  onSubmit: (charge: number) => void
}

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Bihar",
  "Delhi",
  "Gujarat",
  "Haryana",
  "Jharkhand",
  "Madhya Pradesh",
  "Maharashtra",
  "Punjab",
  "Rajasthan",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
]

const SERVICE_FIELDS: Record<string, { label: string; placeholder: string; maxLength: number }> = {
  "Voter Mobile Link": {
    label: "EPIC Number",
    placeholder: "ENTER EPIC NUMBER",
    maxLength: 12,
  },
  "Voter PDF Original": {
    label: "EPIC Number",
    placeholder: "ENTER EPIC NUMBER",
    maxLength: 12,
  },
  "Learning Licence PDF": {
    label: "Application Number",
    placeholder: "Enter Application Number",
    maxLength: 20,
  },
}

const DEFAULT_FIELD = {
  label: "Document Number",
  placeholder: "Enter number",
  maxLength: 20,
}

export function ServiceModal({ active, onClose, onSubmit }: ServiceModalProps) {
  const [value, setValue] = useState("")
  const [dob, setDob] = useState("")
  const [password, setPassword] = useState("")
  const [mobile, setMobile] = useState("")
  const [stateName, setStateName] = useState("")

  useEffect(() => {
    if (active) {
      setValue("")
      setDob("")
      setPassword("")
      setMobile("")
      setStateName("")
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

  const charge = prices[active.service] ?? DEFAULT_PRICE
  const field = SERVICE_FIELDS[active.service] ?? DEFAULT_FIELD
  const isLLExamPass = active.service === "LL Exam Pass"

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.toUpperCase()
    setValue(raw.slice(0, field.maxLength))
  }

  function handleProceed() {
    if (isLLExamPass) {
      if (!value || !dob || !password || mobile.length !== 10 || !stateName) {
        alert("Please fill all required fields")
        return
      }
    } else if (!value) {
      alert(`Please enter ${field.label}`)
      return
    }

    onSubmit(charge)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm"
      onClick={(e: React.MouseEvent) => {
        if (e.target === e.currentTarget) onClose()
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-card shadow-2xl">
        <div className="flex items-start justify-between bg-gradient-to-br from-primary via-blue-600 to-sky-500 px-6 py-5 text-primary-foreground">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/70">
              {active.category}
            </p>
            <h3 id="service-modal-title" className="mt-0.5 text-xl font-extrabold">
              {active.service}
            </h3>
          </div>

          <button onClick={onClose} aria-label="Close" className="text-2xl leading-none text-white/80 hover:text-white">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          {isLLExamPass ? (
            <div className="space-y-5">
              <div className="rounded-xl border border-border bg-accent px-4 py-3 text-sm font-semibold text-primary">
                Application Fee — Sabhi States: ₹150
              </div>

              <div className="rounded-xl border border-border bg-background p-4">
                <h4 className="mb-4 text-sm font-bold text-foreground">
                  LL Exam — Application Details
                </h4>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-muted-foreground">
                      Application Number *
                    </label>
                    <input
                      value={value}
                      onChange={handleChange}
                      type="text"
                      placeholder="Application No."
                      className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm uppercase outline-none ring-primary/20 transition focus:border-primary focus:ring-4"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-muted-foreground">
                      Date of Birth *
                    </label>
                    <input
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      type="date"
                      className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none ring-primary/20 transition focus:border-primary focus:ring-4"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-muted-foreground">
                      Password *
                    </label>
                    <input
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      type="text"
                      placeholder="PASSWORD"
                      className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none ring-primary/20 transition focus:border-primary focus:ring-4"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-muted-foreground">
                      Mobile Number *
                    </label>
                    <input
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                      type="tel"
                      placeholder="10 Digit Mobile"
                      className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none ring-primary/20 transition focus:border-primary focus:ring-4"
                    />
                    <p className="mt-1 text-xs text-muted-foreground">{mobile.length}/10</p>
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-1.5 block text-xs font-bold uppercase text-muted-foreground">
                      State / UT *
                    </label>
                    <select
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none ring-primary/20 transition focus:border-primary focus:ring-4"
                    >
                      <option value="">-- State Select Karein --</option>
                      {INDIAN_STATES.map((state) => (
                        <option key={state} value={state}>
                          {state}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <label htmlFor="modal-field" className="mb-1.5 block text-sm font-semibold text-foreground">
                {field.label}
              </label>

              <input
                id="modal-field"
                value={value}
                onChange={handleChange}
                type="text"
                placeholder={field.placeholder}
                className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm uppercase outline-none ring-primary/20 transition focus:border-primary focus:ring-4"
              />
            </>
          )}

          <div className="mt-5 flex items-center justify-between rounded-xl border border-border bg-accent px-4 py-3">
            <span className="text-sm font-medium text-muted-foreground">Service Charge</span>
            <span className="font-extrabold text-primary">₹{charge}</span>
          </div>

          <button
            onClick={handleProceed}
            className="mt-5 w-full rounded-xl bg-primary py-3.5 font-bold text-primary-foreground shadow-lg shadow-primary/30 transition hover:opacity-90 active:scale-[.98]"
          >
            {isLLExamPass ? `Application Submit Karein (₹${charge})` : "Proceed →"}
          </button>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
            <Lock className="h-3 w-3" /> Secure & encrypted • Amount deducted from wallet
          </p>
        </div>
      </div>
    </div>
  )
}
