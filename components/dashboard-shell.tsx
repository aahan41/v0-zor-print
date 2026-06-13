"use client"

import { useState } from "react"
import type { LucideIcon } from "lucide-react"
import { Menu, X, LogOut, Wallet } from "lucide-react"
import { logoutAction } from "@/lib/auth-actions"

export type NavItem = {
  key: string
  label: string
  icon: LucideIcon
}

type DashboardShellProps = {
  brandLabel: string
  roleLabel: string
  userName: string
  nav: NavItem[]
  active: string
  onNavigate: (key: string) => void
  balance?: number
  children: React.ReactNode
}

export function DashboardShell({
  brandLabel,
  roleLabel,
  userName,
  nav,
  active,
  onNavigate,
  balance,
  children,
}: DashboardShellProps) {
  const [open, setOpen] = useState(false)

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 border-b border-white/10 px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-base font-extrabold text-white">
          Z
        </div>
        <div>
          <p className="text-sm font-extrabold leading-tight text-white">{brandLabel}</p>
          <p className="text-[11px] text-blue-200/70">{roleLabel}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {nav.map((item) => {
          const Icon = item.icon
          const isActive = active === item.key
          return (
            <button
              key={item.key}
              onClick={() => {
                onNavigate(item.key)
                setOpen(false)
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-blue-600 text-white shadow"
                  : "text-blue-100/80 hover:bg-white/10 hover:text-white"
              }`}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              {item.label}
            </button>
          )
        })}

        <form action={logoutAction} className="mt-2 border-t border-white/10 pt-2">
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-200 transition hover:bg-red-500/20"
          >
            <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
            Logout
          </button>
        </form>
      </nav>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 bg-slate-900 lg:block">{SidebarContent}<
