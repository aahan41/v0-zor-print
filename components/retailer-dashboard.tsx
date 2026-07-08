"use client"

import { useEffect, useState } from "react"
import { LayoutDashboard, Wallet, Receipt, MessageSquare, User } from "lucide-react"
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
  "Suspend EID To Aadhaar Service": "/images/aadhaar-logo.jpg",
}

const NAV: NavItem[] = [
  { key: "services", label: "All Services", icon: LayoutDashboard },
  { key: "addbalance", label: "Add Balance", icon: Wallet },
  { key: "transactions", label: "Transaction Report", icon: Receipt },
  { key: "complaints", label: "Complaints", icon: MessageSquare },
  { key: "profile", label: "Profile", icon: User },
]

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

  async function loadServices() {
    setServicesLoading(true)

    const { data, error } = await supabase
      .from("services")
      .select("id,name,category,rate,active")
      .eq("active", true)
      .order("id", { ascending: true })

    if (error) {
      console.error("Services load error:", error.message)
      setDbServices([])
      setServicesLoading(false)
      return
    }

    const finalServices = ((data as DbService[]) ?? []).map((s) => ({
      ...s,
      rate: Number(s.rate ?? 0),
    }))

    setDbServices(finalServices)
    setServicesLoading(false)
  }

  useEffect(() => {
    loadData()
    loadServices()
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

    const service = dbServices.find((s) => s.name === active.service)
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
              {dbServices.map((svc) => (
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
                      onClick={() => setActive({ service: svc.name, category: svc.category })}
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
