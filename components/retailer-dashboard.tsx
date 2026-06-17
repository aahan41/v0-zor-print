function AddBalance({ balance }: { balance: number }) {
  return (
    <div className="max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="text-center">
        <p className="text-sm text-slate-500">Current Balance</p>
        <p className="text-3xl font-extrabold text-slate-800">
          ₹{balance.toLocaleString("en-IN")}
        </p>
      </div>

      <div className="mt-6 flex justify-center">
        <img
          src="/payment-qr.jpeg"
          alt="PhonePe QR"
          className="w-full max-w-sm rounded-xl border"
        />
      </div>

      <div className="mt-4 text-center">
        <h3 className="text-lg font-bold text-slate-800">
          Scan & Add Balance
        </h3>
        <p className="text-sm text-slate-500 mt-2">
          Scan the QR using PhonePe, Google Pay, Paytm or any UPI App.
        </p>

        <div className="mt-4 rounded-xl bg-orange-50 p-3 border border-orange-200">
          <p className="font-semibold text-orange-700">
            After Payment, Send Screenshot on WhatsApp
          </p>
          <a
            href="https://wa.me/917974068035"
            target="_blank"
            className="mt-3 inline-block rounded-lg bg-green-600 px-5 py-2 text-white font-semibold"
          >
            Send Screenshot
          </a>
        </div>
      </div>
    </div>
  )
}
