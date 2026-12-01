import '@fontsource-variable/dm-sans'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/fraunces/wght-italic.css'
import { useEffect, useState, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import { CompactPrototype } from './CompactPrototype'
import { Story } from './Story'
import { team, type TeamMember } from './team'
import './styles.css'

const image = (name: string) => `${import.meta.env.BASE_URL}images/${name}.webp`

function PressPanel({ assisted }: { assisted: boolean }) {
  const [phase, setPhase] = useState<'ready' | 'holding' | 'playing' | 'cutting' | 'revealing' | 'done'>('ready')
  const [elapsed, setElapsed] = useState(0)
  const holdTime = assisted ? 900 : 2200
  const title = assisted ? 'With the Original' : 'Standard Cutter'
  const id = assisted ? 'assisted-press' : 'standard-press'
  const busy = phase === 'playing' || phase === 'cutting' || phase === 'revealing'
  const canStart = phase === 'ready' || phase === 'done'
  const displayTime = phase === 'ready' ? 0 : elapsed
  const finished = phase === 'revealing' || phase === 'done'

  useEffect(() => {
    if (phase === 'holding' || phase === 'playing') {
      const start = performance.now()
      let frame: number
      function tick(now: number) {
        const time = Math.min(holdTime, Math.max(0, now - start))
        setElapsed(time)
        if (time < holdTime) {
          frame = requestAnimationFrame(tick)
        } else {
          setPhase(current => current === phase ? 'cutting' : current)
        }
      }
      frame = requestAnimationFrame(tick)
      return () => cancelAnimationFrame(frame)
    }
    if (phase === 'cutting' || phase === 'revealing') {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const next = phase === 'cutting' ? 'revealing' : 'done'
      const struggle = !assisted && phase === 'cutting'
      const timer = window.setTimeout(() => setPhase(next), reducedMotion ? 0 : struggle ? 1100 : 380)
      return () => window.clearTimeout(timer)
    }
  }, [phase, holdTime, assisted])

  function start(next: 'holding' | 'playing') {
    if (!canStart) return
    setElapsed(0)
    setPhase(next)
  }

  function releaseHold() {
    setPhase(current => current === 'holding' ? 'ready' : current)
  }

  return (
    <article className="demo-card" aria-labelledby={id} data-mode={assisted ? 'assisted' : 'standard'} data-phase={phase} data-running={phase === 'holding' || phase === 'playing'}>
      <header className="demo-card-header">
        <h3 id={id}>{title}</h3>
        <p>{assisted ? 'The 4 lb weight does most of the pushing.' : 'All the force has to come from your hand.'}</p>
      </header>
      <div className="scene">
        <div aria-hidden="true">
          <div className="board">
            <div className="dough" />
            <i className="imprint" />
            <div className="metal-cutter" />
          </div>
          {assisted && (
            <>
              <div className="device-shadow" />
              <div className="device">
                <div className="device-body"><i /><span>✦</span></div>
                <div className="device-top" />
              </div>
              <span className="weight-label">4 lb internal weight</span>
            </>
          )}
          <img className="press-hand" src={image('press-hand')} alt="" />
        </div>
        <div className="press-timer" aria-live="off">
          <span>Time spent pushing</span> <strong>{(displayTime / 1000).toFixed(1)}<small> s</small></strong>
        </div>
        <div className="scene-toast" aria-hidden="true" data-shown={finished} data-tone={assisted ? 'good' : 'bad'}>
          <i>{assisted ? '✓' : '!'}</i>
          {assisted ? 'Clean star in under a second!' : 'Ahh, too hard! The Cutter’s stuck.'}
        </div>
      </div>
      <div className="demo-toolbar">
        <button
          className="button button-light hold-button"
          type="button"
          aria-disabled={busy}
          aria-label={`Hold to press: ${title}`}
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0 || !canStart) return
            event.currentTarget.setPointerCapture(event.pointerId)
            start('holding')
          }}
          onLostPointerCapture={releaseHold}
          onPointerUp={releaseHold}
          onPointerCancel={releaseHold}
          onBlur={releaseHold}
          onKeyDown={event => {
            if (event.key !== ' ' && event.key !== 'Enter') return
            event.preventDefault()
            if (!event.repeat) start('holding')
          }}
          onKeyUp={event => {
            if (event.key !== ' ' && event.key !== 'Enter') return
            event.preventDefault()
            releaseHold()
          }}
        >
          <span className="hold-ring" aria-hidden="true" style={{ '--fill': `${displayTime / holdTime * 100}%` } as CSSProperties} />
          Hold to press
        </button>
        <button
          className="tap-button"
          type="button"
          aria-label={`Tap to play: ${title}`}
          aria-disabled={busy || phase === 'holding'}
          onClick={() => start('playing')}
        >
          Tap to play
        </button>
      </div>
      <p className="cut-status" role="status">
        {finished
          ? (assisted ? 'That felt easy! The weight carried the Cutter through, and there’s the star.' : 'Ahh, too hard! After all that pushing, the Cutter only went halfway in. No star.')
          : phase === 'cutting' && !assisted
            ? 'Pushing… pushing… it won’t go through!'
            : !canStart
              ? (assisted ? 'A light push. The weight does the rest…' : 'Push harder…')
            : ''}
      </p>
    </article>
  )
}

