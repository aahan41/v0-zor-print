import { cookies } from "next/headers"

export type Role = "admin" | "retailer"

export type Session = {
  role: Role
  mobile: string
  name: string
}

export type RegisteredAccount = {
  mobile: string
  password: string
  name: string
  userType?: string
}

export const SESSION_COOKIE = "zor_session"
export const ACCOUNTS_COOKIE = "zor_accounts"

const ADMIN_ACCOUNT = {
  mobile: "9415066641",
  password: "Irshad@009",
  name: "Admin",
}

export async function getRegisteredAccounts(): Promise<RegisteredAccount[]> {
  const store = await cookies()
  const raw = store.get(ACCOUNTS_COOKIE)?.value

  if (!raw) return []

  try {
    return JSON.parse(decodeURIComponent(raw)) as RegisteredAccount[]
  } catch {
    return []
  }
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

  const accounts = await getRegisteredAccounts()

  const user = accounts.find(
    (account) =>
      account.mobile === cleanMobile &&
      account.password === password,
  )

  if (!user) return null

  return {
    role: "retailer",
    mobile: user.mobile,
    name: user.name,
  }
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies()
  const raw = store.get(SESSION_COOKIE)?.value

  if (!raw) return null

  try {
    const parsed = JSON.parse(raw) as Session

    if (parsed.role === "admin" || parsed.role === "retailer") {
      return parsed
    }

    return null
  } catch {
    return null
  }
}
