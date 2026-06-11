"use client"

import type React from "react"
import { Search } from "lucide-react"

type HeroProps = {
  query: string
  onQueryChange: (value: string) => void
}

const stats = [
  { value: "30+", label: "Services" },
  { value: "50K+", label: "Happy Users" },
  { value: "99.9%", label: "Success Rate" },
  { value: "24×7", label: "Support" },
]

export function PortalHero({ query, onQueryChange }: HeroProps) {
  return (
    <section className="bg-gradient-to-br from-primary via-blue-600 to-sky-500 text-primary-foreground">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
        <div className="max-w-2xl animate-fade-up">
          <span className="mb-4 inline-block rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
            Trusted Citizen & Printing Services Hub
          </span>
          <h2 className="text-balance text-3xl font-extrabold leading-tight sm:text-4xl">
            Every Government & Printing Service, One Click Away.
          </h2>
          <p className="mt-3 text-pretty text-sm text-white/80 sm:text-base">
            Aadhaar, PAN, Voter ID, Driving Licence, Vehicle RC, Ration Card, PM Kisan plus digital, offset and
            large-format printing — fast, secure and affordable.
          </p>

          <div className="relative mt-6 max-w-xl">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              value={query}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => onQueryChange(e.target.value)}
              type="text"
              placeholder="Search a service… e.g. PAN, Voter, Photo Print"
              aria-label="Search services"
              className="w-full rounded-2xl bg-card py-3.5 pl-12 pr-4 text-sm text-foreground shadow-xl shadow-primary/30 outline-none ring-white/30 focus:ring-4 sm:text-base"
            />
          </div>
        </div>

        <div className="mt-8 grid animate-fade-up grid-cols-2 gap-3 sm:grid-cols-4" style={{ animationDelay: "0.15s" }}>
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-white/20 bg-white/10 p-4 text-center backdrop-blur"
            >
              <p className="text-2xl font-extrabold">{s.value}</p>
              <p className="mt-0.5 text-xs text-white/75">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
