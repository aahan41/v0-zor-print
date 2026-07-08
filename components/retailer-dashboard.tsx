"use client"

import { useEffect, useState } from "react"
import { CheckCircle, Clock, Download, LayoutDashboard, MessageSquare, Receipt, Send, User, Wallet, X } from "lucide-react"
import { DashboardShell, type NavItem } from "@/components/dashboard-shell"
import { ServiceModal, type ActiveService } from "@/components/service-modal"
import { supabase } from "@/lib/supabase"

type UserRow = { id: string; retailer_id: string | null; name: string | null; email?: string | null; mobile: string | null; balance: number | null; status: string | null; created_at?: string | null }
type ServiceRequestRow = { id: string; user_id: string | null; service: string | null; category: string | null; details: string | null; amount: number | null; status: string | null; user_file_name: string | null; user_file_url: string | null; pdf_name: string | null; pdf_url: string | null; created_at: string | null }
type DbService = { id: string; name: string; category: string; rate: number; active: boolean }
type ComplaintRow = { id: string; user_id: string | null; subject: string | null; message: string | null; status: string | null; created_at: string | null }

const QUICK_AMOUNTS = [50, 100, 500, 1000, 2000, 3000]

// ✅ FINAL IMAGE PATHS UPDATED
const SERVICE_IMAGES: Record<string, string> = {
  "Aadhaar To PAN Find": "/images/Aadhaar To PAN Find.jpg",
  "Aadhaar Address Relation Update": "/images/aadhar%20service.jpg",
  "Learning Licence PDF": "/images/Learning Licence PDF.jpg",
  "LL Exam Pass": "/images/learning-exam.jpg",
  "Delhi MCD": "/images/mcd-birth.jpg",
  "PUC Certificate": "/images/puc-logo.jpg",
  "Voter PDF Original": "/images/voter-logo.jpg",
  "Voter Mobile OTP Service": "/images/voter-services.jpg",
  // ✅ TEENO SERVICES PAR YAHI LOGO DIKHEGA
  "Aadhaar Number To PDF": "/images/aadhaar-logo.jpg", 
  "EID To Aadhaar Service": "/images/aadhaar-logo.jpg",
  "Suspend EID To Aadhaar Service": "/images/aadhaar-logo.jpg",
}

const PUC_OUTSIDE_OPTIONS = ["Bike (2 Wheeler)", "Car (4 Wheeler)", "Commercial / 3 Wheeler"]

function getCategoryIcon(category: string) {
  if (category === "PUC Services") return "🚗"
  if (category === "MCD Services") return "🏛️"
  if (category === "Voter Services") return "🗳️"
  if (category === "Learning Exam") return "📌"
  if (category === "Aadhaar Services") return "🪪"
  return "📦"
}

const NAV: NavItem[] = [
  { key: "services", label: "All Services", icon: LayoutDashboard },
  { key: "addbalance", label: "Add Balance", icon: Wallet },
  { key: "transactions", label: "Transaction Report", icon: Receipt },
  { key: "complaints", label: "Complaints", icon: MessageSquare },
  { key: "profile", label: "Profile", icon: User },
]

// ... (QRModal, ComplaintForm, ComplaintsList code same rahenga)

