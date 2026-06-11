import type { LucideIcon } from "lucide-react"
import {
  IdCard,
  Vote,
  CreditCard,
  Car,
  Truck,
  Wheat,
  Tractor,
  Landmark,
  Zap,
  Smartphone,
  Wallet,
  User,
  Printer,
  Palette,
  BookText,
  Image,
} from "lucide-react"

export type ServiceCategory = {
  name: string
  group: "government" | "printing" | "account"
  icon: LucideIcon
  /** tailwind gradient classes for the header strip */
  gradient: string
  services: string[]
}

export const categories: ServiceCategory[] = [
  {
    name: "Aadhaar Services",
    group: "government",
    icon: IdCard,
    gradient: "from-orange-400 to-rose-500",
    services: ["Aadhaar PVC Card", "Aadhaar Download", "Aadhaar to PAN Find", "Aadhaar Mask Download"],
  },
  {
    name: "Voter Services",
    group: "government",
    icon: Vote,
    gradient: "from-sky-400 to-blue-600",
    services: ["Voter ID Download", "Voter PDF Original", "Voter Mobile Link"],
  },
  {
    name: "PAN Services",
    group: "government",
    icon: CreditCard,
    gradient: "from-indigo-400 to-blue-700",
    services: ["New PAN Card", "PAN Correction", "Instant e-PAN"],
  },
  {
    name: "Driving Services",
    group: "government",
    icon: Car,
    gradient: "from-amber-400 to-orange-600",
    services: ["DL Download", "DL Print", "Driving Licence Status"],
  },
  {
    name: "Vehicle Services",
    group: "government",
    icon: Truck,
    gradient: "from-teal-400 to-emerald-600",
    services: ["RC Download", "RC Details", "Vehicle Information"],
  },
  {
    name: "Ration Services",
    group: "government",
    icon: Wheat,
    gradient: "from-lime-400 to-green-600",
    services: ["Ration Card Download", "Ration Card Status"],
  },
  {
    name: "Farmer Services",
    group: "government",
    icon: Tractor,
    gradient: "from-green-400 to-emerald-700",
    services: ["PM Kisan Status", "PM Kisan Registration"],
  },
  {
    name: "NPCI Services",
    group: "government",
    icon: Landmark,
    gradient: "from-blue-400 to-indigo-700",
    services: ["Aadhaar NPCI Check", "Bank Mapping Status"],
  },
  {
    name: "Electricity Services",
    group: "government",
    icon: Zap,
    gradient: "from-yellow-400 to-amber-600",
    services: ["Electricity Bill Check", "Electricity Bill Download"],
  },
  {
    name: "Mobile Services",
    group: "government",
    icon: Smartphone,
    gradient: "from-pink-400 to-rose-600",
    services: ["Mobile Number to Details", "SIM Owner Details"],
  },
  {
    name: "Digital Printing",
    group: "printing",
    icon: Printer,
    gradient: "from-cyan-400 to-sky-600",
    services: ["Document Print", "Photo Print", "ID Card Print", "Certificate Print"],
  },
  {
    name: "Offset & Bulk",
    group: "printing",
    icon: BookText,
    gradient: "from-sky-500 to-blue-700",
    services: ["Bulk Brochures", "Visiting Cards", "Wedding Cards", "Document Binding"],
  },
  {
    name: "Graphic Design",
    group: "printing",
    icon: Palette,
    gradient: "from-fuchsia-400 to-rose-600",
    services: ["Logo Design", "Banner Design", "Brochure Design"],
  },
  {
    name: "Large Format",
    group: "printing",
    icon: Image,
    gradient: "from-emerald-400 to-teal-600",
    services: ["Poster Printing", "Flex Banner", "Signage Print"],
  },
  {
    name: "Wallet / Finance",
    group: "account",
    icon: Wallet,
    gradient: "from-emerald-400 to-teal-600",
    services: ["Add Balance", "Wallet History", "Transaction Report"],
  },
  {
    name: "User Section",
    group: "account",
    icon: User,
    gradient: "from-slate-500 to-slate-700",
    services: ["Profile", "Complaint", "WhatsApp Support", "Logout"],
  },
]

/** per-service charge in INR; falls back to a default when not listed */
export const prices: Record<string, number> = {
  "Aadhaar PVC Card": 50,
  "New PAN Card": 107,
  "PAN Correction": 107,
  "Instant e-PAN": 25,
  "Document Print": 5,
  "Photo Print": 10,
  "ID Card Print": 30,
  "Certificate Print": 15,
  "Visiting Cards": 250,
  "Wedding Cards": 1200,
  "Logo Design": 499,
  "Banner Design": 299,
  "Poster Printing": 80,
  "Flex Banner": 350,
  "Add Balance": 0,
}

export const DEFAULT_PRICE = 10
