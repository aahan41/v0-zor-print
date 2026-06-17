"use client"

import { useState } from "react"
import {
  LayoutDashboard,
  Users,
  Boxes,
  WalletCards,
  Receipt,
  MessageSquareWarning,
  Megaphone,
  BarChart3,
  Check,
  X,
} from "lucide-react"
import { categories } from "@/lib/services-data"
import { DashboardShell, type NavItem } from "@/components/dashboard-shell"
import { Toast } from "@/components/toast"

const NAV: NavItem[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "users", label: "Manage Users", icon: Users },
  { key: "services", label: "Manage Services", icon: Boxes },
  { key: "wallet", label: "Wallet Requests", icon: WalletCards },
  { key: "transactions", label: "Service Requests", icon: Receipt },
  { key: "complaints", label: "Complaints", icon: MessageSquareWarning },
  { key: "announcements", label: "Announcements", icon: Megaphone },
  { key: "reports", label: "Reports", icon: BarChart3 },
]

type UserRow = {
  id: string
  name: string
  mobile: string
  balance: number
  status: "Active" | "Blocked"
}

type WalletReq = {
  id: string
  user: string
  amount: number
  method: string
  status: "Pending" | "Approved" | "Rejected"
}

type Complaint = {
  id: string
  user: string
  subject: string
  status: "Open" | "Resolved"
}

type ServiceRequest = {
  id: string
  user: string
  service: string
  amount: number
  date: string
  status: "Pending" | "Completed" | "Rejected"
  pdfName?: string
  pdfUrl?: string
}