export function RetailerDashboard({ userName, userMobile }: { userName?: string; userMobile: string }) {
  const [activePage, setActivePage] = useState("services"); const [user, setUser] = useState<UserRow | null>(null)
  const [balance, setBalance] = useState(0); const [myRequests, setMyRequests] = useState<ServiceRequestRow[]>([])
  const [active, setActive] = useState<ActiveService | null>(null); const [myComplaints, setMyComplaints] = useState<ComplaintRow[]>([])
  const [dbServices, setDbServices] = useState<DbService[]>([]); const [servicesLoading, setServicesLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState(""); const [selectedAmount, setSelectedAmount] = useState(100)
  const [customAmount, setCustomAmount] = useState("100"); const [showQR, setShowQR] = useState(false)

  async function loadData() {
    const { data: userData } = await supabase.from("users").select("*").eq("mobile", userMobile).single()
    if (!userData) return
    setUser(userData); setBalance(Number(userData.balance ?? 0))
    const { data: reqData } = await supabase.from("service_requests").select("*").eq("user_id", userData.id).order("created_at", { ascending: false })
    setMyRequests((reqData as ServiceRequestRow[]) ?? [])
    const { data: complaintData } = await supabase.from("complaints").select("*").eq("user_id", userData.id).order("created_at", { ascending: false })
    setMyComplaints((complaintData as ComplaintRow[]) ?? [])
  }

  async function loadServices() {
    setServicesLoading(true)
    const { data } = await supabase.from("services").select("*").eq("active", true).order("category")
    const newLocalServices: DbService[] = [
      { id: "pdf-doc-1", name: "Aadhaar Number To PDF", category: "Aadhaar Services", rate: 600, active: true },
      { id: "eid-svc-2", name: "EID To Aadhaar Service", category: "Aadhaar Services", rate: 500, active: true },
      { id: "sus-eid-3", name: "Suspend EID To Aadhaar Service", category: "Aadhaar Services", rate: 800, active: true }
    ];
    let fetchedServices = (data as DbService[]) ?? [];
    newLocalServices.forEach(newSvc => { if (!fetchedServices.find(s => s.name === newSvc.name)) fetchedServices.push(newSvc) });
    setDbServices(fetchedServices); setServicesLoading(false)
  }

  useEffect(() => { loadData(); loadServices() }, [])

  const filteredServices = dbServices
    .filter((s) => !(s.category === "PUC Services" && PUC_OUTSIDE_OPTIONS.includes(s.name)))
    .filter((s) => s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.category.toLowerCase().includes(searchQuery.toLowerCase()))

  async function handleSubmit(charge: number, payload: any) {
    if (!user) return
    if (balance < charge) { alert("Wallet balance kam hai"); setActive(null); setActivePage("addbalance"); return }
    const { error: requestError } = await supabase.from("service_requests").insert({ user_id: user.id, service: active?.service ?? "", category: active?.category ?? "", details: payload.details, amount: charge, status: "Pending" })
    if (requestError) { alert(requestError.message); return }
    alert("Request submit ho gayi."); setActive(null); setActivePage("transactions"); loadData()
  }

  function getServiceRate(serviceName: string): number { return dbServices.find((s) => s.name === serviceName)?.rate ?? 0 }

  return (
    <DashboardShell brandLabel="Zor Print" roleLabel="Retailer Panel" userName={userName ?? "Retailer"} nav={NAV} active={activePage} onNavigate={setActivePage} balance={balance}>
      {activePage === "services" && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {filteredServices.map((svc) => (
            <div key={svc.id} className="flex flex-col items-center rounded-2xl border border-cyan-500/30 bg-[#2a1725] p-4 text-center shadow-lg hover:border-cyan-400 transition-all">
              <img src={SERVICE_IMAGES[svc.name] || "/images/voter-services.jpg"} alt={svc.name} className="h-20 w-20 object-contain mb-3" />
              <h3 className="text-sm font-bold text-white mb-1 h-10 overflow-hidden">{svc.name}</h3>
              <p className="text-cyan-400 font-bold mb-3">₹{svc.rate}</p>
              <button onClick={() => setActive({ service: svc.name, category: svc.category })} className="w-full rounded-lg bg-cyan-500 py-2 text-sm font-bold text-white hover:bg-cyan-600 transition">Apply</button>
            </div>
          ))}
        </div>
      )}
      <ServiceModal active={active} onClose={() => setActive(null)} onSubmit={handleSubmit} serviceRate={active ? getServiceRate(active.service) : undefined} walletBalance={balance} />
    </DashboardShell>
  )
}
