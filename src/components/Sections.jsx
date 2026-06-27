import Reveal from './Reveal.jsx'
import {
  profile,
  summary,
  technicalSkills,
  toolsAndMethods,
  experience,
  keyAreas,
  education,
  languages,
  strengths,
  hobbies,
} from '../data/cv.js'

// A glass card whose content is "tied" to a sharp vertical thread running down
// its left edge, echoing the floating light threads in the 3D scene.
function GlassCard({ children, className = '', from = 'bottom', stagger = false }) {
  return (
    <Reveal className={`glass-card ${className}`} from={from} stagger={stagger}>
      <span className="card-thread" aria-hidden="true" />
      {children}
    </Reveal>
  )
}

function SectionLabel({ index, children }) {
  return (
    <div className="section-label">
      <span className="section-index">{index}</span>
      <span className="section-line" />
      <span>{children}</span>
    </div>
  )
}

export function Hero() {
  return (
    <section className="section section--hero" id="top">
      <div className="hero-inner">
        <p className="hero-kicker">Multimodal Intelligence · Frontier AI Data</p>
        <h1 className="hero-title">
          <span className="line">Safal</span>
          <span className="line line--accent">Bhalerao</span>
        </h1>
        <p className="hero-role">
          {profile.title} <span className="sep">/</span> {profile.tagline}
        </p>
        <p className="hero-sub">
          Building the high-signal training data and evaluation pipelines that
          sharpen frontier AI systems.
        </p>
        <div className="hero-meta">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <span className="dot" />
          <a href={`tel:${profile.phone.replace(/\s/g, '')}`}>{profile.phone}</a>
          <span className="dot" />
          <span>{profile.location}</span>
        </div>
      </div>
      <div className="scroll-cue">
        <span>Scroll to travel through</span>
        <span className="scroll-cue__bar" />
      </div>
    </section>
  )
}

export function Summary() {
  return (
    <section className="section section--text" id="summary">
      <div className="container">
        <GlassCard className="card--wide">
          <SectionLabel index="01">Profile</SectionLabel>
          <h2 className="big-statement">
            Turning raw multimodal data into the signal that
            <span className="accent-text"> teaches machines to reason.</span>
          </h2>
          <p className="lead">{summary}</p>
        </GlassCard>
      </div>
    </section>
  )
}

export function Skills() {
  return (
    <section className="section section--skills" id="skills">
      <div className="container">
        <GlassCard className="card--wide">
          <SectionLabel index="02">Capabilities</SectionLabel>
          <h2 className="section-heading">Technical Skills</h2>
          <div className="chip-grid">
            {technicalSkills.map((s) => (
              <span className="chip" key={s}>
                {s}
              </span>
            ))}
          </div>
          <div className="tools-block">
            <h3 className="sub-heading">Tools &amp; Methods</h3>
            <ul className="tools-list">
              {toolsAndMethods.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </GlassCard>
      </div>
    </section>
  )
}

export function Experience() {
  return (
    <section className="section section--exp" id="experience">
      <div className="container">
        <Reveal>
          <SectionLabel index="03">Trajectory</SectionLabel>
          <h2 className="section-heading">Experience</h2>
        </Reveal>
        <div className="exp-stack">
          {experience.map((job) => (
            <GlassCard className="exp-card" key={job.role} from="left">
              <span className="exp-period">{job.period}</span>
              <h3 className="exp-role">{job.role}</h3>
              <p className="exp-company">{job.company}</p>
              <ul className="exp-points">
                {job.points.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  )
}

export function KeyAreas() {
  return (
    <section className="section section--areas" id="analysis">
      <div className="container">
        <Reveal>
          <SectionLabel index="04">Lens</SectionLabel>
          <h2 className="section-heading">Key Areas of Analysis</h2>
        </Reveal>
        <div className="areas-grid">
          {keyAreas.map((a, i) => (
            <GlassCard className="area-card" key={a} from="bottom">
              <span className="area-num">{String(i + 1).padStart(2, '0')}</span>
              <span className="area-name">{a}</span>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Education() {
  return (
    <section className="section section--edu" id="education">
      <div className="container">
        <Reveal>
          <SectionLabel index="05">Foundations</SectionLabel>
          <h2 className="section-heading">Education</h2>
        </Reveal>
        <div className="edu-list">
          {education.map((e) => (
            <GlassCard className="edu-card" key={e.degree} from="right">
              <div className="edu-main">
                <h3>{e.degree}</h3>
                <p>{e.institution}</p>
              </div>
              <div className="edu-meta">
                <span className="edu-score">{e.score}</span>
                <span className="edu-period">{e.period}</span>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Profile() {
  return (
    <section className="section section--profile" id="more">
      <div className="container profile-grid">
        <GlassCard className="profile-col">
          <SectionLabel index="06">Languages</SectionLabel>
          <ul className="lang-list">
            {languages.map((l) => (
              <li key={l.name}>
                <span className="lang-name">{l.name}</span>
                <span className="lang-level">{l.level}</span>
              </li>
            ))}
          </ul>
        </GlassCard>
        <GlassCard className="profile-col">
          <SectionLabel index="07">Strengths</SectionLabel>
          <ul className="pill-list">
            {strengths.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </GlassCard>
        <GlassCard className="profile-col">
          <SectionLabel index="08">Beyond Work</SectionLabel>
          <ul className="pill-list pill-list--soft">
            {hobbies.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </GlassCard>
      </div>
    </section>
  )
}

export function Contact() {
  return (
    <section className="section section--contact" id="contact">
      <div className="container">
        <GlassCard className="contact-card">
          <SectionLabel index="09">Connect</SectionLabel>
          <h2 className="contact-title">
            Let&apos;s build better<span className="accent-text"> AI together.</span>
          </h2>
          <a className="contact-mail" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <div className="contact-links">
            <a href={profile.linkedinUrl} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a href={profile.portfolioUrl} target="_blank" rel="noreferrer">
              Portfolio
            </a>
            <a href={`tel:${profile.phone.replace(/\s/g, '')}`}>{profile.phone}</a>
          </div>
          <p className="contact-foot">
            {profile.name} · {profile.location} · © {new Date().getFullYear()}
          </p>
        </GlassCard>
      </div>
    </section>
  )
}
