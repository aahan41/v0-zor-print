import { NextResponse, type NextRequest } from "next/server"
import { SESSION_COOKIE } from "@/lib/auth"

type Role = "admin" | "retailer"

function readRole(req: NextRequest): Role | null {
  const raw = req.cookies.get(SESSION_COOKIE)?.value
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as { role?: string }
    if (parsed.role === "admin" || parsed.role === "retailer") return parsed.role
    return null
  } catch {
    return null
  }
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const role = readRole(req)

  const isAdminArea = pathname === "/admin" || pathname.startsWith("/admin/")
  const isDashboardArea = pathname === "/dashboard" || pathname.startsWith("/dashboard/")

  // Not logged in -> block protected areas
  if ((isAdminArea || isDashboardArea) && !role) {
    const url = req.nextUrl.clone()
    url.pathname = "/login"
    return NextResponse.redirect(url)
  }

  // Retailer cannot enter the admin panel
  if (isAdminArea && role !== "admin") {
    const url = req.nextUrl.clone()
    url.pathname = "/dashboard"
    return NextResponse.redirect(url)
  }

  // Admin visiting the retailer dashboard is sent to the admin panel
  if (isDashboardArea && role === "admin") {
    const url = req.nextUrl.clone()
    url.pathname = "/admin"
    return NextResponse.redirect(url)
  }

  // Already logged in -> skip the login page
  if (pathname === "/login" && role) {
    const url = req.nextUrl.clone()
    url.pathname = role === "admin" ? "/admin" : "/dashboard"
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/login", "/admin/:path*", "/dashboard/:path*"],
}
