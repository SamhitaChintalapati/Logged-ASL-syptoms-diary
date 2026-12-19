function SafetyBanner() {
  return (
    <aside
      aria-label="Safety notice"
      className="border-b border-amber-300 bg-amber-50 px-4 py-3 text-slate-900 sm:px-8 print:mb-3 print:border print:border-slate-900 print:px-2 print:py-1"
    >
      <p className="mx-auto max-w-5xl text-lg font-medium print:max-w-none print:text-[10pt]">
        For education only. Not medical advice. In an emergency, call your local
        emergency number.
      </p>
    </aside>
  )
}

export default SafetyBanner
