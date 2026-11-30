import '@fontsource-variable/dm-sans'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/fraunces/wght-italic.css'
import { useEffect, useState, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import { team, type TeamMember } from './team'
import './styles.css'

const image = (name: string) => `${import.meta.env.BASE_URL}images/${name}.webp`

function PressPanel({ assisted }: { assisted: boolean }) {
  const [phase, setPhase] = useState<'ready' | 'holding' | 'playing' | 'cutting' | 'revealing' | 'done'>('ready')
  const [elapsed, setElapsed] = useState(0)
  const holdTime = assisted ? 900 : 2200
  const title = assisted ? 'With Cutters United' : 'Standard cutter'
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
      const timer = window.setTimeout(() => setPhase(next), reducedMotion ? 0 : 380)
      return () => window.clearTimeout(timer)
    }
  }, [phase, holdTime])

  function start(next: 'holding' | 'playing') {
    if (!canStart) return
    setElapsed(0)
    setPhase(next)
  }

  function releaseHold() {
    setPhase(current => current === 'holding' ? 'ready' : current)
  }

  return (
    <article className="demo-card" aria-labelledby={id} data-mode={assisted ? 'assisted' : 'standard'} data-phase={phase}>
      <header className="demo-card-header">
        <h3 id={id}>{title}</h3>
        <p>{assisted ? 'The weight is designed to assist the push.' : 'Your hand supplies the push.'}</p>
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
          <span>Simulated press time</span> <strong>{(displayTime / 1000).toFixed(1)} s</strong>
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
          ? (assisted ? 'That felt easier! There’s the star.' : 'Whew! There’s the star.')
          : !canStart
            ? (assisted ? 'A little help with the push…' : 'Hmm… a little more push.')
            : ''}
      </p>
    </article>
  )
}

function PressDemo() {
  return (
    <section id="demo" className="demo-section">
      <div className="shell">
        <div className="demo-copy">
          <p className="section-label">Interactive demo</p>
          <h2>Same cookie. Two ways to press.</h2>
          <p>Try both cutters. A baking partner positions and lifts the weighted device. You take the pressing step.</p>
        </div>
        <div className="demo-grid">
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
      <div className="section-heading">
        <div>
          <p className="section-label">The purple prototype</p>
          <h2>Inside the press.</h2>
        </div>
        <div className="switch" role="group" aria-label="Prototype view">
          <button type="button" aria-pressed={!inside} onClick={() => setInside(false)}>Assembled</button>
          <button type="button" aria-pressed={inside} onClick={() => setInside(true)}>Inside</button>
        </div>
      </div>
      <div className="prototype-grid">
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
        <dl className="parts">
          <div><dt>Printed top and sponge</dt><dd>The broad printed top sits over the sponge and gives our client a place to press.</dd></div>
          <div><dt>4 lb internal weight</dt><dd>The weight is intended to assist the cut. A baking partner handles lifting and repositioning between presses.</dd></div>
          <div><dt>Separate cookie cutter</dt><dd>The purple housing rests above the cutter. The baking partner lifts both away to reveal the shape.</dd></div>
        </dl>
      </div>
    </section>
  )
}

function ContactLinks({ member }: { member: TeamMember }) {
  return (
    <div className="contact-links">
      {member.email && <a href={`mailto:${member.email}`} aria-label={`Email ${member.name}`}>✉</a>}
      {member.linkedIn && <a href={member.linkedIn} aria-label={`${member.name} on LinkedIn`}>in</a>}
      {member.github && <a href={member.github} aria-label={`${member.name} on GitHub`}><GitHubIcon /></a>}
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
        <p className="section-label">Cutters United</p>
        <h2>Meet the team.</h2>
        <figure className="team-photo">
          <img src={image('team')} width="1196" height="734" alt="The five members of Cutters United standing together in formal attire." loading="lazy" />
          {team.length > 0 && (
            <ol className="team-members" aria-label="Team members, left to right">
              {team.map(member => (
                <li key={member.name}>
                  <span>{member.name}</span>
                  <ContactLinks member={member} />
                </li>
              ))}
            </ol>
          )}
        </figure>
        <a className="developer-credit" href="https://github.com/Celinaarakji" aria-label="Website developer Celina Arakji on GitHub">
          <span><GitHubIcon /></span> Website developer · Celina Arakji
        </a>
      </div>
    </section>
  )
}

function App() {
  return (
    <>
      <a className="skip-link" href="#content">Skip to content</a>
      <header className="site-header">
        <div className="shell header-inner">
          <a className="brand" href="#top"><span aria-hidden="true">✦</span> Cutters United</a>
          <nav aria-label="Main navigation">
            <a href="#demo">Try the press</a>
            <a href="#prototype">The design</a>
            <a href="#team">The team</a>
          </nav>
        </div>
      </header>
      <main id="content">
        <section className="shell hero" id="top">
          <div className="hero-copy">
            <h1>A part in<br />every <em>press.</em></h1>
            <p className="hero-intro">There’s a moment in making Christmas cookies when you lift the cutter and see the shape you made.</p>
            <p>Our client has limited mobility, which makes pressing a standard cutter through dough difficult. We designed a weighted aid so she can take part in the press while a baking partner handles setup and lifting.</p>
            <a className="button" href="#demo">Try the press</a>
          </div>
          <figure className="hero-photo">
            <img src={image('hero')} alt="Illustration of a hand pressing the cream top of the purple prototype above a star cutter and cookie dough." width="639" height="485" fetchPriority="high" />
          </figure>
        </section>

        <section className="problem-section">
          <div className="shell problem-grid">
            <img src={image('cutter')} alt="The thin metal rim of a star cookie cutter sitting on rolled dough." width="403" height="192" loading="lazy" />
            <div>
              <p className="section-label">Why we built it</p>
              <h2>The hard part is the push.</h2>
              <p>A standard cutter concentrates the push on its narrow rim. Our device gives the participant a broad top to press while a baking partner handles the steps around it.</p>
            </div>
          </div>
        </section>

        <PressDemo />
        <Prototype />

        <section className="small-section">
          <div className="shell small-grid">
            <div>
              <p className="section-label">In development</p>
              <h2>A smaller prototype.</h2>
              <p>We’re exploring a more compact housing with internal weights and a twist-lock lid. The locking mechanism is still in development.</p>
            </div>
            <figure>
              <img src={image('small')} alt="Orange housing and weights alongside an illustration of the smaller prototype with its proposed twist-lock lid." loading="lazy" />
              <figcaption><span>Housing and weights</span><span>Proposed lid concept</span></figcaption>
            </figure>
          </div>
        </section>

        <Team />
      </main>
      <footer>
        <div className="shell footer-inner"><span>Cutters United</span><a href="#top">Back to top</a></div>
      </footer>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
