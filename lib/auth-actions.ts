"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { SESSION_COOKIE, verifyCredentials, type Role } from "@/lib/auth"

export type LoginState = { error?: string }

export async function loginAction(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const role = String(formData.get("role") || "") as Role
  const mobile = String(formData.get("mobile") || "").trim()
  const password = String(formData.get("password") || "")
  const remember = formData.get("remember") === "on"

  if (role !== "admin" && role !== "retailer") {
    return { error: "Please choose a login role." }
  }

  if (!/^\d{10}$/.test(mobile)) {
    return { error: "Enter a valid 10-digit mobile number." }
  }

  if (!password) {
    return { error: "Password is required." }
  }

  const session = await verifyCredentials(role, mobile, password)

  if (!session) {
    return { error: "Invalid mobile number or password, or account blocked." }
  }

  const store = await cookies()

  store.set(SESSION_COOKIE, JSON.stringify(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: remember ? 60 * 60 * 24 * 30 : undefined,
  })

  redirect(session.role === "admin" ? "/admin" : "/dashboard")
}

export async function logoutAction() {
  const store = await cookies()
  store.delete(SESSION_COOKIE)
  redirect("/login")
}
