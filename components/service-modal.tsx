"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Lock, X, AlertCircle, AlertTriangle } from "lucide-react"
import { supabase } from "@/lib/supabase"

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
  serviceRate?: number
  walletBalance?: number
}

const INDIAN_STATES = [
  "Andhra Pradesh", "Bihar", "Delhi", "Gujarat", "Haryana", "Jharkhand",
  "Madhya Pradesh", "Maharashtra", "Punjab", "Rajasthan", "Uttar Pradesh",
  "Uttarakhand", "West Bengal",
]

const PUC_VEHICLE_FEES: Record<string, number> = {
  "Bike (2 Wheeler)": 100,
  "Car (4 Wheeler)": 130,
  "Commercial / 3 Wheeler": 150,
}

const FUEL_TYPES = ["Petrol", "Diesel", "CNG", "Electric"]

const AADHAAR_RELATIONS = ["C/O", "S/O", "D/O", "W/O"]

const AADHAAR_DOCUMENT_TYPES = [
  "Aadhaar Card", "Voter ID", "PAN Card", "Driving Licence", "Passport", "Ration Card", "Bank Passbook", "Other Address Proof",
]

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"))
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"))
const SECONDS = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"))

const SERVICE_FIELDS: Record<string, { label: string; placeholder: string; maxLength: number }> = {
  "Voter Mobile OTP Service": { label: "Voter Number (EPIC)", placeholder: "ENTER VOTER NUMBER", maxLength: 12 },
  "Voter Mobile Link Instant": { label: "Voter Number (EPIC)", placeholder: "ENTER VOTER NUMBER", maxLength: 12 },
  "Voter Full Details Find": { label: "Voter Number (EPIC)", placeholder: "ENTER VOTER NUMBER", maxLength: 12 },
  "Voter PDF Original": { label: "EPIC Number", placeholder: "ENTER EPIC NUMBER", maxLength: 12 },
  "Learning Licence PDF": { label: "Application Number", placeholder: "Enter Application Number", maxLength: 20 },
  "Delhi MCD Birth": { label: "Name", placeholder: "ENTER NAME", maxLength: 100 },
  "Delhi MCD": { label: "Name", placeholder: "ENTER NAME", maxLength: 100 },
  "Aadhaar To PAN Find": { label: "Aadhaar Number", placeholder: "ENTER 12 DIGIT AADHAAR NUMBER", maxLength: 12 },
  "Aadhaar PAN Link Status": { label: "Aadhaar Number", placeholder: "ENTER 12 DIGIT AADHAAR NUMBER", maxLength: 12 },
  "PAN Apply By UID": { label: "Applicant Name", placeholder: "ENTER APPLICANT NAME", maxLength: 100 },
  "Aadhaar Address Relation Update": { label: "Aadhaar Number", placeholder: "12-digit Aadhaar", maxLength: 12 },
}

const DEFAULT_FIELD = { label: "Document Number", placeholder: "Enter number / detail", maxLength: 30 }