function PressDemo() {
  return (
    <section id="demo" className="demo-section">
      <div className="shell">
        <div className="demo-copy" data-reveal>
          <p className="section-label">Interactive demo</p>
          <h2>Same cookie. Two ways to press.</h2>
          <p>Press both and keep an eye on the <strong className="timer-hint">timer</strong>. It shows how long you have to keep pushing. With a standard Cutter, someone with limited hand strength pushes longer and still might not get through. With the Original, a partner sets it in place and the weight does the work.</p>
        </div>
        <div className="demo-grid" data-reveal>
          <PressPanel assisted={false} />
          <PressPanel assisted />
        </div>
      </div>
    </section>
  )
}

function Prototype() {
  const [inside, setInside] = useState(true)

  return (
    <section id="prototype" className="shell prototype-section">
      <div className="section-heading" data-reveal>
        <div>
          <p className="section-label">Cutters United Original · Engineering</p>
          <h2>Simple parts. Serious help.</h2>
        </div>
        <div className="switch" role="group" aria-label="Prototype view">
          <button type="button" aria-pressed={!inside} onClick={() => setInside(false)}>Assembled</button>
          <button type="button" aria-pressed={inside} onClick={() => setInside(true)}>Inside</button>
        </div>
      </div>
      <div className="prototype-grid" data-reveal>
        <figure className="prototype-figure" id="prototype-view">
          <img
            src={image(inside ? 'anatomy' : 'prototype')}
            alt={inside
              ? 'Exploded illustration of the printed top, sponge, 4 lb weight and purple housing, with a separate cutter under the assembled device.'
              : 'Photo of the assembled purple prototype with its cream printed top and a cutter underneath.'}
            loading="lazy"
          />
          <figcaption>{inside ? 'Illustrated view of the prototype' : 'Photo of the built prototype'}</figcaption>
        </figure>
        <div className="specs">
          <ul className="spec-stats" aria-label="Key figures">
            <li><strong>4 lb</strong><span>built-in weight</span></li>
            <li><strong>≈18 N</strong><span>of downward assist</span></li>
            <li><strong>0</strong><span>batteries or motors</span></li>
          </ul>
          <dl className="parts">
            <div>
              <dt><span className="part-icon" aria-hidden="true">✦</span>Soft-touch press surface</dt>
              <dd>A broad, domed printed top sits over a sponge layer. Force is spread across the whole palm instead of the fingertips, and the sponge cushions every press.</dd>
              <dd className="pros"><span>Wide contact area</span><span>Gentle on joints</span></dd>
            </div>
            <div>
              <dt><span className="part-icon" aria-hidden="true">✦</span>4 lb gravity assist</dt>
              <dd>A dense 4 lb weight sits low in the housing and adds about 18 N of steady downward force. She guides the press, and gravity drives the Cutter through the dough.</dd>
              <dd className="pros"><span>Less grip needed</span><span>Stable, low centre of mass</span></dd>
            </div>
            <div>
              <dt><span className="part-icon" aria-hidden="true">✦</span>Swappable Cutter</dt>
              <dd>The 3D-printed housing rests on a separate Cutter, so you can swap shapes in seconds. Her baking partner lifts it away to reveal each cookie.</dd>
              <dd className="pros"><span>Any shape, one device</span><span>No moving parts</span></dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  )
}

function ContactLinks({ member }: { member: TeamMember }) {
  const { name } = member
  return (
    <div className="contact-links">
      <a href={`mailto:${member.email}`} aria-label={`Email ${name}`}>
        <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m4 7 8 6 8-6" />
        </svg>
      </a>
      {member.linkedIn && (
        <a href={member.linkedIn} aria-label={`${name} on LinkedIn`}>
          <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20.5 2h-17A1.5 1.5 0 0 0 2 3.5v17A1.5 1.5 0 0 0 3.5 22h17a1.5 1.5 0 0 0 1.5-1.5v-17A1.5 1.5 0 0 0 20.5 2ZM8 18.5H5V9.3h3ZM6.5 8a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4ZM19 18.5h-3v-4.6c0-1.1 0-2.4-1.5-2.4s-1.8 1.2-1.8 2.3v4.7h-3V9.3h2.9v1.3h.1a3.2 3.2 0 0 1 2.8-1.5c3 0 3.5 1.9 3.5 4.4Z" />
          </svg>
        </a>
      )}
      {member.github && <a href={member.github} aria-label={`${name} on GitHub`}><GitHubIcon /></a>}
    </div>
  )
}

