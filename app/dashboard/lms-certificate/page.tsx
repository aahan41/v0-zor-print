import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { LmsCertificateForm } from "@/components/lms-certificate-form"

export default async function Page() {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  return <LmsCertificateForm userMobile={session.mobile} />
}
