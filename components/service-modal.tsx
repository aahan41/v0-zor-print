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
  onSubmit: (charge: number, payload: ServiceSubmitPayload) => void | Promise<boolean | void>
  serviceRate?: number
  walletBalance?: number
}

const INDIAN_STATES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
]

const PUC_VEHICLE_FEES: Record<string, number> = {
  "Bike (2 Wheeler)": 100,
  "Car (4 Wheeler)": 130,
  "Commercial / 3 Wheeler": 150,
}

const FUEL_TYPES = ["Petrol", "Diesel", "CNG", "Electric"]

const AADHAAR_RELATIONS = ["C/O", "S/O", "D/O", "W/O"]

const AADHAAR_DOCUMENT_TYPES = [
  "Aadhaar Card",
  "Voter ID",
  "PAN Card",
  "Driving Licence",
  "Passport",
  "Ration Card",
  "Bank Passbook",
  "Other Address Proof",
]

const SERVICE_FIELDS: Record<string, { label: string; placeholder: string; maxLength: number }> = {
  "Voter Mobile OTP Service": {
    label: "Voter Number (EPIC)",
    placeholder: "ENTER VOTER NUMBER",
    maxLength: 12,
  },
  "Voter Mobile Link Instant": {
    label: "Voter Number (EPIC)",
    placeholder: "ENTER VOTER NUMBER",
    maxLength: 12,
  },
  "Voter Full Details Find": {
    label: "Voter Number (EPIC)",
    placeholder: "ENTER VOTER NUMBER",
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
  "Delhi MCD Birth": {
    label: "Name",
    placeholder: "ENTER NAME",
    maxLength: 100,
  },
  "Delhi MCD": {
    label: "Name",
    placeholder: "ENTER NAME",
    maxLength: 100,
  },
  "Aadhaar To PAN Find": {
    label: "Aadhaar Number",
    placeholder: "ENTER 12 DIGIT AADHAAR NUMBER",
    maxLength: 12,
  },
  "Aadhaar PAN Link Status": {
    label: "Aadhaar Number",
    placeholder: "ENTER 12 DIGIT AADHAAR NUMBER",
    maxLength: 12,
  },
  "PAN Apply By UID": {
    label: "Applicant Name",
    placeholder: "ENTER APPLICANT NAME",
    maxLength: 100,
  },
  "Aadhaar Address Relation Update": {
    label: "Aadhaar Number",
    placeholder: "12-digit Aadhaar",
    maxLength: 12,
  },
}

const DEFAULT_FIELD = {
  label: "Document Number",
  placeholder: "Enter number / detail",
  maxLength: 30,
}

function parseFullEid(fullEid: string) {
  const clean = fullEid.replace(/\D/g, "").slice(0, 28)
  const enrolmentNumber = clean.slice(0, 14)
  const dateRaw = clean.slice(14, 22)
  const timeRaw = clean.slice(22, 28)

  const yyyy = dateRaw.slice(0, 4)
  const mm = dateRaw.slice(4, 6)
  const dd = dateRaw.slice(6, 8)

  const hh = timeRaw.slice(0, 2)
  const min = timeRaw.slice(2, 4)
  const ss = timeRaw.slice(4, 6)

  return {
    clean,
    enrolmentNumber,
    dateFormatted: dateRaw.length === 8 ? `${dd}/${mm}/${yyyy}` : "",
    timeFormatted: timeRaw.length === 6 ? `${hh}:${min}:${ss}` : "",
  }
}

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
  const [addressUpdateType, setAddressUpdateType] = useState("")

  // EID To Aadhaar Service States
  const [eidNumber, setEidNumber] = useState("")
  const [eidDate, setEidDate] = useState("")
  const [eidTimeHH, setEidTimeHH] = useState("")
  const [eidTimeMM, setEidTimeMM] = useState("")
  const [eidTimeSS, setEidTimeSS] = useState("")

  const [uploading, setUploading] = useState(false)

  const charge = serviceRate ?? 0

  const addressCharge =
    addressUpdateType === "with_document"
      ? 300
      : addressUpdateType === "without_document"
        ? 450
        : 0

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
      setAddressUpdateType("")
      
      // Clear EID states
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
  const isVoterMobileOtp = active.service === "Voter Mobile OTP Service"
  const isVoterMobileLinkInstant = active.service === "Voter Mobile Link Instant"
  const isVoterFullDetailsFind = active.service === "Voter Full Details Find"
  const isAadhaarPanLinkStatus = active.service === "Aadhaar PAN Link Status"
  const isPanApplyByUid = active.service === "PAN Apply By UID"
  const isVoterPdfOriginal = active.service === "Voter PDF Original"
  const isLLExamPass = active.service === "LL Exam Pass"
  const isDelhiMCDBirth = active.service === "Delhi MCD Birth" || active.service === "Delhi MCD"
  const isPucApply = active.service === "Vehicle PUC Apply" || active.service === "PUC Certificate" || active.service === "Pollution Certificate"
  const isAadhaarRelationUpdate = active.service === "Aadhaar Address Relation Update"
  const isEidToAadhaar = active.service === "EID To Aadhaar Service"
  const isAadhaarToPdf = active.service === "Aadhaar Number To PDF"
  const isSuspendEid = active.service === "Suspend EID To Aadhaar Service"
  
  const pucCharge = PUC_VEHICLE_FEES[vehicleType] ?? 0
  const displayCharge = isPucApply ? pucCharge : isAadhaarRelationUpdate ? addressCharge : charge

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setValue(e.target.value.toUpperCase().slice(0, field.maxLength))
  }

  async function submitRequest(amount: number, payload: ServiceSubmitPayload) {
    setLoading(true)

    try {
      const ok = await onSubmit(amount, payload)

      if (ok === false) {
        setLoading(false)
        return false
      }

      setLoading(false)
      setDone(true)
      return true
    } catch (err) {
      console.error("Service submit error:", err)
      setLoading(false)
      alert("Request submit nahi hui. Dobara try karo.")
      return false
    }
  }

  async function handleProceed() {
    const finalCharge = isPucApply ? pucCharge : isAadhaarRelationUpdate ? addressCharge : charge
    const currentBalance = Number(walletBalance ?? 0)

    if (finalCharge <= 0) {
      alert("Service rate load nahi hua. Dobara try karo.")
      return
    }

    if (currentBalance < finalCharge) {
      alert(`Insufficient Balance! Wallet me ₹${currentBalance} hai, service charge ₹${finalCharge} hai. Pehle balance add karo.`)
      return
    }

    // Aadhaar Number To PDF Logic
    if (isAadhaarToPdf) {
      if (!value.trim() || aadhaarNumber.length !== 12) {
        alert("Kripya Full Name aur 12 digit Aadhaar Number sahi se bharein.")
        return
      }
      const details = [
        `Service: Aadhaar Number To PDF`,
        `Name: ${value}`,
        `Aadhaar Number: ${aadhaarNumber}`,
      ].join("\n")

      await submitRequest(charge, { details })
      return
    }

    // Suspend EID To Aadhaar Service Logic
    if (isSuspendEid) {
      const eid = parseFullEid(eidNumber)

      if (!value.trim() || eid.clean.length !== 28) {
        alert("Kripya Name aur 28-digit Full EID Number sahi se bharein.")
        return
      }

      const details = [
        `Service: Suspend EID To Aadhaar Service`,
        `Name: ${value.toUpperCase()}`,
        `Full EID Number: ${eid.clean}`,
        `Enrolment Number: ${eid.enrolmentNumber}`,
        `Date: ${eid.dateFormatted}`,
        `Time: ${eid.timeFormatted}`,
      ].join("\n")

      await submitRequest(charge, { details })
      return
    }

    // EID TO AADHAAR SERVICE LOGIC
    if (isEidToAadhaar) {
      const eid = parseFullEid(eidNumber)

      if (!value.trim() || eid.clean.length !== 28) {
        alert("Kripya Name aur 28-digit Full EID Number sahi se bharein.")
        return
      }

      const details = [
        `Service: EID To Aadhaar Service`,
        `Name: ${value.toUpperCase()}`,
        `Full EID Number: ${eid.clean}`,
        `Enrolment Number: ${eid.enrolmentNumber}`,
        `Date: ${eid.dateFormatted}`,
        `Time: ${eid.timeFormatted}`,
      ].join("\n")

      await submitRequest(charge, {
        details,
      })

      return
    }

    if (isAadhaarRelationUpdate) {
      const isWithDocument = addressUpdateType === "with_document"

      if (
        !addressUpdateType ||
        aadhaarNumber.length !== 12 ||
        aadhaarLinkedMobile.length !== 10 ||
        !relationType ||
        !relationNameEnglish.trim() ||
        !relationNameLocal.trim() ||
        !villageArea.trim() ||
        !postOffice.trim() ||
        !district.trim() ||
        !aadhaarState.trim() ||
        pincode.length !== 6 ||
        (isWithDocument && (!documentType || !relationDocument))
      ) {
        alert("Aadhaar Address Update ke sabhi required (*) fields bharo")
        return
      }

      setLoading(true)

      let fileUrl = ""
      let fileName = ""

      if (isWithDocument && relationDocument) {
        if (relationDocument.size > 2 * 1024 * 1024) {
          alert("Document 2MB se kam hona chahiye")
          setLoading(false)
          return
        }

        setUploading(true)

        try {
          fileName = relationDocument.name
          const safeFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_")
          const filePath = `aadhaar-relation/${Date.now()}_${safeFileName}`
          const { error: uploadError } = await supabase.storage
            .from("documents")
            .upload(filePath, relationDocument, {
              upsert: true,
              contentType: relationDocument.type || "application/octet-stream",
            })

          if (uploadError) throw uploadError

          const { data: urlData } = supabase.storage.from("documents").getPublicUrl(filePath)
          fileUrl = urlData.publicUrl
        } catch (err) {
          console.error("Aadhaar relation document upload error:", err)
          setUploading(false)
          setLoading(false)
          alert("Document upload fail hua. Dobara try karein.")
          return
        }

        setUploading(false)
      }

      const details = [
        `Service: Aadhaar Address Relation Update`,
        `Address Update Type: ${isWithDocument ? "With Document" : "Without Document"}`,
        `Aadhaar Number: ${aadhaarNumber}`,
        `Aadhaar Linked Mobile: ${aadhaarLinkedMobile}`,
        `Relation: ${relationType}`,
        `Relation Name English: ${relationNameEnglish.toUpperCase()}`,
        `Relation Name Local: ${relationNameLocal}`,
        `Ward / House No: ${wardHouseNo || "-"}`,
        `Village / Area: ${villageArea.toUpperCase()}`,
        `Post: ${postOffice.toUpperCase()}`,
        `District: ${district.toUpperCase()}`,
        `State: ${aadhaarState.toUpperCase()}`,
        `Pincode: ${pincode}`,
        `Document Type: ${isWithDocument ? documentType : "Without Document"}`,
      ].join("\n")

      await submitRequest(addressCharge, {
        details,
        mobile: aadhaarLinkedMobile,
        stateName: aadhaarState,
        userFileName: fileName,
        userFileUrl: fileUrl,
      })

      return
    }

    if (isVoterMobileLinkInstant) {
      if (!value.trim() || mobile.length !== 10) {
        alert("Voter Mobile Link Instant ke liye EPIC Number aur 10 digit Mobile Number bharo")
        return
      }

      const details = [
        `Service: Voter Mobile Link Instant`,
        `Voter Number (EPIC): ${value}`,
        `Mobile Number: ${mobile}`,
      ].join("\n")

      await submitRequest(charge, {
        details,
        mobile,
      })

      return
    }

    if (isVoterFullDetailsFind) {
      if (!value.trim()) {
        alert("Voter Full Details Find ke liye EPIC Number bharo")
        return
      }

      const details = [
        `Service: Voter Full Details Find`,
        `Voter Number (EPIC): ${value}`,
      ].join("\n")

      await submitRequest(charge, {
        details,
      })

      return
    }

    if (isAadhaarPanLinkStatus) {
      if (aadhaarNumber.length !== 12 || panNumber.trim().length !== 10) {
        alert("Aadhaar PAN Link Status ke liye 12 digit Aadhaar Number aur 10 character PAN Number bharo")
        return
      }

      const details = [
        `Service: Aadhaar PAN Link Status`,
        `Aadhaar Number: ${aadhaarNumber}`,
        `PAN Number: ${panNumber.toUpperCase()}`,
      ].join("\n")

      await submitRequest(charge, {
        details,
      })

      return
    }

    if (isPanApplyByUid) {
      if (!value.trim() || aadhaarNumber.length !== 12 || !dob || !gender || mobile.length !== 10 || !emailId.trim() || !panApplicantPhoto) {
        alert("PAN Apply By UID ke sabhi required (*) fields bharo")
        return
      }

      setLoading(true)
      setUploading(true)

      let fileUrl = ""
      const fileName = panApplicantPhoto.name

      try {
        const safeFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_")
        const filePath = `pan-apply/${Date.now()}_${safeFileName}`
        const { error: uploadError } = await supabase.storage
          .from("documents")
          .upload(filePath, panApplicantPhoto, {
            upsert: true,
            contentType: panApplicantPhoto.type || "image/jpeg",
          })

        if (uploadError) throw uploadError

        const { data: urlData } = supabase.storage.from("documents").getPublicUrl(filePath)
        fileUrl = urlData.publicUrl
      } catch (err) {
        console.error("PAN applicant photo upload error:", err)
        setUploading(false)
        setLoading(false)
        alert("Photo upload fail hua. Dobara try karein.")
        return
      }

      setUploading(false)

      const details = [
        `Service: PAN Apply By UID`,
        `Applicant Name: ${value.toUpperCase()}`,
        `Aadhaar Number: ${aadhaarNumber}`,
        `Date of Birth: ${dob}`,
        `Gender: ${gender}`,
        `Mobile Number: ${mobile}`,
        `Email ID: ${emailId}`,
      ].join("\n")

      await submitRequest(charge, {
        details,
        dob,
        mobile,
        userFileName: fileName,
        userFileUrl: fileUrl,
      })

      return
    }

    if (isVoterMobileOtp) {
      if (!value.trim() || mobile.length !== 10 || aadhaarNumber.length !== 12 || !aadhaarName.trim()) {
        alert("Voter Mobile OTP Service ke sabhi fields bharo")
        return
      }

      const details = [
        `Service: Voter Mobile OTP Service`,
        `Voter Number (EPIC): ${value}`,
        `Mobile Number: ${mobile}`,
        `Aadhaar Number: ${aadhaarNumber}`,
        `Aadhaar Name: ${aadhaarName}`,
      ].join("\n")

      await submitRequest(charge, {
        details,
        mobile,
      })

      return
    }

    if (isPucApply) {
      if (!vehicleType || !fuelType || !vehicleNumber.trim() || mobile.length !== 10 || !vehiclePhoto) {
        alert("PUC form ke sabhi required (*) fields bharo")
        return
      }

      setLoading(true)
      setUploading(true)

      let fileUrl = ""
      const fileName = vehiclePhoto.name

      try {
        const safeFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_")
        const filePath = `puc/${Date.now()}_${safeFileName}`

        const { error: uploadError } = await supabase.storage
          .from("documents")
          .upload(filePath, vehiclePhoto, {
            upsert: true,
            contentType: vehiclePhoto.type || "image/jpeg",
          })

        if (uploadError) throw uploadError

        const { data: urlData } = supabase.storage.from("documents").getPublicUrl(filePath)
        fileUrl = urlData.publicUrl
      } catch (err) {
        console.error("PUC vehicle photo upload error:", err)
        setUploading(false)
        setLoading(false)
        alert("Vehicle photo upload fail hua. Dobara try karein.")
        return
      }

      setUploading(false)

      const details = [
        `Service: PUC Certificate`,
        `Vehicle Type: ${vehicleType}`,
        `Fuel Type: ${fuelType}`,
        `Vehicle Number: ${vehicleNumber.toUpperCase()}`,
        `Mobile Number: ${mobile}`,
      ].join("\n")

      await submitRequest(pucCharge, {
        details,
        mobile,
        userFileName: fileName,
        userFileUrl: fileUrl,
      })

      return
    }

    if (isDelhiMCDBirth) {
      if (
        !value.trim() ||
        !gender ||
        !dob ||
        !placeOfBirth.trim() ||
        !fatherName.trim() ||
        !motherName.trim() ||
        !permanentAddress.trim() ||
        !birthAddress.trim() ||
        !registrationDate
      ) {
        alert("Delhi MCD Birth form ke sabhi required fields bharo")
        return
      }

      const details = [
        `Service: Delhi MCD Birth Certificate`,
        `Name: ${value}`,
        `Gender: ${gender}`,
        `Date of Birth: ${dob}`,
        `Place of Birth: ${placeOfBirth}`,
        `Father Name: ${fatherName}`,
        `Mother Name: ${motherName}`,
        `State: Delhi (MCD)`,
        `Permanent Address: ${permanentAddress}`,
        `Address at time of Birth: ${birthAddress}`,
        `Date of Registration: ${registrationDate}`,
        `Date of Issue Same as Registration: ${sameIssueDate ? "Yes" : "No"}`,
      ].join("\n")

      await submitRequest(charge, {
        details,
        dob,
        stateName: "Delhi (MCD)",
      })

      return
    }

    if (isVoterPdfOriginal) {
      if (!value.trim() || !stateName) {
        alert("EPIC Number aur State dono bharo")
        return
      }

      const details = [
        `Service: Voter PDF Original`,
        `EPIC Number: ${value}`,
        `State: ${stateName}`,
      ].join("\n")

      await submitRequest(charge, {
        details,
        stateName,
      })

      return
    }

    if (isLLExamPass) {
      if (!value || !dob || !password || mobile.length !== 10 || !stateName) {
        alert("Please fill all required fields")
        return
      }
    } else if (!value) {
      alert(`${field.label} enter karo`)
      return
    }

    await submitRequest(charge, {
      details: value,
      dob,
      password,
      mobile,
      stateName,
    })
  }

  // Header background color dynamic logic
  const headerBgColor = 
    isAadhaarToPdf || isSuspendEid 
    ? "bg-gradient-to-r from-orange-600 via-orange-500 to-orange-400" // Premium orange theme
    : "bg-gradient-to-r from-orange-600 via-orange-500 to-orange-400"

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-orange-950/45 p-4 backdrop-blur-sm"
      onClick={(e: React.MouseEvent) => {
        if (e.target === e.currentTarget) onClose()
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-orange-200 bg-white shadow-2xl shadow-orange-200/40">
        <div className={`flex items-start justify-between ${headerBgColor} px-6 py-4 text-white`}>
          <div className="flex items-center gap-3">
            {isDelhiMCDBirth && (
              <img
                src="/images/delhi-mcd-birth.png"
                alt="Delhi MCD Birth"
                className="h-14 w-14 rounded-full border border-white/30 bg-white object-contain p-1"
              />
            )}

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-white/85">{active.category}</p>
              <h3 id="service-modal-title" className="mt-0.5 text-xl font-extrabold">
                {isDelhiMCDBirth
                  ? "Delhi MCD Birth Certificate Form"
                  : isPucApply
                    ? "PUC Certificate Apply"
                    : isAadhaarRelationUpdate
                      ? "Aadhaar Address Relation Update"
                      : active.service}
              </h3>
            </div>
          </div>

          <button onClick={onClose} aria-label="Close" className="rounded-full bg-white/15 p-1 text-white/90 transition hover:bg-white/25 hover:text-white">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-5">
          {done ? (
            <div className="space-y-4">
              <div className="py-4 text-center">
                <div className="mb-2 text-5xl">✅</div>
                <p className="text-lg font-bold text-slate-900">Request Submit Ho Gayi!</p>
                <p className="mt-1 text-sm text-slate-500">
                  {active.service} {isPucApply || isEidToAadhaar || isAadhaarToPdf || isSuspendEid ? "" : `— ${value}`}
                </p>
              </div>

              <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-center text-sm text-orange-700">
                ⏳ Admin PDF upload karega — Transaction Report mein Download button dikhega
              </div>

              <p className="text-center text-xs text-orange-500">
                💰 ₹{displayCharge} wallet se deduct ho gaye
              </p>

              <button
                onClick={() => {
                  setDone(false)
                  setValue("")
                  setMobile("")
                  setPanNumber("")
                  setEmailId("")
                  setPanApplicantPhoto(null)
                  setAadhaarNumber("")
                  setAadhaarName("")
                  setStateName("")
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
                  setAddressUpdateType("")
                  setEidNumber("")
                  setEidDate("")
                  setEidTimeHH("")
                  setEidTimeMM("")
                  setEidTimeSS("")
                }}
                className="w-full rounded-xl border border-orange-200 py-2.5 text-sm font-semibold text-orange-600 transition hover:bg-orange-50"
              >
                🔄 Doosra request karein
              </button>
            </div>
          ) : (
            <>
              {isAadhaarToPdf ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-medium text-orange-800 shadow-sm text-center">
                    Aadhaar PDF service available. PDF data may take 24 to 72 hours.
                  </div>
                  
                  <div className="rounded-xl border border-yellow-300 bg-yellow-50 px-4 py-3 text-sm font-medium text-yellow-800 shadow-sm text-center">
                    Aadhaar Number To PDF Request ka data 24 से 72 ghante ke andar mil sakta hai.
                  </div>

                  <div className="rounded-xl border border-orange-200 bg-white p-4 shadow-sm shadow-orange-100/60">
                    <div className="grid grid-cols-1 gap-5">
                      <TextInput
                        label="Enter Full Name"
                        value={value}
                        onChange={(e) => setValue(e.target.value.toUpperCase())}
                        placeholder="Enter Full Name"
                      />
                      <TextInput
                        label="Enter Aadhaar Number"
                        value={aadhaarNumber}
                        onChange={(e) => setAadhaarNumber(e.target.value.replace(/\D/g, "").slice(0, 12))}
                        placeholder="Enter 12 Digit Aadhaar Number"
                        type="tel"
                      />
                    </div>
                  </div>
                </div>
              ) : isSuspendEid ? (
                <div className="space-y-4">
                  <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 shadow-sm text-center">
                    <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
                    <span>Your Aadhaar number has been suspended. Please visit an Aadhaar enrolment center to update your biometrics and activate the Aadhaar number.</span>
                  </div>

                  <div className="flex items-center justify-center gap-2 pt-2">
                    <AlertTriangle className="h-6 w-6 text-red-500" />
                    <h2 className="text-xl font-bold text-gray-900">Suspend EID To Aadhaar Service</h2>
                  </div>

                  <div className="rounded-xl border border-yellow-300 bg-yellow-50 px-4 py-3 text-sm font-medium text-yellow-800 shadow-sm text-center">
                    ⏳ डेटा प्राप्त होने में 24 घंटे से 72 घंटे तक का समय लग सकता है। कृपया धैर्य रखें और बार-बार अनुरोध न करें।
                  </div>

                  <div className="rounded-xl border border-orange-200 bg-white p-4 shadow-sm shadow-orange-100/60">
                    <div className="grid grid-cols-1 gap-5">
                      <TextInput
                        label="Enter Name"
                        value={value}
                        onChange={(e) => setValue(e.target.value.toUpperCase())}
                        placeholder="ENTER NAME"
                      />

                      <TextInput
                        label="Full EID Number"
                        value={eidNumber}
                        onChange={(e) => setEidNumber(e.target.value.replace(/\D/g, "").slice(0, 28))}
                        placeholder="0516171330218620260215083123"
                        type="tel"
                      />
                    </div>
                  </div>
                </div>
              ) : isEidToAadhaar ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800 shadow-sm text-center">
                    ✅ Your Aadhaar has been generated. Aadhaar details may be available within 24 to 72 hours.
                  </div>

                  <div className="rounded-xl border border-yellow-300 bg-yellow-50 px-4 py-3 text-sm font-medium text-yellow-800 shadow-sm text-center">
                    ⏳ EID To Aadhaar Service का डेटा 24 से 72 घंटे के भीतर प्राप्त हो सकता है।
                  </div>

                  <div className="rounded-xl border border-orange-200 bg-white p-4 shadow-sm shadow-orange-100/60">
                    <div className="grid grid-cols-1 gap-5">
                      <TextInput
                        label="Enter Name"
                        value={value}
                        onChange={(e) => setValue(e.target.value.toUpperCase())}
                        placeholder="ENTER NAME"
                      />

                      <TextInput
                        label="Full EID Number"
                        value={eidNumber}
                        onChange={(e) => setEidNumber(e.target.value.replace(/\D/g, "").slice(0, 28))}
                        placeholder="0516171330218620260215083123"
                        type="tel"
                      />
                    </div>
                  </div>
                </div>
              ) : isAadhaarRelationUpdate ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800 shadow-sm">
                    <p className="font-bold">🛡️ Ye service OTP se hoti hai</p>
                    <p className="mt-1 text-xs">
                      OTP aapke Aadhaar-linked mobile par jayega. Apply karne ke baad hamari team 24 ghante ke andar WhatsApp par OTP ke liye contact karegi.
                    </p>
                  </div>

                  <div className="rounded-xl border border-orange-200 bg-white p-4 shadow-sm shadow-orange-100/60">
                    <h4 className="mb-4 text-sm font-bold text-slate-900">Application Details</h4>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="md:col-span-2">
                        <label className="mb-1.5 block text-xs font-bold uppercase text-orange-600">Address Update Type *</label>
                        <select
                          value={addressUpdateType}
                          onChange={(e) => {
                            setAddressUpdateType(e.target.value)
                            if (e.target.value === "without_document") {
                              setDocumentType("")
                              setRelationDocument(null)
                            }
                          }}
                          className="w-full rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                        >
                          <option value="">Select Type</option>
                          <option value="with_document">Address Update With Document</option>
                          <option value="without_document">Address Update Without Document</option>
                        </select>
                      </div>

                      <TextInput
                        label="Aadhaar Number *"
                        value={aadhaarNumber}
                        onChange={(e) => setAadhaarNumber(e.target.value.replace(/\D/g, "").slice(0, 12))}
                        placeholder="12-DIGIT AADHAAR"
                        type="tel"
                      />

                      <TextInput
                        label="Aadhaar Linked Mobile *"
                        value={aadhaarLinkedMobile}
                        onChange={(e) => setAadhaarLinkedMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                        placeholder="OTP ISI PAR AAYEGA"
                        type="tel"
                      />

                      <div>
                        <label className="mb-1.5 block text-xs font-bold uppercase text-orange-600">Relation *</label>
                        <select
                          value={relationType}
                          onChange={(e) => setRelationType(e.target.value)}
                          className="w-full rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                        >
                          <option value="">Select</option>
                          {AADHAAR_RELATIONS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>

                      <TextInput
                        label="Relation Name — English *"
                        value={relationNameEnglish}
                        onChange={(e) => setRelationNameEnglish(e.target.value.toUpperCase())}
                        placeholder="E.G. RAM KUMAR"
                      />

                      <TextInput
                        label="Relation Name — Local (हिंदी / स्थानीय) *"
                        value={relationNameLocal}
                        onChange={(e) => setRelationNameLocal(e.target.value)}
                        placeholder="जैसे — राम कुमार"
                      />

                      <TextInput
                        label="Ward / House No. (Optional)"
                        value={wardHouseNo}
                        onChange={(e) => setWardHouseNo(e.target.value.toUpperCase())}
                        placeholder="WARD / HOUSE NUMBER"
                      />

                      <TextInput
                        label="Village / Area *"
                        value={villageArea}
                        onChange={(e) => setVillageArea(e.target.value.toUpperCase())}
                        placeholder="VILLAGE / MOHALLA"
                      />

                      <TextInput
                        label="Post *"
                        value={postOffice}
                        onChange={(e) => setPostOffice(e.target.value.toUpperCase())}
                        placeholder="POST OFFICE"
                      />

                      <TextInput
                        label="District *"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value.toUpperCase())}
                        placeholder="DISTRICT"
                      />

                      <TextInput
                        label="State *"
                        value={aadhaarState}
                        onChange={(e) => setAadhaarState(e.target.value.toUpperCase())}
                        placeholder="STATE"
                      />

                      <TextInput
                        label="Pincode *"
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        placeholder="6-DIGIT PINCODE"
                        type="tel"
                      />

                      {addressUpdateType === "with_document" && (
                        <>
                          <div>
                            <label className="mb-1.5 block text-xs font-bold uppercase text-orange-600">Document Type *</label>
                            <select
                              value={documentType}
                              onChange={(e) => setDocumentType(e.target.value)}
                              className="w-full rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                            >
                              <option value="">Select Document</option>
                              {AADHAAR_DOCUMENT_TYPES.map((doc) => (
                                <option key={doc} value={doc}>
                                  {doc}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="mb-1.5 block text-xs font-bold uppercase text-orange-600">Upload Document *</label>
                            <input
                              type="file"
                              accept="image/*,.pdf"
                              onChange={(e) => setRelationDocument(e.target.files?.[0] ?? null)}
                              className="w-full rounded-xl border border-orange-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                            />
                          </div>
                        </>
                      )}
                    </div>

                    <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-xs font-semibold text-orange-800">
                      ⚠️ Manual service hai. Address aur relation details sahi bharein. With Document select karne par clear document upload karein. Galat details par request reject ho sakti hai.
                    </div>
                  </div>
                </div>
              ) : isPucApply ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-orange-200 bg-white p-4 shadow-sm shadow-orange-100/60">
                    <h4 className="mb-4 text-sm font-bold text-slate-900">🚗 PUC Certificate Apply</h4>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-bold uppercase text-orange-600">Vehicle Type *</label>
                        <select
                          value={vehicleType}
                          onChange={(e) => setVehicleType(e.target.value)}
                          className="w-full rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                        >
                          <option value="">Select Vehicle Type</option>
                          <option value="Bike (2 Wheeler)">Bike (2 Wheeler) - ₹100</option>
                          <option value="Car (4 Wheeler)">Car (4 Wheeler) - ₹130</option>
                          <option value="Commercial / 3 Wheeler">Commercial / 3 Wheeler - ₹150</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold uppercase text-orange-600">Fuel Type *</label>
                        <select
                          value={fuelType}
                          onChange={(e) => setFuelType(e.target.value)}
                          className="w-full rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                        >
                          <option value="">Select Fuel</option>
                          {FUEL_TYPES.map((f) => (
                            <option key={f} value={f}>
                              {f}
                            </option>
                          ))}
                        </select>
                      </div>

                      <TextInput
                        label="Vehicle Number *"
                        value={vehicleNumber}
                        onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                        placeholder="ENTER VEHICLE NUMBER"
                      />

                      <TextInput
                        label="Mobile Number *"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                        placeholder="ENTER 10 DIGIT MOBILE"
                        type="tel"
                      />

                      <div>
                        <label className="mb-1.5 block text-xs font-bold uppercase text-orange-600">Vehicle Photo *</label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setVehiclePhoto(e.target.files?.[0] ?? null)}
                          className="w-full rounded-xl border border-orange-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ) : isDelhiMCDBirth ? (
                <div className="rounded-xl border border-orange-200 bg-white p-4 shadow-sm shadow-orange-100/60">
                  <h4 className="mb-4 text-sm font-bold text-slate-900">📝 MCD Birth Certificate Form</h4>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <TextInput
                      label="नाम / Name *"
                      value={value}
                      onChange={(e) => setValue(e.target.value.toUpperCase())}
                      placeholder="EX. RAJA KUMAR"
                    />

                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase text-orange-600">लिंग / Gender *</label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                      >
                        <option value="">Select Gender</option>
                        <option value="Male">पुरुष / MALE</option>
                        <option value="Female">महिला / FEMALE</option>
                        <option value="Transgender">ट्रांसजेंडर / TRANSGENDER</option>
                      </select>
                    </div>

                    <TextInput
                      label="जन्म तिथि / Date of Birth *"
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      placeholder="DD/MM/YYYY"
                    />

                    <TextInput
                      label="Place of Birth *"
                      value={placeOfBirth}
                      onChange={(e) => setPlaceOfBirth(e.target.value.toUpperCase())}
                      placeholder="PLACE OF BIRTH"
                    />

                    <TextInput
                      label="पिता का नाम / Father Name *"
                      value={fatherName}
                      onChange={(e) => setFatherName(e.target.value.toUpperCase())}
                      placeholder="EX. RAM PRASAD"
                    />

                    <TextInput
                      label="माता का नाम / Mother Name *"
                      value={motherName}
                      onChange={(e) => setMotherName(e.target.value.toUpperCase())}
                      placeholder="EX. SITA DEVI"
                    />

                    <div className="md:col-span-2">
                      <label className="mb-1.5 block text-xs font-bold uppercase text-orange-600">State</label>
                      <div className="inline-flex rounded-xl border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-bold text-orange-700">
                        📍 Delhi (MCD)
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <TextInput
                        label="स्थायी पता / Permanent Address *"
                        value={permanentAddress}
                        onChange={(e) => setPermanentAddress(e.target.value.toUpperCase())}
                        placeholder="WARD NO, VILLAGE, POST, DISTRICT, STATE - PIN"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <TextInput
                        label="जन्म के समय पता / Address at time of Birth *"
                        value={birthAddress}
                        onChange={(e) => setBirthAddress(e.target.value.toUpperCase())}
                        placeholder="WARD NO, VILLAGE, POST, DISTRICT, STATE - PIN"
                      />
                    </div>

                    <TextInput
                      label="पंजीकरण की तिथि / Date of Registration *"
                      value={registrationDate}
                      onChange={(e) => setRegistrationDate(e.target.value)}
                      placeholder="DD/MM/YYYY"
                    />

                    <label className="mt-7 flex items-center gap-2 text-xs font-semibold text-slate-600">
                      <input
                        type="checkbox"
                        checked={sameIssueDate}
                        onChange={(e) => setSameIssueDate(e.target.checked)}
                        className="h-4 w-4"
                      />
                      Date of Issue = Date of Registration
                    </label>
                  </div>
                </div>
              ) : isLLExamPass ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-semibold text-orange-700">
                    Service Charge: ₹{charge}
                  </div>

                  <div className="rounded-xl border border-orange-200 bg-white p-4 shadow-sm shadow-orange-100/60">
                    <h4 className="mb-4 text-sm font-bold text-slate-900">LL Exam — Application Details</h4>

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
                        <label className="mb-1.5 block text-xs font-bold uppercase text-orange-600">State / UT *</label>
                        <select
                          value={stateName}
                          onChange={(e) => setStateName(e.target.value)}
                          className="w-full rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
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
              ) : isVoterMobileLinkInstant ? (
                <div className="space-y-4">
                  <TextInput label="Voter Number (EPIC) *" value={value} onChange={handleChange} placeholder="ENTER VOTER NUMBER" />

                  <TextInput
                    label="Mobile Number *"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    placeholder="ENTER 10 DIGIT MOBILE"
                    type="tel"
                  />
                </div>
              ) : isVoterFullDetailsFind ? (
                <div className="space-y-4">
                  <TextInput label="Voter Number (EPIC) *" value={value} onChange={handleChange} placeholder="ENTER VOTER NUMBER" />
                </div>
              ) : isAadhaarPanLinkStatus ? (
                <div className="space-y-4">
                  <TextInput
                    label="Aadhaar Number *"
                    value={aadhaarNumber}
                    onChange={(e) => setAadhaarNumber(e.target.value.replace(/\D/g, "").slice(0, 12))}
                    placeholder="ENTER 12 DIGIT AADHAAR NUMBER"
                    type="tel"
                  />

                  <TextInput
                    label="PAN Number *"
                    value={panNumber}
                    onChange={(e) => setPanNumber(e.target.value.toUpperCase().slice(0, 10))}
                    placeholder="ENTER PAN NUMBER"
                  />
                </div>
              ) : isPanApplyByUid ? (
                <div className="rounded-xl border border-orange-200 bg-white p-4 shadow-sm shadow-orange-100/60">
                  <h4 className="mb-4 text-sm font-bold text-slate-900">🪪 PAN Apply By UID</h4>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <TextInput
                      label="Applicant Name *"
                      value={value}
                      onChange={(e) => setValue(e.target.value.toUpperCase())}
                      placeholder="ENTER APPLICANT NAME"
                    />

                    <TextInput
                      label="Aadhaar Number *"
                      value={aadhaarNumber}
                      onChange={(e) => setAadhaarNumber(e.target.value.replace(/\D/g, "").slice(0, 12))}
                      placeholder="ENTER 12 DIGIT AADHAAR NUMBER"
                      type="tel"
                    />

                    <TextInput label="Date of Birth *" value={dob} onChange={(e) => setDob(e.target.value)} type="date" />

                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase text-orange-600">Gender *</label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                      >
                        <option value="">Select Gender</option>
                        <option value="Male">MALE</option>
                        <option value="Female">FEMALE</option>
                        <option value="Transgender">TRANSGENDER</option>
                      </select>
                    </div>

                    <TextInput
                      label="Mobile Number *"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                      placeholder="ENTER 10 DIGIT MOBILE"
                      type="tel"
                    />

                    <TextInput
                      label="Email ID *"
                      value={emailId}
                      onChange={(e) => setEmailId(e.target.value)}
                      placeholder="ENTER EMAIL ID"
                      type="email"
                    />

                    <div className="md:col-span-2">
                      <label className="mb-1.5 block text-xs font-bold uppercase text-orange-600">Photo *</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setPanApplicantPhoto(e.target.files?.[0] ?? null)}
                        className="w-full rounded-xl border border-orange-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                      />
                    </div>
                  </div>
                </div>
              ) : isVoterMobileOtp ? (
                <div className="space-y-4">
                  <TextInput label="Voter Number (EPIC)" value={value} onChange={handleChange} placeholder="ENTER VOTER NUMBER" />

                  <TextInput
                    label="Mobile Number"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    placeholder="ENTER MOBILE NUMBER"
                    type="tel"
                  />

                  <TextInput
                    label="Aadhaar Number"
                    value={aadhaarNumber}
                    onChange={(e) => setAadhaarNumber(e.target.value.replace(/\D/g, "").slice(0, 12))}
                    placeholder="ENTER AADHAAR NUMBER"
                    type="tel"
                  />

                  <TextInput
                    label="Aadhaar Name"
                    value={aadhaarName}
                    onChange={(e) => setAadhaarName(e.target.value.toUpperCase())}
                    placeholder="ENTER AADHAAR NAME"
                  />
                </div>
              ) : (
                <>
                  <label htmlFor="modal-field" className="mb-1.5 block text-sm font-semibold text-slate-900">
                    {field.label}
                  </label>

                  <input
                    id="modal-field"
                    value={value}
                    onChange={handleChange}
                    type="text"
                    placeholder={field.placeholder}
                    className="w-full rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm uppercase outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                  />

                  {isVoterPdfOriginal && (
                    <div className="mt-4">
                      <label className="mb-1.5 block text-sm font-semibold text-slate-900">
                        State
                      </label>
                      <select
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        className="w-full rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                      >
                        <option value="">-- State Select Karein --</option>
                        {INDIAN_STATES.map((state) => (
                          <option key={state} value={state}>
                            {state}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </>
              )}

              {/* Service Charge logic for visual display based on the selected service */}
              <div className="mt-5 flex items-center justify-between rounded-xl border border-orange-200 bg-orange-50 px-4 py-3">
                <span className="text-sm font-medium text-slate-700">Service Charge</span>
                <span className="font-extrabold text-green-600">
                  {isPucApply ? (
                    pucCharge > 0 ? `₹${pucCharge}` : <span className="text-xs text-orange-700">Vehicle type select karein</span>
                  ) : isAadhaarRelationUpdate ? (
                    addressCharge > 0 ? `₹${addressCharge}` : <span className="text-xs text-orange-700">Type select karein</span>
                  ) : charge > 0 ? (
                    `₹${charge}`
                  ) : (
                    <span className="text-xs text-orange-700">Rate load ho raha hai...</span>
                  )}
                </span>
              </div>

              {/* Submit Buttons tailored for specific visual layouts requested */}
              {isAadhaarToPdf || isEidToAadhaar || isSuspendEid ? (
                <div className="mt-5 flex flex-col gap-2">
                  <button
                    onClick={handleProceed}
                    disabled={loading || charge === 0}
                    className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/25 transition hover:bg-blue-700 disabled:opacity-60"
                  >
                    {loading ? "Processing..." : "Submit Request"}
                  </button>
                  <button 
                    disabled 
                    className="flex w-full items-center justify-center gap-2 rounded-md bg-[#fef08a] py-3 text-sm font-bold text-[#854d0e] transition opacity-70"
                  >
                    📋 Pending Requests
                  </button>
                  <button 
                    disabled 
                    className="flex w-full items-center justify-center gap-2 rounded-md bg-[#dcfce7] py-3 text-sm font-bold text-[#166534] transition opacity-70"
                  >
                    ✅ Success Requests
                  </button>
                  {isSuspendEid && (
                     <button 
                       disabled 
                       className="flex w-full items-center justify-center gap-2 rounded-md bg-[#fee2e2] py-3 text-sm font-bold text-[#991b1b] transition opacity-70"
                     >
                       ❌ Rejected Requests
                     </button>
                  )}
                </div>
              ) : (
                <button
                  onClick={handleProceed}
                  disabled={loading || displayCharge === 0}
                  className="mt-5 w-full rounded-xl bg-blue-600 py-3.5 font-bold text-white shadow-lg shadow-blue-500/25 transition hover:bg-blue-700 active:scale-[.98] disabled:opacity-60"
                >
                  {loading
                    ? uploading
                      ? isAadhaarRelationUpdate
                        ? "Document upload ho raha hai..."
                        : isPanApplyByUid
                          ? "Photo upload ho rahi hai..."
                          : "Photo upload ho rahi hai..."
                      : "Processing..."
                    : isPucApply
                      ? pucCharge === 0
                        ? "Vehicle type select karein"
                        : `Apply Now (₹${pucCharge})`
                      : isAadhaarRelationUpdate
                        ? addressCharge === 0
                          ? "Address update type select karein"
                          : `Apply Now — ₹${addressCharge}`
                        : charge === 0
                          ? "Rate load ho raha hai..."
                          : isDelhiMCDBirth
                            ? `Submit MCD Birth Request (₹${charge})`
                            : isLLExamPass
                              ? `Application Submit Karein (₹${charge})`
                              : isVoterMobileOtp
                                ? `Submit Request (₹${charge})`
                                : `Proceed → (₹${charge})`}
                </button>
              )}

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

function DarkTextInput({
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
      <label className="mb-1.5 block text-xs font-bold uppercase text-orange-600">{label}</label>
      <input
        value={value}
        onChange={onChange}
        type={type}
        placeholder={placeholder}
        className="w-full rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm uppercase text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
      />
    </div>
  )
}

function DarkSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-bold uppercase text-orange-600">{label}</label>
      <select
        value={value}
        onChange={onChange}
        className="w-full rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
      >
        {children}
      </select>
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
      <label className="mb-1.5 block text-xs font-bold uppercase text-orange-600">{label}</label>
      <input
        value={value}
        onChange={onChange}
        type={type}
        placeholder={placeholder}
        className="w-full rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm uppercase outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
      />
    </div>
  )
}
