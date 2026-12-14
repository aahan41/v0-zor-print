"use client"

import { useEffect, useState } from "react"
import { LayoutDashboard, Wallet, Receipt, MessageSquare, User, ArrowLeft, FileText, MapPin, Download, Sprout, Rocket, BadgeIndianRupee } from "lucide-react"
import { DashboardShell, type NavItem } from "@/components/dashboard-shell"
import { ServiceModal, type ActiveService } from "@/components/service-modal"
import { supabase } from "@/lib/supabase"

type UserRow = {
  id: string
  retailer_id: string | null
  name: string | null
  email?: string | null
  mobile: string | null
  balance: number | null
  status: string | null
  created_at?: string | null
}

type DbService = {
  id: string
  name: string
  category: string
  rate: number
  active: boolean
  charge?: number | null
  status?: string | null
}

const SERVICE_IMAGES: Record<string, string> = {
  "Aadhaar To PAN Find": "/images/Aadhaar To PAN Find.jpg",
  "Aadhaar Address Relation Update": "/images/aadhaar-logo.jpg",
  "Learning Licence PDF": "/images/Learning Licence PDF.jpg",
  "LL Exam Pass": "/images/learning-exam.jpg",
  "Delhi MCD": "/images/mcd-birth.jpg",
  "PUC Certificate": "/images/puc-logo.jpg",
  "Voter PDF Original": "/images/voter-logo.jpg",
  "Voter Mobile OTP Service": "/images/voter-services.jpg",
  "Aadhaar Number To PDF": "/images/aadhaar-logo.jpg",
  "EID To Aadhaar Service": "/images/aadhaar-logo.jpg",
  "Generate EID To Aadhaar Number": "/images/aadhaar-logo.jpg",
  "Generate EID To Aadhaar PDF": "/images/aadhaar-logo.jpg",
  "Suspend EID To Aadhaar Service": "/images/aadhaar-logo.jpg",
  "Farmer Services": "/images/farmer-services.jpg",
  "Agri Farmer PDF": "/images/farmer-services.jpg",
}

const NAV: NavItem[] = [
  { key: "services", label: "All Services", icon: LayoutDashboard },
  { key: "addbalance", label: "Add Balance", icon: Wallet },
  { key: "transactions", label: "Transaction Report", icon: Receipt },
  { key: "complaints", label: "Complaints", icon: MessageSquare },
  { key: "profile", label: "Profile", icon: User },
]

// Ye dono sirf rate ke liye hain (form ke andar use hote hain), inka alag card nahi dikhta
const WITHOUT_DOC_SERVICE = "Aadhaar Address Update Without Document"
const RATE_ONLY_SERVICES = ["UP Birth Original 19+", WITHOUT_DOC_SERVICE]

