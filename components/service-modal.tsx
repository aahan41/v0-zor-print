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
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onClose])

  if (!active) return null

  const field = SERVICE_FIELDS[active.service] ?? DEFAULT_FIELD
  const isEidToAadhaar = active.service === "EID To Aadhaar Service"

  async function handleProceed() {
    if (isEidToAadhaar) {
      if (!value.trim() || eidNumber.length !== 14 || !eidDate || !eidTimeHH || !eidTimeMM || !eidTimeSS) {
        alert("Kripya Name, 14-digit Enrolment Number, Date aur Time (HH, MM, SS) sahi se bharein.")
        return
      }

      const details = [
        `Service: EID To Aadhaar Service`,
        `Name: ${value}`,
        `Enrolment Number: ${eidNumber}`,
        `Date: ${eidDate}`,
        `Time: ${eidTimeHH}:${eidTimeMM}:${eidTimeSS}`,
      ].join("\n")

      setLoading(true)
      onSubmit(charge, { details })
      setTimeout(() => { setLoading(false); setDone(true) }, 1500)
      return
    }

    // Baaki services ke liye original logic
    alert("Service under development")
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="bg-gradient-to-r from-blue-700 to-sky-500 px-6 py-4 text-white flex justify-between items-center">
          <h3 className="text-xl font-bold">{active.service}</h3>
          <button onClick={onClose}><X className="h-6 w-6" /></button>
        </div>

        <div className="p-5">
          {isEidToAadhaar ? (
            <div className="space-y-6">
              <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-center">
                ✅ Your Aadhaar has been generated. Aadhaar details may be available within 72 hours.
              </div>

              <div className="rounded-xl border border-yellow-300 bg-yellow-50 p-4 text-center text-sm">
                ⏳ EID To Aadhaar Service का डेटा 72 घंटे के भीतर प्राप्त हो सकता है।
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Enter Name</label>
                    <input
                      type="text"
                      value={value}
                      onChange={(e) => setValue(e.target.value.toUpperCase())}
                      placeholder="ENTER NAME"
                      className="w-full rounded-xl border border-slate-300 px-5 py-4"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Enter 14 Digit Enrolment Number</label>
                    <input
                      type="tel"
                      value={eidNumber}
                      onChange={(e) => setEidNumber(e.target.value.replace(/\D/g, "").slice(0, 14))}
                      placeholder="11908397500049201503011232235"
                      maxLength={14}
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 px-5 py-4 text-lg font-mono tracking-widest"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Select Date</label>
                    <input type="date" value={eidDate} onChange={(e) => setEidDate(e.target.value)} className="w-full rounded-xl border border-slate-300 px-5 py-4" />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Select Time</label>
                    <div className="flex gap-3">
                      <select value={eidTimeHH} onChange={(e) => setEidTimeHH(e.target.value)} className="flex-1 rounded-xl border border-slate-300 px-4 py-4">
                        <option value="">HH</option>
                        {HOURS.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                      <select value={eidTimeMM} onChange={(e) => setEidTimeMM(e.target.value)} className="flex-1 rounded-xl border border-slate-300 px-4 py-4">
                        <option value="">MM</option>
                        {MINUTES.map(m => <option key={m} value={m}>{m}</option>)}
                      </select>
                      <select value={eidTimeSS} onChange={(e) => setEidTimeSS(e.target.value)} className="flex-1 rounded-xl border border-slate-300 px-4 py-4">
                        <option value="">SS</option>
                        {SECONDS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-100 rounded-xl p-4 flex justify-between">
                <span className="font-medium">Service Charge</span>
                <span className="font-bold">₹{charge}</span>
              </div>

              <button onClick={handleProceed} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-2xl text-lg">
                Submit Request
              </button>
            </div>
          ) : (
            <p>Other services coming soon...</p>
          )}
        </div>
      </div>
    </div>
  )
}
