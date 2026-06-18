"use client"
import { useState, useEffect } from "react"
import { LayoutDashboard, Receipt, Download, Clock, Wallet, X, CheckCircle } from "lucide-react"
import { readStore, updateStore, makeId, today, subscribeStore, CURRENT_USER } from "@/lib/local-store"
import { ServiceModal, type ActiveService } from "@/components/service-modal"
import { DashboardShell, type NavItem } from "@/components/dashboard-shell"
import type { ServiceRequest } from "@/lib/local-store"

const SERVICES = [
  { id: "voter-pdf", category: "Voter Services", name: "Voter PDF Original", icon: "🗳️" },
  { id: "voter-link", category: "Voter Services", name: "Voter Mobile Link", icon: "🗳️" },
  { id: "ll-pdf", category: "Learning Exam", name: "Learning Licence PDF", icon: "📚" },
  { id: "ll-exam", category: "Learning Exam", name: "LL Exam Pass", icon: "📚" },
]

const CATEGORIES = ["Voter Services", "Learning Exam"]

const QUICK_AMOUNTS = [50, 100, 500, 1000, 2000, 3000]

const NAV: NavItem[] = [
  { key: "services", label: "All Services", icon: LayoutDashboard },
  { key: "addbalance", label: "Add Balance", icon: Wallet },
  { key: "transactions", label: "Transaction Report", icon: Receipt },
]