export function RetailerDashboard({ userName, userMobile }: { userName?: string; userMobile: string }) {
  const [activePage, setActivePage] = useState("services")
  const [user, setUser] = useState<UserRow | null>(null)
  const [balance, setBalance] = useState(0)
  const [active, setActive] = useState<ActiveService | null>(null)
  const [dbServices, setDbServices] = useState<DbService[]>([])
  const [servicesLoading, setServicesLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [amount, setAmount] = useState("")
  const [utr, setUtr] = useState("")
  const [method, setMethod] = useState("UPI")
  const [complaint, setComplaint] = useState("")
  const [farmerAadhaar, setFarmerAadhaar] = useState("")
  const [farmerState, setFarmerState] = useState("")

  const [requests, setRequests] = useState<any[]>([])
  const [walletRequests, setWalletRequests] = useState<any[]>([])
  const [complaints, setComplaints] = useState<any[]>([])


  const totalServices = requests.length
  const pendingServices = requests.filter((r) => (r.status ?? "").toLowerCase() === "pending").length
  const completedServices = requests.filter((r) => (r.status ?? "").toLowerCase() === "completed").length
  const rejectedServices = requests.filter((r) => (r.status ?? "").toLowerCase() === "rejected").length
  const totalBalanceUsed = requests
    .filter((r) => (r.status ?? "").toLowerCase() !== "rejected")
    .reduce((sum, r) => sum + Number(r.charge ?? r.amount ?? 0), 0)

  async function loadData() {
    const { data: userData, error } = await supabase.from("users").select("*").eq("mobile", userMobile).maybeSingle()

    if (error) {
      console.error("User load error:", error.message)
      alert("User load error: " + error.message)
      return
    }

    if (userData) {
      setUser(userData)
      setBalance(Number(userData.balance ?? 0))
      await loadReports(userData)
    }
  }

  async function loadReports(currentUser: UserRow) {
    const { data: sr, error: srError } = await supabase
      .from("service_requests")
      .select("*")
      .order("created_at", { ascending: false })

    if (srError) console.error("Service report load error:", srError.message)

    // Old + new records dono support: user_id / mobile / user_mobile / retailer_mobile
    const myServiceRequests = (sr ?? []).filter((r: any) => {
      return (
        r.user_id === currentUser.id ||
        r.mobile === currentUser.mobile ||
        r.user_mobile === currentUser.mobile ||
        r.retailer_mobile === currentUser.mobile
      )
    })

    const { data: wr, error: wrError } = await supabase
      .from("wallet_requests")
      .select("*")
      .order("created_at", { ascending: false })

    if (wrError) console.error("Wallet report load error:", wrError.message)

    const myWalletRequests = (wr ?? []).filter((r: any) => {
      return r.user_id === currentUser.id || r.mobile === currentUser.mobile || r.user_mobile === currentUser.mobile
    })

    const { data: cp, error: cpError } = await supabase
      .from("complaints")
      .select("*")
      .order("created_at", { ascending: false })

    if (cpError) console.error("Complaint load error:", cpError.message)

    const myComplaints = (cp ?? []).filter((r: any) => {
      return r.user_id === currentUser.id || r.mobile === currentUser.mobile || r.user_mobile === currentUser.mobile
    })

    setRequests(myServiceRequests)
    setWalletRequests(myWalletRequests)
    setComplaints(myComplaints)
  }

  async function loadServices(silent = false) {
    if (!silent) setServicesLoading(true)

    const { data, error } = await supabase
      .from("services")
      .select("*")
      .order("created_at", { ascending: true })

    if (error) {
      console.error("Services load error:", error.message)
      if (!silent) setDbServices([])
      setServicesLoading(false)
      return
    }

    const normalizedServices = ((data as any[]) ?? [])
      .filter((service) => {
        const status = String(service.status ?? "").toLowerCase()
        return service.active === true || status === "active"
      })
      .map((service) => ({
        id: String(service.id),
        name: String(service.name ?? ""),
        category: String(service.category ?? ""),
        rate: Number(service.rate ?? service.charge ?? 0),
        active: service.active === true || String(service.status ?? "").toLowerCase() === "active",
        charge: service.charge,
        status: service.status,
      }))
      .filter((service) => service.name)

    // Database me same service galti se do baar ho to card ek hi baar dikhega.
    const uniqueServices = Array.from(
      new Map(normalizedServices.map((service) => [service.name.trim().toLowerCase(), service])).values(),
    )

    setDbServices(uniqueServices)
    setServicesLoading(false)
  }

  useEffect(() => {
    loadData()
    loadServices()

    // Admin ke naye rate / nayi service bina page refresh ke aa jayein
    const refresh = () => loadServices(true)
    const timer = setInterval(refresh, 15000)
    window.addEventListener("focus", refresh)

    return () => {
      clearInterval(timer)
      window.removeEventListener("focus", refresh)
    }
  }, [])

  async function submitWalletRequest() {
    if (!user) return alert("User data load nahi hua. Page refresh karo.")

    const finalAmount = Number(amount)

    if (!finalAmount || finalAmount < 50) return alert("Minimum ₹50 add karo.")
    if (!utr.trim()) return alert("UTR / Transaction ID डालो.")

    setSubmitting(true)

    const { error } = await supabase.from("wallet_requests").insert({
      user_id: user.id,
      user_name: user.name,
      mobile: user.mobile,
      amount: finalAmount,
      utr: utr.trim(),
      method,
      status: "Pending",
    })

    setSubmitting(false)

    if (error) return alert(error.message)

    alert("Balance request submit ho gayi. Admin approve karega.")
    setAmount("")
    setUtr("")
    await loadData()
  }

  async function submitComplaint() {
    if (!user) return alert("User data load nahi hua. Page refresh karo.")
    if (!complaint.trim()) return alert("Complaint लिखो.")

    setSubmitting(true)

    const { error } = await supabase.from("complaints").insert({
      user_id: user.id,
      user_name: user.name,
      mobile: user.mobile,
      message: complaint.trim(),
      status: "Open",
    })

    setSubmitting(false)

    if (error) return alert(error.message)

    alert("Complaint submit ho gayi.")
    setComplaint("")
    await loadData()
  }

  async function handleSubmit(charge: number, payload: any) {
    if (submitting) return false

    if (!user || !active) {
      alert("User data load nahi hua. Page refresh karo.")
      return false
    }

    const withoutDoc =
      active.service === "Aadhaar Address Relation Update" &&
      String(payload?.details ?? "").includes("Address Update Type: Without Document")
    const rateName = withoutDoc ? WITHOUT_DOC_SERVICE : active.service
    const service = dbServices.find((s) => s.name === rateName)
    const finalCharge = Number(service?.rate ?? charge ?? 0)
    const currentBalance = Number(balance ?? 0)

    if (finalCharge <= 0) {
      alert("Service rate load nahi hua. Dobara try karo.")
      return false
    }

    if (currentBalance < finalCharge) {
      alert(`Insufficient Balance! Wallet me ₹${currentBalance} hai, service charge ₹${finalCharge} hai.`)
      return false
    }

    setSubmitting(true)

    const { data: createdRequestId, error } = await supabase.rpc("create_service_request", {
      p_user_id: user.id,
      p_service: active.service,
      p_charge: finalCharge,
      p_details: payload?.details ?? "",
    })

    if (error) {
      setSubmitting(false)
      alert(error.message || "Request submit nahi hui.")
      return false
    }

    if (payload?.userFileUrl && createdRequestId) {
      const { error: fileUpdateError } = await supabase
        .from("service_requests")
        .update({
          user_file_name: payload.userFileName ?? "uploaded-file",
          user_file_url: payload.userFileUrl,
        })
        .eq("id", createdRequestId)

      if (fileUpdateError) {
        console.error("User file URL save error:", fileUpdateError.message)
      }
    }

    setSubmitting(false)

    await loadData()
    setActive(null)
    return true
  }


  const farmerService = dbServices.find((service) => {
    const serviceName = service.name.toLowerCase()
    return serviceName.includes("farmer") || serviceName.includes("agri")
  })

  const farmerFee = Number(farmerService?.rate ?? 50)

  async function submitFarmerService() {
    if (submitting) return
    if (!user) return alert("User data load nahi hua. Page refresh karo.")

    const aadhaar = farmerAadhaar.replace(/\D/g, "")

    if (aadhaar.length !== 12) {
      return alert("Valid 12 digit Aadhaar Number dalo.")
    }

    if (!farmerState) {
      return alert("State select karo.")
    }

    if (!farmerService) {
      return alert("Farmer Services database me active nahi mili.")
    }

    if (farmerFee <= 0) {
      return alert("Farmer service rate load nahi hua.")
    }

    if (balance < farmerFee) {
      return alert(`Insufficient Balance! Wallet me ₹${balance} hai, service charge ₹${farmerFee} hai.`)
    }

    setSubmitting(true)

    const { error } = await supabase.rpc("create_service_request", {
      p_user_id: user.id,
      p_service: farmerService.name,
      p_charge: farmerFee,
      p_details: `Aadhaar Number: ${aadhaar}\nState: ${farmerState}`,
    })

    setSubmitting(false)

    if (error) {
      alert(error.message || "Farmer Service request submit nahi hui.")
      return
    }

    setFarmerAadhaar("")
    setFarmerState("")
    await loadData()
    alert("Farmer Service request successfully submit ho gayi.")
  }

  return (
    <DashboardShell
      brandLabel="Zor Print"
      roleLabel="Retailer Panel"
      userName={userName ?? "Retailer"}
      nav={NAV}
      active={activePage}
      onNavigate={setActivePage}
      balance={balance}
    >
      {activePage === "services" && (
        <>

          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <DashboardStatCard
              label="Total Services"
              value={totalServices}
              sub="Applied requests"
              className="border-blue-200 bg-blue-50 text-blue-700"
            />
            <DashboardStatCard
              label="Pending"
              value={pendingServices}
              sub="Waiting admin"
              className="border-yellow-200 bg-yellow-50 text-yellow-700"
            />
            <DashboardStatCard
              label="Completed"
              value={completedServices}
              sub="Ready / delivered"
              className="border-green-200 bg-green-50 text-green-700"
            />
            <DashboardStatCard
              label="Rejected"
              value={rejectedServices}
              sub="Refunded / cancelled"
              className="border-red-200 bg-red-50 text-red-700"
            />
            <DashboardStatCard
              label="Balance Used"
              value={`₹${totalBalanceUsed.toLocaleString("en-IN")}`}
              sub="Pending + completed"
              className="border-emerald-200 bg-emerald-50 text-emerald-700"
            />
          </div>
          {servicesLoading ? (
            <div className="rounded-2xl border border-orange-200 bg-white p-6 text-center font-semibold text-orange-600 shadow-sm">
              Services load ho rahi hain...
            </div>
          ) : dbServices.length === 0 ? (
            <div className="rounded-2xl border border-red-200 bg-white p-6 text-center font-semibold text-red-600 shadow-sm">
              Koi active service nahi mili. Admin se service active karo.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {dbServices.filter((s) => !RATE_ONLY_SERVICES.includes(s.name)).map((svc) => (
                <div
                  key={svc.id}
                  className="overflow-hidden rounded-3xl border border-orange-200 bg-white text-center shadow-md transition hover:-translate-y-1 hover:border-orange-400 hover:shadow-lg"
                >
                  <div className="flex flex-col items-center p-5">
                    <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl border border-orange-100 bg-white p-2 shadow-sm">
                      <img
                        src={SERVICE_IMAGES[svc.name] || "/images/aadhaar-logo.jpg"}
                        alt={svc.name}
                        className="h-full w-full object-contain"
                      />
                    </div>

                    <h3 className="h-10 overflow-hidden text-sm font-extrabold text-gray-900">{svc.name}</h3>

                    <p className="mb-4 mt-2 text-lg font-extrabold text-green-600">₹{svc.rate}</p>

                    <button
                      onClick={() => {
                        const serviceName = svc.name.toLowerCase()

                        if (serviceName.includes("farmer") || serviceName.includes("agri")) {
                          setActivePage("farmer-service")
                          return
                        }

                        // In dono ka alag form page hai, popup nahi
                        if (svc.name === "UP Birth Original All State") {
                          window.location.href = "/dashboard/certificates"
                          return
                        }
                        if (svc.name === "LMS Certificate") {
                          window.location.href = "/dashboard/lms-certificate"
                          return
                        }
                        if (svc.name === "Generate EID To Aadhaar PDF") {
                          window.location.href = "/dashboard/eid-to-aadhaar-pdf"
                          return
                        }

                        setActive({ service: svc.name, category: svc.category })
                      }}
                      disabled={submitting}
                      className="w-full rounded-xl bg-blue-600 py-3 text-sm font-extrabold text-white transition hover:bg-blue-700 disabled:opacity-60"
                    >
                      Apply
                    </button>
                  </div>
                  <div className="h-1 w-full bg-green-500" />
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {activePage === "farmer-service" && (
        <section className="space-y-5">
          <div className="overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-2xl shadow-orange-200/40">
            <div className="bg-gradient-to-r from-orange-600 via-orange-500 to-orange-400 px-6 py-5 text-white">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/40 bg-white p-2 shadow-lg">
                    <img
                      src="/images/farmer-services.jpg"
                      alt="Farmer Services"
                      className="h-full w-full rounded-xl object-contain"
                    />
                  </div>

                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-white/85">
                      Farmer Services
                    </p>
                    <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
                      Farmer Services
                    </h2>
                    <p className="mt-1 text-sm font-semibold text-white/90">
                      All-State AgriStack Farmer Card / Farmer PDF Service
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-white/15 px-3 py-1.5 text-xs font-bold backdrop-blur-sm">
                        <Rocket className="h-3.5 w-3.5" />
                        Instant Request
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-white/15 px-3 py-1.5 text-xs font-bold backdrop-blur-sm">
                        <MapPin className="h-3.5 w-3.5" />
                        All India States
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-white/15 px-3 py-1.5 text-xs font-bold backdrop-blur-sm">
                        <Download className="h-3.5 w-3.5" />
                        Direct Download
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActivePage("reports")}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/35 bg-white/15 px-5 py-3 text-sm font-bold text-white shadow-sm backdrop-blur-sm transition hover:bg-white/25"
                >
                  <FileText className="h-4 w-4" />
                  My Records
                </button>
              </div>

              <button
                type="button"
                onClick={() => setActivePage("services")}
                className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-white/95 transition hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Services
              </button>
            </div>

            <div className="space-y-5 bg-white p-5 sm:p-6">
              <div className="flex flex-col gap-3 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                    <BadgeIndianRupee className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-orange-600">
                      Wallet Balance
                    </p>
                    <p className="text-lg font-extrabold text-slate-900">₹{balance}</p>
                  </div>
                </div>

                <span className="inline-flex items-center justify-center rounded-full bg-green-600 px-4 py-2 text-sm font-extrabold text-white shadow-sm">
                  Fee: ₹{farmerFee}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase text-orange-600">
                    Aadhaar Number *
                  </label>
                  <input
                    type="tel"
                    value={farmerAadhaar}
                    onChange={(e) =>
                      setFarmerAadhaar(e.target.value.replace(/\D/g, "").slice(0, 12))
                    }
                    placeholder="Enter 12 digit Aadhaar"
                    className="w-full rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                  />
                  <p className="mt-1.5 text-xs text-slate-500">
                    Sirf 12 digit Aadhaar number dalo, spaces ya dashes nahi.
                  </p>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase text-orange-600">
                    State / राज्य *
                  </label>
                  <select
                    value={farmerState}
                    onChange={(e) => setFarmerState(e.target.value)}
                    className="w-full rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                  >
                    <option value="">— Select State —</option>
                    <option value="Andaman and Nicobar Islands">Andaman and Nicobar Islands</option>
                    <option value="Andhra Pradesh">Andhra Pradesh</option>
                    <option value="Arunachal Pradesh">Arunachal Pradesh</option>
                    <option value="Assam">Assam</option>
                    <option value="Bihar">Bihar</option>
                    <option value="Chandigarh">Chandigarh</option>
                    <option value="Chhattisgarh">Chhattisgarh</option>
                    <option value="Dadra and Nagar Haveli and Daman and Diu">
                      Dadra and Nagar Haveli and Daman and Diu
                    </option>
                    <option value="Delhi">Delhi</option>
                    <option value="Goa">Goa</option>
                    <option value="Gujarat">Gujarat</option>
                    <option value="Haryana">Haryana</option>
                    <option value="Himachal Pradesh">Himachal Pradesh</option>
                    <option value="Jammu and Kashmir">Jammu and Kashmir</option>
                    <option value="Jharkhand">Jharkhand</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Kerala">Kerala</option>
                    <option value="Ladakh">Ladakh</option>
                    <option value="Lakshadweep">Lakshadweep</option>
                    <option value="Madhya Pradesh">Madhya Pradesh</option>
                    <option value="Maharashtra">Maharashtra</option>
                    <option value="Manipur">Manipur</option>
                    <option value="Meghalaya">Meghalaya</option>
                    <option value="Mizoram">Mizoram</option>
                    <option value="Nagaland">Nagaland</option>
                    <option value="Odisha">Odisha</option>
                    <option value="Puducherry">Puducherry</option>
                    <option value="Punjab">Punjab</option>
                    <option value="Rajasthan">Rajasthan</option>
                    <option value="Sikkim">Sikkim</option>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Telangana">Telangana</option>
                    <option value="Tripura">Tripura</option>
                    <option value="Uttar Pradesh">Uttar Pradesh</option>
                    <option value="Uttarakhand">Uttarakhand</option>
                    <option value="West Bengal">West Bengal</option>
                  </select>
                  <p className="mt-1.5 text-xs text-slate-500">
                    Aadhaar registered state select karo.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={submitFarmerService}
                disabled={submitting || !farmerService}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Rocket className="h-4 w-4" />
                {submitting
                  ? "Request Submit Ho Rahi Hai..."
                  : `Generate Farmer PDF — Pay ₹${farmerFee}`}
              </button>

              <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-xs leading-5 text-orange-800">
                <span className="font-extrabold">Process:</span> Aadhaar aur State select karke
                submit karo. Request admin panel me jayegi aur wallet se ₹{farmerFee} deduct
                hoga. Admin PDF upload karke complete karega. PDF Transaction Report ke
                Download section me mil jayegi. Rejected request par refund existing portal
                rules ke hisab se hoga.
              </div>
            </div>
          </div>
        </section>
      )}

      {activePage === "addbalance" && (
        <div className="mx-auto max-w-5xl rounded-3xl border border-orange-200 bg-white p-6 shadow-md sm:p-8">
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <h2 className="mb-6 text-3xl font-extrabold text-gray-900">Add Wallet Balance</h2>

              <div className="mb-6 rounded-2xl border border-orange-200 bg-orange-50 p-4">
                <p className="text-lg font-bold text-orange-600">Current Wallet Balance</p>
                <p className="mt-2 text-3xl font-extrabold text-gray-900">₹{balance}</p>
              </div>

              <label className="mb-2 block text-sm font-bold text-gray-700">Amount</label>
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                type="number"
                placeholder="Enter Amount"
                className="mb-5 w-full rounded-xl border border-orange-200 bg-white p-4 text-gray-900 outline-none placeholder:text-gray-400 focus:border-blue-500"
              />

              <label className="mb-2 block text-sm font-bold text-gray-700">Payment Method</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="mb-5 w-full rounded-xl border border-orange-200 bg-white p-4 text-gray-900 outline-none focus:border-blue-500"
              >
                <option>UPI</option>
                <option>PhonePe</option>
                <option>Google Pay</option>
                <option>Paytm</option>
                <option>Bank Transfer</option>
              </select>

              <label className="mb-2 block text-sm font-bold text-gray-700">UTR / Transaction ID</label>
              <input
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                placeholder="Enter UTR Number"
                className="mb-6 w-full rounded-xl border border-orange-200 bg-white p-4 text-gray-900 outline-none placeholder:text-gray-400 focus:border-blue-500"
              />

              <button
                onClick={submitWalletRequest}
                disabled={submitting}
                className="w-full rounded-xl bg-blue-600 py-4 text-lg font-extrabold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                Submit Balance Request
              </button>
            </div>

            <div className="rounded-3xl border border-orange-200 bg-orange-50/40 p-6 sm:p-8">
              <h3 className="mb-6 text-center text-2xl font-extrabold text-gray-900">Scan & Pay</h3>

              <img
                src="/images/payment-qr.jpeg"
                alt="Payment QR"
                className="mx-auto w-72 rounded-2xl bg-white p-4 shadow-md border border-orange-100"
              />

              <div className="mt-6 rounded-2xl bg-white border border-orange-200 p-5">
                <p className="text-center text-lg font-bold text-blue-600">Scan this QR using any UPI App</p>
                <p className="mt-3 text-center text-sm text-gray-600">
                  PhonePe • Google Pay • Paytm • BHIM • Any Banking App
                </p>
                <p className="mt-5 text-center text-sm font-semibold text-orange-600">
                  Payment ke baad UTR Number zarur enter karein.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activePage === "transactions" && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-orange-200 bg-white p-5 shadow-md">
            <h2 className="mb-4 text-xl font-extrabold text-gray-900">Service Requests</h2>

            {requests.length === 0 ? (
              <p className="text-sm font-semibold text-gray-600">Abhi koi service request nahi hai.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-700">
                  <thead className="bg-orange-50 text-orange-700">
                    <tr>
                      <th className="p-3">Service</th>
                      <th className="p-3">Charge</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Result</th>
                      <th className="p-3">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((r) => (
                      <tr key={r.id} className="border-b border-orange-100">
                        <td className="p-3 font-bold text-gray-900">{r.service_name ?? r.service ?? "-"}</td>
                        <td className="p-3">₹{Number(r.charge ?? r.amount ?? 0)}</td>
                        <td className="p-3 font-bold text-blue-600">{r.status ?? "Pending"}</td>
                        <td className="p-3">
                          {r.pdf_url || r.result_url ? (
                            <a href={r.pdf_url ?? r.result_url} target="_blank" rel="noreferrer" className="font-bold text-green-600 underline">
                              Download
                            </a>
                          ) : (
                            "-"
                          )}
                        </td>
                        <td className="p-3">{r.created_at ? new Date(r.created_at).toLocaleString() : "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-orange-200 bg-white p-5 shadow-md">
            <h2 className="mb-4 text-xl font-extrabold text-gray-900">Wallet Requests</h2>

            {walletRequests.length === 0 ? (
              <p className="text-sm font-semibold text-gray-600">Abhi koi wallet request nahi hai.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-700">
                  <thead className="bg-orange-50 text-orange-700">
                    <tr>
                      <th className="p-3">Amount</th>
                      <th className="p-3">Method</th>
                      <th className="p-3">UTR</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {walletRequests.map((r) => (
                      <tr key={r.id} className="border-b border-orange-100">
                        <td className="p-3 font-bold text-gray-900">₹{r.amount}</td>
                        <td className="p-3">{r.method}</td>
                        <td className="p-3">{r.utr}</td>
                        <td className="p-3 font-bold text-blue-600">{r.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {activePage === "complaints" && (
        <div className="space-y-6">
          <div className="max-w-xl rounded-3xl border border-orange-200 bg-white p-6 shadow-md">
            <h2 className="mb-4 text-xl font-extrabold text-gray-900">Submit Complaint</h2>

            <textarea
              value={complaint}
              onChange={(e) => setComplaint(e.target.value)}
              placeholder="Apni complaint likho..."
              className="mb-4 min-h-32 w-full rounded-xl border border-orange-200 bg-white p-4 text-gray-900 outline-none placeholder:text-gray-400 focus:border-blue-500"
            />

            <button
              onClick={submitComplaint}
              disabled={submitting}
              className="w-full rounded-xl bg-blue-600 py-4 font-extrabold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              Submit Complaint
            </button>
          </div>

          <div className="rounded-3xl border border-orange-200 bg-white p-5 shadow-md">
            <h2 className="mb-4 text-xl font-extrabold text-gray-900">My Complaints</h2>

            {complaints.length === 0 ? (
              <p className="text-sm font-semibold text-gray-600">Abhi koi complaint nahi hai.</p>
            ) : (
              <div className="space-y-3">
                {complaints.map((c) => (
                  <div key={c.id} className="rounded-xl border border-orange-200 bg-orange-50/40 p-4">
                    <p className="font-semibold text-gray-900">{c.message}</p>
                    <p className="mt-2 text-sm font-bold text-blue-600">Status: {c.status}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activePage === "profile" && (
        <div className="max-w-xl rounded-3xl border border-orange-200 bg-white p-6 shadow-md">
          <h2 className="mb-5 text-xl font-extrabold text-gray-900">Profile</h2>

          <div className="space-y-3 text-sm text-gray-700">
            <p>
              <b className="text-blue-600">Name:</b> {user?.name ?? userName ?? "Retailer"}
            </p>
            <p>
              <b className="text-blue-600">Mobile:</b> {user?.mobile ?? userMobile}
            </p>
            <p>
              <b className="text-blue-600">Retailer ID:</b> {user?.retailer_id ?? "-"}
            </p>
            <p>
              <b className="text-blue-600">Status:</b> {user?.status ?? "Active"}
            </p>
            <p>
              <b className="text-blue-600">Wallet Balance:</b> ₹{balance}
            </p>
          </div>
        </div>
      )}

      <ServiceModal
        active={active}
        onClose={() => setActive(null)}
        onSubmit={handleSubmit}
        serviceRate={active ? Number(dbServices.find((s) => s.name === active.service)?.rate ?? 0) : 0}
        withoutDocRate={Number(dbServices.find((s) => s.name === WITHOUT_DOC_SERVICE)?.rate ?? 0)}
        walletBalance={balance}
      />
    </DashboardShell>
  )
}


function DashboardStatCard({
  label,
  value,
  sub,
  className,
}: {
  label: string
  value: number | string
  sub: string
  className: string
}) {
  return (
    <div className={`rounded-2xl border p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${className}`}>
      <p className="text-sm font-extrabold text-gray-700">{label}</p>
      <p className="mt-2 text-3xl font-black">{value}</p>
      <p className="mt-1 text-xs font-semibold text-gray-500">{sub}</p>
    </div>
  )
}
