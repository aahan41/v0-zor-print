"use client"

import { ChevronRight } from "lucide-react"
import type { ServiceCategory } from "@/lib/services-data"

type CategoryCardProps = {
  category: ServiceCategory
  index: number
  onSelectService: (service: string, category: string) => void
}

export function CategoryCard({ category, index, onSelectService }: CategoryCardProps) {
  const Icon = category.icon

  return (
    <div
      className="animate-fade-up overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/15"
      style={{ animationDelay: `${index * 0.04}s` }}
    >
      <div className={`flex items-center gap-3 bg-gradient-to-r ${category.gradient} px-5 py-4 text-white`}>
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h4 className="font-extrabold leading-tight">{category.name}</h4>
          <p className="text-[11px] text-white/80">{category.services.length} services</p>
        </div>
      </div>

      <ul className="divide-y divide-border">
        {category.services.map((service) => (
          <li key={service}>
            <button
              onClick={() => onSelectService(service, category.name)}
              className="group flex w-full items-center justify-between px-5 py-3 text-left text-sm font-medium text-muted-foreground transition hover:bg-accent hover:pl-6 hover:text-primary"
            >
              <span>{service}</span>
              <ChevronRight
                className="h-4 w-4 text-border transition group-hover:text-primary"
                aria-hidden="true"
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
