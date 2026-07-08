"use client"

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
    "Voter Services": "/images/voter.jpg",
    "Learning Exam": "/images/ll-exam.jpg",
  }

  const imageSrc = categoryImages[category.name]

  return (
    <div
      className="animate-fade-up overflow-hidden rounded-2xl border border-cyan-500/30 bg-[#071b33] shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-cyan-500/20"
      style={{ animationDelay: `${index * 0.04}s` }}
    >
      {/* Header */}
      <div className="flex flex-col items-center justify-center px-5 py-6 text-center">
        {imageSrc ? (
          <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-full border border-cyan-400/30 bg-cyan-400/10 shadow-lg shadow-cyan-500/20">
            <img
              src={imageSrc}
              alt={category.name}
              className="h-[72px] w-[72px] rounded-full object-cover border-2 border-cyan-400"
            />
          </div>
        ) : (
          <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-full border border-cyan-400/30 bg-cyan-400/10 shadow-lg shadow-cyan-500/20">
            <Icon className="h-12 w-12 text-cyan-300" />
          </div>
        )}

        <h4 className="text-lg font-extrabold text-white">
          {category.name}
        </h4>

        <p className="mt-2 text-xs font-bold text-cyan-400">
          {category.services.length} services
        </p>
      </div>

      {/* Services Always Visible */}
      <ul className="divide-y divide-cyan-500/20 border-t border-cyan-500/20 bg-white">
        {category.services.map((service) => (
          <li key={service}>
            <button
              onClick={() => onSelectService(service, category.name)}
              className="group flex w-full items-center justify-between px-5 py-3 text-left text-sm font-medium text-slate-600 transition hover:bg-cyan-50 hover:pl-6 hover:text-blue-600"
            >
              <span>{service}</span>

              <ChevronRight
                className="h-4 w-4 text-slate-300 group-hover:text-blue-600"
                aria-hidden="true"
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
