"use client"

import { useState } from "react"
import Image from "next/image"
import { ChevronRight } from "lucide-react"
import type { ServiceCategory } from "@/lib/services-data"

type CategoryCardProps = {
  category: ServiceCategory
  index: number
  onSelectService: (service: string, category: string) => void
}

export function CategoryCard({ category, index, onSelectService }: CategoryCardProps) {
  const Icon = category.icon
  const [open, setOpen] = useState(false)

  const categoryImages: Record<string, string> = {
    "Voter Services": "/images/voter.png",
    "Learning Exam": "/images/ll-exam.png.png",
  }

  const imageSrc = categoryImages[category.name]

  return (
    <div
      className="animate-fade-up overflow-hidden rounded-2xl border border-cyan-500/30 bg-[#071b33] shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-cyan-500/20"
      style={{ animationDelay: `${index * 0.04}s` }}
    >
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full flex-col items-center justify-center px-5 py-6 text-center"
      >
        {imageSrc ? (
          <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 shadow-lg shadow-cyan-500/20">
            <Image
              src={imageSrc}
              alt={category.name}
              width={72}
              height={72}
              className="rounded-xl object-cover"
            />
          </div>
        ) : (
          <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 shadow-lg shadow-cyan-500/20">
            <Icon className="h-12 w-12 text-cyan-300" />
          </div>
        )}

        <h4 className="text-base font-extrabold text-white">
          {category.name}
        </h4>

        <p className="mt-5 text-xs font-bold text-cyan-400">
          {category.services.length} services
        </p>
      </button>

      {open && (
        <ul className="divide-y divide-cyan-500/20 border-t border-cyan-500/20 bg-white">
          {category.services.map((service) => (
            <li key={service}>
              <button
                onClick={() => onSelectService(service, category.name)}
                className="group flex w-full items-center justify-between px-5 py-3 text-left text-sm font-medium text-slate-600 transition hover:bg-cyan-50 hover:pl-6 hover:text-blue-600"
              >
                <span>{service}</span>
                <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-blue-600" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
