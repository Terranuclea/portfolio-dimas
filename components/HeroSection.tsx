'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function HeroSection() {
  const heroRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Parallax layers
      gsap.to('.hero-layer-1', {
        yPercent: 30,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        }
      })

      gsap.to('.hero-layer-2', {
        yPercent: 50,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        }
      })

      gsap.to('.hero-layer-3', {
        yPercent: 70,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        }
      })

      // Fade in on load
      gsap.from('.hero-content', {
        opacity: 0,
        y: 60,
        duration: 1.2,
        delay: 0.3,
        ease: 'power3.out'
      })
    }, heroRef)

    return () => ctx.revert()
  }, [])

  return (
    <section 
      ref={heroRef}
      className="relative h-screen flex items-center justify-center overflow-hidden blueprint-grid-major"
    >
      {/* Background layers */}
      <div className="absolute inset-0 hero-layer-3 opacity-10">
        <div className="absolute top-20 left-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      </div>
      <div className="absolute inset-0 hero-layer-2 opacity-10">
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      {/* Content */}
      <div className="hero-content relative z-10 max-w-6xl mx-auto px-6 text-center hero-layer-1">
        {/* Technical corner decoration */}
        <div className="absolute -top-12 -left-12 w-24 h-24 border-l-2 border-t-2 border-blue-500/30" />
        <div className="absolute -bottom-12 -right-12 w-24 h-24 border-r-2 border-b-2 border-blue-500/30" />

        <div className="font-mono text-blue-400 text-sm mb-4 tracking-wider">
          GEOPHYSICAL ENGINEER · ENERGY EXPLORATION
        </div>
        
        <h1 className="text-6xl md:text-8xl font-bold mb-6 leading-tight">
          <span className="gradient-text">Dimas Syailendra</span>
          <br />
          <span className="text-white/90">Azis</span>
        </h1>

        <p className="text-xl md:text-2xl text-white/70 mb-8 max-w-3xl mx-auto font-light">
          Founder of <span className="text-blue-400 font-medium">Radiant Energy</span> & 
          <span className="text-blue-400 font-medium"> Radiant Energy Consulting</span>
          <br />
          Specialized in exploration geophysics, geothermal & oil & gas
        </p>

        <div className="flex gap-4 justify-center items-center text-sm font-mono text-white/50">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span>Available for consulting</span>
          </div>
          <span>|</span>
          <div>Indonesia · Geothermal · Exploration</div>
        </div>

        {/* Grid coordinates decoration */}
        <div className="absolute bottom-0 left-0 font-mono text-xs text-blue-400/30">
          LAT: -6.2088° S / LONG: 106.8456° E
        </div>
        <div className="absolute top-0 right-0 font-mono text-xs text-blue-400/30">
          RADIANT ENERGY GROUP
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[rgb(8,12,20)] to-transparent" />
    </section>
  )
}
