'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function CertificationsSection() {
  const railRef = useRef<HTMLDivElement>(null)

  // Placeholder certifications - will be replaced with real data from LinkedIn
  const certifications = [
    {
      title: 'Professional Geophysicist',
      issuer: 'Professional Certification Body',
      year: '2023',
      category: 'Professional License'
    },
    {
      title: 'Advanced Seismic Interpretation',
      issuer: 'Energy Institute',
      year: '2022',
      category: 'Technical Certification'
    },
    {
      title: 'Well Logging Analysis',
      issuer: 'Petroleum Engineering Institute',
      year: '2021',
      category: 'Specialist Training'
    },
    {
      title: 'Geothermal Energy Systems',
      issuer: 'Renewable Energy Council',
      year: '2021',
      category: 'Energy Certification'
    },
    {
      title: 'Project Management Professional',
      issuer: 'PMI',
      year: '2020',
      category: 'Management'
    },
  ]

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to('.cert-rail', {
        x: '-50%',
        ease: 'none',
        scrollTrigger: {
          trigger: railRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
        }
      })
    }, railRef)

    return () => ctx.revert()
  }, [])

  return (
    <section ref={railRef} className="relative py-32 overflow-hidden blueprint-grid">
      <div className="max-w-6xl mx-auto px-6 mb-16">
        <div className="font-mono text-blue-400 text-sm mb-4 tracking-wider">
          03 / CREDENTIALS
        </div>
        <h2 className="text-5xl font-bold gradient-text mb-4">
          Certifications & Licenses
        </h2>
        <p className="text-white/60 font-mono text-sm">
          [Data will be synced from LinkedIn]
        </p>
      </div>

      {/* Horizontal scrolling rail */}
      <div className="cert-rail flex gap-6 pl-6">
        {[...certifications, ...certifications].map((cert, i) => (
          <div 
            key={i}
            className="glass flex-shrink-0 w-80 h-96 p-8 rounded-2xl relative overflow-hidden group hover:border-blue-500/50 transition-all"
          >
            {/* Grid decoration */}
            <div className="absolute inset-0 opacity-5">
              <div className="absolute top-0 left-0 w-full h-full blueprint-grid" />
            </div>

            {/* Content */}
            <div className="relative h-full flex flex-col justify-between">
              <div>
                <div className="text-blue-400 font-mono text-xs mb-4 tracking-wider">
                  {cert.category.toUpperCase()}
                </div>
                <h3 className="text-2xl font-bold text-white mb-4 leading-tight group-hover:text-blue-400 transition-colors">
                  {cert.title}
                </h3>
                <p className="text-white/70 mb-2">
                  {cert.issuer}
                </p>
                <p className="font-mono text-sm text-blue-300">
                  {cert.year}
                </p>
              </div>

              {/* Badge decoration */}
              <div className="w-16 h-16 border-2 border-blue-500/30 rounded-full flex items-center justify-center group-hover:border-blue-500 transition-colors">
                <div className="w-8 h-8 bg-blue-500/20 rounded-full group-hover:bg-blue-500/40 transition-colors" />
              </div>
            </div>

            {/* Corner marks */}
            <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-blue-500/20 group-hover:border-blue-500/50 transition-colors" />
            <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-blue-500/20 group-hover:border-blue-500/50 transition-colors" />
          </div>
        ))}
      </div>

      <div className="max-w-6xl mx-auto px-6 mt-8">
        <p className="text-white/40 text-sm font-mono">
          → Scroll horizontally or swipe to view all credentials
        </p>
      </div>
    </section>
  )
}
