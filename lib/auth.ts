import { cookies } from "next/headers"

export type Role = "admin" | "retailer"

export type Session = {
  role: Role
  mobile: string
  name: string
}

export const SESSION_COOKIE = "zor_session"

/**
 * Demo credential store. In a real app this would live in a database with
 * hashed passwords. Both roles intentionally share the same credentials per
 * the project requirements; the chosen role determines the redirect.
 */
const ACCOUNTS: Record<Role, { mobile: string; password: string; name: string }> = {
  admin: { mobile: "9415066641", password: "Irshad@009", name: "Admin" },
  retailer: { mobile: "9415066641", password: "Irshad@009", name: "Retailer" },
}

export function verifyCredentials(role: Role, mobile: string, password: string): Session | null {
  const account = ACCOUNTS[role]
  if (!account) return null
  if (account.mobile === mobile.trim() && account.password === password) {
    return { role, mobile: account.mobile, name: account.name }
  }
  return null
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
