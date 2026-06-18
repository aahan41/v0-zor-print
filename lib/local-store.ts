export type WalletRequest = {
  id: string
  user: string
  amount: number
  status: "Pending" | "Approved" | "Rejected"
  createdAt: string
}

export type ServiceRequest = {
  id: string
  user: string
  service: string
  amount: number
  status: "Pending" | "Completed" | "Rejected"
  pdfUrl?: string
  pdfName?: string
  createdAt: string
}

const WALLET_KEY = "zor_wallet_requests"
const SERVICE_KEY = "zor_service_requests"

export function getWalletRequests(): WalletRequest[] {
  if (typeof window === "undefined") return []
  return JSON.parse(localStorage.getItem(WALLET_KEY) || "[]")
}

export function saveWalletRequest(data: WalletRequest) {
  const items = getWalletRequests()
  items.unshift(data)
  localStorage.setItem(WALLET_KEY, JSON.stringify(items))
}

export function updateWalletRequests(data: WalletRequest[]) {
  localStorage.setItem(WALLET_KEY, JSON.stringify(data))
}

export function getServiceRequests(): ServiceRequest[] {
  if (typeof window === "undefined") return []
  return JSON.parse(localStorage.getItem(SERVICE_KEY) || "[]")
}

export function saveServiceRequest(data: ServiceRequest) {
  const items = getServiceRequests()
  items.unshift(data)
  localStorage.setItem(SERVICE_KEY, JSON.stringify(items))
}

export function updateServiceRequests(data: ServiceRequest[]) {
  localStorage.setItem(SERVICE_KEY, JSON.stringify(data))
}
