"use client"

import { useEffect, useState } from "react"
import { LayoutDashboard, Wallet, Receipt, MessageSquare, User } from "lucide-react"
import { DashboardShell, type NavItem } from "@/components/dashboard-shell"
import { ServiceModal, type ActiveService } from "@/components/service-modal"
import { supabase } from "@/lib/supabase"

type UserRow = { id: string; retailer_id: string | null; name: string | null; email?: string | null; mobile: string | null; balance: number | null; status: string | null; created_at?: string | null }
type ServiceRequestRow = { id: string; user_id: string | null; service: string | null; category: string | null; details: string | null; amount: number | null; status: string | null; created_at: string | null }
type DbService = { id: string; name: string; category: string; rate: number; active: boolean }

const SERVICE_IMAGES: Record<string, string> = {
  "Aadhaar To PAN Find": "/images/Aadhaar To PAN Find.jpg",
  "Aadhaar Address Relation Update": "/images/aadhaar-logo.jpg",
  "Learning Licence PDF": "/images/Learning Licence PDF.jpg",
  "LL Exam Pass": "/images/learning-exam.jpg",
  "Delhi MCD": "/images/mcd-birth.jpg",
  "PUC Certificate": "/images/puc-logo.jpg",
  "Voter PDF Original": "/images/voter-logo.jpg",
  "Voter Mobile OTP Service": "/images/voter-services.jpg",
  "Aadhaar Number To PDF": "/images/aadhaar-logo.jpg",
  "EID To Aadhaar Service": "/images/aadhaar-logo.jpg",
  "Suspend EID To Aadhaar Service": "/images/aadhaar-logo.jpg",
}

const NAV: NavItem[] = [
  { key: "services", label: "All Services", icon: LayoutDashboard },
  { key: "addbalance", label: "Add Balance", icon: Wallet },
  { key: "transactions", label: "Transaction Report", icon: Receipt },
  { key: "complaints", label: "Complaints", icon: MessageSquare },
  { key: "profile", label: "Profile", icon: User },
]

export function RetailerDashboard({ userName, userMobile }: { userName?: string; userMobile: string }) {
  const [activePage, setActivePage] = useState("services")
  const [user, setUser] = useState<UserRow | null>(null)
  const [balance, setBalance] = useState(0)
  const [active, setActive] = useState<ActiveService | null>(null)
  const [dbServices, setDbServices] = useState<DbService[]>([])
  const [servicesLoading, setServicesLoading] = useState(true)

  async function loadData() {
    const { data: userData } = await supabase.from("users").select("*").eq("mobile", userMobile).single()
    if (userData) {
      setUser(userData)
      setBalance(Number(userData.balance ?? 0))
    }
  }

  async function loadServices() {
    setServicesLoading(true)
    const { data } = await supabase.from("services").select("*").eq("active", true)

    const hardcodedServices: DbService[] = [
      { id: "pdf-1", name: "Aadhaar Number To PDF", category: "Aadhaar Services", rate: 600, active: true },
      { id: "eid-1", name: "EID To Aadhaar Service", category: "Aadhaar Services", rate: 500, active: true },
      { id: "sus-1", name: "Suspend EID To Aadhaar Service", category: "Aadhaar Services", rate: 800, active: true }
    ]

    let finalServices = (data as DbService[]) ?? []
    hardcodedServices.forEach(hs => {
      if (!finalServices.find(s => s.name === hs.name)) finalServices.push(hs)
    })

    setDbServices(finalServices)
    setServicesLoading(false)
  }

  useEffect(() => {
    loadData()
    loadServices()
  }, [])

  async function handleSubmit(charge: number, payload: any) {
    if (!user) return
    const { error } = await supabase.from("service_requests").insert({
      user_id: user.id,
      service: active?.service,
      amount: charge,
      status: "Pending",
      details: payload.details
    })
    if (!error) {
      alert("Request submit ho gayi!")
      setActive(null)
    }
  }

  return (
    <DashboardShell brandLabel="Zor Print" roleLabel="Retailer Panel" userName={userName ?? "Retailer"} nav={NAV} active={activePage} onNavigate={setActivePage} balance={balance}>
      {activePage === "services" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {dbServices.map((svc) => (
            <div
              key={svc.id}
              className="group overflow-hidden rounded-2xl border border-orange-200 bg-white text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-500 hover:shadow-xl"
            >
              <div className="flex flex-col items-center p-4">
                <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-50 p-2 shadow-sm ring-1 ring-slate-100">
                  <img
                    src={SERVICE_IMAGES[svc.name] || "/images/voter-services.jpg"}
                    alt={svc.name}
                    className="h-full w-full object-contain"
                  />
                </div>

                <span className="mb-2 rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-blue-700">
                  Manual
                </span>

                <h3 className="h-10 overflow-hidden text-sm font-extrabold text-slate-800">
                  {svc.name}
                </h3>

                <p className="mb-3 mt-1 text-base font-extrabold text-green-600">₹{svc.rate}</p>

                <button
                  onClick={() => setActive({ service: svc.name, category: svc.category })}
                  className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 active:scale-[0.98]"
                >
                  Apply
                </button>
              </div>

              <div className="h-1 w-full bg-green-500" />
            </div>
          ))}
        </div>
      )}
      <ServiceModal active={active} onClose={() => setActive(null)} onSubmit={handleSubmit} serviceRate={active ? dbServices.find(s => s.name === active.service)?.rate : 0} walletBalance={balance} />
    </DashboardShell>
  )
}
