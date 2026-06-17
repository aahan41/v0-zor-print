"use client"

import { useMemo, useState } from "react"
import {
  LayoutGrid,
  Wallet,
  Receipt,
  User,
  MessageSquareWarning,
  MessageCircle,
  SearchX,
} from "lucide-react"
import { categories } from "@/lib/services-data"
import { DashboardShell, type NavItem } from "@/components/dashboard-shell"
import { CategoryCard } from "@/components/category-card"
import { ServiceModal, type ActiveService } from "@/components/service-modal"
import { Toast } from "@/components/toast"

const NAV: NavItem[] = [
  { key: "services", label: "All Services", icon: LayoutGrid },
  { key: "balance", label: "Add Balance", icon: Wallet },
  { key: "transactions", label: "Transaction Report", icon: Receipt },
  { key: "profile", label: "Profile", icon: User },
  { key: "complaint", label: "Complaint", icon: MessageSquareWarning },
  { key: "support", label: "WhatsApp Support", icon: MessageCircle },
]

type Txn = {
  id: string
  service: string
  amount: number
  date: string
  status: "Success" | "Pending"
}

const INITIAL_TXNS: Txn[] = [
  { id: "TXN1029", service: "Aadhaar PVC Card", amount: 50, date: "2026-06-08", status: "Success" },
  { id: "TXN1028", service: "Document Print", amount: 5, date: "2026-06-08", status: "Success" },
  { id: "TXN1027", service: "New PAN Card", amount: 107, date: "2026-06-07", status: "Pending" },
  { id: "TXN1026", service: "Visiting Cards", amount: 250, date: "2026-06-05", status: "Success" },
]

export function RetailerDashboard({ userName }: { userName: string }) {
  const [active, setActive] = useState("services")
  const [query, setQuery] = useState("")
  const [balance] = useState(1250)
  const [txns, setTxns] = useState<Txn[]>(INITIAL_TXNS)
  const [modal, setModal] = useState<ActiveService | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const serviceCategories = useMemo(
    () => categories.filter((c) => c.group !== "account"),
    [],
  )

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return serviceCategories
    return serviceCategories.filter((c) =>
      (c.name + " " + c.services.join(" ")).toLowerCase().includes(q),
    )
  }, [query, serviceCategories])

  function handleSelectService(service: string, category: string) {
    setModal({ service, category })
  }

  function handleSubmit(charge: number) {
    const service = modal?.service ?? "Service"
    setModal(null)

    setTxns((t) => [
      {
        id: "TXN" + Math.floor(1030 + Math.random() * 9000),
        service,
        amount: charge,
        date: new Date().toISOString().slice(0, 10),
        status: "Success",
      },
      ...t,
    ])

    setToast("Request submitted! Processing your service…")
  }

  return (
    <DashboardShell
      brandLabel="Zor Print"
      roleLabel="Retailer Panel"
      userName={userName}
      nav={NAV}
      active={active}
      onNavigate={setActive}
      balance={balance}
    >
      {active === "services" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard label="Wallet Balance" value={`₹${balance.toLocaleString("en-IN")}`} tone="emerald" />
            <StatCard label="Total Services" value={`${serviceCategories.reduce((n, c) => n + c.services.length, 0)}`} tone="blue" />
            <StatCard label="Transactions" value={`${txns.length}`} tone="indigo" />
            <StatCard label="Pending" value={`${txns.filter((t) => t.status === "Pending").length}`} tone="amber" />
          </div>

          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search services…"
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 sm:max-w-md"
          />

          {visible.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((category, index) => (
                <CategoryCard key={category.name} category={category} index={index} onSelectService={handleSelectService} />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center">
              <SearchX className="mx-auto mb-3 h-12 w-12 text-slate-400" />
              <p className="text-lg font-bold text-slate-700">No services found</p>
            </div>
          )}
        </div>
      )}

      {active === "balance" && <AddBalance balance={balance} />}
      {active === "transactions" && <TransactionReport txns={txns} />}
      {active === "profile" && <Profile userName={userName} balance={balance} />}
      {active === "complaint" && <ComplaintForm onSubmit={() => setToast("Complaint submitted successfully")} />}
      {active === "support" && <Support />}

      <ServiceModal active={modal} onClose={() => setModal(null)} onSubmit={handleSubmit} />
      <Toast message={toast} onClear={() => setToast(null)} />
    </DashboardShell>
  )
}

