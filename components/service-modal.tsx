"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { FileUp, Lock, X, Download } from "lucide-react"
import { prices, DEFAULT_PRICE } from "@/lib/services-data"
import { readStore, subscribeStore } from "@/lib/local-store"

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
}

const INDIAN_STATES = [
  "Andhra Pradesh","Bihar","Delhi","Gujarat","Haryana","Jharkhand",
  "Madhya Pradesh","Maharashtra","Punjab","Rajasthan","Uttar Pradesh",
  "Uttarakhand","West Bengal",
]

const SERVICE_FIELDS: Record<string, { label: string; placeholder: string; maxLength: number }> = {
  "Voter Mobile Link": { label: "EPIC Number", placeholder: "ENTER EPIC NUMBER", maxLength: 12 },
  "Voter PDF Original": { label: "EPIC Number", placeholder: "ENTER EPIC NUMBER", maxLength: 12 },
  "Learning Licence PDF": { label: "Application Number", placeholder: "Enter Application Number", maxLength: 20 },
}

const DEFAULT_FIELD = {
  label: "Document Number",
  placeholder: "Enter number / detail",
  maxLength: 30,
}

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export function ServiceModal({ active, onClose, onSubmit }: ServiceModalProps) {
  const [value, setValue] = useState("")
  const [dob, setDob] = useState("")
  const [password, setPassword] = useState("")
  const [mobile, setMobile] = useState("")
  const [stateName, setStateName] = useState("")
  const [userFileName, setUserFileName] = useState("")
  const [userFileUrl, setUserFileUrl] = useState("")
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const [downloadName, setDownloadName] = useState("")
  const [reqId, setReqId] = useState<string | null>(null)

  useEffect(() => {
    if (active) {
      setValue("")
      setDob("")
      setPassword("")
      setMobile("")
      setStateName("")
      setUserFileName("")
      setUserFileUrl("")
      setLoading(false)
      setDone(false)
      setDownloadUrl(null)
      setDownloadName("")
      setReqId(null)
    }
  }, [active])

  // Poll for PDF when admin uploads it
  useEffect(() => {
    if (!done || !reqId) return
    const check = () => {
      const store = readStore()
      const req = store.serviceRequests.find((r) => r.id === reqId)
      if (req?.pdfUrl) {
        setDownloadUrl(req.pdfUrl)
        setDownloadName(req.pdfName ?? "document.pdf")
      }
    }
    check()
    return subscribeStore(check)
  }, [done, reqId])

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

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      alert("File 2MB se chhoti upload karo")
      e.target.value = ""
      return
    }
    setUserFileName(file.name)
    setUserFileUrl(await fileToDataUrl(file))
  }

  function handleProceed() {
    if (isLLExamPass) {
      if (!value || !dob || !password || mobile.length !== 10 || !stateName) {
        alert("Please fill all required fields")
        return
      }
    } else if (!value && !userFileName) {
      alert(`${field.label} enter karo ya PDF/JPG upload karo`)
      return
    }

    setLoading(true)

    onSubmit(charge, {
      details: value || userFileName || "Uploaded document",
      dob,
      password,
      mobile,
      stateName,
      userFileName,
      userFileUrl,
    })

    setTimeout(() => {
      const store = readStore()
      const req = store.serviceRequests[store.serviceRequests.length - 1]
      if (req) {
        setReqId(req.id)
        if (req.pdfUrl) {
          setDownloadUrl(req.pdfUrl)
          setDownloadName(req.pdfName ?? "document.pdf")
        } else {
          setDownloadUrl(null)
          setDownloadName(`${active.service}_${value || "document"}.pdf`)
        }
      }
      setLoading(false)
      setDone(true)
    }, 1500)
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
          {/* DONE STATE */}
          {done ? (
            <div className="space-y-4">
              <div className="text-center py-4">
                <div className="text-5xl mb-2">✅</div>
                <p className="font-bold text-gray-800 text-lg">Request Complete!</p>
                <p className="text-sm text-gray-500 mt-1">
                  {active.service} — {value || userFileName}
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 flex items-center gap-3">
                <span className="text-3xl">📄</span>
                <div>
                  <p className="text-sm font-semibold text-gray-800">{downloadName}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {downloadUrl ? "Download ke liye ready ✅" : "Admin PDF upload kar raha hai..."}
                  </p>
                </div>
              </div>

              {downloadUrl ? (
                <a
                  href={downloadUrl}
                  download={downloadName}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-3.5 font-bold text-white hover:bg-green-700 transition text-sm"
                >
                  <Download className="h-4 w-4" />
                  ⬇ Download PDF
                </a>
              ) : (
                <div className="space-y-2">
                  <div className="text-center text-sm text-yellow-700 bg-yellow-50 border border-yellow-200 rounded-xl py-3 px-4">
                    ⏳ Admin PDF upload karega — yahan Download button aayega automatically
                  </div>
                  <p className="text-center text-xs text-gray-400">
                    Page band mat karo — PDF ready hone par button dikhe ga
                  </p>
                </div>
              )}

              <p className="text-center text-xs text-orange-500">
                💰 ₹{charge} wallet se deduct ho gaye
              </p>

              <button
                onClick={() => {
                  setDone(false)
                  setValue("")
                  setUserFileName("")
                  setUserFileUrl("")
                }}
                className="w-full rounded-xl border border-blue-200 text-blue-600 py-2.5 text-sm hover:bg-blue-50 transition"
              >
                🔄 Doosra request karein
              </button>
            </div>
          ) : (
            <>
              {/* FORM STATE */}
              {isLLExamPass ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
                    Application Fee — Sabhi States: ₹150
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

              {/* File Upload */}
              <div className="mt-4 rounded-xl border border-dashed border-blue-200 bg-blue-50/60 p-4">
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-blue-700 shadow-sm ring-1 ring-blue-100 hover:bg-blue-50">
                  <FileUp className="h-4 w-4" />
                  Retailer PDF/JPG Upload Karein
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFile} className="hidden" />
                </label>
                <p className="mt-2 text-center text-xs text-slate-500">
                  {userFileName ? `Selected: ${userFileName}` : "Optional: customer document attach kar sakte hain"}
                </p>
              </div>

              {/* Charge */}
              <div className="mt-5 flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
                <span className="text-sm font-medium text-slate-600">Service Charge</span>
                <span className="font-extrabold text-blue-700">₹{charge}</span>
              </div>

              {/* Submit Button */}
              <button
                onClick={handleProceed}
                disabled={loading}
                className="mt-5 w-full rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 py-3.5 font-bold text-white shadow-lg shadow-blue-500/25 transition hover:opacity-90 active:scale-[.98] disabled:opacity-60"
              >
                {loading ? "Processing..." : isLLExamPass ? `Application Submit Karein (₹${charge})` : "Proceed →"}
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
