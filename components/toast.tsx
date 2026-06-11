"use client"

import { useEffect, useState } from "react"

type ToastProps = {
  message: string | null
  onClear: () => void
}

export function Toast({ message, onClear }: ToastProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!message) return
    setVisible(true)
    const hide = setTimeout(() => setVisible(false), 2600)
    const clear = setTimeout(onClear, 3000)
    return () => {
      clearTimeout(hide)
      clearTimeout(clear)
    }
  }, [message, onClear])

  if (!message) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-foreground px-5 py-3 text-sm font-medium text-background shadow-2xl transition-all duration-300 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      }`}
    >
      {message}
    </div>
  )
}
