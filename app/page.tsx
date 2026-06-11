import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { ServicesPortal } from "@/components/services-portal"

export default async function Home() {
  const session = await getSession()
  if (session?.role === "admin") redirect("/admin")
  if (session?.role === "retailer") redirect("/dashboard")
  return <ServicesPortal />
}
