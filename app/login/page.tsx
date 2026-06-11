import { LoginForm } from "@/components/login-form"

export const metadata = {
  title: "Login — Zor Print",
}

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,theme(colors.blue.900/0.5),transparent_60%)]"
        aria-hidden="true"
      />
      <div className="relative z-10 flex w-full justify-center">
        <LoginForm />
      </div>
    </main>
  )
}
