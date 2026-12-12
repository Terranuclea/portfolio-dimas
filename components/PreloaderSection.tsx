'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

// @ts-ignore
import lottie from 'lottie-web'

export default function PreloaderSection() {
  const containerRef = useRef<HTMLDivElement>(null)
  const lottieRef = useRef<any>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!containerRef.current) return

    // Load Lottie animation
    lottieRef.current = lottie.loadAnimation({
      container: containerRef.current,
      renderer: 'svg',
      loop: false,
      autoplay: true,
      path: '/geologist-logo.json',
    })

    lottieRef.current.addEventListener('complete', () => {
      setTimeout(() => {
        setLoaded(true)
        // Zoom out effect
        gsap.to('.preloader-wrapper', {
          scale: 20,
          opacity: 0,
          duration: 1.2,
          ease: 'power4.inOut',
          onComplete: () => {
            const preloader = document.getElementById('preloader')
            if (preloader) preloader.style.display = 'none'
          }
        })
      }, 300)
    })

    return () => {
      lottieRef.current?.destroy()
    }
  }, [])

  return (
    <div 
      id="preloader"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgb(8,12,20)]"
      style={{ display: loaded ? 'none' : 'flex' }}
    >
      <div className="preloader-wrapper">
        <div ref={containerRef} className="w-[680px] h-[120px] max-w-[90vw]" />
      </div>
    </div>
  )
}
