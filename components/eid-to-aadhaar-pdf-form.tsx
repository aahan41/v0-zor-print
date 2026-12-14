"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { ArrowLeft, FileText, Loader2, Send } from "lucide-react"
import { supabase } from "@/lib/supabase"

// Ye naam Admin > Services me exactly aise hi add hona chahiye (rate wahin se aata hai)
const SERVICE_NAME = "Generate EID To Aadhaar PDF"
const SERVICE_CATEGORY = "Aadhaar"

type UserRow = {
  id: string
  mobile: string | null
  name: string | null
  balance: number | null
  status: string | null
}

function parseFullEid(fullEid: string) {
  const clean = fullEid.replace(/\D/g, "").slice(0, 28)
  const enrolmentNumber = clean.slice(0, 14)
  const dateRaw = clean.slice(14, 22)
  const timeRaw = clean.slice(22, 28)

  return {
    clean,
    enrolmentNumber,
    dateFormatted:
      dateRaw.length === 8 ? `${dateRaw.slice(6, 8)}/${dateRaw.slice(4, 6)}/${dateRaw.slice(0, 4)}` : "",
    timeFormatted:
      timeRaw.length === 6 ? `${timeRaw.slice(0, 2)}:${timeRaw.slice(2, 4)}:${timeRaw.slice(4, 6)}` : "",
  }
}

const inputCls =
  "w-full rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
const labelCls = "mb-1.5 block text-xs font-bold uppercase text-orange-600"

export function EidToAadhaarPdfForm({ userMobile }: { userMobile: string }) {
  const [user, setUser] = useState<UserRow | null>(null)
  const [charge, setCharge] = useState(0)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [name, setName] = useState("")
  const [eidNumber, setEidNumber] = useState("")

  const eid = parseFullEid(eidNumber)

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
          .ilike("name", "%eid%aadhaar%pdf%")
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
    if (!name.trim() || eid.clean.length !== 28) {
      alert("Kripya Name aur 28-digit Full EID Number sahi se bharein.")
      return
    }

    setSubmitting(true)

    try {
      const details = [
        `Service: ${SERVICE_NAME}`,
        `Name: ${name.trim().toUpperCase()}`,
        `Full EID Number: ${eid.clean}`,
        `Enrolment Number: ${eid.enrolmentNumber}`,
        `Date: ${eid.dateFormatted}`,
        `Time: ${eid.timeFormatted}`,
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
          <p className="text-sm font-bold text-slate-900">{SERVICE_NAME}</p>
          <p className="text-xs font-semibold text-slate-600">
            {loading ? "Loading…" : `Balance ₹${Number(user?.balance ?? 0)}`}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6 px-4 py-6">
        <div className="flex items-center gap-4 rounded-2xl border border-orange-200 bg-orange-50 p-4">
          <FileText className="h-8 w-8 shrink-0 text-orange-600" aria-hidden="true" />
          <div>
            <p className="text-sm font-bold text-slate-900">{SERVICE_NAME}</p>
            <p className="text-xs text-slate-600">PDF 24 से 72 घंटे के भीतर प्राप्त हो सकता है।</p>
          </div>
          <p className="ml-auto text-lg font-extrabold text-orange-700">
            {charge > 0 ? `₹${charge}` : "Rate set nahi"}
          </p>
        </div>

        <section className="rounded-2xl border border-orange-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-bold text-slate-900">Application Details</h2>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className={labelCls}>नाम / Name *</label>
              <input
                className={inputCls}
                value={name}
                onChange={(e) => setName(e.target.value.toUpperCase())}
                placeholder="ENTER NAME"
              />
            </div>

            <div>
              <label className={labelCls}>Full EID Number (28 digit) *</label>
              <input
                type="tel"
                inputMode="numeric"
                className={inputCls}
                value={eidNumber}
                onChange={(e) => setEidNumber(e.target.value.replace(/\D/g, "").slice(0, 28))}
                placeholder="28 DIGIT FULL EID"
              />
              <p className="mt-1 text-xs text-slate-500">{eid.clean.length}/28 digits</p>
            </div>

            {eid.clean.length === 28 && (
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-orange-100 bg-orange-50 p-3 text-xs text-slate-700 sm:grid-cols-3">
                <p>
                  <span className="font-bold">Enrolment No:</span> {eid.enrolmentNumber}
                </p>
                <p>
                  <span className="font-bold">Date:</span> {eid.dateFormatted}
                </p>
                <p>
                  <span className="font-bold">Time:</span> {eid.timeFormatted}
                </p>
              </div>
            )}
          </div>
        </section>

        <button
          type="submit"
          disabled={submitting || loading || charge <= 0}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-yellow-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
          {charge > 0 ? `Submit Request (₹${charge})` : "Rate load nahi hua"}
        </button>
      </form>
    </main>
  )
}
