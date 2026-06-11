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
  TrendingUp,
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
  { key: "transactions", label: "Transactions", icon: Receipt },
  { key: "complaints", label: "Complaints", icon: MessageSquareWarning },
  { key: "announcements", label: "Announcements", icon: Megaphone },
  { key: "reports", label: "Reports", icon: BarChart3 },
]

type UserRow = { id: string; name: string; mobile: string; balance: number; status: "Active" | "Blocked" }
type WalletReq = { id: string; user: string; amount: number; method: string; status: "Pending" | "Approved" | "Rejected" }
type Complaint = { id: string; user: string; subject: string; status: "Open" | "Resolved" }

export function AdminDashboard({ userName }: { userName: string }) {
  const [active, setActive] = useState("overview")
  const [toast, setToast] = useState<string | null>(null)

  const [users, setUsers] = useState<UserRow[]>([
    { id: "U-1042", name: "Rahul Verma", mobile: "98xxxxxx21", balance: 1250, status: "Active" },
    { id: "U-1041", name: "Sana Khan", mobile: "97xxxxxx88", balance: 320, status: "Active" },
    { id: "U-1040", name: "Imran Ali", mobile: "90xxxxxx10", balance: 0, status: "Blocked" },
    { id: "U-1039", name: "Pooja Sharma", mobile: "96xxxxxx45", balance: 5400, status: "Active" },
  ])

  const [walletReqs, setWalletReqs] = useState<WalletReq[]>([
    { id: "WR-301", user: "Rahul Verma", amount: 1000, method: "UPI", status: "Pending" },
    { id: "WR-300", user: "Sana Khan", amount: 500, method: "Bank", status: "Pending" },
    { id: "WR-299", user: "Pooja Sharma", amount: 2000, method: "UPI", status: "Approved" },
  ])

  const [complaints, setComplaints] = useState<Complaint[]>([
    { id: "CMP-211", user: "Imran Ali", subject: "PAN card not delivered", status: "Open" },
    { id: "CMP-210", user: "Sana Khan", subject: "Wallet not credited", status: "Open" },
    { id: "CMP-209", user: "Rahul Verma", subject: "Print quality issue", status: "Resolved" },
  ])

  const [announcements, setAnnouncements] = useState<string[]>([
    "New PAN card service charges revised to ₹107.",
    "Server maintenance on Sunday 2 AM – 4 AM.",
  ])

  function toggleUser(id: string) {
    setUsers((rows) =>
      rows.map((u) => (u.id === id ? { ...u, status: u.status === "Active" ? "Blocked" : "Active" } : u)),
    )
    setToast("User status updated")
  }

  function resolveWallet(id: string, approve: boolean) {
    setWalletReqs((rows) =>
      rows.map((w) => (w.id === id ? { ...w, status: approve ? "Approved" : "Rejected" } : w)),
    )
    setToast(approve ? "Wallet request approved" : "Wallet request rejected")
  }

  function resolveComplaint(id: string) {
    setComplaints((rows) => rows.map((c) => (c.id === id ? { ...c, status: "Resolved" } : c)))
    setToast("Complaint marked resolved")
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
            <Stat label="Total Users" value={`${users.length}`} sub="+3 this week" tone="blue" />
            <Stat label="Revenue (₹)" value="48,210" sub="+12% MoM" tone="emerald" />
            <Stat label="Pending Wallet" value={`${walletReqs.filter((w) => w.status === "Pending").length}`} sub="needs review" tone="amber" />
            <Stat label="Open Complaints" value={`${complaints.filter((c) => c.status === "Open").length}`} sub="action required" tone="rose" />
          </div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-700">
                <TrendingUp className="h-4 w-4 text-blue-600" aria-hidden="true" /> Weekly Transactions
              </h3>
              <MiniBars />
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-4 text-sm font-bold text-slate-700">Top Services</h3>
              <ul className="space-y-3 text-sm">
                {["Aadhaar PVC Card", "Document Print", "New PAN Card", "Visiting Cards"].map((s, i) => (
                  <li key={s} className="flex items-center justify-between">
                    <span className="text-slate-600">{s}</span>
                    <span className="font-semibold text-slate-800">{[412, 388, 201, 142][i]}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {active === "users" && (
        <Panel title="Manage Users">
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
                    onClick={() => setToast(`Editing ${c.name} (demo)`)}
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
                          aria-label="Approve"
                          className="rounded-lg bg-emerald-600 p-1.5 text-white transition hover:bg-emerald-700"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => resolveWallet(w.id, false)}
                          aria-label="Reject"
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
        </Panel>
      )}

      {active === "transactions" && (
        <Panel title="All Transactions">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Txn ID</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                ["TXN1029", "Rahul Verma", "Aadhaar PVC Card", 50, "Success"],
                ["TXN1028", "Sana Khan", "Document Print", 5, "Success"],
                ["TXN1027", "Pooja Sharma", "New PAN Card", 107, "Pending"],
                ["TXN1026", "Rahul Verma", "Visiting Cards", 250, "Success"],
              ].map((r) => (
                <tr key={r[0] as string} className="text-slate-700">
                  <td className="px-4 py-3 font-mono text-xs">{r[0]}</td>
                  <td className="px-4 py-3 font-medium">{r[1]}</td>
                  <td className="px-4 py-3">{r[2]}</td>
                  <td className="px-4 py-3">₹{r[3]}</td>
                  <td className="px-4 py-3">
                    <StatusPill ok={r[4] === "Success"} warn={r[4] === "Pending"} text={r[4] as string} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}

      {active === "complaints" && (
        <Panel title="Complaints">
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
          <Panel title="Revenue by Category" flush>
            <div className="p-5">
              <MiniBars />
            </div>
          </Panel>
          <Panel title="Summary" flush>
            <div className="grid grid-cols-2 gap-3 p-5">
              <Stat label="Total Txns" value="1,204" sub="all time" tone="blue" />
              <Stat label="Success Rate" value="97%" sub="last 30d" tone="emerald" />
              <Stat label="Active Users" value={`${users.filter((u) => u.status === "Active").length}`} sub="now" tone="indigo" />
              <Stat label="Refunds" value="₹1,240" sub="this month" tone="rose" />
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

function Panel({ title, children, flush }: { title: string; children: React.ReactNode; flush?: boolean }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-4 py-3">
        <h3 className="text-sm font-bold text-slate-700">{title}</h3>
      </div>
      <div className={flush ? "" : "overflow-x-auto"}>{children}</div>
    </section>
  )
}

function StatusPill({ ok, warn, text }: { ok?: boolean; warn?: boolean; text: string }) {
  const cls = ok
    ? "bg-emerald-100 text-emerald-700"
    : warn
      ? "bg-amber-100 text-amber-700"
      : "bg-red-100 text-red-700"
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{text}</span>
}

function MiniBars() {
  const data = [40, 65, 50, 80, 60, 95, 75]
  const days = ["M", "T", "W", "T", "F", "S", "S"]
  return (
    <div className="flex h-40 items-end gap-3">
      {data.map((v, i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-2">
          <div
            className="w-full rounded-t-md bg-gradient-to-t from-blue-600 to-blue-400"
            style={{ height: `${v}%` }}
            aria-hidden="true"
          />
          <span className="text-xs text-slate-400">{days[i]}</span>
        </div>
      ))}
    </div>
  )
}

function AnnouncementsPanel({ items, onAdd }: { items: string[]; onAdd: (t: string) => void }) {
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
        <button type="submit" className="mt-3 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow transition hover:bg-blue-700">
          Publish
        </button>
      </form>
      <Panel title="Published Announcements">
        <ul className="divide-y divide-slate-100">
          {items.map((a, i) => (
            <li key={i} className="flex items-start gap-3 px-4 py-3 text-sm text-slate-700">
              <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
              {a}
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  )
}
