import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { AdminDashboard } from "@/components/admin-dashboard"

export const metadata = {
  title: "Admin — Zor Print",
}

export default async function AdminPage() {
  const session = await getSession()
  if (!session) redirect("/login")
  if (session.role !== "admin") redirect("/dashboard")

  return <AdminDashboard userName={session.name} />
}
