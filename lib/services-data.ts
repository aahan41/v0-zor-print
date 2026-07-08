import type { LucideIcon } from "lucide-react"
import { Vote, BookOpen } from "lucide-react"

export type ServiceCategory = {
  name: string
  group: "government" | "printing" | "account"
  icon: LucideIcon
  gradient: string
  services: string[]
}

export const categories: ServiceCategory[] = [
  {
    name: "Voter Services",
    group: "government",
    icon: Vote,
    gradient: "from-sky-400 to-blue-600",
    services: [
      "Voter PDF Original",
      "Voter Mobile Link",
    ],
  },

  {
    name: "Learning Exam",
    group: "government",
    icon: BookOpen,
    gradient: "from-cyan-400 to-blue-700",
    services: [
      "Learning Licence PDF",
      "LL Exam Pass",
    ],
  },
]

export const prices: Record<string, number> = {
  "Voter PDF Original": 50,
  "Voter Mobile Link": 50,

  "Learning Licence PDF": 20,
  "LL Exam Pass": 150,
}

export const DEFAULT_PRICE = 50
