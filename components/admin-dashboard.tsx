"use client"

import type React from "react"
import { useEffect, useState } from "react"
import {
  BarChart3,
  Check,
  Download,
  Edit2,
  FileUp,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Package,
  Plus,
  Receipt,
  Save,
  Trash2,
  UserPlus,
  Users,
  Wallet,
  X,
} from "lucide-react"
import { DashboardShell, type NavItem } from "@/components/dashboard-shell"
import { Toast } from "@/components/toast"
import { supabase } from "@/lib/supabase"

type UserRow = {
  id: string
  retailer_id: string | null
  name: string | null
  email: string | null
  mobile: string | null
  password: string | null
  balance: number | null
  status: string | null
  created_at: string | null
}

type WalletRequest = {
  id: string
  user_id: string | null
  amount: number | null
  utr: string | null
  method: string | null
  status: string | null
  created_at: string | null
}

type ServiceRequest = {
  id: string
  user_id: string | null
  service?: string | null
  service_name?: string | null
  category: string | null
  details: string | null
  amount?: number | null
  charge?: number | null
  status: string | null
  mobile?: string | null
  user_mobile?: string | null
  retailer_mobile?: string | null
  user_file_name: string | null
  user_file_url: string | null
  pdf_name: string | null
  pdf_url: string | null
  result_url?: string | null
  created_at: string | null
}

type Complaint = {
  id: string
  user_id: string | null
  subject: string | null
  message: string | null
  status: string | null
  created_at: string | null
}

type Announcement = {
  id: string
  message: string | null
  created_at: string | null
}

type ServiceRow = {
  id: string
  name: string
  category: string
  rate?: number | null
  charge?: number | null
  status?: string | null
  active?: boolean | null
  created_at: string | null
}

function getServiceCharge(svc: ServiceRow) {
  return Number(svc.charge ?? svc.rate ?? 0)
}

function isServiceActive(svc: ServiceRow) {
  if (typeof svc.active === "boolean") return svc.active
  return (svc.status || "Active").toLowerCase() === "active"
}

function getRequestServiceName(req: ServiceRequest) {
  return req.service_name ?? req.service ?? "-"
}

function getRequestCharge(req: ServiceRequest) {
  return Number(req.charge ?? req.amount ?? 0)
}

const NAV: NavItem[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "users", label: "Manage Users", icon: Users },
  { key: "services", label: "Manage Services", icon: Package },
  { key: "ratelist", label: "Rate List", icon: Receipt },
  { key: "wallet", label: "Wallet Requests", icon: Wallet },
  { key: "transactions", label: "Service Requests", icon: Receipt },
  { key: "complaints", label: "Complaints", icon: MessageSquare },
  { key: "announcements", label: "Announcements", icon: Megaphone },
  { key: "reports", label: "Reports", icon: BarChart3 },
]

