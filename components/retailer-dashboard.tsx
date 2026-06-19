"use client"

import { useEffect, useState } from "react"
import { CheckCircle, Clock, Download, LayoutDashboard, MessageSquare, Receipt, Send, User, Wallet, X } from "lucide-react"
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

type ServiceRequestRow = {
  id: string
  user_id: string | null
  service: string | null
  category: string | null
  details: string | null
  amount: number | null
  status: string | null
  user_file_name: string | null
  user_file_url: string | null
  pdf_name: string | null
  pdf_url: string | null
  created_at: string | null
}

type DbService = {
  id: string
  name: string
  category: string
  rate: number
  active: boolean
}

type ComplaintRow = {
  id: string
  user_id: string | null
  subject: string | null
  message: string | null
  status: string | null
  created_at: string | null
}

const QUICK_AMOUNTS = [50, 100, 500, 1000, 2000, 3000]

const CATEGORY_IMAGES: Record<string, string> = {
  "Voter Services": "/images/voter-services.jpg",
  "Learning Exam": "/images/learning-exam.jpg",
  "MCD Services": "/images/mcd-birth.jpg",
  "PUC Services": "/images/puc-logo.jpg",
}

const NAV: NavItem[] = [
  { key: "services", label: "All Services", icon: LayoutDashboard },
  { key: "addbalance", label: "Add Balance", icon: Wallet },
  { key: "transactions", label: "Transaction Report", icon: Receipt },
  { key: "complaints", label: "Complaints", icon: MessageSquare },
  { key: "profile", label: "Profile", icon: User },
]

