'use client'

import { useState, useEffect } from 'react'

export default function ContactSection() {
  const [year, setYear] = useState(2024)

  useEffect(() => {
    setYear(new Date().getFullYear())
  }, [])

  return (
    <section className="relative py-32 px-6 bg-[rgb(15,23,42)]/30">
      <div className="max-w-4xl mx-auto text-center">
        <div className="font-mono text-blue-400 text-sm mb-4 tracking-wider">
          06 / CONNECT
        </div>
        <h2 className="text-5xl md:text-6xl font-bold gradient-text mb-8">
          Let's Work Together
        </h2>
        <p className="text-xl text-white/70 mb-12 max-w-2xl mx-auto">
          Available for consulting projects in exploration geophysics, geothermal energy, 
          and oil & gas development across Indonesia and beyond.
        </p>

        <div className="glass p-8 rounded-2xl max-w-md mx-auto space-y-6">
          <div className="text-left">
            <div className="text-blue-400 font-mono text-xs mb-2">EMAIL</div>
            <a href="mailto:contact@radiantenergy.id" className="text-white hover:text-blue-400 transition-colors">
              contact@radiantenergy.id
            </a>
          </div>

          <div className="text-left">
            <div className="text-blue-400 font-mono text-xs mb-2">COMPANY</div>
            <div className="text-white">
              Radiant Energy & Radiant Energy Consulting
            </div>
          </div>

          <div className="text-left">
            <div className="text-blue-400 font-mono text-xs mb-2">LOCATION</div>
            <div className="text-white">
              Indonesia · Jakarta
            </div>
          </div>

          <div className="text-left">
            <div className="text-blue-400 font-mono text-xs mb-2">LINKEDIN</div>
            <a 
              href="https://linkedin.com/in/dimas-syailendra-azis" 
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-blue-400 transition-colors inline-flex items-center gap-2"
            >
              View Profile
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-16 pt-8 border-t border-white/10">
          <p className="text-white/40 font-mono text-sm">
            © {year} Dimas Syailendra Azis · Built with Next.js & GSAP
          </p>
        </div>
      </div>
    </section>
  )
}
