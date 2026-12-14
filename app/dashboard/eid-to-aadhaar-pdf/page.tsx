import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { EidToAadhaarPdfForm } from "@/components/eid-to-aadhaar-pdf-form"

export default async function Page() {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  return <EidToAadhaarPdfForm userMobile={session.mobile} />
}
