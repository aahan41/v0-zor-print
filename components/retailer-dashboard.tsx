function AddBalance({ balance }: { balance: number }) {
  const amounts = [50, 100, 200, 500, 1000, 1500, 2000, 3000]
  const [selectedAmount, setSelectedAmount] = useState(50)

  const whatsappText = `Hello ZOR PRINT, I have made payment of ₹${selectedAmount} for wallet balance. Please verify and add balance.`

  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-500">Current Wallet Balance</p>
        <p className="mt-1 text-4xl font-extrabold text-slate-800">
          ₹{balance.toLocaleString("en-IN")}
        </p>

        <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4">
          <h3 className="font-bold text-blue-800">Select Add Balance Amount</h3>
          <p className="mt-1 text-sm text-blue-700">
            Amount select करो, QR scan करके payment करो, फिर screenshot WhatsApp पर भेजो।
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {amounts.map((amount) => (
            <button
              key={amount}
              onClick={() => setSelectedAmount(amount)}
              className={`rounded-xl border px-4 py-3 text-sm font-extrabold transition ${
                selectedAmount === amount
                  ? "border-blue-600 bg-blue-600 text-white shadow"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-400"
              }`}
            >
              ₹{amount}
            </button>
          ))}
        </div>

        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center">
          <p className="text-sm text-emerald-700">Selected Amount</p>
          <p className="text-3xl font-extrabold text-emerald-700">
            ₹{selectedAmount}
          </p>
        </div>

        <div className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between rounded-lg bg-slate-50 p-3">
            <span className="text-slate-500">Merchant Name</span>
            <span className="font-bold text-slate-800">Irshad Enterprises</span>
          </div>

          <div className="flex justify-between rounded-lg bg-slate-50 p-3">
            <span className="text-slate-500">Terminal ID</span>
            <span className="font-bold text-slate-800">Q103226921</span>
          </div>

          <div className="flex justify-between rounded-lg bg-slate-50 p-3">
            <span className="text-slate-500">Support WhatsApp</span>
            <span className="font-bold text-slate-800">7974068035</span>
          </div>
        </div>

        <a
          href={`https://wa.me/917974068035?text=${encodeURIComponent(whatsappText)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 flex w-full items-center justify-center rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow transition hover:bg-emerald-700"
        >
          Send ₹{selectedAmount} Payment Screenshot on WhatsApp
        </a>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <h3 className="text-xl font-extrabold text-slate-800">Scan PhonePe QR</h3>

        <div className="mt-4 flex justify-center">
          <img
            src="/payment-qr.jpeg"
            alt="PhonePe Payment QR"
            className="w-full max-w-sm rounded-xl border border-slate-200 shadow"
          />
        </div>

        <p className="mt-4 text-sm text-slate-500">
          PhonePe, Google Pay, Paytm या किसी भी UPI App से scan कर सकते हैं।
        </p>

        <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50 p-3">
          <p className="text-sm font-bold text-orange-700">
            Note: ₹{selectedAmount} payment verify होने के बाद balance manually add होगा।
          </p>
        </div>
      </div>
    </div>
  )
}
