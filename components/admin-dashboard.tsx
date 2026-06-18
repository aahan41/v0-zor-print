"use client"

import { useEffect, useState } from "react"
import {
  BarChart3,
  Boxes,
  Check,
  Download,
  Eye,
  FileUp,
  LayoutDashboard,
  Megaphone,
  MessageSquareWarning,
  Receipt,
  Users,
  WalletCards,
  X,
} from "lucide-react"
import { categories } from "@/lib/services-data"
import { DashboardShell, type NavItem } from "@/components/dashboard-shell"
import { Toast } from "@/components/toast"
import {
  CURRENT_USER,
  readStore,
  subscribeStore,
  updateStore,
  type ServiceRequest,
  type StoreUser,
  type WalletRequest,
  type ZorStore,
} from "@/lib/local-store"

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

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export function AdminDashboard({ userName }: { userName: string }) {
  const [active, setActive] = useState("overview")
  const [toast, setToast] = useState<string | null>(null)
  const [store, setStore] = useState<ZorStore>(() => readStore())

  useEffect(() => {
    setStore(readStore())
    return subscribeStore(() => setStore(readStore()))
  }, [])

  const users = store.users
  const walletReqs = store.walletRequests
  const complaints = store.complaints
  const serviceRequests = store.serviceRequests
  const announcements = store.announcements

  const totalRevenue = serviceRequests.filter((t) => t.status === "Completed").reduce((sum, t) => sum + t.amount, 0)
  const pendingWalletCount = walletReqs.filter((w) => w.status === "Pending").length
  const openComplaintsCount = complaints.filter((c) => c.status === "Open").length
  const activeUsersCount = users.filter((u) => u.status === "Active").length
  const completedRequests = serviceRequests.filter((t) => t.status === "Completed").length

  function toggleUser(id: string) {
    updateStore((s) => ({
      ...s,
      users: s.users.map((u) => (u.id === id ? { ...u, status: u.status === "Active" ? "Blocked" : "Active" } : u)),
    }))
    setToast("User status updated")
  }

  function resolveWallet(id: string, approve: boolean) {
    const request = walletReqs.find((w) => w.id === id)
    if (!request || request.status !== "Pending") return

    updateStore((s) => ({
      ...s,
      walletRequests: s.walletRequests.map((w) => (w.id === id ? { ...w, status: approve ? "Approved" : "Rejected" } : w)),
      users: s.users.map((u) => (approve && u.id === request.userId ? { ...u, balance: u.balance + request.amount } : u)),
    }))
    setToast(approve ? "Wallet approved aur balance add ho gaya" : "Wallet request rejected")
  }

  function resolveComplaint(id: string) {
    updateStore((s) => ({
      ...s,
      complaints: s.complaints.map((c) => (c.id === id ? { ...c, status: "Resolved" } : c)),
    }))
    setToast("Complaint marked resolved")
  }

  async function uploadPdf(requestId: string, file: File) {
    if (file.type !== "application/pdf") {
      setToast("Sirf PDF upload karein")
      return
    }

    const pdfUrl = await fileToDataUrl(file)
    updateStore((s) => ({
      ...s,
      serviceRequests: s.serviceRequests.map((item) =>
        item.id === requestId ? { ...item, pdfName: file.name, pdfUrl } : item,
      ),
    }))
    setToast("PDF uploaded. Ab Complete button dabayein.")
  }

  function completeRequest(requestId: string) {
    const request = serviceRequests.find((r) => r.id === requestId)
    if (!request?.pdfUrl) {
      setToast("Pehle PDF upload karo")
      return
    }

    updateStore((s) => ({
      ...s,
      serviceRequests: s.serviceRequests.map((item) => (item.id === requestId ? { ...item, status: "Completed" } : item)),
    }))
    setToast("Request completed. Retailer ko download PDF dikhega.")
  }

  function rejectRequest(requestId: string) {
    const request = serviceRequests.find((r) => r.id === requestId)
    updateStore((s) => ({
      ...s,
      serviceRequests: s.serviceRequests.map((item) => (item.id === requestId ? { ...item, status: "Rejected" } : item)),
      users: s.users.map((u) =>
        request && u.id === request.userId && request.status === "Pending" ? { ...u, balance: u.balance + request.amount } : u,
      ),
    }))
    setToast("Request rejected. Pending request ka amount refund ho gaya.")
  }

  function publishAnnouncement(text: string) {
    updateStore((s) => ({ ...s, announcements: [text, ...s.announcements] }))
    setToast("Announcement published")
  }

  return (
    <DashboardShell brandLabel="Zor Print" roleLabel="Admin Panel" userName={userName} nav={NAV} active={active} onNavigate={setActive}>
      {active === "overview" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Total Users" value={`${users.length}`} sub="Registered users" tone="blue" />
            <Stat label="Revenue (₹)" value={`${totalRevenue.toLocaleString("en-IN")}`} sub="Completed requests" tone="emerald" />
            <Stat label="Pending Wallet" value={`${pendingWalletCount}`} sub="Needs review" tone="amber" />
            <Stat label="Open Complaints" value={`${openComplaintsCount}`} sub="Action required" tone="rose" />
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Panel title="Latest Service Requests">
              {serviceRequests.length === 0 ? <Empty text="No service requests yet." /> : <MiniRequests items={serviceRequests.slice(0, 5)} />}
            </Panel>
            <Panel title="Latest Wallet Requests">
              {walletReqs.length === 0 ? <Empty text="No wallet requests yet." /> : <MiniWallet items={walletReqs.slice(0, 5)} />}
            </Panel>
          </div>
        </div>
      )}

      {active === "users" && (
        <Panel title="Manage Users">
          {users.length === 0 ? <Empty text="No registered users yet." /> : <UsersTable users={users} onToggle={toggleUser} />}
        </Panel>
      )}

      {active === "services" && (
        <Panel title="Manage Services">
          <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.filter((c) => c.group !== "account").map((c) => (
              <div key={c.name} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-slate-800">{c.name}</p>
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">{c.services.length}</span>
                </div>
                <p className="mt-1 text-xs capitalize text-slate-500">{c.group}</p>
                <button onClick={() => setToast(`Service edit option Supabase ke baad real database se connect hoga: ${c.name}`)} className="mt-3 text-xs font-semibold text-blue-600 hover:underline">Edit services</button>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {active === "wallet" && (
        <Panel title="Wallet Requests">
          {walletReqs.length === 0 ? <Empty text="No wallet requests yet." /> : <WalletTable walletReqs={walletReqs} onResolve={resolveWallet} />}
        </Panel>
      )}

      {active === "transactions" && (
        <Panel title="Service Requests">
          {serviceRequests.length === 0 ? <Empty text="No service requests yet. User request karega to yahan show hoga." /> : (
            <ServiceRequestTable requests={serviceRequests} onUpload={uploadPdf} onComplete={completeRequest} onReject={rejectRequest} />
          )}
        </Panel>
      )}

      {active === "complaints" && (
        <Panel title="Complaints">
          {complaints.length === 0 ? <Empty text="No complaints yet." /> : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Message</th>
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
                    <td className="px-4 py-3 max-w-xs truncate text-slate-500">{c.message}</td>
                    <td className="px-4 py-3"><StatusPill ok={c.status === "Resolved"} warn={c.status === "Open"} text={c.status} /></td>
                    <td className="px-4 py-3 text-right">
                      {c.status === "Open" ? <button onClick={() => resolveComplaint(c.id)} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white">Resolve</button> : <span className="text-xs text-slate-400">Done</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>
      )}

      {active === "announcements" && <Announcements onPublish={publishAnnouncement} items={announcements} />}

      {active === "reports" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Stat label="Active Users" value={`${activeUsersCount}`} sub="Not blocked" tone="blue" />
          <Stat label="Completed" value={`${completedRequests}`} sub="Service completed" tone="emerald" />
          <Stat label="Total Revenue" value={`₹${totalRevenue.toLocaleString("en-IN")}`} sub="Completed amount" tone="amber" />
        </div>
      )}

      <Toast message={toast} onClear={() => setToast(null)} />
    </DashboardShell>
  )
}

function UsersTable({ users, onToggle }: { users: StoreUser[]; onToggle: (id: string) => void }) {
  return (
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
            <td className="px-4 py-3"><StatusPill ok={u.status === "Active"} text={u.status} /></td>
            <td className="px-4 py-3 text-right">
              <button onClick={() => onToggle(u.id)} className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-blue-400 hover:text-blue-600">{u.status === "Active" ? "Block" : "Unblock"}</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function WalletTable({ walletReqs, onResolve }: { walletReqs: WalletRequest[]; onResolve: (id: string, approve: boolean) => void }) {
  return (
    <table className="w-full text-left text-sm">
      <thead className="bg-slate-50 text-xs uppercase text-slate-500">
        <tr>
          <th className="px-4 py-3">ID</th>
          <th className="px-4 py-3">User</th>
          <th className="px-4 py-3">Amount</th>
          <th className="px-4 py-3">UTR</th>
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
            <td className="px-4 py-3 text-slate-500">{w.utr}</td>
            <td className="px-4 py-3 text-slate-500">{w.method}</td>
            <td className="px-4 py-3"><StatusPill ok={w.status === "Approved"} warn={w.status === "Pending"} text={w.status} /></td>
            <td className="px-4 py-3 text-right">
              {w.status === "Pending" ? (
                <div className="flex justify-end gap-2">
                  <button onClick={() => onResolve(w.id, true)} className="rounded-lg bg-emerald-600 p-1.5 text-white transition hover:bg-emerald-700"><Check className="h-3.5 w-3.5" /></button>
                  <button onClick={() => onResolve(w.id, false)} className="rounded-lg bg-red-600 p-1.5 text-white transition hover:bg-red-700"><X className="h-3.5 w-3.5" /></button>
                </div>
              ) : <span className="text-xs text-slate-400">Done</span>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function ServiceRequestTable({
  requests,
  onUpload,
  onComplete,
  onReject,
}: {
  requests: ServiceRequest[]
  onUpload: (id: string, file: File) => void
  onComplete: (id: string) => void
  onReject: (id: string) => void
}) {
  return (
    <table className="w-full text-left text-sm">
      <thead className="bg-slate-50 text-xs uppercase text-slate-500">
        <tr>
          <th className="px-4 py-3">Request ID</th>
          <th className="px-4 py-3">User</th>
          <th className="px-4 py-3">Service</th>
          <th className="px-4 py-3">Details</th>
          <th className="px-4 py-3">User File</th>
          <th className="px-4 py-3">Amount</th>
          <th className="px-4 py-3">Status</th>
          <th className="px-4 py-3">Upload PDF</th>
          <th className="px-4 py-3 text-right">Action</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {requests.map((r) => (
          <tr key={r.id} className="text-slate-700 align-top">
            <td className="px-4 py-3 font-mono text-xs">{r.id}</td>
            <td className="px-4 py-3 font-medium">{r.user}</td>
            <td className="px-4 py-3">{r.service}</td>
            <td className="px-4 py-3 text-slate-500">
              <div>{r.details}</div>
              {r.mobile ? <div className="text-xs">Mobile: {r.mobile}</div> : null}
              {r.stateName ? <div className="text-xs">State: {r.stateName}</div> : null}
            </td>
            <td className="px-4 py-3">
              {r.userFileUrl ? (
                <a href={r.userFileUrl} download={r.userFileName ?? true} className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"><Eye className="h-3.5 w-3.5" />View</a>
              ) : <span className="text-xs text-slate-400">No file</span>}
            </td>
            <td className="px-4 py-3">₹{r.amount}</td>
            <td className="px-4 py-3"><StatusPill ok={r.status === "Completed"} warn={r.status === "Pending"} text={r.status} /></td>
            <td className="px-4 py-3">
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-bold text-blue-600 hover:bg-blue-50">
                <FileUp className="h-3.5 w-3.5" /> {r.pdfName ? "Change" : "Upload"}
                <input type="file" accept="application/pdf,.pdf" className="hidden" onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) onUpload(r.id, file)
                }} />
              </label>
              {r.pdfName ? <p className="mt-1 max-w-[140px] truncate text-xs text-slate-400">{r.pdfName}</p> : null}
            </td>
            <td className="px-4 py-3 text-right">
              {r.status === "Pending" ? (
                <div className="flex justify-end gap-2">
                  <button onClick={() => onComplete(r.id)} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700">Complete</button>
                  <button onClick={() => onReject(r.id)} className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700">Reject</button>
                </div>
              ) : r.pdfUrl ? (
                <a href={r.pdfUrl} download={r.pdfName ?? true} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline"><Download className="h-3.5 w-3.5" />PDF</a>
              ) : <span className="text-xs text-slate-400">Done</span>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function MiniRequests({ items }: { items: ServiceRequest[] }) {
  return <ul className="divide-y divide-slate-100">{items.map((i) => <li key={i.id} className="flex items-center justify-between px-4 py-3 text-sm"><span className="font-medium text-slate-700">{i.service}</span><StatusPill ok={i.status === "Completed"} warn={i.status === "Pending"} text={i.status} /></li>)}</ul>
}

function MiniWallet({ items }: { items: WalletRequest[] }) {
  return <ul className="divide-y divide-slate-100">{items.map((i) => <li key={i.id} className="flex items-center justify-between px-4 py-3 text-sm"><span className="font-medium text-slate-700">₹{i.amount} — {i.user}</span><StatusPill ok={i.status === "Approved"} warn={i.status === "Pending"} text={i.status} /></li>)}</ul>
}

function Announcements({ onPublish, items }: { onPublish: (text: string) => void; items: string[] }) {
  const [text, setText] = useState("")
  return (
    <div className="space-y-5">
      <form onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; onPublish(text.trim()); setText("") }} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <label className="text-sm font-bold text-slate-700">New Announcement</label>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="Retailers ke liye message..." className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30" />
        <button type="submit" className="mt-3 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow transition hover:bg-blue-700">Publish</button>
      </form>

      <Panel title="Published Announcements">
        {items.length === 0 ? <Empty text="No announcements published yet." /> : (
          <ul className="divide-y divide-slate-100">{items.map((a, i) => <li key={i} className="flex items-start gap-3 px-4 py-3 text-sm text-slate-700"><Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />{a}</li>)}</ul>
        )}
      </Panel>
    </div>
  )
}

function Stat({ label, value, sub, tone }: { label: string; value: string; sub: string; tone: "blue" | "emerald" | "amber" | "rose" }) {
  const tones: Record<string, string> = { blue: "bg-blue-600", emerald: "bg-emerald-600", amber: "bg-amber-500", rose: "bg-rose-600" }
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className={`mb-3 h-2 w-12 rounded-full ${tones[tone]}`} />
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-extrabold text-slate-800">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{sub}</p>
    </div>
  )
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-4 py-3 font-bold text-slate-800">{title}</div>
      <div className="overflow-x-auto">{children}</div>
    </div>
  )
}

function Empty({ text }: { text: string }) {
  return <div className="p-8 text-center text-sm text-slate-500">{text}</div>
}

function StatusPill({ ok, warn, text }: { ok?: boolean; warn?: boolean; text: string }) {
  const cls = ok ? "bg-emerald-100 text-emerald-700" : warn ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{text}</span>
}
