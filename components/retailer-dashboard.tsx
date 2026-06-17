function Support() {
  return (
    <div className="max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
        <MessageCircle className="h-7 w-7" aria-hidden="true" />
      </div>

      <h3 className="text-lg font-bold text-slate-800">
        WhatsApp Support
      </h3>

      <p className="mt-1 text-sm text-slate-500">
        Chat with our team for any help with services or your wallet.
      </p>

      <a
        href="https://wa.me/917974068035"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow transition hover:bg-emerald-700"
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        Open WhatsApp Chat
      </a>

      <p className="mt-3 text-sm font-medium text-slate-600">
        WhatsApp: +91 79740 68035
      </p>
    </div>
  )
}
