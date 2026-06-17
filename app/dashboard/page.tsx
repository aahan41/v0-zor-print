"use client"

import { useState } from "react"

export default function DashboardPage() {
  const [active, setActive] = useState("services")
  const [amount, setAmount] = useState("")
  const [utr, setUtr] = useState("")

  const balance = 1250
  const isValidAmount = Number(amount) >= 50
  const isValidUtr = utr.trim().length >= 6

  const whatsappText = `Hello ZOR PRINT, I have made payment for wallet balance.

Amount: ₹${amount || "Not entered"}
UTR / Transaction ID: ${utr || "Not entered"}

Please verify and add balance.`

  const services = [
    "Aadhaar PVC Card",
    "New PAN Card",
    "Voter PDF",
    "Document Print",
    "Photo Print",
    "Lamination",
  ]

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="flex">
        <aside className="min-h-screen w-64 bg-slate-950 p-5 text-white">
          <div className="mb-8">
            <h1 className="text-xl font-extrabold">Zor Print</h1>
            <p className="text-sm text-slate-400">Retailer Panel</p>
          </div>

          <button onClick={() => setActive("services")} className="mb-2 w-full rounded-lg bg-blue-600 p-3 text-left font-bold">
            All Services
          </button>
          <button onClick={() => setActive("balance")} className="mb-2 w-full rounded-lg p-3 text-left font-bold hover:bg-slate-800">
            Add Balance
          </button>
          <button onClick={() => setActive("transactions")} className="mb-2 w-full rounded-lg p-3 text-left font-bold hover:bg-slate-800">
            Transaction Report
          </button>
          <button onClick={() => setActive("profile")} className="mb-2 w-full rounded-lg p-3 text-left font-bold hover:bg-slate-800">
            Profile
          </button>
          <button onClick={() => setActive("complaint")} className="mb-2 w-full rounded-lg p-3 text-left font-bold hover:bg-slate-800">
            Complaint
          </button>
          <a href="https://wa.me/917974068035" target="_blank" className="block rounded-lg p-3 font-bold hover:bg-slate-800">
            WhatsApp Support
          </a>
        </aside>

        <main className="flex-1 p-8">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-extrabold text-slate-800">
              {active === "services" && "All Services"}
              {active === "balance" && "Add Balance"}
              {active === "transactions" && "Transaction Report"}
              {active === "profile" && "Profile"}
              {active === "complaint" && "Complaint"}
            </h2>

            <div className="rounded-full bg-emerald-100 px-4 py-2 font-bold text-emerald-700">
              ₹{balance.toLocaleString("en-IN")}
            </div>
          </div>

          {active === "services" && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {services.map((s) => (
                <div key={s} className="rounded-2xl bg-white p-5 shadow">
                  <h3 className="font-bold text-slate-800">{s}</h3>
                  <button className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white">
                    Use Service
                  </button>
                </div>
              ))}
            </div>
          )}

          {active === "balance" && (
            <div className="grid max-w-5xl gap-6 lg:grid-cols-2">
              <div className="rounded-2xl bg-white p-6 shadow">
                <p className="text-sm text-slate-500">Current Wallet Balance</p>
                <p className="text-4xl font-extrabold text-slate-800">₹{balance.toLocaleString("en-IN")}</p>

                <div className="mt-6 rounded-xl bg-blue-50 p-4">
                  <h3 className="font-bold text-blue-800">Add Balance</h3>
                  <p className="mt-1 text-sm text-blue-700">
                    Amount enter करो, QR scan करके payment करो, फिर UTR डालकर verification भेजो।
                  </p>
                </div>

                <label className="mt-5 block text-sm font-bold text-slate-700">Add Balance Amount</label>
                <input
                  type="number"
                  min={50}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="mt-2 w-full rounded-xl border px-4 py-3 font-bold outline-none"
                />
                <p className="mt-2 text-sm font-semibold text-orange-600">Minimum Add Balance ₹50</p>

                <label className="mt-5 block text-sm font-bold text-slate-700">UTR / Transaction ID</label>
                <input
                  value={utr}
                  onChange={(e) => setUtr(e.target.value)}
                  placeholder="Enter UTR number after payment"
                  className="mt-2 w-full rounded-xl border px-4 py-3 font-bold outline-none"
                />

                <a
                  href={isValidAmount && isValidUtr ? `https://wa.me/917974068035?text=${encodeURIComponent(whatsappText)}` : "#"}
                  target={isValidAmount && isValidUtr ? "_blank" : "_self"}
                  onClick={(e) => {
                    if (!isValidAmount || !isValidUtr) {
                      e.preventDefault()
                      alert("Minimum ₹50 amount और UTR / Transaction ID भरना जरूरी है.")
                    }
                  }}
                  className="mt-6 flex w-full justify-center rounded-xl bg-emerald-600 py-3 font-bold text-white"
                >
                  Send Verification on WhatsApp
                </a>
              </div>

              <div className="rounded-2xl bg-white p-6 text-center shadow">
                <h3 className="text-xl font-extrabold text-slate-800">Scan PhonePe QR</h3>
                <img src="/payment-qr.jpeg" alt="PhonePe QR" className="mx-auto mt-4 w-full max-w-sm rounded-xl border" />
                <p className="mt-4 text-sm text-slate-500">
                  PhonePe, Google Pay, Paytm या किसी भी UPI App से payment कर सकते हैं।
                </p>
              </div>
            </div>
          )}

          {active === "transactions" && <div className="rounded-2xl bg-white p-6 shadow">No new transactions.</div>}
          {active === "profile" && <div className="rounded-2xl bg-white p-6 shadow">Retailer Account</div>}
          {active === "complaint" && <div className="rounded-2xl bg-white p-6 shadow">Complaint form coming soon.</div>}
        </main>
      </div>
    </div>
  )
}
