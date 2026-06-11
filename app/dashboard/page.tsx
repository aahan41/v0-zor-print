import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { RetailerDashboard } from "@/components/retailer-dashboard"

export const metadata = {
  title: "Dashboard — Zor Print",
}

export default async function DashboardPage() {
  const session = await getSession()
  if (!session) redirect("/login")
  if (session.role === "admin") redirect("/admin")

  return <RetailerDashboard userName={session.name} />
}