export function AdminDashboard({ userName }: { userName: string }) {
  const [active, setActive] = useState("overview")
  const [toast, setToast] = useState<string | null>(null)

  const [users, setUsers] = useState<UserRow[]>([])
  const [walletReqs, setWalletReqs] = useState<WalletReq[]>([])
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([])
  const [announcements, setAnnouncements] = useState<string[]>([])

  const totalRevenue = serviceRequests
    .filter((t) => t.status === "Completed")
    .reduce((sum, t) => sum + t.amount, 0)

  const pendingWalletCount = walletReqs.filter((w) => w.status === "Pending").length
  const openComplaintsCount = complaints.filter((c) => c.status === "Open").length
  const activeUsersCount = users.filter((u) => u.status === "Active").length
  const completedRequests = serviceRequests.filter((t) => t.status === "Completed").length

  function toggleUser(id: string) {
    setUsers((rows) =>
      rows.map((u) =>
        u.id === id
          ? { ...u, status: u.status === "Active" ? "Blocked" : "Active" }
          : u,
      ),
    )
    setToast("User status updated")
  }

  function resolveWallet(id: string, approve: boolean) {
    setWalletReqs((rows) =>
      rows.map((w) =>
        w.id === id ? { ...w, status: approve ? "Approved" : "Rejected" } : w,
      ),
    )
    setToast(approve ? "Wallet request approved" : "Wallet request rejected")
  }

  function resolveComplaint(id: string) {
    setComplaints((rows) =>
      rows.map((c) => (c.id === id ? { ...c, status: "Resolved" } : c)),
    )
    setToast("Complaint marked resolved")
  }

  function uploadPdf(requestId: string, file: File) {
    setServiceRequests((rows) =>
      rows.map((item) =>
        item.id === requestId
          ? {
              ...item,
              pdfName: file.name,
              pdfUrl: URL.createObjectURL(file),
            }
          : item,
      ),
    )
    setToast("PDF uploaded")
  }

  function completeRequest(requestId: string) {
    const request = serviceRequests.find((r) => r.id === requestId)

    if (!request?.pdfUrl) {
      setToast("Pehle PDF upload karo")
      return
    }

    setServiceRequests((rows) =>
      rows.map((item) =>
        item.id === requestId ? { ...item, status: "Completed" } : item,
      ),
    )

    setToast("Request completed")
  }

  function rejectRequest(requestId: string) {
    setServiceRequests((rows) =>
      rows.map((item) =>
        item.id === requestId ? { ...item, status: "Rejected" } : item,
      ),
    )

    setToast("Request rejected")
  }

  return (
    <DashboardShell
      brandLabel="Zor Print"
      roleLabel="Admin Panel"
      userName={userName}
      nav={NAV}
      active={active}
      onNavigate={setActive}
    >
      {active === "overview" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Total Users" value={`${users.length}`} sub="Registered users" tone="blue" />
            <Stat label="Revenue (₹)" value={`${totalRevenue.toLocaleString("en-IN")}`} sub="Completed requests" tone="emerald" />
            <Stat label="Pending Wallet" value={`${pendingWalletCount}`} sub="Needs review" tone="amber" />
            <Stat label="Open Complaints" value={`${openComplaintsCount}`} sub="Action required" tone="rose" />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <h3 className="text-base font-bold text-slate-800">No fake data</h3>
            <p className="mt-2 text-sm text-slate-500">
              Real users, wallet requests, complaints aur service requests yahin show honge.
            </p>
          </div>
        </div>
      )}

      {active === "users" && (
        <Panel title="Manage Users">
          {users.length === 0 ? (
            <Empty text="No registered users yet." />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Mobile</th>
                  <th className="px-4 py-3">Balance</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="text-slate-700">
                    <td className="px-4 py-3 font-mono text-xs">{u.id}</td>
                    <td className="px-4 py-3 font-medium">{u.name}</td>
                    <td className="px-4 py-3 text-slate-500">{u.mobile}</td>
                    <td className="px-4 py-3">₹{u.balance.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3">
                      <StatusPill ok={u.status === "Active"} text={u.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => toggleUser(u.id)}
                        className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-blue-400 hover:text-blue-600"
                      >
                        {u.status === "Active" ? "Block" : "Unblock"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>
      )}

      {active === "services" && (
        <Panel title="Manage Services">
          <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories
              .filter((c) => c.group !== "account")
              .map((c) => (
                <div key={c.name} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-slate-800">{c.name}</p>
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                      {c.services.length}
                    </span>
                  </div>

                  <p className="mt-1 text-xs capitalize text-slate-500">{c.group}</p>

                  <button
                    onClick={() => setToast(`Service edit option coming soon: ${c.name}`)}
                    className="mt-3 text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Edit services
                  </button>
                </div>
              ))}
          </div>
        </Panel>
      )}

      {active === "wallet" && (
        <Panel title="Wallet Requests">
          {walletReqs.length === 0 ? (
            <Empty text="No wallet requests yet." />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {walletReqs.map((w) => (
                  <tr key={w.id} className="text-slate-700">
                    <td className="px-4 py-3 font-mono text-xs">{w.id}</td>
                    <td className="px-4 py-3 font-medium">{w.user}</td>
                    <td className="px-4 py-3">₹{w.amount}</td>
                    <td className="px-4 py-3 text-slate-500">{w.method}</td>
                    <td className="px-4 py-3">
                      <StatusPill ok={w.status === "Approved"} warn={w.status === "Pending"} text={w.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {w.status === "Pending" ? (
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => resolveWallet(w.id, true)}
                            className="rounded-lg bg-emerald-600 p-1.5 text-white transition hover:bg-emerald-700"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => resolveWallet(w.id, false)}
                            className="rounded-lg bg-red-600 p-1.5 text-white transition hover:bg-red-700"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Done</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>
      )}

      {active === "transactions" && (
        <Panel title="Service Requests">
          {serviceRequests.length === 0 ? (
            <Empty text="No service requests yet. User request karega to yahan show hoga." />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Request ID</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Upload PDF</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {serviceRequests.map((r) => (
                  <tr key={r.id} className="text-slate-700">
                    <td className="px-4 py-3 font-mono text-xs">{r.id}</td>
                    <td className="px-4 py-3 font-medium">{r.user}</td>
                    <td className="px-4 py-3">{r.service}</td>
                    <td className="px-4 py-3">₹{r.amount}</td>
                    <td className="px-4 py-3 text-slate-500">{r.date}</td>
                    <td className="px-4 py-3">
                      <StatusPill
                        ok={r.status === "Completed"}
                        warn={r.status === "Pending"}
                        text={r.status}
                      />
                    </td>

                    <td className="px-4 py-3">
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (!file) return
                          uploadPdf(r.id, file)
                        }}
                        className="w-44 text-xs"
                      />

                      {r.pdfName && (
                        <p className="mt-1 max-w-44 truncate text-xs font-semibold text-emerald-600">
                          {r.pdfName}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3 text-right">
                      {r.status === "Pending" ? (
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => completeRequest(r.id)}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                          >
                            Complete
                          </button>

                          <button
                            onClick={() => rejectRequest(r.id)}
                            className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Done</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>
      )}

      {active === "complaints" && (
        <Panel title="Complaints">
          {complaints.length === 0 ? (
            <Empty text="No complaints yet." />
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {complaints.map((c) => (
                  <tr key={c.id} className="text-slate-700">
                    <td className="px-4 py-3 font-mono text-xs">{c.id}</td>
                    <td className="px-4 py-3 font-medium">{c.user}</td>
                    <td className="px-4 py-3">{c.subject}</td>
                    <td className="px-4 py-3">
                      <StatusPill ok={c.status === "Resolved"} warn={c.status === "Open"} text={c.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {c.status === "Open" ? (
                        <button
                          onClick={() => resolveComplaint(c.id)}
                          className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-emerald-400 hover:text-emerald-600"
                        >
                          Resolve
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Closed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>
      )}

      {active === "announcements" && (
        <AnnouncementsPanel
          items={announcements}
          onAdd={(text) => {
            setAnnouncements((a) => [text, ...a])
            setToast("Announcement published")
          }}
        />
      )}

      {active === "reports" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Panel title="Revenue Summary" flush>
            <div className="grid grid-cols-2 gap-3 p-5">
              <Stat label="Total Requests" value={`${serviceRequests.length}`} sub="All time" tone="blue" />
              <Stat label="Completed" value={`${completedRequests}`} sub="All time" tone="emerald" />
              <Stat label="Active Users" value={`${activeUsersCount}`} sub="Now" tone="indigo" />
              <Stat label="Revenue" value={`₹${totalRevenue.toLocaleString("en-IN")}`} sub="Completed" tone="rose" />
            </div>
          </Panel>

          <Panel title="Report Status" flush>
            <div className="p-8 text-center">
              <h3 className="text-base font-bold text-slate-800">No report data yet</h3>
              <p className="mt-2 text-sm text-slate-500">
                Real completed requests ke baad report yahan update hogi.
              </p>
            </div>
          </Panel>
        </div>
      )}

      <Toast message={toast} onClear={() => setToast(null)} />
    </DashboardShell>
  )
}

function Stat({
  label,
  value,
  sub,
  tone,
}: {
  label: string
  value: string
  sub: string
  tone: "blue" | "emerald" | "amber" | "rose" | "indigo"
}) {
  const tones: Record<string, string> = {
    blue: "from-blue-500 to-blue-700",
    emerald: "from-emerald-500 to-emerald-700",
    amber: "from-amber-500 to-orange-600",
    rose: "from-rose-500 to-red-600",
    indigo: "from-indigo-500 to-indigo-700",
  }

  return (
    <div className={`rounded-xl bg-gradient-to-br ${tones[tone]} p-4 text-white shadow-md`}>
      <p className="text-xs font-medium text-white/80">{label}</p>
      <p className="mt-1 text-2xl font-extrabold">{value}</p>
      <p className="mt-0.5 text-[11px] text-white/70">{sub}</p>
    </div>
  )
}

function Panel({
  title,
  children,
  flush,
}: {
  title: string
  children: React.ReactNode
  flush?: boolean
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-4 py-3">
        <h3 className="text-sm font-bold text-slate-700">{title}</h3>
      </div>
      <div className={flush ? "" : "overflow-x-auto"}>{children}</div>
    </section>
  )
}

function Empty({ text }: { text: string }) {
  return (
    <div className="p-8 text-center text-sm font-medium text-slate-500">
      {text}
    </div>
  )
}

function StatusPill({
  ok,
  warn,
  text,
}: {
  ok?: boolean
  warn?: boolean
  text: string
}) {
  const cls = ok
    ? "bg-emerald-100 text-emerald-700"
    : warn
      ? "bg-amber-100 text-amber-700"
      : "bg-red-100 text-red-700"

  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
      {text}
    </span>
  )
}

function AnnouncementsPanel({
  items,
  onAdd,
}: {
  items: string[]
  onAdd: (t: string) => void
}) {
  const [text, setText] = useState("")

  return (
    <div className="space-y-5">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!text.trim()) return
          onAdd(text.trim())
          setText("")
        }}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h3 className="mb-3 text-sm font-bold text-slate-700">New Announcement</h3>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          placeholder="Write a message for all retailers…"
          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
        />

        <button
          type="submit"
          className="mt-3 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow transition hover:bg-blue-700"
        >
          Publish
        </button>
      </form>

      <Panel title="Published Announcements">
        {items.length === 0 ? (
          <Empty text="No announcements published yet." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {items.map((a, i) => (
              <li key={i} className="flex items-start gap-3 px-4 py-3 text-sm text-slate-700">
                <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                {a}
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}
