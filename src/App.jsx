import { Suspense, lazy, useEffect, useMemo, useState } from 'react'
import { useLenis } from './hooks/useLenis.js'
import Cursor from './components/Cursor.jsx'
import {
  Hero,
  Summary,
  Skills,
  Experience,
  KeyAreas,
  Education,
  Profile,
  Contact,
} from './components/Sections.jsx'
import { scrollState } from './lib/scroll.js'
import { resolvePreset } from './lib/atmosphere.js'

// The WebGL experience is heavy; load it lazily so first paint stays fast.
const Experience3D = lazy(() => import('./three/Experience.jsx'))

const NAV = [
  ['Profile', '#summary'],
  ['Skills', '#skills'],
  ['Experience', '#experience'],
  ['Education', '#education'],
  ['Contact', '#contact'],
]

// Pick a render quality from the device so we never ship 9k blades to a phone.
function detectQuality() {
  if (typeof window === 'undefined') return 'high'
  const w = window.innerWidth
  const mem = navigator.deviceMemory || 4
  const cores = navigator.hardwareConcurrency || 4
  if (w < 760 || mem <= 2 || cores <= 2) return 'low'
  if (w < 1280 || mem <= 4) return 'mid'
  return 'high'
}

function ProgressBar() {
  const [w, setW] = useState(0)
  useEffect(() => {
    let raf
    const loop = () => {
      setW(scrollState.progress * 100)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
  return <div className="progress" style={{ transform: `scaleX(${w / 100})` }} />
}

function Nav({ on3D, setOn3D }) {
  const [railed, setRailed] = useState(false)
  const [active, setActive] = useState('#summary')

  // Switch from the centred horizontal menu to a right-edge vertical rail once
  // the user scrolls past the hero. Hysteresis avoids flicker at the threshold.
  useEffect(() => {
    let raf
    let cur = false
    const loop = () => {
      const y = scrollState.y
      const next = cur ? y > 90 : y > 170
      if (next !== cur) {
        cur = next
        setRailed(next)
      }
      raf = requestAnimationFrame(loop)
    }
    loop()
    return () => cancelAnimationFrame(raf)
  }, [])

  // Highlight the rail chip for the section currently in view.
  useEffect(() => {
    const ids = ['summary', 'skills', 'experience', 'education', 'contact']
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive('#' + e.target.id)
        })
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [])

  return (
    <header className={`nav ${railed ? 'nav--rail' : ''}`}>
      <a className="nav-brand" href="#top">
        S<span>/</span>B
      </a>
      <nav className="nav-links">
        {NAV.map(([label, href]) => (
          <a key={href} href={href} className={active === href ? 'is-active' : ''}>
            {label}
          </a>
        ))}
      </nav>
      <div className="nav-actions">
        <button
          className="nav-toggle"
          onClick={() => setOn3D((v) => !v)}
          aria-pressed={on3D}
          title="Toggle the 3D experience"
        >
          {on3D ? 'Disable 3D' : 'Enable 3D'}
        </button>
        <a className="nav-cta" href="#contact">
          Get in touch
        </a>
      </div>
    </header>
  )
}

function Loader({ done }) {
  return (
    <div className={`loader ${done ? 'loader--hidden' : ''}`} aria-hidden={done}>
      <div className="loader-core" />
      <p className="loader-text">Entering the field</p>
    </div>
  )
}

const ATMOS_OPTIONS = [
  ['auto', 'Auto'],
  ['sunrise', 'Sunrise'],
  ['day', 'Afternoon'],
  ['sunset', 'Golden hour'],
  ['night', 'Night'],
]

// A small control to preview each time-of-day, defaulting to the real local time.
function AtmosphereSwitcher({ value, setValue, activeLabel }) {
  return (
    <div className="atmos">
      <span className="atmos-now">{value === 'auto' ? `Live · ${activeLabel}` : 'Preview'}</span>
      <div className="atmos-pills">
        {ATMOS_OPTIONS.map(([key, label]) => (
          <button
            key={key}
            className={`atmos-pill ${value === key ? 'is-on' : ''}`}
            onClick={() => setValue(key)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function App() {
  useLenis()
  const [ready, setReady] = useState(false)
  const quality = useMemo(detectQuality, [])
  const reduceMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  )
  // Default the heavy scene off for low-end devices and reduced-motion users.
  const [on3D, setOn3D] = useState(quality !== 'low' && !reduceMotion)

  // Atmosphere follows the visitor's real local time, re-checked every minute,
  // unless they pick a preset manually.
  const [atmosKey, setAtmosKey] = useState('auto')
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(id)
  }, [])
  const atmos = useMemo(() => resolvePreset(atmosKey, now), [atmosKey, now])

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1300)
    return () => clearTimeout(t)
  }, [])

  return (
    <>
      <Cursor />
      <Loader done={ready} />
      <ProgressBar />
      <Nav on3D={on3D} setOn3D={setOn3D} />

      <div className={`bg-canvas ${on3D ? '' : 'bg-canvas--static'}`}>
        {on3D ? (
          <Suspense fallback={null}>
            <Experience3D quality={quality} atmos={atmos} />
          </Suspense>
        ) : null}
        <div className="bg-grain" />
      </div>

      {on3D ? (
        <AtmosphereSwitcher
          value={atmosKey}
          setValue={setAtmosKey}
          activeLabel={atmos.label}
        />
      ) : null}

      <main>
        <Hero />
        <Summary />
        <Skills />
        <Experience />
        <KeyAreas />
        <Education />
        <Profile />
        <Contact />
      </main>
    </>
  )
}
