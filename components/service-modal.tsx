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

// Har service ke liye field config
const SERVICE_FIELDS: Record<string, { label: string; placeholder: string; maxLength: number; numeric?: boolean }> = {
  "Aadhaar PVC Card":        { label: "Aadhaar Number", placeholder: "XXXX-XXXX-XXXX", maxLength: 14 },
  "Aadhaar to PAN":          { label: "Aadhaar Number", placeholder: "XXXX-XXXX-XXXX", maxLength: 14 },
  "PAN find by Aadhaar":     { label: "Aadhaar Number", placeholder: "XXXX-XXXX-XXXX", maxLength: 14 },
  "New PAN Card":            { label: "Aadhaar Number", placeholder: "XXXX-XXXX-XXXX", maxLength: 14 },
  "PAN Correction":          { label: "PAN Number", placeholder: "ABCDE1234F", maxLength: 10 },
  "PAN to Aadhaar Link":     { label: "PAN Number", placeholder: "ABCDE1234F", maxLength: 10 },
  "Driving Licence":         { label: "DL Number", placeholder: "XX00-XXXXXXXXXX", maxLength: 16 },
  "Vehicle RC":              { label: "Vehicle Number", placeholder: "XX00XX0000", maxLength: 12 },
  "Passport":                { label: "Passport Number", placeholder: "AXXXXXXX", maxLength: 10 },
  "Voter ID":                { label: "Voter ID Number", placeholder: "XXXXXXXXXXX", maxLength: 12 },
  "Birth Certificate":       { label: "Registration Number", placeholder: "Enter registration number", maxLength: 20 },
  "Death Certificate":       { label: "Registration Number", placeholder: "Enter registration number", maxLength: 20 },
  "Income Certificate":      { label: "Aadhaar Number", placeholder: "XXXX-XXXX-XXXX", maxLength: 14 },
  "Caste Certificate":       { label: "Aadhaar Number", placeholder: "XXXX-XXXX-XXXX", maxLength: 14 },
  "Domicile Certificate":    { label: "Aadhaar Number", placeholder: "XXXX-XXXX-XXXX", maxLength: 14 },
  "Document Print":          { label: "Document Number", placeholder: "Enter document number", maxLength: 20 },
  "Visiting Cards":          { label: "Mobile Number", placeholder: "10-digit mobile", maxLength: 10, numeric: true },
  "Flex / Banner Print":     { label: "Mobile Number", placeholder: "10-digit mobile", maxLength: 10, numeric: true },
  "Passport Photo":          { label: "Aadhaar Number", placeholder: "XXXX-XXXX-XXXX", maxLength: 14 },
  "Photo Print":             { label: "Mobile Number", placeholder: "10-digit mobile", maxLength: 10, numeric: true },
}

const DEFAULT_FIELD = { label: "Document Number", placeholder: "Enter number", maxLength: 20 }

function formatAadhaar(val: string) {
  const digits = val.replace(/\D/g, "").slice(0, 12)
  return digits.replace(/(\d{4})(\d{0,4})(\d{0,4})/, (_, a, b, c) =>
    [a, b, c].filter(Boolean).join("-")
  )
}

export function ServiceModal({ active, onClose, onSubmit }: ServiceModalProps) {
  const [value, setValue] = useState("")

  useEffect(() => {
    if (active) setValue("")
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
  const isAadhaar = field.label === "Aadhaar Number"

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value
    if (isAadhaar) {
      setValue(formatAadhaar(raw))
    } else if (field.numeric) {
      setValue(raw.replace(/\D/g, "").slice(0, field.maxLength))
    } else {
      setValue(raw.slice(0, field.maxLength))
    }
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
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-card shadow-2xl">
        <div className="flex items-start justify-between bg-gradient-to-br from-primary via-blue-600 to-sky-500 px-6 py-5 text-primary-foreground">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/70">{active.category}</p>
            <h3 id="service-modal-title" className="mt-0.5 text-xl font-extrabold">
              {active.service}
            </h3>
          </div>
          <button onClick={onClose} aria-label="Close" className="text-2xl leading-none text-white/80 hover:text-white">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          <label htmlFor="modal-field" className="mb-1.5 block text-sm font-semibold text-foreground">
            {field.label}
          </label>
          <input
            id="modal-field"
            value={value}
            onChange={handleChange}
            type={field.numeric ? "tel" : "text"}
            placeholder={field.placeholder}
            className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none ring-primary/20 transition focus:border-primary focus:ring-4"
          />

          <div className="mt-5 flex items-center justify-between rounded-xl border border-border bg-accent px-4 py-3">
            <span className="text-sm font-medium text-muted-foreground">Service Charge</span>
            <span className="font-extrabold text-primary">₹{charge}</span>
          </div>

          <button
            onClick={() => onSubmit(charge)}
            className="mt-5 w-full rounded-xl bg-primary py-3.5 font-bold text-primary-foreground shadow-lg shadow-primary/30 transition active:scale-[.98] hover:opacity-90"
          >
            Proceed →
          </button>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
            <Lock className="h-3 w-3" /> Secure & encrypted • Amount deducted from wallet
          </p>
        </div>
      </div>
    </div>
  )
}