function QRModal({
  amount,
  onClose,
  onSubmit,
}: {
  amount: number
  onClose: () => void
  onSubmit: (utr: string) => Promise<boolean>
}) {
  const [utr, setUtr] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit() {
    const cleanUtr = utr.trim().toUpperCase()
    if (cleanUtr.length < 6) {
      alert("Sahi UTR/Transaction ID dalein")
      return
    }
    if (submitting || submitted) return

    setSubmitting(true)
    const ok = await onSubmit(cleanUtr)
    setSubmitting(false)

    if (ok) setSubmitted(true)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-gradient-to-r from-blue-700 to-sky-500 px-5 py-4 text-white">
          <div>
            <p className="text-xs font-semibold uppercase text-white/70">Payment</p>
            <h3 className="text-lg font-extrabold">₹{amount} Add Karein</h3>
          </div>
          <button onClick={onClose}>
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-5">
          {submitted ? (
            <div className="space-y-3 py-6 text-center">
              <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
              <p className="text-lg font-bold text-gray-800">Request Submit Ho Gayi!</p>
              <p className="text-sm text-gray-500">Admin verify karke approve karega.</p>
              <button onClick={onClose} className="mt-2 w-full rounded-xl bg-blue-600 py-3 font-bold text-white">
                Theek Hai
              </button>
            </div>
          ) : (
            <>
              <div className="mb-4 text-center">
                <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-5 py-1.5 text-lg font-bold text-blue-700">
                  ₹{amount}
                </span>
              </div>

              <div className="mb-4 flex flex-col items-center">
                <div className="overflow-hidden rounded-2xl border-4 border-blue-100 shadow-md">
                  <img src="/images/payment-qr.jpeg" alt="Payment QR" className="h-56 w-56 object-contain" />
                </div>
                <p className="mt-2 text-sm font-bold text-gray-700">Irshad Enterprises</p>
                <p className="text-xs text-gray-400">PhonePe • BHIM UPI</p>
              </div>

              <input
                value={utr}
                onChange={(e) => setUtr(e.target.value.toUpperCase())}
                placeholder="Transaction ID / UTR"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
              />

              <button
                onClick={handleSubmit}
                disabled={submitting || submitted}
                className="mt-4 w-full rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 py-3.5 font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Submitting..." : `Submit Wallet Request ₹${amount}`}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function ComplaintForm({
  onSubmit,
}: {
  onSubmit: (subject: string, message: string) => Promise<boolean>
}) {
  const [subject, setSubject] = useState("")
  const [message, setMessage] = useState("")
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit() {
    if (!subject.trim() || !message.trim()) {
      alert("Subject aur Message dono zaroori hai")
      return
    }

    setSubmitting(true)
    const ok = await onSubmit(subject.trim(), message.trim())
    setSubmitting(false)

    if (ok) {
      setSubject("")
      setMessage("")
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-4 py-3 font-bold text-slate-800">Nayi Complaint Darj Karein</div>

      <div className="space-y-3 p-4">
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject (e.g. Payment not received)"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
        />

        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Apni complaint yahan likhein..."
          rows={4}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
        />

        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-5 py-2.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send className="h-4 w-4" /> {submitting ? "Submit ho rahi hai..." : "Submit Complaint"}
        </button>
      </div>
    </div>
  )
}

function ComplaintsList({ items }: { items: ComplaintRow[] }) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
        Abhi koi complaint nahi hai.
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-4 py-3 font-bold text-slate-800">Meri Complaints</div>

      <div className="divide-y divide-slate-100">
        {items.map((c) => (
          <div key={c.id} className="p-4">
            <div className="mb-1 flex items-center justify-between gap-3">
              <p className="font-semibold text-slate-800">{c.subject}</p>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  c.status === "Resolved" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                }`}
              >
                {c.status || "Open"}
              </span>
            </div>
            <p className="text-sm text-slate-500">{c.message}</p>
            <p className="mt-1 text-xs text-slate-400">
              {c.created_at ? new Date(c.created_at).toLocaleString("en-IN") : ""}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

export function RetailerDashboard({
  userName,
  userMobile,
}: {
  userName?: string
  userMobile: string
}) {
  const [activePage, setActivePage] = useState("services")
  const [user, setUser] = useState<UserRow | null>(null)
  const [balance, setBalance] = useState(0)
  const [myRequests, setMyRequests] = useState<ServiceRequestRow[]>([])
  const [active, setActive] = useState<ActiveService | null>(null)
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null)
  const [myComplaints, setMyComplaints] = useState<ComplaintRow[]>([])

  const [dbServices, setDbServices] = useState<DbService[]>([])
  const [servicesLoading, setServicesLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  const [selectedAmount, setSelectedAmount] = useState(100)
  const [customAmount, setCustomAmount] = useState("100")
  const [showQR, setShowQR] = useState(false)

  async function loadData() {
    const { data: userData, error: userError } = await supabase
      .from("users")
      .select("id,retailer_id,name,email,mobile,balance,status,created_at")
      .eq("mobile", userMobile)
      .single()

    if (userError || !userData) {
      alert("User data nahi mila. Dobara login karein.")
      return
    }

    setUser(userData as UserRow)
    setBalance(Number(userData.balance ?? 0))

    const { data: reqData } = await supabase
      .from("service_requests")
      .select("*")
      .eq("user_id", userData.id)
      .order("created_at", { ascending: false })

    setMyRequests((reqData as ServiceRequestRow[]) ?? [])

    const { data: complaintData } = await supabase
      .from("complaints")
      .select("*")
      .eq("user_id", userData.id)
      .order("created_at", { ascending: false })

    setMyComplaints((complaintData as ComplaintRow[]) ?? [])
  }

  async function loadServices() {
    setServicesLoading(true)

    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("active", true)
      .order("category")

    if (error) {
      console.error(error)
      setDbServices([])
    } else {
      setDbServices((data as DbService[]) ?? [])
    }

    setServicesLoading(false)
  }

  useEffect(() => {
    loadData()
    loadServices()
  }, [])

  const filteredServices = dbServices.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.category.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const grouped = filteredServices.reduce<{ category: string; services: DbService[] }[]>((acc, svc) => {
    const existing = acc.find((g) => g.category === svc.category)
    if (existing) {
      existing.services.push(svc)
    } else {
      acc.push({ category: svc.category, services: [svc] })
    }
    return acc
  }, [])

  function handleAmountSelect(amt: number) {
    setSelectedAmount(amt)
    setCustomAmount(String(amt))
  }

  function handleCustomChange(val: string) {
    setCustomAmount(val)
    setSelectedAmount(parseInt(val) || 0)
  }

  function handleAddMoney() {
    const amt = parseInt(customAmount) || selectedAmount
    if (amt < 50 || amt > 3000) {
      alert("Amount ₹50 se ₹3000 ke beech hona chahiye")
      return
    }
    setSelectedAmount(amt)
    setShowQR(true)
  }

  async function handleWalletSubmit(utr: string): Promise<boolean> {
    if (!user) {
      alert("User data nahi mila")
      return false
    }

    const cleanUtr = utr.trim().toUpperCase()

    const { data: existing } = await supabase
      .from("wallet_requests")
      .select("id")
      .eq("user_id", user.id)
      .eq("utr", cleanUtr)
      .maybeSingle()

    if (existing) {
      alert("Ye UTR pehle se submit ho chuka hai. Duplicate request allowed nahi hai.")
      return false
    }

    const { error } = await supabase.from("wallet_requests").insert({
      user_id: user.id,
      amount: selectedAmount,
      utr: cleanUtr,
      method: "PhonePe UPI",
      status: "Pending",
    })

    if (error) {
      alert(error.message)
      return false
    }

    await loadData()
    return true
  }

  async function handleComplaintSubmit(subject: string, message: string): Promise<boolean> {
    if (!user) {
      alert("User data nahi mila")
      return false
    }

    const { error } = await supabase.from("complaints").insert({
      user_id: user.id,
      subject,
      message,
      status: "Open",
    })

    if (error) {
      alert(error.message)
      return false
    }

    await loadData()
    return true
  }

  async function handleSubmit(charge: number, payload: any) {
    if (!user) {
      alert("User data nahi mila. Dobara login karein.")
      return
    }

    if (user.status === "Blocked") {
      alert("Aapka account blocked hai. Admin se contact karein.")
      return
    }

    if (balance < charge) {
      alert(`Wallet balance kam hai. Service charge ₹${charge} hai. Pehle Add Balance karein.`)
      setActive(null)
      setActivePage("addbalance")
      return
    }

    const newBalance = Math.max(0, balance - charge)

    const { error: balanceError } = await supabase.from("users").update({ balance: newBalance }).eq("id", user.id)

    if (balanceError) {
      alert(balanceError.message)
      return
    }

    const { error: requestError } = await supabase.from("service_requests").insert({
      user_id: user.id,
      service: active?.service ?? "",
      category: active?.category ?? "",
      details: payload.details,
      amount: charge,
      status: "Pending",
      user_file_name: payload.userFileName ?? null,
      user_file_url: payload.userFileUrl ?? null,
    })

    if (requestError) {
      await supabase.from("users").update({ balance }).eq("id", user.id)
      alert(requestError.message)
      return
    }

    alert("Request submit ho gayi. Admin complete karega to download button dikhega.")
    setActive(null)
    setActivePage("transactions")
    await loadData()
  }

  const txCount = myRequests.filter((r) => r.status === "Completed").length
  const pendingCount = myRequests.filter((r) => r.status === "Pending").length
  const finalAmount = parseInt(customAmount) || selectedAmount

  function getServiceRate(serviceName: string): number {
    if (serviceName.includes("Bike (2 Wheeler)")) return 100
    if (serviceName.includes("Car (4 Wheeler)")) return 130
    if (serviceName.includes("Commercial / 3 Wheeler")) return 150
    const baseName = serviceName.split(" - ")[0]
    return dbServices.find((s) => s.name === baseName || s.name === serviceName)?.rate ?? 0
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
        <div>
          <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-xl bg-green-500 p-4 text-white">
              <div className="mb-1 text-xs opacity-90">Wallet Balance</div>
              <div className="text-2xl font-medium">₹{balance}</div>
            </div>
            <div className="rounded-xl bg-blue-500 p-4 text-white">
              <div className="mb-1 text-xs opacity-90">Total Services</div>
              <div className="text-2xl font-medium">{dbServices.length}</div>
            </div>
            <div className="rounded-xl bg-purple-500 p-4 text-white">
              <div className="mb-1 text-xs opacity-90">Transactions</div>
              <div className="text-2xl font-medium">{txCount}</div>
            </div>
            <div className="rounded-xl bg-orange-400 p-4 text-white">
              <div className="mb-1 text-xs opacity-90">Pending</div>
              <div className="text-2xl font-medium">{pendingCount}</div>
            </div>
          </div>

          {balance <= 0 && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
              Wallet balance ₹0 hai. Service request submit karne ke liye pehle Add Balance karein.
            </div>
          )}

          <div className="mb-4">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full max-w-xs rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm"
              placeholder="Search services..."
            />
          </div>

          {servicesLoading ? (
            <div className="py-10 text-center text-sm text-slate-500">Services load ho rahi hain...</div>
          ) : grouped.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              {searchQuery ? "Koi service match nahi mili." : "Admin ne abhi koi service add nahi ki hai."}
            </div>
          ) : (
            <div className="space-y-6">
              {grouped.map((group) => (
                <div key={group.category}>
                  <div className="mb-3 flex items-center gap-2 text-base font-extrabold text-white">
                    <span>{group.category === "PUC Services" ? "🚗" : group.category === "Voter Services" ? "🗳️" : "📌"}</span>
                    <span>{group.category} • {group.services.length}</span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {group.services.map((svc) => (
                      <div
                        key={svc.id}
                        className="overflow-hidden rounded-2xl border border-cyan-500/30 bg-[#2a1725] p-3 shadow-lg"
                      >
                        <div className="relative flex flex-col items-center rounded-xl p-2 text-center">
                          <button className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full border border-white/10 bg-[#13243a] text-xs text-white shadow">
                            ★
                          </button>

                          <div className="mb-3 grid h-24 w-24 place-items-center overflow-hidden rounded-3xl border border-cyan-500/30 bg-[#172b3f] p-3">
                            <img
                              src={CATEGORY_IMAGES[group.category] || "/images/voter-services.jpg"}
                              alt={svc.name}
                              className="h-full w-full object-contain"
                            />
                          </div>

                          <div className="mb-1 text-sm font-extrabold text-white">{svc.name}</div>
                          <div className="mb-4 text-sm font-extrabold text-cyan-400">₹{svc.rate}</div>

                          <div className="grid w-full grid-cols-2 gap-2">
                            <button
                              onClick={() => {
                                if (svc.category === "PUC Services") {
                                  setExpandedCategory(expandedCategory === svc.id ? null : svc.id)
                                } else {
                                  setActive({ service: svc.name, category: svc.category })
                                }
                              }}
                              className="rounded-lg bg-cyan-500 px-3 py-2 text-sm font-extrabold text-white hover:bg-cyan-400"
                            >
                              Apply
                            </button>

                            <button
                              onClick={() => setActivePage("transactions")}
                              className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm font-bold text-white hover:bg-white/15"
                            >
                              List
                            </button>
                          </div>
                        </div>

                        {expandedCategory === svc.id && svc.category === "PUC Services" && (
                          <div className="mt-3 space-y-2 rounded-xl border border-cyan-500/20 bg-[#0d1b2e] p-3">
                            <p className="text-xs font-bold text-slate-300">Select Vehicle Type</p>
                            {[
                              { label: "Bike (2 Wheeler)", price: 100 },
                              { label: "Car (4 Wheeler)", price: 130 },
                              { label: "Commercial / 3 Wheeler", price: 150 },
                            ].map((item) => (
                              <button
                                key={item.label}
                                onClick={() =>
                                  setActive({
                                    service: svc.name,
                                    category: svc.category,
                                    selectedVehicleType: item.label,
                                  })
                                }
                                className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-left text-sm hover:bg-white/10"
                              >
                                <span className="font-semibold text-white">{item.label}</span>
                                <span className="font-extrabold text-cyan-400">₹{item.price}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activePage === "addbalance" && (
        <div className="mx-auto max-w-md">
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="mb-1 text-xs text-slate-500">Current Balance</p>
              <p className="text-3xl font-extrabold text-slate-800">₹{balance}</p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {QUICK_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  onClick={() => handleAmountSelect(amt)}
                  className={`rounded-xl border py-2.5 text-sm font-bold ${
                    selectedAmount === amt ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  ₹{amt}
                </button>
              ))}
            </div>

            <input
              type="number"
              min={50}
              max={3000}
              value={customAmount}
              onChange={(e) => handleCustomChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
              placeholder="Amount dalein..."
            />

            <button
              onClick={handleAddMoney}
              className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 py-3.5 text-base font-bold text-white"
            >
              Add Money ₹{finalAmount >= 50 && finalAmount <= 3000 ? finalAmount : "---"}
            </button>
          </div>
        </div>
      )}

      {activePage === "transactions" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-4 py-3 font-bold text-slate-800">Meri Requests</div>

          {myRequests.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">Abhi koi request nahi hai.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Request ID</th>
                    <th className="px-4 py-3">Service</th>
                    <th className="px-4 py-3">Details</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Download</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {myRequests.map((r) => (
                    <tr key={r.id} className="text-slate-700">
                      <td className="px-4 py-3 font-mono text-xs">{r.id.slice(0, 8)}</td>
                      <td className="px-4 py-3 font-medium">{r.service}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">{r.details}</td>
                      <td className="px-4 py-3">₹{r.amount}</td>
                      <td className="px-4 py-3">{r.status}</td>
                      <td className="px-4 py-3 text-right">
                        {r.pdf_url ? (
                          <a
                            href={r.pdf_url}
                            download={r.pdf_name ?? "zor-print-document.pdf"}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-bold text-white"
                          >
                            <Download className="h-3.5 w-3.5" /> Download
                          </a>
                        ) : r.status === "Pending" ? (
                          <span className="inline-flex items-center gap-1 text-xs text-amber-600">
                            <Clock className="h-3.5 w-3.5" /> Admin processing...
                          </span>
                        ) : (
                          <span className="text-xs text-red-400">Rejected</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activePage === "complaints" && (
        <div className="space-y-5">
          <ComplaintForm onSubmit={handleComplaintSubmit} />
          <ComplaintsList items={myComplaints} />
        </div>
      )}

      {activePage === "profile" && user && (
        <div className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-slate-800">My Profile</h2>

          <div className="grid gap-4 md:grid-cols-2">
            <ProfileItem label="Retailer ID" value={user.retailer_id || "-"} />
            <ProfileItem label="Name" value={user.name || userName || "-"} />
            <ProfileItem label="Mobile" value={user.mobile || "-"} />
            <ProfileItem label="Email" value={user.email || "-"} />
            <ProfileItem label="Wallet Balance" value={`₹${balance}`} />
            <ProfileItem label="Status" value={user.status || "Active"} />
            <ProfileItem label="Join Date" value={user.created_at ? new Date(user.created_at).toLocaleDateString("en-IN") : "-"} />
            <ProfileItem label="Total Requests" value={`${myRequests.length}`} />
          </div>
        </div>
      )}

      <ServiceModal
        active={active}
        onClose={() => setActive(null)}
        onSubmit={handleSubmit}
        serviceRate={active ? getServiceRate(active.service) : undefined}
        walletBalance={balance}
      />

      {showQR && <QRModal amount={selectedAmount} onClose={() => setShowQR(false)} onSubmit={handleWalletSubmit} />}
    </DashboardShell>
  )
}

function ProfileItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
      <p className="mb-1 text-xs font-semibold uppercase text-slate-500">{label}</p>
      <p className="font-bold text-slate-800">{value}</p>
    </div>
  )
}
