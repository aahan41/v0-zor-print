"use client"

import { useMemo, useState } from "react"
import { SearchX } from "lucide-react"
import { categories } from "@/lib/services-data"
import { NoticeBar } from "@/components/notice-bar"
import { PortalHeader } from "@/components/portal-header"
import { PortalHero } from "@/components/portal-hero"
import { CategoryCard } from "@/components/category-card"
import { ServiceModal, type ActiveService } from "@/components/service-modal"
import { PortalFooter } from "@/components/portal-footer"
import { Toast } from "@/components/toast"

const FILTERS = [
  { key: "all", label: "All" },
  { key: "government", label: "Government" },
  { key: "printing", label: "Printing" },
  { key: "account", label: "Account" },
] as const

type FilterKey = (typeof FILTERS)[number]["key"]

export function ServicesPortal() {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<FilterKey>("all")
  const [balance, setBalance] = useState(1250)
  const [active, setActive] = useState<ActiveService | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const visibleCategories = useMemo(() => {
    const q = query.trim().toLowerCase()
    return categories.filter((c) => {
      const matchesFilter = filter === "all" || c.group === filter
      const haystack = (c.name + " " + c.services.join(" ")).toLowerCase()
      const matchesQuery = q === "" || haystack.includes(q)
      return matchesFilter && matchesQuery
    })
  }, [query, filter])

  function handleSelectService(service: string, category: string) {
    if (service === "Logout") {
      setToast("You have been logged out (demo)")
      return
    }
    if (service === "WhatsApp Support") {
      setToast("Connecting you to WhatsApp support…")
      return
    }
    setActive({ service, category })
  }

  function handleSubmit(charge: number) {
    setActive(null)
    if (charge > 0) {
      setBalance((b) => Math.max(0, b - charge))
    }
    setToast("Request submitted! Processing your service…")
  }

  return (
    <div className="flex min-h-screen flex-col">
      <NoticeBar />
      <PortalHeader
        balance={balance}
        onAddMoney={() => setToast("Add Money — demo wallet, no real payment")}
        onProfile={() => handleSelectService("Profile", "User Section")}
      />
      <PortalHero query={query} onQueryChange={setQuery} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-xl font-extrabold text-primary sm:text-2xl">All Service Categories</h3>
          <span className="text-xs font-medium text-muted-foreground sm:text-sm">
            {visibleCategories.length} {visibleCategories.length === 1 ? "category" : "categories"}
          </span>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                filter === f.key
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-primary"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {visibleCategories.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleCategories.map((category, index) => (
              <CategoryCard
                key={category.name}
                category={category}
                index={index}
                onSelectService={handleSelectService}
              />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center">
            <SearchX className="mx-auto mb-3 h-12 w-12 text-muted-foreground" aria-hidden="true" />
            <p className="text-lg font-bold text-foreground">No services found</p>
            <p className="text-sm text-muted-foreground">Try a different keyword like &quot;Aadhaar&quot; or &quot;Print&quot;</p>
          </div>
        )}
      </main>

      <PortalFooter onLink={handleSelectService} />

      <ServiceModal active={active} onClose={() => setActive(null)} onSubmit={handleSubmit} />
      <Toast message={toast} onClear={() => setToast(null)} />
    </div>
  )
}