function GitHubIcon() {
  return (
    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 16 16" fill="currentColor">
      <path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38l-.01-1.49c-2.23.48-2.7-.95-2.7-.95-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.22.82 1.22.82.72 1.22 1.88.87 2.34.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82A7.7 7.7 0 0 1 8 3.85c.68 0 1.36.09 2 .27 1.53-1.03 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.74.54 1.49l-.01 2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0Z" />
    </svg>
  )
}

function Team() {
  return (
    <section id="team" className="team-section">
      <div className="shell">
        <div className="team-heading" data-reveal>
          <div>
            <p className="section-label">The people behind the press</p>
            <h2>Meet the team.</h2>
          </div>
          <p>Five teammates, one goal: making sure our client gets her turn at the best part of baking. Say hi, ask about the build, or tell us what you’d bake first.</p>
        </div>
        <figure className="team-photo" data-reveal>
          <img src={image('team')} width="1196" height="734" alt="The five members of Cutters United standing together in formal attire." loading="lazy" />
          <ol className="team-members" aria-label="Team contacts in photo order, left to right">
            {team.map(member => (
              <li key={member.email}>
                <span className="member-name">{member.name}</span>
                <ContactLinks member={member} />
              </li>
            ))}
          </ol>
        </figure>
        <p className="developer-credit"><span aria-hidden="true">✦</span> Website designed and built by Celina Arakji</p>
      </div>
    </section>
  )
}

function useReveal() {
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>('[data-reveal]')
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach(item => item.dataset.reveal = 'shown')
      return
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        (entry.target as HTMLElement).dataset.reveal = 'shown'
        observer.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 })
    items.forEach(item => observer.observe(item))
    return () => observer.disconnect()
  }, [])
}

function useActiveSection() {
  const [active, setActive] = useState('')
  useEffect(() => {
    const sections = ['story', 'demo', 'prototype', 'compact', 'team'].map(id => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id)
    }, { rootMargin: '-45% 0px -50% 0px' })
    sections.forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])
  return active
}

const navLinks = [['story', 'Our story'], ['demo', 'Try the press'], ['prototype', 'Original'], ['compact', 'Compact'], ['team', 'The team']]

function App() {
  useReveal()
  const active = useActiveSection()
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    if (!menuOpen) return
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [menuOpen])
  return (
    <>
      <a className="skip-link" href="#content">Skip to content</a>
      <header className="site-header" data-menu={menuOpen}>
        <div className="shell header-inner">
          <a className="brand" href="#top"><span aria-hidden="true">✦</span> Cutters United</a>
          <button className="menu-button" type="button" aria-expanded={menuOpen} aria-controls="main-nav" onClick={() => setMenuOpen(open => !open)}>
            <span className="menu-icon" aria-hidden="true"><i /><i /><i /></span>
            {menuOpen ? 'Close' : 'Menu'}
          </button>
          <nav id="main-nav" aria-label="Main navigation">
            {navLinks.map(([id, label]) => (
              <a key={id} href={`#${id}`} aria-current={active === id ? 'true' : undefined} onClick={() => setMenuOpen(false)}>{label}</a>
            ))}
          </nav>
        </div>
      </header>
      <main id="content">
        <section className="hero-section" id="top">
          <div className="hero-sprinkles" aria-hidden="true">
            {Array.from({ length: 26 }, (_, index) => <i key={index} />)}
          </div>
          <div className="shell hero">
            <div className="hero-copy">
              <p className="hero-kicker"><span aria-hidden="true">✦</span> A cookie-cutting aid, made with love</p>
              <h1>A part in<br />every <em>press.</em></h1>
              <p className="hero-intro">Make the cookies. Share the moment.</p>
              <p>The best part of baking cookies is pressing the Cutter and popping out the shape. The Cutters United Original makes that push light enough for everyone at the table, from Christmas stars to weekend treats.</p>
              <div className="hero-actions">
                <a className="button button-outline" href="#story">Our purpose</a>
                <a className="button" href="#demo">Try the press</a>
              </div>
            </div>
            <figure className="hero-photo">
              <img src={image('hero')} alt="Illustration of a hand pressing the cream top of the purple prototype above a star cutter and cookie dough." width="639" height="485" fetchPriority="high" />
              <figcaption className="hero-sticker"><strong>4 lb</strong> of help, built in</figcaption>
            </figure>
          </div>
        </section>

        <Story />

        <PressDemo />
        <Prototype />

        <CompactPrototype />

        <Team />
      </main>
      <footer>
        <div className="shell footer-inner"><span>Cutters United</span><a href="#top">Back to top</a></div>
      </footer>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
