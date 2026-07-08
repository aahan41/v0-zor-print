"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { ArrowLeft, ShieldCheck, Send, Loader2 } from "lucide-react"
import { supabase } from "@/lib/supabase"

const SERVICE_NAME = "Aadhaar Address Relation Update"
const SERVICE_CATEGORY = "Aadhaar Services"
const WITH_DOCUMENT_CHARGE = 300
const WITHOUT_DOCUMENT_CHARGE = 450

const RELATIONS = ["C/O", "S/O", "D/O", "W/O"]
const DOCUMENT_TYPES = [
  "Aadhaar Card",
  "Voter Card",
  "Ration Card",
  "Electric Bill",
  "Bank Passbook",
  "Residence Certificate",
  "Other Document",
]

type UserRow = {
  id: string
  mobile: string | null
  name: string | null
  balance: number | null
  status: string | null
}

export default function AadhaarRelationUpdatePage() {
  const [user, setUser] = useState<UserRow | null>(null)
  const [loadingUser, setLoadingUser] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [aadhaarNumber, setAadhaarNumber] = useState("")
  const [linkedMobile, setLinkedMobile] = useState("")
  const [applicantName, setApplicantName] = useState("")
  const [gender, setGender] = useState("")
  const [relation, setRelation] = useState("")
  const [relationEnglish, setRelationEnglish] = useState("")
  const [relationLocal, setRelationLocal] = useState("")
  const [wardHouse, setWardHouse] = useState("")
  const [villageArea, setVillageArea] = useState("")
  const [postOffice, setPostOffice] = useState("")
  const [district, setDistrict] = useState("")
  const [stateName, setStateName] = useState("")
  const [pincode, setPincode] = useState("")
  const [serviceOption, setServiceOption] = useState<"with_document" | "without_document">("with_document")
  const [documentType, setDocumentType] = useState("")
  const [documentFile, setDocumentFile] = useState<File | null>(null)

  const serviceCharge = serviceOption === "with_document" ? WITH_DOCUMENT_CHARGE : WITHOUT_DOCUMENT_CHARGE

  useEffect(() => {
    async function loadUser() {
      try {
        const mobile =
          typeof window !== "undefined"
            ? localStorage.getItem("zor_mobile") || localStorage.getItem("mobile") || ""
            : ""

        if (!mobile) {
          setLoadingUser(false)
          return
        }

        const { data } = await supabase
          .from("users")
          .select("id,mobile,name,balance,status")
          .eq("mobile", mobile)
          .single()

        setUser((data as UserRow) ?? null)
      } finally {
        setLoadingUser(false)
      }
    }

    loadUser()
  }, [])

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

    if (Number(user.balance ?? 0) < serviceCharge) {
      alert(`Wallet balance kam hai. Service charge ₹${serviceCharge} hai. Pehle Add Balance karein.`)
      window.location.href = "/dashboard"
      return
    }

    if (
      aadhaarNumber.length !== 12 ||
      linkedMobile.length !== 10 ||
      !applicantName.trim() ||
      !gender ||
      !relation ||
      !relationEnglish.trim() ||
      !relationLocal.trim() ||
      !villageArea.trim() ||
      !postOffice.trim() ||
      !district.trim() ||
      !stateName.trim() ||
      pincode.length !== 6 ||
      (serviceOption === "with_document" && (!documentType || !documentFile))
    ) {
      alert("Sabhi required fields sahi se bharo.")
      return
    }

    if (serviceOption === "with_document" && documentFile && documentFile.size > 2 * 1024 * 1024) {
      alert("Document 2MB se kam hona chahiye.")
      return
    }

    setSubmitting(true)

    try {
      const newBalance = Math.max(0, Number(user.balance ?? 0) - serviceCharge)

      const { error: balanceError } = await supabase
        .from("users")
        .update({ balance: newBalance })
        .eq("id", user.id)

      if (balanceError) throw balanceError

      let fileUrl = ""
      let uploadedFileName: string | null = null

      if (serviceOption === "with_document" && documentFile) {
        uploadedFileName = documentFile.name
        const safeFileName = documentFile.name.replace(/\s+/g, "-")
        const filePath = `aadhaar-relation/${Date.now()}_${safeFileName}`

        const { error: uploadError } = await supabase.storage
          .from("service-uploads")
          .upload(filePath, documentFile)

        if (uploadError) {
          await supabase.from("users").update({ balance: user.balance }).eq("id", user.id)
          throw uploadError
        }

        const { data: urlData } = supabase.storage.from("service-uploads").getPublicUrl(filePath)
        fileUrl = urlData.publicUrl
      }

      const details = [
        `Service: ${SERVICE_NAME}`,
        `Aadhaar Number: ${aadhaarNumber}`,
        `Aadhaar Linked Mobile: ${linkedMobile}`,
        `Name: ${applicantName}`,
        `Gender: ${gender}`,
        `Relation: ${relation}`,
        `Relation Name English: ${relationEnglish}`,
        `Relation Name Local: ${relationLocal}`,
        `Ward / House No: ${wardHouse || "-"}`,
        `Village / Area: ${villageArea}`,
        `Post: ${postOffice}`,
        `District: ${district}`,
        `State: ${stateName}`,
        `Pincode: ${pincode}`,
        `Service Option: ${serviceOption === "with_document" ? "With Document" : "Without Document"}`,
        `Document Type: ${serviceOption === "with_document" ? documentType : "Not Required"}`,
        `Note: OTP Aadhaar linked mobile par jayega.`,
      ].join("\n")

      const { error: requestError } = await supabase.from("service_requests").insert({
        user_id: user.id,
        service: SERVICE_NAME,
        service_name: SERVICE_NAME,
        category: SERVICE_CATEGORY,
        details,
        amount: serviceCharge,
        charge: serviceCharge,
        mobile: user.mobile,
        status: "Pending",
        user_file_name: uploadedFileName,
        user_file_url: fileUrl || null,
      })

      if (requestError) {
        await supabase.from("users").update({ balance: user.balance }).eq("id", user.id)
        throw requestError
      }

      alert(`Request submit ho gayi. ₹${serviceCharge} wallet se deduct ho gaya.`)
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
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <button
            onClick={goBack}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          <div className="text-right">
            <p className="text-xs font-bold uppercase text-slate-500">Aadhaar Services</p>
            <h1 className="text-lg font-extrabold text-slate-900">Aadhaar Address Relation Update</h1>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-5 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          <div className="flex gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
            <div>
              <p className="font-extrabold">Ye service OTP se hoti hai</p>
              <p className="mt-1">
                OTP aapke Aadhaar-linked mobile par jayega. Apply karne ke baad hamari team 24 ghante ke andar
                WhatsApp par OTP ke liye contact karegi. Sahi linked mobile number dalein.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-extrabold text-slate-900">Application Details</h2>
            <p className="mt-1 text-xs text-slate-500">Relation name aur address wahi bharein jo document me hai.</p>
          </div>

          <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-2 block text-xs font-bold uppercase text-slate-500">Service Option *</label>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setServiceOption("with_document")
                  }}
                  className={`rounded-2xl border p-4 text-left transition ${
                    serviceOption === "with_document"
                      ? "border-blue-500 bg-blue-50 ring-4 ring-blue-500/10"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <p className="text-sm font-extrabold text-slate-900">With Document</p>
                  <p className="mt-1 text-xs text-slate-500">Document upload required</p>
                  <p className="mt-2 text-lg font-extrabold text-blue-700">₹300</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setServiceOption("without_document")
                    setDocumentType("")
                    setDocumentFile(null)
                  }}
                  className={`rounded-2xl border p-4 text-left transition ${
                    serviceOption === "without_document"
                      ? "border-blue-500 bg-blue-50 ring-4 ring-blue-500/10"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <p className="text-sm font-extrabold text-slate-900">Without Document</p>
                  <p className="mt-1 text-xs text-slate-500">Document upload not required</p>
                  <p className="mt-2 text-lg font-extrabold text-blue-700">₹450</p>
                </button>
              </div>
            </div>

            <TextInput
              label="Aadhaar Number *"
              value={aadhaarNumber}
              onChange={(e) => setAadhaarNumber(e.target.value.replace(/\D/g, "").slice(0, 12))}
              placeholder="12-digit Aadhaar"
              inputMode="numeric"
            />

            <TextInput
              label="Aadhaar Linked Mobile *"
              value={linkedMobile}
              onChange={(e) => setLinkedMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
              placeholder="OTP isi par aayega"
              inputMode="numeric"
            />

            <TextInput
              label="Name *"
              value={applicantName}
              onChange={(e) => setApplicantName(e.target.value.toUpperCase())}
              placeholder="ENTER FULL NAME"
            />

            <SelectInput label="Gender *" value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </SelectInput>

            <SelectInput label="Relation *" value={relation} onChange={(e) => setRelation(e.target.value)}>
              <option value="">Select</option>
              {RELATIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </SelectInput>

            <TextInput
              label="Relation Name — English *"
              value={relationEnglish}
              onChange={(e) => setRelationEnglish(e.target.value.toUpperCase())}
              placeholder="E.G. RAM KUMAR"
            />

            <TextInput
              label="Relation Name — Local (हिंदी / स्थानीय) *"
              value={relationLocal}
              onChange={(e) => setRelationLocal(e.target.value)}
              placeholder="जैसे — राम कुमार"
            />

            <TextInput
              label="Ward / House No. (Optional)"
              value={wardHouse}
              onChange={(e) => setWardHouse(e.target.value.toUpperCase())}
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
              value={stateName}
              onChange={(e) => setStateName(e.target.value.toUpperCase())}
              placeholder="STATE"
            />

            <TextInput
              label="Pincode *"
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="6-digit pincode"
              inputMode="numeric"
            />

            {serviceOption === "with_document" && (
              <>
                <SelectInput label="Document Type *" value={documentType} onChange={(e) => setDocumentType(e.target.value)}>
                  <option value="">Select Document</option>
                  {DOCUMENT_TYPES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </SelectInput>

                <div className="md:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">Upload Document *</label>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.pdf"
                      onChange={(e) => setDocumentFile(e.target.files?.[0] ?? null)}
                      className="w-full text-sm text-slate-700"
                    />
                    <p className="mt-2 text-xs text-slate-500">Document clear ho aur 2MB se kam ho. JPG, PNG ya PDF allowed.</p>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="mx-5 mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
            ⚠️ Relation Name aur Address wahi bharein jo upload kiye document me hai — galat hone par reject hone pe refund
            NAHI milega. With Document par ₹300 aur Without Document par ₹450 deduct hoga.
          </div>

          <div className="border-t border-slate-100 bg-slate-50 p-5">
            <div className="mb-4 flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
              <span className="text-sm font-bold text-slate-700">Service Charge</span>
              <span className="text-lg font-extrabold text-blue-700">₹{serviceCharge}</span>
            </div>

            <button
              type="submit"
              disabled={submitting || loadingUser}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-500/25 transition hover:opacity-95 disabled:opacity-60"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {submitting ? "Submitting..." : `Apply Now — ₹${serviceCharge}`}
            </button>

            <p className="mt-3 text-center text-xs text-slate-500">
              Secure request • Amount wallet se deduct hoga
            </p>
          </div>
        </form>
      </div>
    </main>
  )
}

function TextInput({
  label,
  value,
  onChange,
  placeholder,
  inputMode,
}: {
  label: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  placeholder?: string
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"]
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">{label}</label>
      <input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        inputMode={inputMode}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm uppercase text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
      />
    </div>
  )
}

function SelectInput({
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
      <label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">{label}</label>
      <select
        value={value}
        onChange={onChange}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
      >
        {children}
      </select>
    </div>
  )
}
