"use client"

export type StoreUser = {
  id: string
  name: string
  email: string
  mobile: string
  balance: number
  status: "Active" | "Blocked"
}

export type WalletRequest = {
  id: string
  userId: string
  user: string
  amount: number
  utr: string
  method: string
  date: string
  status: "Pending" | "Approved" | "Rejected"
}

export type ServiceRequest = {
  id: string
  userId: string
  user: string
  service: string
  category: string
  amount: number
  date: string
  status: "Pending" | "Completed" | "Rejected"
  details?: string
  dob?: string
  mobile?: string
  stateName?: string
  userFileName?: string
  userFileUrl?: string
  pdfName?: string
  pdfUrl?: string
}

export type Complaint = {
  id: string
  userId: string
  user: string
  subject: string
  message: string
  date: string
  status: "Open" | "Resolved"
}

export type ZorStore = {
  users: StoreUser[]
  walletRequests: WalletRequest[]
  serviceRequests: ServiceRequest[]
  complaints: Complaint[]
  announcements: string[]
}

export const CURRENT_USER: StoreUser = {
  id: "RTL001",
  name: "AAHAN",
  email: "mohdirshada9722@gmail.com",
  mobile: "9415066641",
  balance: 0,
  status: "Active",
}

const STORE_KEY = "zor_print_store"

const defaultStore: ZorStore = {
  users: [CURRENT_USER],
  walletRequests: [],
  serviceRequests: [],
  complaints: [],
  announcements: [],
}

export function today() {
  return new Date().toISOString().slice(0, 10)
}

export function makeId(prefix: string) {
  return `${prefix}${Date.now()}`
}

export function readStore(): ZorStore {
  if (typeof window === "undefined") return defaultStore

  try {
    const raw = localStorage.getItem(STORE_KEY)

    if (!raw) {
      localStorage.setItem(STORE_KEY, JSON.stringify(defaultStore))
      return defaultStore
    }

    const parsed = JSON.parse(raw) as Partial<ZorStore>

    return {
      users: parsed.users?.length ? parsed.users : [CURRENT_USER],
      walletRequests: parsed.walletRequests ?? [],
      serviceRequests: parsed.serviceRequests ?? [],
      complaints: parsed.complaints ?? [],
      announcements: parsed.announcements ?? [],
    }
  } catch {
    localStorage.setItem(STORE_KEY, JSON.stringify(defaultStore))
    return defaultStore
  }
}

export function writeStore(store: ZorStore) {
  if (typeof window === "undefined") return

  localStorage.setItem(STORE_KEY, JSON.stringify(store))
  window.dispatchEvent(new Event("zor-store-update"))
}

export function updateStore(updater: (store: ZorStore) => ZorStore) {
  const current = readStore()
  const next = updater(current)
  writeStore(next)
}

export function subscribeStore(callback: () => void) {
  if (typeof window === "undefined") return () => {}

  window.addEventListener("zor-store-update", callback)
  window.addEventListener("storage", callback)

  return () => {
    window.removeEventListener("zor-store-update", callback)
    window.removeEventListener("storage", callback)
  }
}
