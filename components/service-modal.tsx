"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Lock, X, AlertCircle, AlertTriangle } from "lucide-react"
import { supabase } from "@/lib/supabase"

// ... (Baki sabhi types aur constants wahi rahengi jo aapki file mein hain)

export function ServiceModal({ active, onClose, onSubmit, serviceRate, walletBalance }: any) {
  const [value, setValue] = useState(""); const [eidNumber, setEidNumber] = useState(""); const [eidDate, setEidDate] = useState(""); const [loading, setLoading] = useState(false); const [done, setDone] = useState(false)
  const [aadhaarNumber, setAadhaarNumber] = useState(""); const [aadhaarLinkedMobile, setAadhaarLinkedMobile] = useState(""); const [relationType, setRelationType] = useState(""); const [relationNameEnglish, setRelationNameEnglish] = useState(""); const [relationNameLocal, setRelationNameLocal] = useState(""); const [villageArea, setVillageArea] = useState(""); const [postOffice, setPostOffice] = useState(""); const [district, setDistrict] = useState(""); const [aadhaarState, setAadhaarState] = useState(""); const [pincode, setPincode] = useState(""); const [documentType, setDocumentType] = useState(""); const [relationDocument, setRelationDocument] = useState<File | null>(null)
  
  if (!active) return null
  const charge = serviceRate ?? 0
  const isAadhaarRelationUpdate = active.service === "Aadhaar Address Relation Update"
  const isSuspendEid = active.service === "Suspend EID To Aadhaar Service"
  const isEidToAadhaar = active.service === "EID To Aadhaar Service"
  const isAadhaarToPdf = active.service === "Aadhaar Number To PDF"

  async function handleProceed() {
    setLoading(true)
    onSubmit(charge, { details: `Service: ${active?.service}\nValue: ${value}` })
    setTimeout(() => { setLoading(false); setDone(true) }, 1000)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl p-6">
        <div className="flex justify-between mb-4"><h3 className="text-xl font-extrabold text-blue-800">{active.service}</h3><button onClick={onClose}><X className="h-6 w-6" /></button></div>
        
        {done ? (
          <div className="text-center py-6">
            <div className="text-5xl mb-3">✅</div>
            <p className="font-bold text-lg">Request Submit Ho Gayi!</p>
            <button onClick={onClose} className="mt-4 w-full bg-blue-600 text-white py-2 rounded-xl">Theek Hai</button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* ✅ 24 SE 72 GHANTE WALI WARNING */}
            {(isSuspendEid || isEidToAadhaar || isAadhaarRelationUpdate || isAadhaarToPdf) && (
              <div className="rounded-xl border border-yellow-300 bg-yellow-50 px-4 py-3 text-sm font-medium text-yellow-800 text-center">
                ⏳ डेटा प्राप्त होने में 24 घंटे से 72 घंटे तक का समय लग सकता है।
              </div>
            )}
            
            {/* ✅ ADDRESS UPDATE INTERFACE (SUSPEND EID STYLE) */}
            {isAadhaarRelationUpdate ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <TextInput label="Aadhaar Number *" value={aadhaarNumber} onChange={(e:any) => setAadhaarNumber(e.target.value)} placeholder="12-digit Aadhaar" />
                    <TextInput label="Mobile *" value={aadhaarLinkedMobile} onChange={(e:any) => setAadhaarLinkedMobile(e.target.value)} placeholder="Linked Mobile" />
                    <button onClick={handleProceed} className="md:col-span-2 w-full bg-green-600 text-white py-3 rounded-xl font-bold">Submit Request</button>
                    <button disabled className="w-full bg-yellow-100 py-3 rounded-xl font-bold opacity-70">📋 Pending Requests</button>
                    <button disabled className="w-full bg-green-100 py-3 rounded-xl font-bold opacity-70">✅ Success Requests</button>
                    <button disabled className="w-full bg-red-100 py-3 rounded-xl font-bold opacity-70">❌ Rejected Requests</button>
                </div>
            ) : (
                <>
                    <TextInput label="Enter Details" value={value} onChange={(e:any) => setValue(e.target.value)} placeholder="Enter details" />
                    <button onClick={handleProceed} disabled={loading} className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold">{loading ? "Processing..." : "Submit Request"}</button>
                </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function TextInput({ label, value, onChange, placeholder, type = "text" }: any) {
  return (
    <div>
      <label className="mb-1 block text-xs font-bold uppercase text-slate-500">{label}</label>
      <input value={value} onChange={onChange} type={type} placeholder={placeholder} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500" />
    </div>
  )
}
