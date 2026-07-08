export function NoticeBar() {
  const items = [
    "Welcome to Zor Print Portal",
    "Aadhaar PVC Card printing now available",
    "Instant e-PAN in 10 minutes",
    "PM Kisan installment status live",
    "Same-day photo & document printing",
    "24×7 WhatsApp Support",
    "Low service charges, fast processing!",
  ]

  return (
    <div className="overflow-hidden whitespace-nowrap bg-primary text-xs text-primary-foreground sm:text-sm">
      <div className="animate-marquee py-1.5 font-medium">
        {items.join("  •  ")}
        {"  •  "}
        {items.join("  •  ")}
      </div>
    </div>
  )
}
