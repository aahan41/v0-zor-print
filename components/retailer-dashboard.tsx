"use client"

import { useEffect, useState } from "react"
import { CheckCircle, Clock, Download, LayoutDashboard, Receipt, Wallet, X } from "lucide-react"
import { DashboardShell, type NavItem } from "@/components/dashboard-shell"
import { ServiceModal, type ActiveService } from "@/components/service-modal"
import { CURRENT_USER, makeId, readStore, subscribeStore, today, updateStore, type ServiceRequest } from "@/lib/local-store"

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
      alert("Sahi UTR/Transaction ID dalein")
      return
    }

    onSubmit(utr.trim())
    setSubmitted(true)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl">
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
            <div className="space-y-3 py-6 text-center">
              <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
              <p className="text-lg font-bold text-gray-800">Request Submit Ho Gayi!</p>
              <p className="text-sm text-gray-500">Admin approve karega — phir balance add hoga</p>
              <p className="text-xs text-gray-400">UTR: {utr}</p>

              <button
                onClick={onClose}
                className="mt-2 w-full rounded-xl bg-blue-600 py-3 font-bold text-white transition hover:bg-blue-700"
              >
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
                  <img
                    src="/images/payment-qr.jpeg"
                    alt="PhonePe QR"
                    className="h-56 w-56 object-contain"
                  />
                </div>

                <p className="mt-2 text-sm font-bold text-gray-700">Irshad Enterprises</p>
                <p className="text-xs text-gray-400">PhonePe • BHIM UPI</p>
              </div>

              <div className="mb-4 space-y-1 rounded-xl bg-blue-50 p-3 text-xs text-blue-800">
                <p>1️⃣ QR scan karke ₹{amount} pay karein</p>
                <p>2️⃣ Transaction ID / UTR copy karein</p>
                <p>3️⃣ Neeche paste karke Submit karein</p>
              </div>

              <label className="mb-1.5 block text-sm font-semibold text-gray-700">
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
                Submit Wallet Request ₹{amount}
              </button>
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
      const alreadyPending = s.walletRequests.some(
        (w) => w.userId === CURRENT_USER.id && w.utr === utr && w.status === "Pending",
      )

      if (alreadyPending) {
        alert("Ye UTR already submit ho chuka hai.")
        return s
      }

      return {
        ...s,
        walletRequests: [
          ...s.walletRequests,
          {
            id: makeId("WLT"),
            userId: CURRENT_USER.id,
            user: CURRENT_USER.name,
            amount: amt,
            utr,
            method: "PhonePe UPI",
            date: today(),
            status: "Pending",
          },
        ],
      }
    })
  }

  function handleSubmit(charge: number, payload: any) {
    if (balance < charge) {
      alert(`Wallet balance kam hai. Service charge ₹${charge} hai. Pehle Add Balance karein.`)
      setActive(null)
      setActivePage("addbalance")
      return
    }

    updateStore((s) => {
      const user = s.users.find((u) => u.id === CURRENT_USER.id)

      if (!user) {
        alert("User account nahi mila. Dobara login karein.")
        return s
      }

      if (user.status === "Blocked") {
        alert("Aapka account blocked hai. Admin se contact karein.")
        return s
      }

      if (user.balance < charge) {
        alert(`Wallet balance kam hai. Service charge ₹${charge} hai. Pehle Add Balance karein.`)
        return s
      }

      const updatedUsers = s.users.map((u) =>
        u.id === CURRENT_USER.id ? { ...u, balance: Math.max(0, u.balance - charge) } : u,
      )

      const newReq: ServiceRequest = {
        id: makeId("SRQ"),
        userId: CURRENT_USER.id,
        user: CURRENT_USER.name,
        service: active?.service ?? "",
        category: active?.category ?? "",
        amount: charge,
        date: today(),
        status: "Pending",
        details: payload.details,
        dob: payload.dob,
        mobile: payload.mobile,
        stateName: payload.stateName,
        userFileName: payload.userFileName,
        userFileUrl: payload.userFileUrl,
      }

      alert("Request submit ho gayi. Admin complete karega to download button dikhega.")

      return {
        ...s,
        users: updatedUsers,
        serviceRequests: [...s.serviceRequests, newReq],
      }
    })

    setActive(null)
    setActivePage("transactions")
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
      {activePage === "services" && (
        <div>
          <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-xl bg-green-500 p-4 text-white">
              <div className="mb-1 text-xs opacity-90">Wallet Balance</div>
              <div className="text-2xl font-medium">₹{balance}</div>
            </div>

            <div className="rounded-xl bg-blue-500 p-4 text-white">
              <div className="mb-1 text-xs opacity-90">Total Services</div>
              <div className="text-2xl font-medium">{SERVICES.length}</div>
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
              className="w-full max-w-xs rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm"
              placeholder="Search services..."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {grouped.map((group) => (
              <div key={group.category} className="overflow-hidden rounded-xl border border-[#1e3a5f] bg-[#0d1b2e]">
                <div className="p-5 text-center">
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border-2 border-white/20 bg-white/10 text-2xl">
                    {group.icon}
                  </div>
                  <div className="mb-1 text-sm font-medium text-white">{group.category}</div>
                  <div className="text-xs text-blue-400">{group.services.length} services</div>
                </div>

                <div className="bg-white/5">
                  {group.services.map((svc) => (
                    <button
                      key={svc.id}
                      onClick={() => setActive({ service: svc.name, category: svc.category })}
                      className="flex w-full items-center justify-between border-t border-white/10 px-4 py-3 text-left transition-colors hover:bg-white/5"
                    >
                      <span className="text-xs text-[#cdd6e4]">{svc.name}</span>
                      <span className="text-sm text-blue-400">›</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activePage === "addbalance" && (
        <div className="mx-auto max-w-md">
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="mb-1 text-xs text-slate-500">Current Balance</p>
              <p className="text-3xl font-extrabold text-slate-800">₹{balance}</p>
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-slate-700">Amount Select Karein</p>
              <div className="grid grid-cols-3 gap-2">
                {QUICK_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    onClick={() => handleAmountSelect(amt)}
                    className={`rounded-xl border py-2.5 text-sm font-bold transition ${
                      selectedAmount === amt
                        ? "border-blue-600 bg-blue-600 text-white shadow"
                        : "border-slate-200 bg-white text-slate-700 hover:border-blue-400"
                    }`}
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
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

            <button
              onClick={handleAddMoney}
              className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 py-3.5 text-base font-bold text-white shadow-lg shadow-blue-500/25 transition hover:opacity-90"
            >
              Add Money ₹{finalAmount >= 50 && finalAmount <= 3000 ? finalAmount : "---"}
            </button>

            <p className="text-center text-xs text-slate-400">
              QR scan karein → PhonePe se pay karein → UTR submit karein → Admin approve karega
            </p>
          </div>
        </div>
      )}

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
                      <td className="px-4 py-3 text-xs text-slate-500">{r.details}</td>
                      <td className="px-4 py-3">₹{r.amount}</td>
                      <td className="px-4 py-3 text-xs text-slate-400">{r.date}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            r.status === "Completed"
                              ? "bg-emerald-100 text-emerald-700"
                              : r.status === "Pending"
                                ? "bg-amber-100 text-amber-700"
                                : "bg-red-100 text-red-700"
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-right">
                        {r.pdfUrl ? (
                          <a
                            href={r.pdfUrl}
                            download={r.pdfName ?? "zor-print-document.pdf"}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-green-700"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Download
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

      <ServiceModal active={active} onClose={() => setActive(null)} onSubmit={handleSubmit} />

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