export function ServiceModal({ active, onClose, onSubmit, serviceRate, walletBalance }: ServiceModalProps) {
  const [value, setValue] = useState("")
  const [dob, setDob] = useState("")
  const [password, setPassword] = useState("")
  const [mobile, setMobile] = useState("")
  const [panNumber, setPanNumber] = useState("")
  const [emailId, setEmailId] = useState("")
  const [panApplicantPhoto, setPanApplicantPhoto] = useState<File | null>(null)
  const [aadhaarNumber, setAadhaarNumber] = useState("")
  const [aadhaarName, setAadhaarName] = useState("")
  const [stateName, setStateName] = useState("")
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const [gender, setGender] = useState("")
  const [placeOfBirth, setPlaceOfBirth] = useState("")
  const [fatherName, setFatherName] = useState("")
  const [motherName, setMotherName] = useState("")
  const [permanentAddress, setPermanentAddress] = useState("")
  const [birthAddress, setBirthAddress] = useState("")
  const [registrationDate, setRegistrationDate] = useState("")
  const [sameIssueDate, setSameIssueDate] = useState(false)

  const [vehicleType, setVehicleType] = useState("")
  const [fuelType, setFuelType] = useState("")
  const [vehicleNumber, setVehicleNumber] = useState("")
  const [vehiclePhoto, setVehiclePhoto] = useState<File | null>(null)

  const [aadhaarLinkedMobile, setAadhaarLinkedMobile] = useState("")
  const [relationType, setRelationType] = useState("")
  const [relationNameEnglish, setRelationNameEnglish] = useState("")
  const [relationNameLocal, setRelationNameLocal] = useState("")
  const [wardHouseNo, setWardHouseNo] = useState("")
  const [villageArea, setVillageArea] = useState("")
  const [postOffice, setPostOffice] = useState("")
  const [district, setDistrict] = useState("")
  const [aadhaarState, setAadhaarState] = useState("")
  const [pincode, setPincode] = useState("")
  const [documentType, setDocumentType] = useState("")
  const [relationDocument, setRelationDocument] = useState<File | null>(null)

  const [eidNumber, setEidNumber] = useState("")
  const [eidDate, setEidDate] = useState("")
  const [eidTimeHH, setEidTimeHH] = useState("")
  const [eidTimeMM, setEidTimeMM] = useState("")
  const [eidTimeSS, setEidTimeSS] = useState("")

  const [uploading, setUploading] = useState(false)
  const charge = serviceRate ?? 0

  useEffect(() => {
    if (active) {
      setValue("")
      setDob("")
      setPassword("")
      setMobile("")
      setPanNumber("")
      setEmailId("")
      setPanApplicantPhoto(null)
      setAadhaarNumber("")
      setAadhaarName("")
      setStateName("")
      setGender("")
      setPlaceOfBirth("")
      setFatherName("")
      setMotherName("")
      setPermanentAddress("")
      setBirthAddress("")
      setRegistrationDate("")
      setSameIssueDate(false)
      setVehicleType("")
      setFuelType("")
      setVehicleNumber("")
      setVehiclePhoto(null)
      setAadhaarLinkedMobile("")
      setRelationType("")
      setRelationNameEnglish("")
      setRelationNameLocal("")
      setWardHouseNo("")
      setVillageArea("")
      setPostOffice("")
      setDistrict("")
      setAadhaarState("")
      setPincode("")
      setDocumentType("")
      setRelationDocument(null)
      setEidNumber("")
      setEidDate("")
      setEidTimeHH("")
      setEidTimeMM("")
      setEidTimeSS("")
      setUploading(false)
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
  const isEidToAadhaar = active.service === "EID To Aadhaar Service"
  const isSuspendEid = active.service === "Suspend EID To Aadhaar Service"
  const isAadhaarRelationUpdate = active.service === "Aadhaar Address Relation Update"

  async function handleProceed() {
    if (isEidToAadhaar || isSuspendEid) {
      if (!value.trim() || eidNumber.length !== 14) {
        alert("Kripya Name aur 14-digit Enrolment Number sahi se bharein.")
        return
      }

      const serviceName = isSuspendEid ? "Suspend EID To Aadhaar Service" : "EID To Aadhaar Service"

      const details = [
        `Service: ${serviceName}`,
        `Name: ${value}`,
        `Enrolment Number: ${eidNumber}`,
      ].join("\n")

      setLoading(true)
      onSubmit(charge, { details })
      setTimeout(() => { setLoading(false); setDone(true) }, 1500)
      return
    }

    if (isAadhaarRelationUpdate) {
      // Original logic
      alert("Aadhaar Relation Update logic pending...")
      return
    }

    alert("Other services coming soon...")
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="bg-gradient-to-r from-blue-700 to-sky-500 px-6 py-4 text-white flex justify-between">
          <h3 className="text-xl font-bold">{active.service}</h3>
          <button onClick={onClose}><X className="h-6 w-6" /></button>
        </div>

        <div className="p-5">
          {isEidToAadhaar || isSuspendEid ? (
            <div className="space-y-6">
              <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-center">
                ✅ Your Aadhaar has been generated. Aadhaar details may be available within 24 to 72 hours.
              </div>

              <div className="rounded-xl border border-yellow-300 bg-yellow-50 p-4 text-center text-sm">
                ⏳ EID To Aadhaar Service का डेटा 24 से 72 घंटे के भीतर प्राप्त हो सकता है।
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Enter Name</label>
                    <input type="text" value={value} onChange={(e) => setValue(e.target.value.toUpperCase())} placeholder="ENTER NAME" className="w-full rounded-xl border border-slate-300 px-5 py-4" />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Enter 14 Digit Enrolment Number</label>
                    <input type="tel" value={eidNumber} onChange={(e) => setEidNumber(e.target.value.replace(/\D/g, "").slice(0, 14))} placeholder="11908397500049201503011232235" maxLength={14} className="w-full rounded-xl border border-slate-300 bg-slate-50 px-5 py-4 text-lg font-mono tracking-widest" />
                  </div>
                </div>
              </div>

              <div className="bg-yellow-100 rounded-xl p-4 flex justify-between font-medium">
                <span>Service Charge</span>
                <span>₹{charge}</span>
              </div>

              <button onClick={handleProceed} className="w-full bg-green-600 text-white font-bold py-4 rounded-2xl text-lg">
                Submit Request
              </button>
            </div>
          ) : isAadhaarRelationUpdate ? (
            <div className="space-y-4 rounded-2xl border border-cyan-500/20 bg-[#10243a] p-4 text-white shadow-xl">
              <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3 text-sm text-cyan-100">
                <p className="font-extrabold text-white">🛡️ Ye service OTP se hoti hai</p>
                <p className="mt-1 text-xs leading-relaxed text-cyan-100/80">
                  OTP aapke Aadhaar-linked mobile par jayega. Apply karne ke baad hamari team 24 ghante ke andar WhatsApp par OTP ke liye contact karegi.
                </p>
              </div>

              <div className="rounded-2xl border border-cyan-500/20 bg-[#132b45] p-4 shadow-sm">
                <h4 className="mb-4 text-base font-extrabold text-white">Application Details</h4>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-cyan-100/70">Aadhaar Number *</label>
                    <input type="tel" value={aadhaarNumber} onChange={(e) => setAadhaarNumber(e.target.value.replace(/\D/g, "").slice(0, 12))} placeholder="12-digit Aadhaar" className="w-full rounded-xl border border-cyan-400/10 bg-[#081827] px-4 py-3 text-sm text-white" />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-cyan-100/70">Aadhaar Linked Mobile *</label>
                    <input type="tel" value={aadhaarLinkedMobile} onChange={(e) => setAadhaarLinkedMobile(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="OTP isi par aayega" className="w-full rounded-xl border border-cyan-400/10 bg-[#081827] px-4 py-3 text-sm text-white" />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-cyan-100/70">Relation *</label>
                    <select value={relationType} onChange={(e) => setRelationType(e.target.value)} className="w-full rounded-xl border border-cyan-400/10 bg-[#081827] px-4 py-3 text-sm text-white">
                      <option value="">Select</option>
                      {AADHAAR_RELATIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-cyan-100/70">Relation Name — English *</label>
                    <input value={relationNameEnglish} onChange={(e) => setRelationNameEnglish(e.target.value.toUpperCase())} placeholder="E.G. RAM KUMAR" className="w-full rounded-xl border border-cyan-400/10 bg-[#081827] px-4 py-3 text-sm text-white" />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-cyan-100/70">Relation Name — Local (हिंदी / स्थानीय) *</label>
                    <input value={relationNameLocal} onChange={(e) => setRelationNameLocal(e.target.value)} placeholder="जैसे — राम कुमार" className="w-full rounded-xl border border-cyan-400/10 bg-[#081827] px-4 py-3 text-sm text-white" />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-cyan-100/70">Ward / House No. (Optional)</label>
                    <input value={wardHouseNo} onChange={(e) => setWardHouseNo(e.target.value.toUpperCase())} placeholder="WARD / HOUSE NUMBER" className="w-full rounded-xl border border-cyan-400/10 bg-[#081827] px-4 py-3 text-sm text-white" />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-cyan-100/70">Village / Area *</label>
                    <input value={villageArea} onChange={(e) => setVillageArea(e.target.value.toUpperCase())} placeholder="VILLAGE / MOHALLA" className="w-full rounded-xl border border-cyan-400/10 bg-[#081827] px-4 py-3 text-sm text-white" />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-cyan-100/70">Post *</label>
                    <input value={postOffice} onChange={(e) => setPostOffice(e.target.value.toUpperCase())} placeholder="POST OFFICE" className="w-full rounded-xl border border-cyan-400/10 bg-[#081827] px-4 py-3 text-sm text-white" />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-cyan-100/70">District *</label>
                    <input value={district} onChange={(e) => setDistrict(e.target.value.toUpperCase())} placeholder="DISTRICT" className="w-full rounded-xl border border-cyan-400/10 bg-[#081827] px-4 py-3 text-sm text-white" />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-cyan-100/70">State *</label>
                    <input value={aadhaarState} onChange={(e) => setAadhaarState(e.target.value.toUpperCase())} placeholder="STATE" className="w-full rounded-xl border border-cyan-400/10 bg-[#081827] px-4 py-3 text-sm text-white" />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-cyan-100/70">Pincode *</label>
                    <input type="tel" value={pincode} onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="6-digit pincode" className="w-full rounded-xl border border-cyan-400/10 bg-[#081827] px-4 py-3 text-sm text-white" />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-cyan-100/70">Document Type *</label>
                    <select value={documentType} onChange={(e) => setDocumentType(e.target.value)} className="w-full rounded-xl border border-cyan-400/10 bg-[#081827] px-4 py-3 text-sm text-white">
                      <option value="">Select Document</option>
                      {AADHAAR_DOCUMENT_TYPES.map((doc) => <option key={doc} value={doc}>{doc}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase text-cyan-100/70">Upload Document *</label>
                    <input type="file" accept="image/*,.pdf" onChange={(e) => setRelationDocument(e.target.files?.[0] ?? null)} className="w-full rounded-xl border border-cyan-400/10 bg-[#081827] px-4 py-2.5 text-sm text-cyan-50" />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p>Baaki services ke liye original code use karo.</p>
          )}
        </div>
      </div>
    </div>
  )
}
