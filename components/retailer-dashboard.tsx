"use client"

import { useEffect, useMemo, useState } from "react"
import {
  Download,
  FileText,
  LayoutGrid,
  MessageCircle,
  MessageSquareWarning,
  Receipt,
  SearchX,
  User,
  Wallet,
} from "lucide-react"
import { categories } from "@/lib/services-data"
import { DashboardShell, type NavItem } from "@/components/dashboard-shell"
import { CategoryCard } from "@/components/category-card"
import { ServiceModal, type ActiveService, type ServiceSubmitPayload } from "@/components/service-modal"
import { Toast } from "@/components/toast"
import {
  CURRENT_USER,
  makeId,
  readStore,
  subscribeStore,
  today,
  updateStore,
  type ServiceRequest,
  type WalletRequest,
  type ZorStore,
} from "@/lib/local-store"

const NAV: NavItem[] = [
  { key: "services", label: "All Services", icon: LayoutGrid },
  { key: "balance", label: "Add Balance", icon: Wallet },
  { key: "transactions", label: "Transaction Report", icon: Receipt },
  { key: "profile", label: "Profile", icon: User },
  { key: "complaint", label: "Complaint", icon: MessageSquareWarning },
  { key: "support", label: "WhatsApp Support", icon: MessageCircle },
]

export function RetailerDashboard({ userName }: { userName: string }) {
  const [active, setActive] = useState("services")
  const [query, setQuery] = useState("")
  const [store, setStore] = useState<ZorStore>(() => readStore())
  const [modal, setModal] = useState<ActiveService | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    setStore(readStore())
    return subscribeStore(() => setStore(readStore()))
  }, [])

  const currentUser = store.users.find((u) => u.id === CURRENT_USER.id) ?? CURRENT_USER
  const balance = currentUser.balance
  const txns = store.serviceRequests.filter((r) => r.userId === CURRENT_USER.id)
  const walletRequests = store.walletRequests.filter((r) => r.userId === CURRENT_USER.id)

  const serviceCategories = useMemo(() => categories.filter((c) => c.group !== "account"), [])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return serviceCategories
    return serviceCategories.filter((c) => (c.name + " " + c.services.join(" ")).toLowerCase().includes(q))
  }, [query, serviceCategories])

  function handleSelectService(service: string, category: string) {
    setModal({ service, category })
  }

  function handleSubmit(charge: number, payload: ServiceSubmitPayload) {
    const service = modal?.service ?? "Service"
    const category = modal?.category ?? "Service"
    setModal(null)

    if (currentUser.status === "Blocked") {
      setToast("Your account blocked hai. Admin se contact karein.")
      return
    }

    if (charge > balance) {
      setToast("Insufficient wallet balance. Pehle Add Balance me payment request bhejein.")
      setActive("balance")
      return
    }

    updateStore((s) => ({
      ...s,
      users: s.users.map((u) => (u.id === CURRENT_USER.id ? { ...u, balance: Math.max(0, u.balance - charge) } : u)),
      serviceRequests: [
        {
          id: makeId("REQ"),
          userId: CURRENT_USER.id,
          user: userName || CURRENT_USER.name,
          service,
          category,
          amount: charge,
          date: today(),
          status: "Pending",
          details: payload.details,
          dob: payload.dob,
          mobile: payload.mobile,
          stateName: payload.stateName,
          userFileName: payload.userFileName,
          userFileUrl: payload.userFileUrl,
        },
        ...s.serviceRequests,
      ],
    }))

    setToast("Request submitted. Admin complete karega to PDF yahin download hoga.")
    setActive("transactions")
  }

  function requestBalance(amount: number, utr: string) {
    updateStore((s) => ({
      ...s,
      walletRequests: [
        {
          id: makeId("WAL"),
          userId: CURRENT_USER.id,
          user: userName || CURRENT_USER.name,
          amount,
          utr,
          method: "UPI / QR",
          date: today(),
          status: "Pending",
        },
        ...s.walletRequests,
      ],
    }))
    setToast(`₹${amount} wallet request submitted. Admin approval ke baad balance add hoga.`)
    setActive("transactions")
  }

  function submitComplaint(subject: string, message: string) {
    updateStore((s) => ({
      ...s,
      complaints: [
        {
          id: makeId("CMP"),
          userId: CURRENT_USER.id,
          user: userName || CURRENT_USER.name,
          subject,
          message,
          date: today(),
          status: "Open",
        },
        ...s.complaints,
      ],
    }))
    setToast("Complaint submitted. Admin reply karega.")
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

      {active === "balance" && <AddBalance balance={balance} onAdd={requestBalance} />}

      {active === "transactions" && <TransactionReport txns={txns} walletRequests={walletRequests} />}

      {active === "profile" && <Profile userName={userName} balance={balance} />}

      {active === "complaint" && <ComplaintForm onSubmit={submitComplaint} />}

      {active === "support" && <Support />}

      <ServiceModal active={modal} onClose={() => setModal(null)} onSubmit={handleSubmit} />
      <Toast message={toast} onClear={() => setToast(null)} />
    </DashboardShell>
  )
}

