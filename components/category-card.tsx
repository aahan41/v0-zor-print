"use client"

import Image from "next/image"
import { ChevronRight } from "lucide-react"
import type { ServiceCategory } from "@/lib/services-data"

type CategoryCardProps = {
  category: ServiceCategory
  index: number
  onSelectService: (service: string, category: string) => void
}

export function CategoryCard({
  category,
  index,
  onSelectService,
}: CategoryCardProps) {
  const Icon = category.icon

  const categoryImages: Record<string, string> = {
    "Voter Services": "/images/voter.png",
  }

  const imageSrc = categoryImages[category.name]

  return (
    <div
      className="animate-fade-up overflow-hidden rounded-2xl border border-cyan-500/20 bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-cyan-500/20"
      style={{ animationDelay: `${index * 0.04}s` }}
    >
      {/* Header */}
      <div
        className={`bg-gradient-to-r ${category.gradient} p-5 text-white`}
      >
        <div className="flex flex-col items-center text-center">
          {imageSrc ? (
            <Image
              src={imageSrc}
              alt={category.name}
              width={95}
              height={95}
              className="mb-3 rounded-2xl border border-white/20 bg-white/10 p-2"
            />
          ) : (
            <span className="mb-3 flex h-20 w-20 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
              <Icon className="h-10 w-10" />
            </span>
          )}

          <h4 className="text-lg font-extrabold">
            {category.name}
          </h4>

          <p className="mt-1 text-xs text-white/80">
            {category.services.length} services
          </p>
        </div>
      </div>

      {/* Services */}
      <ul className="divide-y divide-border">
        {category.services.map((service) => (
          <li key={service}>
            <button
              onClick={() =>
                onSelectService(service, category.name)
              }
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
