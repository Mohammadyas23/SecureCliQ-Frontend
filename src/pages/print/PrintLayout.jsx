import React from 'react'
import hero from '../../assets/hero.svg'

export default function PrintLayout({ title, children }) {
  return (
    <div className="min-h-screen text-white bg-[#070a14] relative overflow-hidden">
      <img src={hero} alt="" className="absolute inset-0 w-full h-full object-cover opacity-40 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/60 to-black pointer-events-none" />
      <div className="relative z-10 p-6 max-w-4xl mx-auto">
        <div className="no-print flex items-center justify-between mb-4">
          <div>
            <div className="text-2xl font-extrabold">{title}</div>
            <div className="text-xs text-white/55">Print-friendly view</div>
          </div>
          <button className="btn-primary" onClick={() => window.print()}>Print</button>
        </div>

        <div className="glass p-6 print:bg-white print:text-black">
          {children}
        </div>

        <div className="no-print text-xs text-white/50 mt-4">
          Tip: Use “Save as PDF” from the print dialog.
        </div>
      </div>
    </div>
  )
}
