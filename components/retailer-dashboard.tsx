function AddBalance({ balance }: { balance: number }) {
  return (
    <div className="max-w-4xl mx-auto grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-500">Current Wallet Balance</p>
        <p className="mt-1 text-4xl font-extrabold text-slate-800">
          ₹{balance.toLocaleString("en-IN")}
        </p>

        <div className="mt-5 rounded-xl bg-blue-50 p-4 border border-blue-100">
          <h3 className="font-bold text-blue-800">Add Balance via UPI</h3>
          <p className="mt-1 text-sm text-blue-700">
            QR scan करके payment करो, फिर screenshot WhatsApp पर भेजो।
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
          href="https://wa.me/917974068035?text=Hello%20ZOR%20PRINT%2C%20I%20have%20made%20payment%20for%20wallet%20balance.%20Please%20verify."
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 flex w-full items-center justify-center rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow hover:bg-emerald-700"
        >
          Send Payment Screenshot on WhatsApp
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
          PhonePe, Google Pay, Paytm या किसी भी UPI App से scan कर सकते हैं।
        </p>

        <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50 p-3">
          <p className="text-sm font-bold text-orange-700">
            Note: Payment verify होने के बाद balance manually add होगा।
          </p>
        </div>
      </div>
    </div>
  )
}
