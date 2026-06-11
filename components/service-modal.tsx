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

export function ServiceModal({ active, onClose, onSubmit }: ServiceModalProps) {
  const [idValue, setIdValue] = useState("")
  const [mobile, setMobile] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    if (active) {
      setIdValue("")
      setMobile("")
      setError("")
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

  function handleSubmit() {
    if (!idValue.trim()) {
      setError("Please enter the required number / ID")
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
          <label htmlFor="modal-id" className="mb-1.5 block text-sm font-semibold text-foreground">
            Enter Required Number / ID
          </label>
          <input
            id="modal-id"
            value={idValue}
            onChange={(e) => {
              setIdValue(e.target.value)
              if (error) setError("")
            }}
            type="text"
            placeholder="e.g. 1234 5678 9012"
            className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none ring-primary/20 transition focus:border-primary focus:ring-4"
          />

          <label htmlFor="modal-mobile" className="mb-1.5 mt-4 block text-sm font-semibold text-foreground">
            Registered Mobile Number
          </label>
          <input
            id="modal-mobile"
            value={mobile}
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
            type="tel"
            maxLength={10}
            placeholder="10-digit mobile"
            className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none ring-primary/20 transition focus:border-primary focus:ring-4"
          />

          {error ? <p className="mt-2 text-sm font-medium text-destructive">{error}</p> : null}

          <div className="mt-5 flex items-center justify-between rounded-xl border border-border bg-accent px-4 py-3">
            <span className="text-sm font-medium text-muted-foreground">Service Charge</span>
            <span className="font-extrabold text-primary">₹{charge}</span>
          </div>

          <button
            onClick={handleSubmit}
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