export function AdminDashboard({ userName }: { userName: string }) {
  const [active, setActive] = useState("overview")
  const [toast, setToast] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const [users, setUsers] = useState<UserRow[]>([])
  const [walletReqs, setWalletReqs] = useState<WalletRequest[]>([])
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([])
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [services, setServices] = useState<ServiceRow[]>([])

  async function loadData() {
    setLoading(true)

    const [u, w, s, c, a, svc] = await Promise.all([
      supabase.from("users").select("*").order("created_at", { ascending: false }),
      supabase.from("wallet_requests").select("*").order("created_at", { ascending: false }),
      supabase.from("service_requests").select("*").order("created_at", { ascending: false }),
      supabase.from("complaints").select("*").order("created_at", { ascending: false }),
      supabase.from("announcements").select("*").order("created_at", { ascending: false }),
      supabase.from("services").select("*").order("created_at", { ascending: false }),
    ])

    setUsers((u.data as UserRow[]) ?? [])
    setWalletReqs((w.data as WalletRequest[]) ?? [])
    setServiceRequests((s.data as ServiceRequest[]) ?? [])
    setComplaints((c.data as Complaint[]) ?? [])
    setAnnouncements((a.data as Announcement[]) ?? [])
    setServices((svc.data as ServiceRow[]) ?? [])

    setLoading(false)
  }

  async function refreshCounts() {
    const [w, s, c] = await Promise.all([
      supabase.from("wallet_requests").select("*").order("created_at", { ascending: false }),
      supabase.from("service_requests").select("*").order("created_at", { ascending: false }),
      supabase.from("complaints").select("*").order("created_at", { ascending: false }),
    ])

    setWalletReqs((w.data as WalletRequest[]) ?? [])
    setServiceRequests((s.data as ServiceRequest[]) ?? [])
    setComplaints((c.data as Complaint[]) ?? [])
  }

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    const channel = supabase
      .channel("admin-notifications")
      .on("postgres_changes", { event: "*", schema: "public", table: "wallet_requests" }, () => {
        refreshCounts()
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "service_requests" }, () => {
        refreshCounts()
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "complaints" }, () => {
        refreshCounts()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  function userNameById(id?: string | null) {
    return users.find((u) => u.id === id)?.name || "Unknown User"
  }

  async function createUser(payload: {
    name: string
    mobile: string
    password: string
    type: "retailer" | "distributor"
  }) {
    const retailerId = `${payload.type === "distributor" ? "DST" : "RTL"}${Date.now().toString().slice(-6)}`

    const { error } = await supabase.from("users").insert({
      retailer_id: retailerId,
      name: payload.name,
      mobile: payload.mobile,
      password: payload.password,
      email: "",
      balance: 0,
      status: "Active",
    })

    if (error) {
      setToast(error.message)
      return
    }

    setToast("User created")
    loadData()
  }

  async function deleteUser(id: string) {
    if (!confirm("User delete karna hai?")) return

    const { error } = await supabase.from("users").delete().eq("id", id)

    if (error) {
      setToast(error.message)
      return
    }

    setToast("User deleted")
    loadData()
  }

  async function toggleUser(user: UserRow) {
    const nextStatus = user.status === "Blocked" ? "Active" : "Blocked"

    const { error } = await supabase.from("users").update({ status: nextStatus }).eq("id", user.id)

    if (error) {
      setToast(error.message)
      return
    }

    setToast(`User ${nextStatus}`)
    loadData()
  }

  async function updateBalance(user: UserRow) {
    const amountText = prompt("Amount enter karo. Add ke liye 500, deduct ke liye -500")
    if (!amountText) return

    const amount = Number(amountText)

    if (Number.isNaN(amount)) {
      setToast("Invalid amount")
      return
    }

    const next = Math.max(0, Number(user.balance ?? 0) + amount)

    const { error } = await supabase.from("users").update({ balance: next }).eq("id", user.id)

    if (error) {
      setToast(error.message)
      return
    }

    setToast("Balance updated")
    loadData()
  }

  async function addService(name: string, category: string, rate: number) {
    const cleanName = name.trim()
    const cleanCategory = category.trim()
    const cleanRate = Number(rate)

    if (!cleanName || !cleanCategory) {
      setToast("Name aur Category zaroori hai")
      return
    }

    if (!cleanRate || cleanRate <= 0) {
      setToast("Rate sahi dalo")
      return
    }

    const { error } = await supabase.from("services").insert([
      {
        name: cleanName,
        category: cleanCategory,
        rate: cleanRate,
        charge: cleanRate,
        status: "Active",
        active: true,
      },
    ])

    if (error) {
      console.error(error)
      setToast(error.message)
      return
    }

    setToast("Service Added Successfully")
    await loadData()
  }

  async function updateService(id: string, name: string, category: string, rate: number) {
    const cleanName = name.trim()
    const cleanCategory = category.trim()
    const cleanRate = Number(rate)

    if (!cleanName || !cleanCategory) {
      setToast("Name aur Category zaroori hai")
      return
    }

    if (!cleanRate || cleanRate <= 0) {
      setToast("Rate sahi dalo")
      return
    }

    const { error } = await supabase
      .from("services")
      .update({
        name: cleanName,
        category: cleanCategory,
        rate: cleanRate,
        charge: cleanRate,
      })
      .eq("id", id)

    if (error) {
      setToast(error.message)
      return
    }

    setToast("Service updated")
    await loadData()
  }

  async function saveRates(changes: { id: string; rate: number }[]) {
    if (changes.some((c) => !(c.rate > 0))) {
      setToast("Har rate 0 se zyada hona chahiye")
      return false
    }

    const results = await Promise.all(
      changes.map((c) => supabase.from("services").update({ rate: c.rate, charge: c.rate }).eq("id", c.id)),
    )
    const failed = results.find((r) => r.error)

    setToast(failed?.error ? failed.error.message : "Rate list update ho gayi")
    await loadData()
    return !failed
  }

  async function toggleService(svc: ServiceRow) {
    const nextActive = !isServiceActive(svc)

    const { error } = await supabase
      .from("services")
      .update({
        active: nextActive,
        status: nextActive ? "Active" : "Inactive",
      })
      .eq("id", svc.id)

    if (error) {
      setToast(error.message)
      return
    }

    setToast(isServiceActive(svc) ? "Service deactivated" : "Service activated")
    await loadData()
  }

  async function deleteService(id: string) {
    if (!confirm("Service delete karna hai?")) return

    const { error } = await supabase.from("services").delete().eq("id", id)

    if (error) {
      setToast(error.message)
      return
    }

    setToast("Service deleted")
    await loadData()
  }

  async function resolveWallet(req: WalletRequest, approve: boolean) {
    if (req.status !== "Pending") return

    const { error: walletError } = await supabase
      .from("wallet_requests")
      .update({ status: approve ? "Approved" : "Rejected" })
      .eq("id", req.id)

    if (walletError) {
      setToast(walletError.message)
      return
    }

    if (approve && req.user_id) {
      const user = users.find((u) => u.id === req.user_id)
      const next = Number(user?.balance ?? 0) + Number(req.amount ?? 0)
      await supabase.from("users").update({ balance: next }).eq("id", req.user_id)
    }

    setToast(approve ? "Wallet approved" : "Wallet rejected")
    loadData()
  }

  async function uploadResultFile(requestId: string, file: File) {
    const ext = file.name.split(".").pop() || "pdf"
    const path = `results/${requestId}-${Date.now()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from("documents")
      .upload(path, file, { upsert: true, contentType: file.type })

    if (uploadError) {
      setToast(uploadError.message)
      return
    }

    const { data } = supabase.storage.from("documents").getPublicUrl(path)

    const { error } = await supabase
      .from("service_requests")
      .update({ pdf_name: file.name, pdf_url: data.publicUrl })
      .eq("id", requestId)

    if (error) {
      setToast(error.message)
      return
    }

    setToast("Result file uploaded")
    loadData()
  }

  async function completeRequest(req: ServiceRequest) {
    if (!req.pdf_url && !req.result_url) {
      setToast("Pehle PDF/JPG file upload karo")
      return
    }

    const { error } = await supabase.from("service_requests").update({ status: "Completed" }).eq("id", req.id)

    if (error) {
      setToast(error.message)
      return
    }

    setToast("Request completed")
    loadData()
  }

  async function rejectRequest(req: ServiceRequest) {
    const { error } = await supabase.from("service_requests").update({ status: "Rejected" }).eq("id", req.id)

    if (error) {
      setToast(error.message)
      return
    }

    if (req.user_id) {
      const user = users.find((u) => u.id === req.user_id)
      const next = Number(user?.balance ?? 0) + getRequestCharge(req)
      await supabase.from("users").update({ balance: next }).eq("id", req.user_id)
    }

    setToast("Request rejected and refunded")
    loadData()
  }

  async function resolveComplaint(id: string) {
    const { error } = await supabase.from("complaints").update({ status: "Resolved" }).eq("id", id)

    if (error) {
      setToast(error.message)
      return
    }

    setToast("Complaint resolved")
    loadData()
  }

  async function publishAnnouncement(message: string) {
    const { error } = await supabase.from("announcements").insert({ message })

    if (error) {
      setToast(error.message)
      return
    }

    setToast("Announcement published")
    loadData()
  }

  async function deleteAnnouncement(id: string) {
    const { error } = await supabase.from("announcements").delete().eq("id", id)

    if (error) {
      setToast(error.message)
      return
    }

    setToast("Announcement deleted")
    loadData()
  }

  const totalRevenue = serviceRequests
    .filter((r) => r.status === "Completed")
    .reduce((sum, r) => sum + getRequestCharge(r), 0)

  const pendingWallet = walletReqs.filter((w) => w.status === "Pending").length
  const pendingServiceRequests = serviceRequests.filter((r) => r.status === "Pending").length
  const openComplaints = complaints.filter((c) => c.status === "Open").length
  const activeUsers = users.filter((u) => u.status === "Active").length
  const completedRequests = serviceRequests.filter((r) => r.status === "Completed").length

  const notificationCount = pendingWallet + pendingServiceRequests + openComplaints

  return (
    <DashboardShell
      brandLabel="Zor Print"
      roleLabel="Admin Panel"
      userName={userName}
      nav={NAV}
      active={active}
      onNavigate={setActive}
      notificationCount={notificationCount}
      onBellClick={() => setActive("overview")}
    >
      {loading && <div className="rounded-xl bg-white p-5 text-sm text-slate-500">Loading...</div>}

      {!loading && active === "overview" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Total Users" value={`${users.length}`} sub="Registered users" tone="blue" />
            <Stat label="Revenue" value={`₹${totalRevenue.toLocaleString("en-IN")}`} sub="Completed requests" tone="emerald" />
            <Stat label="Pending Wallet" value={`${pendingWallet}`} sub="Needs review" tone="amber" onClick={() => setActive("wallet")} />
            <Stat label="Open Complaints" value={`${openComplaints}`} sub="Action required" tone="rose" onClick={() => setActive("complaints")} />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Stat label="Pending Service Requests" value={`${pendingServiceRequests}`} sub="Awaiting completion" tone="blue" onClick={() => setActive("transactions")} />
            <Stat label="Total Pending Actions" value={`${notificationCount}`} sub="Wallet + Requests + Complaints" tone="amber" />
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Panel title="Latest Service Requests">
              {serviceRequests.length === 0 ? <Empty text="No service requests yet." /> : <MiniRequests items={serviceRequests.slice(0, 5)} />}
            </Panel>

            <Panel title="Latest Wallet Requests">
              {walletReqs.length === 0 ? <Empty text="No wallet requests yet." /> : <MiniWallet items={walletReqs.slice(0, 5)} userNameById={userNameById} />}
            </Panel>
          </div>
        </div>
      )}

      {!loading && active === "users" && (
        <Panel title="Manage Users">
          <CreateUserForm onCreate={createUser} />
          {users.length === 0 ? <Empty text="No users yet." /> : <UsersTable users={users} onDelete={deleteUser} onToggle={toggleUser} onBalance={updateBalance} />}
        </Panel>
      )}

      {!loading && active === "services" && (
        <div className="space-y-5">
          <AddServiceForm onAdd={addService} />
          <Panel title="All Services">
            {services.length === 0 ? (
              <Empty text="Koi service nahi hai. Upar se add karo." />
            ) : (
              <ServicesTable services={services} onUpdate={updateService} onToggle={toggleService} onDelete={deleteService} />
            )}
          </Panel>
        </div>
      )}

      {!loading && active === "ratelist" && (
        <Panel title="Rate List">
          {services.length === 0 ? (
            <Empty text="Koi service nahi hai. Manage Services se add karo." />
          ) : (
            <RateList services={services} onSave={saveRates} />
          )}
        </Panel>
      )}

      {!loading && active === "wallet" && (
        <Panel title="Wallet Requests">
          {walletReqs.length === 0 ? <Empty text="No wallet requests yet." /> : <WalletTable walletReqs={walletReqs} users={users} userNameById={userNameById} onResolve={resolveWallet} />}
        </Panel>
      )}

      {!loading && active === "transactions" && (
        <Panel title="Service Requests">
          {serviceRequests.length === 0 ? (
            <Empty text="No service requests yet." />
          ) : (
            <ServiceTable requests={serviceRequests} userNameById={userNameById} onUpload={uploadResultFile} onComplete={completeRequest} onReject={rejectRequest} />
          )}
        </Panel>
      )}

      {!loading && active === "complaints" && (
        <Panel title="Complaints">
          {complaints.length === 0 ? <Empty text="No complaints yet." /> : <ComplaintsTable complaints={complaints} userNameById={userNameById} onResolve={resolveComplaint} />}
        </Panel>
      )}

      {!loading && active === "announcements" && <Announcements items={announcements} onPublish={publishAnnouncement} onDelete={deleteAnnouncement} />}

      {!loading && active === "reports" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Stat label="Active Users" value={`${activeUsers}`} sub="Not blocked" tone="blue" />
          <Stat label="Completed" value={`${completedRequests}`} sub="Service completed" tone="emerald" />
          <Stat label="Total Revenue" value={`₹${totalRevenue.toLocaleString("en-IN")}`} sub="Completed amount" tone="amber" />
        </div>
      )}

      <Toast message={toast} onClear={() => setToast(null)} />
    </DashboardShell>
  )
}

function AddServiceForm({ onAdd }: { onAdd: (name: string, category: string, rate: number) => void }) {
  const [name, setName] = useState("")
  const [category, setCategory] = useState("")
  const [rate, setRate] = useState("")

  return (
    <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
      <div className="border-b px-4 py-3 font-bold text-slate-800">New Service Add Karo</div>

      <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-4">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Service Name (e.g. Voter PDF)" className="rounded-lg border px-3 py-2 text-sm" />
        <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category (e.g. Voter Services)" className="rounded-lg border px-3 py-2 text-sm" />
        <input type="number" value={rate} onChange={(e) => setRate(e.target.value)} placeholder="Rate (₹)" className="rounded-lg border px-3 py-2 text-sm" />

        <button
          type="button"
          onClick={() => {
            onAdd(name, category, Number(rate) || 0)
            if (name.trim() && category.trim() && Number(rate) > 0) {
              setName("")
              setCategory("")
              setRate("")
            }
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-bold text-white"
        >
          <Plus className="h-4 w-4" /> Add Service
        </button>
      </div>
    </div>
  )
}

function RateList({
  services,
  onSave,
}: {
  services: ServiceRow[]
  onSave: (changes: { id: string; rate: number }[]) => Promise<boolean>
}) {
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  const changes = services
    .filter((s) => drafts[s.id] !== undefined && Number(drafts[s.id]) !== getServiceCharge(s))
    .map((s) => ({ id: s.id, rate: Number(drafts[s.id]) }))

  async function save() {
    setSaving(true)
    await onSave(changes)
    setSaving(false)
  }

  return (
    <div>
      <div className="divide-y divide-slate-100">
        {services.map((s) => (
          <label key={s.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
            <span className="font-medium text-slate-700">
              {s.name}
              {!isServiceActive(s) && <span className="ml-2 text-xs text-red-600">(Inactive)</span>}
            </span>
            <span className="flex items-center gap-1">
              ₹
              <input
                type="number"
                min="1"
                value={drafts[s.id] ?? String(getServiceCharge(s))}
                onChange={(e) => setDrafts({ ...drafts, [s.id]: e.target.value })}
                className="w-28 rounded-lg border px-3 py-2 text-sm"
              />
            </span>
          </label>
        ))}
      </div>
      <div className="border-t p-4">
        <button
          onClick={save}
          disabled={saving || changes.length === 0}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
        >
          {saving ? "Saving..." : `Save Rates (${changes.length})`}
        </button>
      </div>
    </div>
  )
}

function ServicesTable({
  services,
  onUpdate,
  onToggle,
  onDelete,
}: {
  services: ServiceRow[]
  onUpdate: (id: string, name: string, category: string, rate: number) => void
  onToggle: (svc: ServiceRow) => void
  onDelete: (id: string) => void
}) {
  const [editId, setEditId] = useState<string | null>(null)
  const [editName, setEditName] = useState("")
  const [editCategory, setEditCategory] = useState("")
  const [editRate, setEditRate] = useState("")

  function startEdit(svc: ServiceRow) {
    setEditId(svc.id)
    setEditName(svc.name)
    setEditCategory(svc.category)
    setEditRate(String(getServiceCharge(svc)))
  }

  function saveEdit() {
    if (!editId) return
    onUpdate(editId, editName, editCategory, Number(editRate) || 0)
    setEditId(null)
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Service Name</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Rate (₹)</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {services.map((svc) => (
            <tr key={svc.id} className="text-slate-700">
              <td className="px-4 py-3">
                {editId === svc.id ? <input value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full rounded border px-2 py-1 text-sm" /> : <span className="font-medium">{svc.name}</span>}
              </td>

              <td className="px-4 py-3">
                {editId === svc.id ? <input value={editCategory} onChange={(e) => setEditCategory(e.target.value)} className="w-full rounded border px-2 py-1 text-sm" /> : svc.category}
              </td>

              <td className="px-4 py-3">
                {editId === svc.id ? <input type="number" value={editRate} onChange={(e) => setEditRate(e.target.value)} className="w-24 rounded border px-2 py-1 text-sm" /> : <span className="font-semibold text-blue-700">₹{getServiceCharge(svc)}</span>}
              </td>

              <td className="px-4 py-3">
                <StatusPill text={isServiceActive(svc) ? "Active" : "Inactive"} ok={isServiceActive(svc)} />
              </td>

              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-2">
                  {editId === svc.id ? (
                    <button onClick={saveEdit} className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-1 text-xs font-bold text-white">
                      <Save className="h-3 w-3" /> Save
                    </button>
                  ) : (
                    <button onClick={() => startEdit(svc)} className="inline-flex items-center gap-1 rounded bg-blue-600 px-2 py-1 text-xs font-bold text-white">
                      <Edit2 className="h-3 w-3" /> Edit
                    </button>
                  )}

                  <button onClick={() => onToggle(svc)} className={`rounded px-2 py-1 text-xs font-bold text-white ${isServiceActive(svc) ? "bg-amber-500" : "bg-emerald-600"}`}>
                    {isServiceActive(svc) ? "Deactivate" : "Activate"}
                  </button>

                  <button onClick={() => onDelete(svc.id)} className="inline-flex items-center gap-1 rounded bg-red-600 px-2 py-1 text-xs font-bold text-white">
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function CreateUserForm({
  onCreate,
}: {
  onCreate: (p: { name: string; mobile: string; password: string; type: "retailer" | "distributor" }) => void
}) {
  const [name, setName] = useState("")
  const [mobile, setMobile] = useState("")
  const [password, setPassword] = useState("")
  const [type, setType] = useState<"retailer" | "distributor">("retailer")

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()

        if (!name || mobile.length !== 10 || password.length < 6) {
          return alert("Name, 10 digit mobile aur 6 digit password zaroori hai")
        }

        onCreate({ name, mobile, password, type })
        setName("")
        setMobile("")
        setPassword("")
        setType("retailer")
      }}
      className="grid grid-cols-1 gap-3 border-b border-slate-100 p-4 md:grid-cols-5"
    >
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className="rounded-lg border px-3 py-2 text-sm" />
      <input value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="Mobile" className="rounded-lg border px-3 py-2 text-sm" />
      <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="rounded-lg border px-3 py-2 text-sm" />

      <select value={type} onChange={(e) => setType(e.target.value as "retailer" | "distributor")} className="rounded-lg border px-3 py-2 text-sm">
        <option value="retailer">Retailer</option>
        <option value="distributor">Distributor</option>
      </select>

      <button className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-bold text-white">
        <UserPlus className="h-4 w-4" /> Create
      </button>
    </form>
  )
}

function UsersTable({
  users,
  onDelete,
  onToggle,
  onBalance,
}: {
  users: UserRow[]
  onDelete: (id: string) => void
  onToggle: (u: UserRow) => void
  onBalance: (u: UserRow) => void
}) {
  return (
    <Table headers={["Retailer ID", "Name", "Email", "Mobile", "Balance", "Status", "Join Date", "Action"]}>
      {users.map((u) => (
        <tr key={u.id} className="text-slate-700">
          <td className="px-4 py-3 font-mono text-xs">{u.retailer_id || "-"}</td>
          <td className="px-4 py-3 font-medium">{u.name || "-"}</td>
          <td className="px-4 py-3">{u.email || "-"}</td>
          <td className="px-4 py-3">{u.mobile || "-"}</td>
          <td className="px-4 py-3">₹{Number(u.balance ?? 0).toLocaleString("en-IN")}</td>
          <td className="px-4 py-3">
            <StatusPill text={u.status || "Active"} ok={u.status === "Active"} />
          </td>
          <td className="px-4 py-3 text-xs text-slate-500">{u.created_at ? new Date(u.created_at).toLocaleDateString("en-IN") : "-"}</td>
          <td className="px-4 py-3">
            <div className="flex flex-wrap gap-2">
              <button onClick={() => onBalance(u)} className="rounded bg-blue-600 px-2 py-1 text-xs font-bold text-white">
                Balance
              </button>
              <button onClick={() => onToggle(u)} className="rounded bg-amber-500 px-2 py-1 text-xs font-bold text-white">
                {u.status === "Blocked" ? "Unblock" : "Block"}
              </button>
              <button onClick={() => onDelete(u.id)} className="rounded bg-red-600 px-2 py-1 text-xs font-bold text-white">
                Delete
              </button>
            </div>
          </td>
        </tr>
      ))}
    </Table>
  )
}

function WalletTable({
  walletReqs,
  users,
  userNameById,
  onResolve,
}: {
  walletReqs: WalletRequest[]
  users: UserRow[]
  userNameById: (id?: string | null) => string
  onResolve: (w: WalletRequest, approve: boolean) => void
}) {
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("All")

  function getUserById(id?: string | null) {
    return users.find((u) => u.id === id) ?? null
  }

  function getWalletStatus(w: WalletRequest) {
    return (w.status || "Pending").trim()
  }

  const filteredWalletReqs = walletReqs.filter((w) => {
    const user = getUserById(w.user_id)
    const q = search.trim().toLowerCase()
    const status = getWalletStatus(w)

    const matchesStatus = statusFilter === "All" || status.toLowerCase() === statusFilter.toLowerCase()

    const text = [
      w.id,
      userNameById(w.user_id),
      user?.retailer_id,
      user?.mobile,
      w.utr,
      w.method,
      String(w.amount ?? ""),
      status,
      (w as any).user_name,
      (w as any).mobile,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()

    return matchesStatus && (!q || text.includes(q))
  })

  const totalRequests = walletReqs.length
  const pendingRequests = walletReqs.filter((w) => getWalletStatus(w).toLowerCase() === "pending").length
  const approvedAmount = walletReqs
    .filter((w) => getWalletStatus(w).toLowerCase() === "approved")
    .reduce((sum, w) => sum + Number(w.amount ?? 0), 0)
  const pendingAmount = walletReqs
    .filter((w) => getWalletStatus(w).toLowerCase() === "pending")
    .reduce((sum, w) => sum + Number(w.amount ?? 0), 0)

  return (
    <div className="space-y-4 p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">Total Requests</p>
          <p className="mt-1 text-2xl font-black text-blue-700">{totalRequests}</p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">Pending Requests</p>
          <p className="mt-1 text-2xl font-black text-amber-600">{pendingRequests}</p>
        </div>

        <div className="rounded-2xl border border-orange-200 bg-orange-50 p-4 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">Pending Amount</p>
          <p className="mt-1 text-2xl font-black text-orange-700">₹{pendingAmount.toLocaleString("en-IN")}</p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">Approved Amount</p>
          <p className="mt-1 text-2xl font-black text-emerald-700">₹{approvedAmount.toLocaleString("en-IN")}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 md:flex-row md:items-center md:justify-between">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, mobile, UTR, amount..."
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 md:max-w-md"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
        >
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="min-w-[1120px] w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Retailer</th>
              <th className="px-4 py-3">Mobile</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">UTR</th>
              <th className="px-4 py-3">Proof</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {filteredWalletReqs.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-8 text-center text-sm font-semibold text-slate-500">
                  Koi wallet request match nahi hui.
                </td>
              </tr>
            ) : (
              filteredWalletReqs.map((w) => {
                const user = getUserById(w.user_id)
                const status = getWalletStatus(w)
                const proofUrl = (w as any).payment_proof_url || (w as any).proof_url || (w as any).screenshot_url || (w as any).file_url || ""

                return (
                  <tr key={w.id} className="align-top text-slate-700">
                    <td className="px-4 py-3 font-mono text-xs">{w.id.slice(0, 8)}</td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{userNameById(w.user_id)}</div>
                      <div className="mt-0.5 text-xs font-mono text-slate-500">{user?.retailer_id || "-"}</div>
                    </td>
                    <td className="px-4 py-3 font-semibold">{user?.mobile || (w as any).mobile || "-"}</td>
                    <td className="px-4 py-3 font-black text-emerald-700">₹{Number(w.amount ?? 0).toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3">{w.method || "-"}</td>
                    <td className="px-4 py-3 font-mono text-xs">{w.utr || "-"}</td>
                    <td className="px-4 py-3">
                      {proofUrl ? (
                        <a href={proofUrl} target="_blank" rel="noreferrer" className="rounded bg-blue-50 px-2 py-1 text-xs font-bold text-blue-700 underline">
                          View
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">No proof</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {w.created_at ? new Date(w.created_at).toLocaleString("en-IN") : "-"}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill text={status} warn={status === "Pending"} ok={status === "Approved"} />
                    </td>
                    <td className="px-4 py-3">
                      {status === "Pending" ? (
                        <div className="flex flex-wrap gap-2">
                          <button onClick={() => onResolve(w, true)} className="inline-flex items-center gap-1 rounded bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700">
                            <Check className="h-3.5 w-3.5" /> Approve
                          </button>
                          <button onClick={() => onResolve(w, false)} className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700">
                            <X className="h-3.5 w-3.5" /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs font-bold text-slate-500">Done</span>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function ServiceTable({
  requests,
  userNameById,
  onUpload,
  onComplete,
  onReject,
}: {
  requests: ServiceRequest[]
  userNameById: (id?: string | null) => string
  onUpload: (id: string, file: File) => void
  onComplete: (r: ServiceRequest) => void
  onReject: (r: ServiceRequest) => void
}) {
  return (
    <Table headers={["ID", "User", "Service", "Details", "User File", "Result", "Status", "Action"]}>
      {requests.map((r) => (
        <tr key={r.id} className="text-slate-700 align-top">
          <td className="px-4 py-3 font-mono text-xs">{r.id.slice(0, 8)}</td>
          <td className="px-4 py-3 font-medium">{userNameById(r.user_id)}</td>
          <td className="px-4 py-3 font-medium text-slate-800">{getRequestServiceName(r)}<br /><span className="text-xs font-bold text-emerald-600">₹{getRequestCharge(r)}</span></td>

          <td className="px-4 py-3">
            <FormattedDetails details={r.details} />
          </td>

          <td className="px-4 py-3">
            {r.user_file_url ? (
              <a href={r.user_file_url} target="_blank" rel="noreferrer" className="text-blue-600 underline">
                View
              </a>
            ) : (
              "No file"
            )}
          </td>

          <td className="px-4 py-3">
            <label className="inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-1 text-xs font-bold text-blue-600">
              <FileUp className="h-3 w-3" /> Upload
              <input
                hidden
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) onUpload(r.id, file)
                }}
              />
            </label>

            {r.pdf_url || r.result_url ? (
              <a href={r.pdf_url ?? r.result_url ?? "#"} target="_blank" rel="noreferrer" className="ml-2 inline-flex text-emerald-600">
                <Download className="h-4 w-4" />
              </a>
            ) : null}
          </td>

          <td className="px-4 py-3">
            <StatusPill text={r.status || "Pending"} warn={r.status === "Pending"} ok={r.status === "Completed"} />
          </td>

          <td className="px-4 py-3">
            {r.status === "Pending" ? (
              <div className="flex gap-2">
                <button onClick={() => onComplete(r)} className="rounded bg-emerald-600 px-2 py-1 text-xs font-bold text-white">
                  Complete
                </button>
                <button onClick={() => onReject(r)} className="rounded bg-red-600 px-2 py-1 text-xs font-bold text-white">
                  Reject
                </button>
              </div>
            ) : (
              "Done"
            )}
          </td>
        </tr>
      ))}
    </Table>
  )
}

function FormattedDetails({ details }: { details: string | null }) {
  if (!details) {
    return <span className="text-xs text-slate-400">No details</span>
  }

  const rawText = String(details)
    .replace(/\r/g, "")
    .replace(/\n+/g, " ")
    .replace(/\s+/g, " ")
    .trim()

  const fieldNames = [
    "Service",
    "Name",
    "Gender",
    "Date of Birth",
    "Place of Birth",
    "Father Name",
    "Mother Name",
    "State",
    "Permanent Address",
    "Address at time of Birth",
    "Address at Birth",
    "Date of Registration",
    "Date of Issue",
    "Mobile Number",
    "Mobile",
    "Phone",
    "Pin Code",
    "Pincode",
    "PIN",
    "District",
    "Registration Number",
    "Email ID",
    "Aadhaar Number",
    "Child Aadhaar",
    "Father Aadhaar",
    "Mother Aadhaar",
    "Full Address",
    "Notes",
  ]

  const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

  const matches: { label: string; index: number; end: number }[] = []

  fieldNames.forEach((field) => {
    const regex = new RegExp(`(^|\\s)(${escapeRegExp(field)})\\s*:`, "gi")
    let match: RegExpExecArray | null

    while ((match = regex.exec(rawText)) !== null) {
      const labelStart = match.index + match[1].length
      matches.push({
        label: match[2],
        index: labelStart,
        end: regex.lastIndex,
      })
    }
  })

  const uniqueMatches = matches
    .sort((a, b) => {
      if (a.index !== b.index) return a.index - b.index
      return b.label.length - a.label.length
    })
    .filter((item, index, arr) => {
      const previous = arr[index - 1]
      return !previous || previous.index !== item.index
    })

  let finalLines =
    uniqueMatches.length > 0
      ? uniqueMatches.map((item, index) => {
          const next = uniqueMatches[index + 1]
          return {
            label: item.label,
            value: rawText.slice(item.end, next ? next.index : rawText.length).trim(),
          }
        })
      : [{ label: "Details", value: rawText }]

  // Fix old saved rows where parser split:
  // Father Name: - + Name: NABAB TADAVI
  // Mother Name: - + Name: ASHA NABAB TADAVI
  const fixedLines: { label: string; value: string }[] = []

  for (let i = 0; i < finalLines.length; i++) {
    const current = finalLines[i]
    const next = finalLines[i + 1]

    if (
      current.label.toLowerCase() === "father name" &&
      (!current.value || current.value === "-") &&
      next?.label.toLowerCase() === "name"
    ) {
      fixedLines.push({ label: "Father Name", value: next.value })
      i++
      continue
    }

    if (
      current.label.toLowerCase() === "mother name" &&
      (!current.value || current.value === "-") &&
      next?.label.toLowerCase() === "name"
    ) {
      fixedLines.push({ label: "Mother Name", value: next.value })
      i++
      continue
    }

    fixedLines.push(current)
  }

  finalLines = fixedLines

  return (
    <div className="min-w-[380px] max-w-[560px] rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 shadow-sm">
      <div className="mb-2 flex items-center justify-between border-b border-slate-200 pb-2">
        <span className="font-bold text-slate-900">Customer Details</span>
        <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">FORM DATA</span>
      </div>

      <div className="space-y-1.5">
        {finalLines.map((item, index) => (
          <div key={`${item.label}-${index}`} className="grid grid-cols-[145px_1fr] gap-2 rounded-lg bg-white px-2 py-1.5 ring-1 ring-slate-100">
            <div className="font-bold text-slate-800">{item.label}</div>
            <div className="whitespace-pre-wrap break-words font-medium text-slate-700">{item.value || "-"}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ComplaintsTable({
  complaints,
  userNameById,
  onResolve,
}: {
  complaints: Complaint[]
  userNameById: (id?: string | null) => string
  onResolve: (id: string) => void
}) {
  return (
    <Table headers={["ID", "User", "Subject", "Message", "Status", "Action"]}>
      {complaints.map((c) => (
        <tr key={c.id}>
          <td className="px-4 py-3 font-mono text-xs">{c.id.slice(0, 8)}</td>
          <td className="px-4 py-3">{userNameById(c.user_id)}</td>
          <td className="px-4 py-3">{c.subject}</td>
          <td className="px-4 py-3">{c.message}</td>
          <td className="px-4 py-3">
            <StatusPill text={c.status || "Open"} warn={c.status === "Open"} ok={c.status === "Resolved"} />
          </td>
          <td className="px-4 py-3">
            {c.status === "Open" ? (
              <button onClick={() => onResolve(c.id)} className="rounded bg-blue-600 px-2 py-1 text-xs font-bold text-white">
                Resolve
              </button>
            ) : (
              "Done"
            )}
          </td>
        </tr>
      ))}
    </Table>
  )
}

function Announcements({
  items,
  onPublish,
  onDelete,
}: {
  items: Announcement[]
  onPublish: (m: string) => void
  onDelete: (id: string) => void
}) {
  const [msg, setMsg] = useState("")

  return (
    <div className="space-y-4">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (msg.trim()) onPublish(msg.trim())
          setMsg("")
        }}
        className="rounded-xl bg-white p-4"
      >
        <textarea value={msg} onChange={(e) => setMsg(e.target.value)} className="w-full rounded-lg border p-3 text-sm" placeholder="Announcement message..." />
        <button className="mt-2 rounded bg-blue-600 px-4 py-2 text-sm font-bold text-white">Publish</button>
      </form>

      <Panel title="All Announcements">
        {items.length === 0 ? (
          <Empty text="No announcements yet." />
        ) : (
          items.map((a) => (
            <div key={a.id} className="flex items-center justify-between border-b p-4 text-sm">
              <span>{a.message}</span>
              <button onClick={() => onDelete(a.id)} className="text-red-600">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </Panel>
    </div>
  )
}

function MiniRequests({ items }: { items: ServiceRequest[] }) {
  return (
    <ul className="divide-y">
      {items.map((i) => (
        <li key={i.id} className="flex justify-between p-3 text-sm">
          <span>{getRequestServiceName(i)} — ₹{getRequestCharge(i)}</span>
          <StatusPill text={i.status || "Pending"} warn={i.status === "Pending"} ok={i.status === "Completed"} />
        </li>
      ))}
    </ul>
  )
}

function MiniWallet({
  items,
  userNameById,
}: {
  items: WalletRequest[]
  userNameById: (id?: string | null) => string
}) {
  return (
    <ul className="divide-y">
      {items.map((i) => (
        <li key={i.id} className="flex justify-between p-3 text-sm">
          ₹{i.amount} — {userNameById(i.user_id)}
          <StatusPill text={i.status || "Pending"} warn={i.status === "Pending"} ok={i.status === "Approved"} />
        </li>
      ))}
    </ul>
  )
}

function Table({ headers, children }: { headers: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            {headers.map((h) => (
              <th key={h} className="px-4 py-3">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">{children}</tbody>
      </table>
    </div>
  )
}

function Stat({
  label,
  value,
  sub,
  tone,
  onClick,
}: {
  label: string
  value: string
  sub: string
  tone: "blue" | "emerald" | "amber" | "rose"
  onClick?: () => void
}) {
  const tones = {
    blue: "bg-blue-600",
    emerald: "bg-emerald-600",
    amber: "bg-amber-500",
    rose: "bg-rose-600",
  }

  return (
    <div onClick={onClick} className={`rounded-2xl border bg-white p-5 shadow-sm ${onClick ? "cursor-pointer transition hover:shadow-md" : ""}`}>
      <div className={`mb-3 h-2 w-12 rounded-full ${tones[tone]}`} />
      <p className="text-xs font-semibold uppercase text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-extrabold text-slate-800">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{sub}</p>
    </div>
  )
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
      <div className="border-b px-4 py-3 font-bold text-slate-800">{title}</div>
      {children}
    </div>
  )
}

function Empty({ text }: { text: string }) {
  return <div className="p-8 text-center text-sm text-slate-500">{text}</div>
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
  const cls = ok ? "bg-emerald-100 text-emerald-700" : warn ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"

  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{text}</span>
}
