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
    <div className="flex h-full flex-col bg-[#071426]">
      <div className="flex items-center gap-3 border-b border-cyan-400/20 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-lg font-extrabold text-white shadow-lg shadow-blue-600/30">
          Z
        </div>
        <div>
          <p className="text-sm font-extrabold leading-tight text-white">{brandLabel}</p>
          <p className="text-[11px] font-semibold text-cyan-300">{roleLabel}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-2 overflow-y-auto px-3 py-5">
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
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition ${
                isActive
                  ? "bg-cyan-500 text-[#06111f] shadow-lg shadow-cyan-500/25"
                  : "text-slate-200 hover:bg-white/10 hover:text-cyan-300"
              }`}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          )
        })}

        <form action={logoutAction} className="mt-4 border-t border-cyan-400/20 pt-4">
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-red-300 transition hover:bg-red-500/15"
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
    <div className="flex min-h-screen bg-[#071426]">
      <aside className="hidden w-64 shrink-0 border-r border-cyan-400/20 bg-[#071426] lg:block">
        {SidebarContent}
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} aria-hidden="true" />
          <aside className="absolute left-0 top-0 h-full w-64 bg-[#071426]">{SidebarContent}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-cyan-400/20 bg-[#071426] px-4 py-3 shadow-lg">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded-lg p-2 text-cyan-300 transition hover:bg-white/10 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <h2 className="text-base font-extrabold text-white">
              {nav.find((n) => n.key === active)?.label ?? brandLabel}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {typeof balance === "number" && (
              <span className="hidden items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 text-sm font-extrabold text-cyan-300 sm:flex">
                <Wallet className="h-4 w-4" aria-hidden="true" />₹ {balance.toLocaleString("en-IN")}
              </span>
            )}

            {hasNotifications && (
              <button
                type="button"
                onClick={onBellClick}
                className="relative rounded-full p-2 text-cyan-300 transition hover:bg-white/10"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" aria-hidden="true" />
                {showDot && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold leading-none text-white">
                    {notificationCount! > 99 ? "99+" : notificationCount}
                  </span>
                )}
              </button>
            )}

            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                {(userName || "U").charAt(0)}
              </div>
              <span className="hidden text-sm font-bold text-white sm:inline">{userName}</span>
            </div>
          </div>
        </header>

        <button className="sr-only" onClick={() => setOpen(false)} aria-hidden="true" type="button">
          <X />
        </button>

        <main className="flex-1 overflow-x-hidden bg-[#0b2233] p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}
