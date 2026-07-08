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
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {dbServices.map((svc) => (
            <div key={svc.id} className="bg-[#181426] p-4 rounded-2xl border border-[#332C48] text-center flex flex-col items-center transition hover:-translate-y-0.5 hover:shadow-lg">
              <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-xl bg-white p-2">
                <img src={SERVICE_IMAGES[svc.name] || "/images/voter-services.jpg"} alt={svc.name} className="h-full w-full object-contain" />
              </div>
              <h3 className="text-white font-bold text-sm h-10 overflow-hidden">{svc.name}</h3>
              <p className="text-[#1FB6D4] font-bold mb-3">₹{svc.rate}</p>
              <button onClick={() => setActive({ service: svc.name, category: svc.category })} className="w-full bg-[#1FB6D4] py-2 rounded-lg text-white font-bold transition hover:bg-[#0E8FA8]">Apply</button>
            </div>
          ))}
        </div>
      )}
      <ServiceModal active={active} onClose={() => setActive(null)} onSubmit={handleSubmit} serviceRate={active ? dbServices.find(s => s.name === active.service)?.rate : 0} walletBalance={balance} />
    </DashboardShell>
  )
}
