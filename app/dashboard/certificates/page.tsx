import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { CertificatesForm } from "@/components/certificates-form"

export default async function Page() {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  return <CertificatesForm userMobile={session.mobile} />
}
