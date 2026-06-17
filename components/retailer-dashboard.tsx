function AddBalance({ balance }: { balance: number }) {
  const [amount, setAmount] = useState(500)
  const [utr, setUtr] = useState("")
  const [screenshot, setScreenshot] = useState<File | null>(null)

  const presets = [100, 500, 1000, 2000]

  function submitRequest() {
    if (!amount || amount <= 0) {
      alert("Amount enter karo")
      return
    }

    if (!utr.trim()) {
      alert("UTR Number enter karo")
      return
    }

    if (!screenshot) {
      alert("Payment screenshot upload karo")
      return
    }

    alert("Payment request submitted. Admin verify karega.")
  }

  return (
    <div className="max-w-xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div>
        <p className="text-sm text-slate-500">Current Balance</p>
        <p className="text-3xl font-extrabold text-slate-800">
          ₹{balance.toLocaleString("en-IN")}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p}
            onClick={() => setAmount(p)}
            className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
              amount === p
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-200 text-slate-600 hover:border-blue-400"
            }`}
          >
            ₹{p}
          </button>
        ))}
      </div>

      <div>
        <label className="text-sm font-medium text-slate-700">
          Add Amount
        </label>
        <input
          type="number"
          min={1}
          value={amount}
          onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
          className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
        />
      </div>

      <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 text-center">
        <p className="mb-3 text-lg font-bold text-slate-700">
          Scan QR & Pay ₹{amount}
        </p>

        <img
          src="/images/payment-qr.jpeg"
          alt="PhonePe QR"
          className="mx-auto w-72 rounded-xl bg-white p-2 shadow"
        />

        <p className="mt-4 text-sm text-slate-600">
          Payment karne ke baad UTR Number aur Screenshot upload karein.
        </p>
      </div>

      <div>
        <label className="text-sm font-medium text-slate-700">
          UTR / Transaction ID
        </label>
        <input
          type="text"
          value={utr}
          onChange={(e) => setUtr(e.target.value)}
          placeholder="Enter UTR / Transaction ID"
          className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-slate-700">
          Upload Payment Screenshot
        </label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setScreenshot(e.target.files?.[0] ?? null)}
          className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
        />
      </div>

      <button
        onClick={submitRequest}
        className="w-full rounded-xl bg-green-600 py-3 text-sm font-bold text-white shadow transition hover:bg-green-700"
      >
        Submit Payment Request
      </button>

      <p className="text-center text-xs text-slate-400">
        Admin verification ke baad wallet balance add hoga.
      </p>
    </div>
  )
}
