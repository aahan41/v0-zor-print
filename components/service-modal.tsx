"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Lock, X } from "lucide-react"
import { supabase } from "@/lib/supabase"

export type ActiveService = { service: string; category: string; selectedVehicleType?: string }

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

const PUC_VEHICLE_FEES: Record<string, number> = {
  "Bike (2 Wheeler)": 100,
  "Car (4 Wheeler)": 130,
  "Commercial / 3 Wheeler": 150,
}

const FUEL_TYPES = ["Petrol", "Diesel", "CNG", "Electric"]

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
}

const DEFAULT_FIELD = {
  label: "Document Number",
  placeholder: "Enter number / detail",
  maxLength: 30,
}

export function ServiceModal({ active, onClose, onSubmit, serviceRate, walletBalance }: ServiceModalProps) {
  const [value, setValue] = useState("")
  const [dob, setDob] = useState("")
  const [password, setPassword] = useState("")
  const [mobile, setMobile] = useState("")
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

  // PUC Apply fields
  const [vehicleType, setVehicleType] = useState("")
  const [fuelType, setFuelType] = useState("")
  const [vehicleNumber, setVehicleNumber] = useState("")
  const [chassisNumber, setChassisNumber] = useState("")
  const [vehiclePhoto, setVehiclePhoto] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)

  const charge = serviceRate ?? 0

  useEffect(() => {
    if (active) {
      setValue("")
      setDob("")
      setPassword("")
      setMobile("")
      setStateName("")
      setGender("")
      setPlaceOfBirth("")
      setFatherName("")
      setMotherName("")
      setPermanentAddress("")
      setBirthAddress("")
      setRegistrationDate("")
      setSameIssueDate(false)
      setVehicleType(active.selectedVehicleType ?? "")
      setFuelType("")
      setVehicleNumber("")
      setChassisNumber("")
      setVehiclePhoto(null)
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
  const isLLExamPass = active.service === "LL Exam Pass"
  const isDelhiMCDBirth = active.service === "Delhi MCD Birth" || active.service === "Delhi MCD"
  const isPucApply = active.service === "Vehicle PUC Apply" || active.service === "PUC Certificate" || active.service === "Pollution Certificate"
  const pucCharge = PUC_VEHICLE_FEES[vehicleType] ?? 0

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setValue(e.target.value.toUpperCase().slice(0, field.maxLength))
  }

  async function handleProceed() {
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
        const filePath = `puc/${Date.now()}_${fileName}`
        const { error: uploadError } = await supabase.storage.from("service-uploads").upload(filePath, vehiclePhoto)

        if (uploadError) throw uploadError

        const { data: urlData } = supabase.storage.from("service-uploads").getPublicUrl(filePath)
        fileUrl = urlData.publicUrl
      } catch (err) {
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
        `Chassis Number: ${chassisNumber ? chassisNumber.toUpperCase() : "-"}`,
      ].join("\n")

      onSubmit(pucCharge, {
        details,
        mobile,
        userFileName: fileName,
        userFileUrl: fileUrl,
      })

      setTimeout(() => {
        setLoading(false)
        setDone(true)
      }, 1500)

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

      setLoading(true)

      onSubmit(charge, {
        details,
        dob,
        stateName: "Delhi (MCD)",
      })

      setTimeout(() => {
        setLoading(false)
        setDone(true)
      }, 1500)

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
      onClick={(e: React.MouseEvent) => {
        if (e.target === e.currentTarget) onClose()
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between bg-gradient-to-r from-blue-700 to-sky-500 px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            {isDelhiMCDBirth && (
              <img
                src="/images/delhi-mcd-birth.png"
                alt="Delhi MCD Birth"
                className="h-14 w-14 rounded-full border border-white/30 bg-white object-contain p-1"
              />
            )}

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-white/75">{active.category}</p>
              <h3 id="service-modal-title" className="mt-0.5 text-xl font-extrabold">
                {isDelhiMCDBirth ? "Delhi MCD Birth Certificate Form" : isPucApply ? "PUC Certificate Apply" : active.service}
              </h3>
            </div>
          </div>

          <button onClick={onClose} aria-label="Close" className="text-white/80 hover:text-white">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-5">
          {done ? (
            <div className="space-y-4">
              <div className="py-4 text-center">
                <div className="mb-2 text-5xl">✅</div>
                <p className="text-lg font-bold text-gray-800">Request Submit Ho Gayi!</p>
                <p className="mt-1 text-sm text-gray-500">
                  {active.service} {isPucApply ? "" : `— ${value}`}
                </p>
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-center text-sm text-blue-700">
                ⏳ Admin PDF upload karega — Transaction Report mein Download button dikhega
              </div>

              <p className="text-center text-xs text-orange-500">
                💰 ₹{isPucApply ? pucCharge : charge} wallet se deduct ho gaye
              </p>

              <button
                onClick={() => {
                  setDone(false)
                  setValue("")
                }}
                className="w-full rounded-xl border border-blue-200 py-2.5 text-sm text-blue-600 transition hover:bg-blue-50"
              >
                🔄 Doosra request karein
              </button>
            </div>
          ) : (
            <>
              {isPucApply ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <FeeCard label="Current Wallet" value={`₹${walletBalance ?? 0}`} highlight />
                    <FeeCard label="2 Wheeler Fee" value={`₹${PUC_VEHICLE_FEES["Bike (2 Wheeler)"]}`} />
                    <FeeCard label="4 Wheeler Fee" value={`₹${PUC_VEHICLE_FEES["Car (4 Wheeler)"]}`} />
                    <FeeCard label="3 Wheeler Fee" value={`₹${PUC_VEHICLE_FEES["Commercial / 3 Wheeler"]}`} />
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <h4 className="mb-4 text-sm font-bold text-slate-800">🚗 PUC Certificate Apply</h4>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">Vehicle Type *</label>
                        {active.selectedVehicleType ? (
                          <div className="w-full rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm font-extrabold text-cyan-700">
                            {active.selectedVehicleType} — ₹{PUC_VEHICLE_FEES[active.selectedVehicleType]}
                          </div>
                        ) : (
                          <select
                            value={vehicleType}
                            onChange={(e) => setVehicleType(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                          >
                            <option value="">Select Vehicle</option>
                            <option value="Bike (2 Wheeler)">Bike (2 Wheeler)</option>
                            <option value="Car (4 Wheeler)">Car (4 Wheeler)</option>
                            <option value="Commercial / 3 Wheeler">Commercial / 3 Wheeler</option>
                          </select>
                        )}
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">Fuel Type *</label>
                        <select
                          value={fuelType}
                          onChange={(e) => setFuelType(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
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

                      <TextInput
                        label="Chassis Number"
                        value={chassisNumber}
                        onChange={(e) => setChassisNumber(e.target.value.toUpperCase())}
                        placeholder="ENTER CHASSIS NUMBER"
                      />

                      <div>
                        <label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">Vehicle Photo *</label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setVehiclePhoto(e.target.files?.[0] ?? null)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                        />
                      </div>
                    </div>

                    {vehicleType && (
                      <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-700">
                        Charges: 2 Wheeler ₹100, 4 Wheeler ₹130, Commercial / 3 Wheeler ₹150. Submit karte hi charge wallet
                        se deduct hoga.
                      </div>
                    )}
                  </div>
                </div>
              ) : isDelhiMCDBirth ? (
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <h4 className="mb-4 text-sm font-bold text-slate-800">📝 MCD Birth Certificate Form</h4>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <TextInput
                      label="नाम / Name *"
                      value={value}
                      onChange={(e) => setValue(e.target.value.toUpperCase())}
                      placeholder="EX. RAJA KUMAR"
                    />

                    <div>
                      <label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">लिंग / Gender *</label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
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
                      <label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">State</label>
                      <div className="inline-flex rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700">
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

              <div className="mt-5 flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
                <span className="text-sm font-medium text-slate-600">Service Charge</span>
                <span className="font-extrabold text-blue-700">
                  {isPucApply ? (
                    pucCharge > 0 ? `₹${pucCharge}` : <span className="text-xs text-slate-400">Vehicle type select karein</span>
                  ) : charge > 0 ? (
                    `₹${charge}`
                  ) : (
                    <span className="text-xs text-slate-400">Rate load ho raha hai...</span>
                  )}
                </span>
              </div>

              <button
                onClick={handleProceed}
                disabled={loading || (isPucApply ? pucCharge === 0 : charge === 0)}
                className="mt-5 w-full rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 py-3.5 font-bold text-white shadow-lg shadow-blue-500/25 transition hover:opacity-90 active:scale-[.98] disabled:opacity-60"
              >
                {loading
                  ? uploading
                    ? "Photo upload ho rahi hai..."
                    : "Processing..."
                  : isPucApply
                    ? pucCharge === 0
                      ? "Vehicle type select karein"
                      : `Apply Now (₹${pucCharge})`
                    : charge === 0
                      ? "Rate load ho raha hai..."
                      : isDelhiMCDBirth
                        ? `Submit MCD Birth Request (₹${charge})`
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

function FeeCard({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div
      className={`rounded-xl border px-3 py-3 text-center ${
        highlight ? "border-green-300 bg-green-50" : "border-blue-100 bg-blue-50"
      }`}
    >
      <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`text-lg font-extrabold ${highlight ? "text-green-700" : "text-blue-700"}`}>{value}</p>
    </div>
  )
}