function AddBalance({ balance }: { balance: number }) {
  const amounts = [50, 100, 200, 500, 1000, 1500, 2000, 3000]
  const [selectedAmount, setSelectedAmount] = useState(50)

  const whatsappText = `Hello ZOR PRINT, I have made payment of ₹${selectedAmount} for wallet balance. Please verify and add balance.`

  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-500">Current Wallet Balance</p>
        <p className="mt-1 text-4xl font-extrabold text-slate-800">₹{balance.toLocaleString("en-IN")}</p>

        <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4">
          <h3 className="font-bold text-blue-800">Select Add Balance Amount</h3>
          <p className="mt-1 text-sm text-blue-700">
            Amount select करो, QR scan करके payment करो, फिर screenshot WhatsApp पर भेजो।
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {amounts.map((amount) => (
            <button
              key={amount}
              onClick={() => setSelectedAmount(amount)}
              className={`rounded-xl border px-4 py-3 text-sm font-extrabold transition ${
                selectedAmount === amount
                  ? "border-blue-600 bg-blue-600 text-white shadow"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-400"
              }`}
            >
              ₹{amount}
            </button>
          ))}
        </div>

        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center">
          <p className="text-sm text-emerald-700">Selected Amount</p>
          <p className="text-3xl font-extrabold text-emerald-700">₹{selectedAmount}</p>
        </div>

        <div className="mt-5 space-y-3 text-sm">
          <InfoRow label="Merchant Name" value="Irshad Enterprises" />
          <InfoRow label="Terminal ID" value="Q103226921" />
          <InfoRow label="Support WhatsApp" value="7974068035" />
        </div>

        <a
          href={`https://wa.me/917974068035?text=${encodeURIComponent(whatsappText)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 flex w-full items-center justify-center rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow transition hover:bg-emerald-700"
        >
          Send ₹{selectedAmount} Payment Screenshot on WhatsApp
        </a>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <h3 className="text-xl font-extrabold text-slate-800">Scan PhonePe QR</h3>

        <div className="mt-4 flex justify-center">
          <img
            src="/payment-qr.jpeg"
            alt="PhonePe Payment QR"
            className="w-full max-w-sm rounded-xl border border-slate-200 shadow"
          />
        </div>

        <p className="mt-4 text-sm text-slate-500">
          PhonePe, Google Pay, Paytm या किसी भी UPI App से scan कर सकते हैं।
        </p>

        <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50 p-3">
          <p className="text-sm font-bold text-orange-700">
            Note: ₹{selectedAmount} payment verify होने के बाद balance manually add होगा।
          </p>
        </div>
      </div>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between rounded-lg bg-slate-50 p-3">
      <span className="text-slate-500">{label}</span>
      <span className="font-bold text-slate-800">{value}</span>
    </div>
  )
}

function StatCard({ label, value, tone }: { label: string; value: string; tone: "emerald" | "blue" | "indigo" | "amber" }) {
  const tones = {
    emerald: "from-emerald-500 to-emerald-700",
    blue: "from-blue-500 to-blue-700",
    indigo: "from-indigo-500 to-indigo-700",
    amber: "from-amber-500 to-orange-600",
  }

  return (
    <div className={`rounded-xl bg-gradient-to-br ${tones[tone]} p-4 text-white shadow-md`}>
      <p className="text-xs font-medium text-white/80">{label}</p>
      <p className="mt-1 text-xl font-extrabold sm:text-2xl">{value}</p>
    </div>
  )
}

function TransactionReport({ txns }: { txns: Txn[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Txn ID</th>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {txns.map((t) => (
              <tr key={t.id} className="text-slate-700">
                <td className="px-4 py-3 font-mono text-xs">{t.id}</td>
                <td className="px-4 py-3 font-medium">{t.service}</td>
                <td className="px-4 py-3">₹{t.amount}</td>
                <td className="px-4 py-3 text-slate-500">{t.date}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    t.status === "Success" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                  }`}>
                    {t.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Profile({ userName, balance }: { userName: string; balance: number }) {
  return (
    <div className="max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-lg font-bold text-slate-800">{userName}</p>
      <p className="text-sm text-slate-500">Retailer Account</p>
      <div className="mt-4 space-y-3 text-sm">
        <InfoRow label="Role" value="Retailer" />
        <InfoRow label="Mobile" value="94150 66641" />
        <InfoRow label="Wallet Balance" value={`₹${balance.toLocaleString("en-IN")}`} />
        <InfoRow label="KYC Status" value="Verified" />
      </div>
    </div>
  )
}

function ComplaintForm({ onSubmit }: { onSubmit: () => void }) {
  const [subject, setSubject] = useState("")
  const [message, setMessage] = useState("")

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setSubject("")
        setMessage("")
        onSubmit()
      }}
      className="max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h3 className="text-lg font-bold text-slate-800">Raise a Complaint</h3>
      <input
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        placeholder="Subject"
        required
        className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none"
      />
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Describe the issue"
        required
        rows={4}
        className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none"
      />
      <button type="submit" className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white">
        Submit Complaint
      </button>
    </form>
  )
}

function Support() {
  return (
    <div className="max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
      <MessageCircle className="mx-auto mb-4 h-12 w-12 text-emerald-600" />
      <h3 className="text-lg font-bold text-slate-800">WhatsApp Support</h3>
      <a
        href="https://wa.me/917974068035"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white"
      >
        Open WhatsApp Chat
      </a>
    </div>
  )
}

export default RetailerDashboard
