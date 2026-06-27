import { useEffect, useRef } from 'react'

// A glowing point that replaces the system cursor. A crisp core dot follows the
// pointer 1:1 while a soft luminous halo trails behind with easing. The halo
// swells over interactive elements. Hidden for touch / reduced-motion users.
export default function Cursor() {
  const dotRef = useRef(null)
  const haloRef = useRef(null)

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduce) return

    document.body.classList.add('has-glow-cursor')
    const dot = dotRef.current
    const halo = haloRef.current

    let mx = window.innerWidth / 2
    let my = window.innerHeight / 2
    let hx = mx
    let hy = my
    let raf

    const onMove = (e) => {
      mx = e.clientX
      my = e.clientY
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`
    }
    const onDown = () => halo.classList.add('is-down')
    const onUp = () => halo.classList.remove('is-down')

    const isInteractive = (el) =>
      el && (el.closest('a, button, .glass-card, .chip, input, [role="button"]') !== null)
    const onOver = (e) => {
      if (isInteractive(e.target)) halo.classList.add('is-hot')
      else halo.classList.remove('is-hot')
    }

    const loop = () => {
      hx += (mx - hx) * 0.16
      hy += (my - hy) * 0.16
      halo.style.transform = `translate3d(${hx}px, ${hy}px, 0) translate(-50%, -50%)`
      raf = requestAnimationFrame(loop)
    }
    loop()

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointerover', onOver, { passive: true })

    return () => {
      cancelAnimationFrame(raf)
      document.body.classList.remove('has-glow-cursor')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointerover', onOver)
    }
  }, [])

  return (
    <>
      <div ref={haloRef} className="cursor-halo" aria-hidden="true" />
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  )
}
