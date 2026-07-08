import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { RetailerDashboard } from "@/components/retailer-dashboard"

export default async function Page() {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  return (
    <RetailerDashboard
      userName={session.name}
      userMobile={session.mobile}
    />
  )
}
