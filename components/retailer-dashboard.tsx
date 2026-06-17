function AddBalance({ balance }: { balance: number }) {
  const [amount, setAmount] = useState("")
  const [utr, setUtr] = useState("")

  const enteredAmount = Number(amount)
  const isValidAmount = enteredAmount >= 50
  const isValidUtr = utr.trim().length >= 6

  const whatsappText = `Hello ZOR PRINT, I have made payment for wallet balance.

Amount: ₹${amount || "Not entered"}
UTR / Transaction ID: ${utr || "Not entered"}

Please verify and add balance.`

  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-500">Current Wallet Balance</p>
        <p className="mt-1 text-4xl font-extrabold text-slate-800">
          ₹{balance.toLocaleString("en-IN")}
        </p>

        <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
          <h3 className="font-bold text-blue-800">Add Balance</h3>
          <p className="mt-1 text-sm text-blue-700">
            Amount enter करो, QR scan करके payment करो, फिर UTR number डालकर verification भेजो।
          </p>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-bold text-slate-700">
              Add Balance Amount
            </label>
            <input
              type="number"
              min={50}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-lg font-bold text-slate-800 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/30"
            />
            <p className="mt-2 text-sm font-semibold text-orange-600">
              Minimum Add Balance ₹50
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-slate-700">
              UTR / Transaction ID
            </label>
            <input
              type="text"
              value={utr}
              onChange={(e) => setUtr(e.target.value)}
              placeholder="Enter UTR number after payment"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold text-slate-800 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
        </div>

        <div className="mt-5 space-y-3 text-sm">
          <InfoRow label="Merchant Name" value="Irshad Enterprises" />
          <InfoRow label="Terminal ID" value="Q103226921" />
          <InfoRow label="Support WhatsApp" value="7974068035" />
        </div>

        <a
          href={
            isValidAmount && isValidUtr
              ? `https://wa.me/917974068035?text=${encodeURIComponent(whatsappText)}`
              : "#"
          }
          target={isValidAmount && isValidUtr ? "_blank" : "_self"}
          rel="noopener noreferrer"
          onClick={(e) => {
            if (!isValidAmount || !isValidUtr) {
              e.preventDefault()
              alert("Minimum ₹50 amount और UTR / Transaction ID भरना जरूरी है.")
            }
          }}
          className="mt-5 flex w-full items-center justify-center rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow transition hover:bg-emerald-700"
        >
          Send Verification on WhatsApp
        </a>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <h3 className="text-xl font-extrabold text-slate-800">
          Scan PhonePe QR
        </h3>

        <div className="mt-4 flex justify-center">
          <img
            src="/payment-qr.jpeg"
            alt="PhonePe Payment QR"
            className="w-full max-w-sm rounded-xl border border-slate-200 shadow"
          />
        </div>

        <p className="mt-4 text-sm text-slate-500">
          PhonePe, Google Pay, Paytm या किसी भी UPI App से payment कर सकते हैं।
        </p>

        <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50 p-3">
          <p className="text-sm font-bold text-orange-700">
            Payment के बाद UTR number डालकर WhatsApp verification भेजें।
          </p>
        </div>
      </div>
    </div>
  )
}
