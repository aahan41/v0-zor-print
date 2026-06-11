"use client"

import Link from "next/link"
import { Wallet, MessageCircle, LogIn } from "lucide-react"

type HeaderProps = {
  balance: number
  onAddMoney: () => void
  onProfile: () => void
}

export function PortalHeader({ balance, onAddMoney, onProfile }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-blue-700 text-lg font-extrabold text-primary-foreground shadow-lg shadow-primary/30">
            Z
          </div>
          <div>
            <h1 className="text-lg font-extrabold leading-tight text-primary">Zor Print</h1>
            <p className="-mt-0.5 hidden text-[11px] text-muted-foreground sm:block">
              Government & Printing Services • One Platform
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700 sm:flex">
            <Wallet className="h-4 w-4" aria-hidden="true" />₹ {balance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </div>
          <button
            onClick={onAddMoney}
            className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/30 transition hover:opacity-90 sm:px-4"
          >
            + Add Money
          </button>
          <Link
            href="/login"
            className="flex items-center gap-1.5 rounded-lg border border-primary/30 bg-card px-3 py-2 text-sm font-semibold text-primary transition hover:bg-primary/5 sm:px-4"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            Login
          </Link>
          <button
            onClick={onProfile}
            aria-label="Open profile"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-accent font-bold text-accent-foreground transition hover:ring-2 hover:ring-primary/40"
          >
            U
          </button>
          <span className="sr-only">
            <MessageCircle />
          </span>
        </div>
      </div>
    </header>
  )
}
