import { cookies } from "next/headers"
import { supabase } from "@/lib/supabase"

export type Role = "admin" | "retailer"

export type Session = {
  id?: string
  role: Role
  mobile: string
  name: string
  retailerId?: string
}

export type RegisteredAccount = {
  id?: string
  mobile: string
  password: string
  name: string
  email?: string
  userType?: string
  status?: "Active" | "Blocked"
  balance?: number
}

export const SESSION_COOKIE = "zor_session"

const ADMIN_ACCOUNT = {
  mobile: "9415066641",
  password: "Irshad@009",
  name: "Admin",
}

export async function getRegisteredAccounts(): Promise<RegisteredAccount[]> {
  const { data, error } = await supabase
    .from("users")
    .select("id,name,email,mobile,password,status,balance,retailer_id")
    .order("created_at", { ascending: false })

  if (error || !data) return []

  return data.map((u) => ({
    id: u.id,
    mobile: u.mobile,
    password: u.password,
    name: u.name,
    email: u.email ?? "",
    status: u.status,
    balance: Number(u.balance ?? 0),
    userType: u.retailer_id ?? "",
  }))
}

export async function verifyCredentials(
  role: Role,
  mobile: string,
  password: string,
): Promise<Session | null> {
  const cleanMobile = mobile.trim()

  if (role === "admin") {
    if (ADMIN_ACCOUNT.mobile === cleanMobile && ADMIN_ACCOUNT.password === password) {
      return {
        role: "admin",
        mobile: ADMIN_ACCOUNT.mobile,
        name: ADMIN_ACCOUNT.name,
      }
    }
    return null
  }

  const { data, error } = await supabase
    .from("users")
    .select("id,name,mobile,password,status,retailer_id")
    .eq("mobile", cleanMobile)
    .eq("password", password)
    .maybeSingle()

  if (error || !data) return null
  if (data.status === "Blocked") return null

  return {
    id: data.id,
    role: "retailer",
    mobile: data.mobile,
    name: data.name || "Retailer",
    retailerId: data.retailer_id || "",
  }
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies()
  const raw = store.get(SESSION_COOKIE)?.value

  if (!raw) return null

  try {
    const parsed = JSON.parse(raw) as Session
    if (parsed.role === "admin" || parsed.role === "retailer") return parsed
    return null
  } catch {
    return null
  }
}
