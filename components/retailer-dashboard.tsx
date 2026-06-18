"use client"
import { useState, useEffect } from "react"
import { readStore, updateStore, makeId, today, subscribeStore, CURRENT_USER } from "@/lib/local-store"
import { ServiceModal, type ActiveService } from "@/components/service-modal"

const SERVICES = [
  { id: "voter-pdf", category: "Voter Services", name: "Voter PDF Original", icon: "🗳️" },
  { id: "voter-link", category: "Voter Services", name: "Voter Mobile Link", icon: "🗳️" },
  { id: "ll-pdf", category: "Learning Exam", name: "Learning Licence PDF", icon: "📚" },
  { id: "ll-exam", category: "Learning Exam", name: "LL Exam Pass", icon: "📚" },
]

const CATEGORIES = ["Voter Services", "Learning Exam"]

export function RetailerDashboard({ userName }: { userName?: string }) {
  const [balance, setBalance] = useState(0)
  const [txCount, setTxCount] = useState(0)
  const [pendingCount, setPendingCount] = useState(0)
  const [active, setActive] = useState<ActiveService | null>(null)

  useEffect(() => {
    loadData()
    return subscribeStore(loadData)
  }, [])

  function loadData() {
    const store = readStore()
    const user = store.users.find((u) => u.id === CURRENT_USER.id)
    setBalance(user?.balance ?? 0)
    const myReqs = store.serviceRequests.filter((r) => r.userId === CURRENT_USER.id)
    setTxCount(myReqs.filter((r) => r.status === "Completed").length)
    setPendingCount(myReqs.filter((r) => r.status === "Pending").length)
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

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Topbar */}
      <div className="bg-white border-b px-5 py-3 flex items-center justify-between">
        <span className="font-medium text-gray-800">All Services</span>
        <div className="flex items-center gap-3">
          <span className="text-sm bg-blue-50 border border-blue-200 text-blue-700 rounded-full px-3 py-1">
            💰 ₹{balance}
          </span>
          <div className="w-8 h-8 rounded-full bg-blue-900 text-white flex items-center justify-center text-xs font-medium">
            {userName?.[0] ?? "R"}
          </div>
          <span className="text-sm text-gray-500">{userName ?? "Retailer"}</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 p-5">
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

      {/* Search */}
      <div className="px-5 pb-3">
        <input
          className="border border-gray-200 rounded-lg px-4 py-2 text-sm w-full max-w-xs bg-white"
          placeholder="Search services..."
        />
      </div>

      {/* Service Cards */}
      <div className="grid grid-cols-2 gap-4 px-5 pb-6">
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

      {/* Modal */}
      <ServiceModal
        active={active}
        onClose={() => setActive(null)}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