// QR Modal
function QRModal({
  amount,
  onClose,
  onSubmit,
}: {
  amount: number
  onClose: () => void
  onSubmit: (utr: string) => void
}) {
  const [utr, setUtr] = useState("")
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit() {
    if (utr.trim().length < 6) {
      alert("Sahi UTR/Transaction ID dalein (kam se kam 6 characters)")
      return
    }
    onSubmit(utr.trim())
    setSubmitted(true)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="w-full max-w-sm rounded-2xl bg-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between bg-gradient-to-r from-blue-700 to-sky-500 px-5 py-4 text-white">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white/70">Payment</p>
            <h3 className="text-lg font-extrabold">₹{amount} Add Karein</h3>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-5">
          {submitted ? (
            <div className="text-center py-6 space-y-3">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
              <p className="font-bold text-gray-800 text-lg">Request Submit Ho Gayi!</p>
              <p className="text-sm text-gray-500">Admin approve karega — phir balance add hoga</p>
              <p className="text-xs text-gray-400">UTR: {utr}</p>
              <button
                onClick={onClose}
                className="mt-2 w-full rounded-xl bg-blue-600 py-3 font-bold text-white hover:bg-blue-700 transition"
              >
                Theek Hai
              </button>
            </div>
          ) : (
            <>
              {/* Amount badge */}
              <div className="text-center mb-4">
                <span className="inline-block bg-blue-50 border border-blue-200 text-blue-700 font-bold text-lg rounded-full px-5 py-1.5">
                  ₹{amount}
                </span>
              </div>

              {/* QR Code */}
              <div className="flex flex-col items-center mb-4">
                <div className="rounded-2xl border-4 border-blue-100 overflow-hidden shadow-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/payment-qr.jpeg"
                    alt="PhonePe QR - Irshad Enterprises"
                    className="w-56 h-56 object-contain"
                  />
                </div>
                <p className="mt-2 text-sm font-bold text-gray-700">Irshad Enterprises</p>
                <p className="text-xs text-gray-400">PhonePe • BHIM UPI</p>
                <p className="text-xs text-gray-400 mt-0.5">Terminal: Q103226921</p>
              </div>

              {/* Steps */}
              <div className="bg-blue-50 rounded-xl p-3 mb-4 text-xs text-blue-800 space-y-1">
                <p>1️⃣ QR scan karein aur <strong>₹{amount}</strong> pay karein</p>
                <p>2️⃣ Transaction ID / UTR copy karein</p>
                <p>3️⃣ Neeche paste karein aur Submit karein</p>
              </div>

              {/* UTR Input */}
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                UTR / Transaction ID *
              </label>
              <input
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                placeholder="Transaction ID dalein..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
              />

              <button
                onClick={handleSubmit}
                className="mt-4 w-full rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 py-3.5 font-bold text-white shadow-lg transition hover:opacity-90"
              >
                ✅ Submit Wallet Request ₹{amount}
              </button>
              <p className="mt-2 text-center text-xs text-gray-400">
                Admin approval ke baad balance add hoga
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export function RetailerDashboard({ userName }: { userName?: string }) {
  const [activePage, setActivePage] = useState("services")
  const [balance, setBalance] = useState(0)
  const [txCount, setTxCount] = useState(0)
  const [pendingCount, setPendingCount] = useState(0)
  const [myRequests, setMyRequests] = useState<ServiceRequest[]>([])
  const [active, setActive] = useState<ActiveService | null>(null)

  // Add Balance state
  const [selectedAmount, setSelectedAmount] = useState(100)
  const [customAmount, setCustomAmount] = useState("100")
  const [showQR, setShowQR] = useState(false)

  useEffect(() => {
    loadData()
    return subscribeStore(loadData)
  }, [])

  function loadData() {
    const store = readStore()
    const user = store.users.find((u) => u.id === CURRENT_USER.id)
    setBalance(user?.balance ?? 0)
    const myReqs = store.serviceRequests.filter((r) => r.userId === CURRENT_USER.id)
    setMyRequests(myReqs)
    setTxCount(myReqs.filter((r) => r.status === "Completed").length)
    setPendingCount(myReqs.filter((r) => r.status === "Pending").length)
  }

  function handleAmountSelect(amt: number) {
    setSelectedAmount(amt)
    setCustomAmount(String(amt))
  }

  function handleCustomChange(val: string) {
    const num = parseInt(val) || 0
    setCustomAmount(val)
    setSelectedAmount(num)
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

  function handleWalletSubmit(utr: string) {
    const amt = selectedAmount
    updateStore((s) => {
      const newReq = {
        id: makeId("WLT"),
        userId: CURRENT_USER.id,
        user: CURRENT_USER.name,
        amount: amt,
        utr,
        method: "PhonePe UPI",
        date: today(),
        status: "Pending" as const,
      }
      return { ...s, walletRequests: [...s.walletRequests, newReq] }
    })
  }

  function handleSubmit(charge: number, payload: any) {
    updateStore((s) => {
      const user = s.users.find((u) => u.id === CURRENT_USER.id)
      if (!user || user.balance < charge) {
        alert("Wallet mein balance kam hai!")
        return s
      }
      const updatedUsers = s.users.map((u) =>
        u.id === CURRENT_USER.id ? { ...u, balance: u.balance - charge } : u
      )
      const newReq = {
        id: makeId("SRQ"),
        userId: CURRENT_USER.id,
        user: CURRENT_USER.name,
        service: active?.service ?? "",
        category: active?.category ?? "",
        amount: charge,
        date: today(),
        status: "Pending" as const,
        details: payload.details,
        dob: payload.dob,
        mobile: payload.mobile,
        stateName: payload.stateName,
        userFileName: payload.userFileName,
        userFileUrl: payload.userFileUrl,
      }
      return { ...s, users: updatedUsers, serviceRequests: [...s.serviceRequests, newReq] }
    })
  }

  const grouped = CATEGORIES.map((cat) => ({
    category: cat,
    icon: SERVICES.find((s) => s.category === cat)?.icon ?? "📄",
    services: SERVICES.filter((s) => s.category === cat),
  }))

  const finalAmount = parseInt(customAmount) || selectedAmount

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
      {/* ALL SERVICES PAGE */}
      {activePage === "services" && (
        <div>
          <div className="grid grid-cols-2 gap-3 mb-5 lg:grid-cols-4">
            <div className="bg-green-500 text-white rounded-xl p-4">
              <div className="text-xs opacity-90 mb-1">Wallet Balance</div>
              <div className="text-2xl font-medium">₹{balance}</div>
            </div>
            <div className="bg-blue-500 text-white rounded-xl p-4">
              <div className="text-xs opacity-90 mb-1">Total Services</div>
              <div className="text-2xl font-medium">{SERVICES.length}</div>
            </div>
            <div className="bg-purple-500 text-white rounded-xl p-4">
              <div className="text-xs opacity-90 mb-1">Transactions</div>
              <div className="text-2xl font-medium">{txCount}</div>
            </div>
            <div className="bg-orange-400 text-white rounded-xl p-4">
              <div className="text-xs opacity-90 mb-1">Pending</div>
              <div className="text-2xl font-medium">{pendingCount}</div>
            </div>
          </div>

          <div className="mb-4">
            <input
              className="border border-gray-200 rounded-lg px-4 py-2 text-sm w-full max-w-xs bg-white"
              placeholder="Search services..."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {grouped.map((group) => (
              <div key={group.category} className="bg-[#0d1b2e] rounded-xl overflow-hidden border border-[#1e3a5f]">
                <div className="p-5 text-center">
                  <div className="w-14 h-14 rounded-full border-2 border-white/20 bg-white/10 flex items-center justify-center text-2xl mx-auto mb-3">
                    {group.icon}
                  </div>
                  <div className="text-white font-medium text-sm mb-1">{group.category}</div>
                  <div className="text-blue-400 text-xs">{group.services.length} services</div>
                </div>
                <div className="bg-white/5">
                  {group.services.map((svc) => (
                    <button
                      key={svc.id}
                      onClick={() => setActive({ service: svc.name, category: svc.category })}
                      className="w-full flex items-center justify-between px-4 py-3 border-t border-white/10 hover:bg-white/5 transition-colors text-left"
                    >
                      <span className="text-[#cdd6e4] text-xs">{svc.name}</span>
                      <span className="text-blue-400 text-sm">›</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADD BALANCE PAGE */}
      {activePage === "addbalance" && (
        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
            {/* Current Balance */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3">
              <p className="text-xs text-slate-500 mb-1">Current Balance</p>
              <p className="text-3xl font-extrabold text-slate-800">₹{balance}</p>
            </div>

            {/* Quick Amount Buttons */}
            <div>
              <p className="text-sm font-semibold text-slate-700 mb-2">Amount Select Karein</p>
              <div className="grid grid-cols-3 gap-2">
                {QUICK_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    onClick={() => handleAmountSelect(amt)}
                    className={`rounded-xl border py-2.5 text-sm font-bold transition ${
                      selectedAmount === amt
                        ? "bg-blue-600 text-white border-blue-600 shadow"
                        : "bg-white text-slate-700 border-slate-200 hover:border-blue-400"
                    }`}
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Amount */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Ya Custom Amount Likho (₹50 – ₹3000)
              </label>
              <input
                type="number"
                min={50}
                max={3000}
                value={customAmount}
                onChange={(e) => handleCustomChange(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                placeholder="Amount dalein..."
              />
            </div>

            {/* Add Money Button */}
            <button
              onClick={handleAddMoney}
              className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 py-3.5 font-bold text-white shadow-lg shadow-blue-500/25 transition hover:opacity-90 text-base"
            >
              📱 Add Money ₹{finalAmount >= 50 && finalAmount <= 3000 ? finalAmount : "---"}
            </button>

            <p className="text-center text-xs text-slate-400">
              QR scan karein → PhonePe se pay karein → UTR submit karein → Admin approve karega
            </p>
          </div>
        </div>
      )}

      {/* TRANSACTION REPORT PAGE */}
      {activePage === "transactions" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-4 py-3 font-bold text-slate-800">
            Meri Requests
          </div>
          {myRequests.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Abhi koi request nahi hai. Services se request karein.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Request ID</th>
                    <th className="px-4 py-3">Service</th>
                    <th className="px-4 py-3">Details</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Download</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[...myRequests].reverse().map((r) => (
                    <tr key={r.id} className="text-slate-700">
                      <td className="px-4 py-3 font-mono text-xs">{r.id}</td>
                      <td className="px-4 py-3 font-medium">{r.service}</td>
                      <td className="px-4 py-3 text-slate-500 text-xs">{r.details}</td>
                      <td className="px-4 py-3">₹{r.amount}</td>
                      <td className="px-4 py-3 text-xs text-slate-400">{r.date}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          r.status === "Completed"
                            ? "bg-emerald-100 text-emerald-700"
                            : r.status === "Pending"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-red-100 text-red-700"
                        }`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {r.pdfUrl ? (
                          <a
                            href={r.pdfUrl}
                            download={r.pdfName ?? "document.pdf"}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-green-700 transition"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Download PDF
                          </a>
                        ) : r.status === "Pending" ? (
                          <span className="inline-flex items-center gap-1 text-xs text-amber-600">
                            <Clock className="h-3.5 w-3.5" />
                            Admin processing...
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

      {/* Service Modal */}
      <ServiceModal
        active={active}
        onClose={() => setActive(null)}
        onSubmit={handleSubmit}
      />

      {/* QR Payment Modal */}
      {showQR && (
        <QRModal
          amount={selectedAmount}
          onClose={() => setShowQR(false)}
          onSubmit={(utr) => {
            handleWalletSubmit(utr)
          }}
        />
      )}
    </DashboardShell>
  )
}
