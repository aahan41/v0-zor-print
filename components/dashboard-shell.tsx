"use client"

import { useState } from "react"
import type { LucideIcon } from "lucide-react"
import { Bell, LogOut, Menu, Wallet, X } from "lucide-react"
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
  notificationCount?: number
  onBellClick?: () => void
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
  notificationCount,
  onBellClick,
  children,
}: DashboardShellProps) {
  const [open, setOpen] = useState(false)

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 border-b border-white/20 px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-base font-extrabold text-blue-600 shadow-sm">
          Z
        </div>
        <div>
          <p className="text-sm font-extrabold leading-tight text-white">{brandLabel}</p>
          <p className="text-[11px] text-white/80">{roleLabel}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {nav.map((item) => {
          const Icon = item.icon
          const isActive = active === item.key

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                onNavigate(item.key)
                setOpen(false)
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-blue-600 text-white shadow-lg"
                  : "text-white/90 hover:bg-white/20 hover:text-white"
              }`}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          )
        })}

        <form action={logoutAction} className="mt-2 border-t border-white/20 pt-2">
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/20"
          >
            <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
            Logout
          </button>
        </form>
      </nav>
    </div>
  )

  const hasNotifications = typeof notificationCount === "number"
  const showDot = hasNotifications && notificationCount! > 0

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      <aside className="hidden w-64 shrink-0 bg-gradient-to-b from-[#ff7a00] to-[#16a34a] lg:block">{SidebarContent}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} aria-hidden="true" />
          <aside className="absolute left-0 top-0 h-full w-64 bg-gradient-to-b from-[#ff7a00] to-[#16a34a]">{SidebarContent}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="text-base font-bold text-slate-800">
              {nav.find((n) => n.key === active)?.label ?? brandLabel}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {typeof balance === "number" && (
              <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-extrabold text-emerald-700 sm:flex">
                <Wallet className="h-4 w-4" aria-hidden="true" />₹ {balance.toLocaleString("en-IN")}
              </span>
            )}

            {hasNotifications && (
              <button
                type="button"
                onClick={onBellClick}
                className="relative rounded-full p-2 text-slate-600 transition hover:bg-slate-100"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" aria-hidden="true" />
                {showDot && (
                  <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold leading-none text-white">
                    {notificationCount! > 99 ? "99+" : notificationCount}
                  </span>
                )}
              </button>
            )}

            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                {(userName || "U").charAt(0)}
              </div>
              <span className="hidden text-sm font-medium text-slate-700 sm:inline">{userName}</span>
            </div>
          </div>
        </header>

        <button className="sr-only" onClick={() => setOpen(false)} aria-hidden="true" type="button">
          <X />
        </button>

        <main className="flex-1 overflow-x-hidden bg-[#f8fafc] p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}
