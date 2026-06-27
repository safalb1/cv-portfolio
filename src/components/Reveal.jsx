import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Reveals its children with a cinematic rise + fade, synced to scroll position.
// `stagger` animates direct children in sequence; otherwise the block animates
// as one. Respects prefers-reduced-motion.
export default function Reveal({
  children,
  className = '',
  as: Tag = 'div',
  stagger = false,
  y = 60,
  from = 'bottom',
  ...rest
}) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(stagger ? el.children : el, { opacity: 1, y: 0, x: 0 })
      return
    }

    const targets = stagger ? el.children : el
    const fromVars = { opacity: 0, y, filter: 'blur(12px)' }
    if (from === 'left') {
      fromVars.x = -y
      fromVars.y = 0
    } else if (from === 'right') {
      fromVars.x = y
      fromVars.y = 0
    }

    const anim = gsap.fromTo(
      targets,
      fromVars,
      {
        opacity: 1,
        x: 0,
        y: 0,
        filter: 'blur(0px)',
        duration: 1.1,
        ease: 'power3.out',
        stagger: stagger ? 0.09 : 0,
        scrollTrigger: {
          trigger: el,
          start: 'top 82%',
          toggleActions: 'play none none reverse',
        },
      }
    )

    return () => {
      anim.scrollTrigger?.kill()
      anim.kill()
    }
  }, [stagger, y, from])

  return (
    <Tag ref={ref} className={className} {...rest}>
      {children}
    </Tag>
  )
}