function StatCard({ label, value, tone }: { label: string; value: string; tone: "emerald" | "blue" | "indigo" | "amber" }) {
  const tones: Record<string, string> = {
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

function AddBalance({ balance, onAdd }: { balance: number; onAdd: (n: number, utr: string) => void }) {
  const [amount, setAmount] = useState(500)
  const [utr, setUtr] = useState("")
  const presets = [100, 500, 1000, 2000]
  const isValid = amount >= 50 && utr.trim().length >= 6

  return (
    <div className="grid max-w-5xl grid-cols-1 gap-5 lg:grid-cols-[1fr_360px]">
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <p className="text-sm text-slate-500">Current Balance</p>
          <p className="text-3xl font-extrabold text-slate-800">₹{balance.toLocaleString("en-IN")}</p>
        </div>

        <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm font-semibold text-blue-800">
          QR scan karke payment karein, phir amount aur UTR / Transaction ID submit karein.
        </div>

        <div className="flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p}
              onClick={() => setAmount(p)}
              className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                amount === p ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 text-slate-600 hover:border-blue-400"
              }`}
            >
              ₹{p}
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="amt" className="text-sm font-medium text-slate-700">Amount</label>
          <input
            id="amt"
            type="number"
            min={50}
            value={amount}
            onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
            className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
          />
          <p className="mt-1 text-xs text-slate-400">Minimum ₹50</p>
        </div>

        <div>
          <label htmlFor="utr" className="text-sm font-medium text-slate-700">UTR / Transaction ID</label>
          <input
            id="utr"
            value={utr}
            onChange={(e) => setUtr(e.target.value.toUpperCase())}
            placeholder="Payment UTR enter karein"
            className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm uppercase outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
          />
        </div>

        <button
          disabled={!isValid}
          onClick={() => onAdd(amount, utr.trim())}
          className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white shadow transition hover:bg-blue-700 disabled:bg-slate-400"
        >
          Submit Wallet Request ₹{amount}
        </button>

        <p className="text-center text-xs text-slate-400">Admin approval ke baad wallet balance add hoga.</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <p className="mb-3 text-sm font-bold text-slate-700">Scan & Pay</p>
        <img src="/images/payment-qr.jpeg" alt="Zor Print payment QR" className="mx-auto w-full max-w-[260px] rounded-xl border border-slate-200" />
        <p className="mt-3 text-xs text-slate-500">Payment complete hone ke baad UTR submit karna zaroori hai.</p>
      </div>
    </div>
  )
}

function TransactionReport({ txns, walletRequests }: { txns: ServiceRequest[]; walletRequests: WalletRequest[] }) {
  if (txns.length === 0 && walletRequests.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <Receipt className="mx-auto mb-3 h-10 w-10 text-slate-400" />
        <p className="text-lg font-bold text-slate-700">No transactions yet</p>
        <p className="mt-1 text-sm text-slate-500">Service request ya wallet request karne ke baad status yahan dikhega.</p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-4 py-3 font-bold text-slate-800">Service Requests</div>
        {txns.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">No service requests yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Request ID</th>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">PDF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {txns.map((t) => (
                  <tr key={t.id} className="text-slate-700">
                    <td className="px-4 py-3 font-mono text-xs">{t.id}</td>
                    <td className="px-4 py-3 font-medium">{t.service}</td>
                    <td className="px-4 py-3">₹{t.amount}</td>
                    <td className="px-4 py-3 text-slate-500">{t.date}</td>
                    <td className="px-4 py-3"><StatusPill status={t.status} /></td>
                    <td className="px-4 py-3 text-right">
                      {t.status === "Completed" && t.pdfUrl ? (
                        <a href={t.pdfUrl} download={t.pdfName ?? true} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700">
                          <Download className="h-4 w-4" /> Download PDF
                        </a>
                      ) : t.status === "Completed" ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400"><FileText className="h-4 w-4" />PDF not uploaded</span>
                      ) : (
                        <span className="text-xs font-semibold text-slate-400">Waiting</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-4 py-3 font-bold text-slate-800">Wallet Requests</div>
        {walletRequests.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">No wallet requests yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Request ID</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">UTR</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {walletRequests.map((w) => (
                  <tr key={w.id} className="text-slate-700">
                    <td className="px-4 py-3 font-mono text-xs">{w.id}</td>
                    <td className="px-4 py-3">₹{w.amount}</td>
                    <td className="px-4 py-3 text-slate-500">{w.utr}</td>
                    <td className="px-4 py-3 text-slate-500">{w.date}</td>
                    <td className="px-4 py-3"><WalletStatus status={w.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function StatusPill({ status }: { status: ServiceRequest["status"] }) {
  const cls = status === "Completed" ? "bg-emerald-100 text-emerald-700" : status === "Pending" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{status}</span>
}

function WalletStatus({ status }: { status: WalletRequest["status"] }) {
  const cls = status === "Approved" ? "bg-emerald-100 text-emerald-700" : status === "Pending" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{status}</span>
}

function Profile({ userName, balance }: { userName: string; balance: number }) {
  const rows = [
    ["Name", userName],
    ["Role", "Retailer"],
    ["Retailer ID", CURRENT_USER.id],
    ["Email", CURRENT_USER.email],
    ["Mobile", CURRENT_USER.mobile],
    ["Wallet Balance", `₹${balance.toLocaleString("en-IN")}`],
    ["KYC Status", "Pending"],
  ]

  return (
    <div className="max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-2xl font-extrabold text-white">{userName.charAt(0)}</div>
        <div>
          <p className="text-lg font-bold text-slate-800">{userName}</p>
          <p className="text-sm text-slate-500">Retailer Account</p>
        </div>
      </div>
      <dl className="divide-y divide-slate-100">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between py-2.5 gap-4">
            <dt className="text-sm text-slate-500">{k}</dt>
            <dd className="text-right text-sm font-semibold text-slate-800">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function ComplaintForm({ onSubmit }: { onSubmit: (subject: string, message: string) => void }) {
  const [subject, setSubject] = useState("")
  const [message, setMessage] = useState("")

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(subject, message)
        setSubject("")
        setMessage("")
      }}
      className="max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h3 className="text-lg font-bold text-slate-800">Raise a Complaint</h3>
      <div>
        <label htmlFor="subject" className="text-sm font-medium text-slate-700">Subject</label>
        <input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} required className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30" />
      </div>
      <div>
        <label htmlFor="message" className="text-sm font-medium text-slate-700">Describe the issue</label>
        <textarea id="message" value={message} onChange={(e) => setMessage(e.target.value)} required rows={4} className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30" />
      </div>
      <button type="submit" className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow transition hover:bg-blue-700">Submit Complaint</button>
    </form>
  )
}

function Support() {
  return (
    <div className="max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"><MessageCircle className="h-7 w-7" /></div>
      <h3 className="text-lg font-bold text-slate-800">WhatsApp Support</h3>
      <p className="mt-1 text-sm text-slate-500">Chat with our team for any help with services or your wallet.</p>
      <a href="https://wa.me/919415066641" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow transition hover:bg-emerald-700">
        <MessageCircle className="h-4 w-4" /> Open WhatsApp Chat
      </a>
    </div>
  )
}
