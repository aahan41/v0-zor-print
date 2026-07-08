"use client"

import { MessageCircle, FileText, BarChart3 } from "lucide-react"

type FooterProps = {
  onLink: (service: string, category: string) => void
}

export function PortalFooter({ onLink }: FooterProps) {
  return (
    <footer className="mt-6 bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 font-extrabold">Z</div>
            <span className="text-lg font-extrabold">Zor Print</span>
          </div>
          <p className="text-sm leading-relaxed text-white/70">
            Your trusted partner for government & citizen services and professional printing. Fast processing, secure
            payments, dedicated support.
          </p>
        </div>

        <div>
          <h4 className="mb-3 font-bold">Popular Services</h4>
          <ul className="space-y-2 text-sm text-white/70">
            <li>
              <button onClick={() => onLink("Aadhaar Download", "Aadhaar Services")} className="transition hover:text-white">
                Aadhaar Download
              </button>
            </li>
            <li>
              <button onClick={() => onLink("Instant e-PAN", "PAN Services")} className="transition hover:text-white">
                Instant e-PAN
              </button>
            </li>
            <li>
              <button onClick={() => onLink("Photo Print", "Digital Printing")} className="transition hover:text-white">
                Photo Print
              </button>
            </li>
            <li>
              <button onClick={() => onLink("PM Kisan Status", "Farmer Services")} className="transition hover:text-white">
                PM Kisan Status
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 font-bold">Support</h4>
          <ul className="space-y-2 text-sm text-white/70">
            <li>
              <button
                onClick={() => onLink("WhatsApp Support", "User Section")}
                className="flex items-center gap-2 transition hover:text-white"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp Support
              </button>
            </li>
            <li>
              <button
                onClick={() => onLink("Complaint", "User Section")}
                className="flex items-center gap-2 transition hover:text-white"
              >
                <FileText className="h-4 w-4" /> Raise a Complaint
              </button>
            </li>
            <li>
              <button
                onClick={() => onLink("Transaction Report", "Wallet / Finance")}
                className="flex items-center gap-2 transition hover:text-white"
              >
                <BarChart3 className="h-4 w-4" /> Transaction Report
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">
        © 2026 Zor Print. All rights reserved. Third-party service facilitator — not affiliated with any government
        body.
      </div>
    </footer>
  )
}
