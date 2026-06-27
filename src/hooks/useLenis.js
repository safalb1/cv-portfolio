import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scrollState } from '../lib/scroll.js'

gsap.registerPlugin(ScrollTrigger)

// Butter-smooth scrolling via Lenis, driven by GSAP's ticker so that
// ScrollTrigger stays perfectly in sync with the smoothed scroll position.
export function useLenis() {
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !reduceMotion,
      syncTouch: false,
      touchMultiplier: 1.5,
    })

    lenis.on('scroll', (e) => {
      const limit = e.limit || 1
      scrollState.progress = limit > 0 ? e.scroll / limit : 0
      scrollState.velocity = e.velocity
      scrollState.y = e.scroll
      ScrollTrigger.update()
    })

    const raf = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    // Let ScrollTrigger ask Lenis to scroll (for any scrollTo usage).
    ScrollTrigger.refresh()

    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
    }
  }, [])
}
