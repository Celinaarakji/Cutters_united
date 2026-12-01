import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import './compact.css'

const doughs = { Soft: 1, Medium: 2, Firm: 3 }
type Dough = keyof typeof doughs
type Result = 'shallow' | 'clean' | 'squashed'
const feedback: Record<Result, string> = {
  shallow: 'Not quite through. Add one more disc and try again.',
  clean: 'Perfect cut! That’s a clean star.',
  squashed: 'Too much weight. The star got squashed. Take a disc out.',
}
const capacity = 4
const lockAngle = 60

export function CompactPrototype() {
  const [dough, setDough] = useState<Dough>('Soft')
  const [weights, setWeights] = useState(0)
  const [locked, setLocked] = useState(false)
  const [turn, setTurn] = useState<number | null>(null)
  const [pressing, setPressing] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null)
  const twistStart = useRef<{ x: number; y: number; angle: number } | null>(null)
  const opening = useRef<HTMLDivElement>(null)
  const tray = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!pressing) return
    const target = doughs[dough]
    const time = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 430
    const timer = window.setTimeout(() => {
      setResult(weights < target ? 'shallow' : weights > target ? 'squashed' : 'clean')
      setPressing(false)
    }, time)
    return () => window.clearTimeout(timer)
  }, [dough, pressing, weights])

  function changeWeights(delta: number) {
    if (locked) return
    setWeights(count => Math.max(0, Math.min(capacity, count + delta)))
    setResult(null)
  }

  function changeLock(next: boolean) {
    setTurn(null)
    setLocked(next)
    setResult(null)
  }

  function weightDrag(direction: 'add' | 'remove') {
    return {
      onPointerDown(event: PointerEvent<HTMLDivElement>) {
        if (!event.isPrimary || event.button !== 0 || locked) return
        event.currentTarget.setPointerCapture(event.pointerId)
        setDrag({ x: event.clientX, y: event.clientY })
      },
      onPointerMove(event: PointerEvent<HTMLDivElement>) {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
        setDrag({ x: event.clientX, y: event.clientY })
      },
      onPointerUp(event: PointerEvent<HTMLDivElement>) {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
        setDrag(null)
        const target = direction === 'add' ? opening.current : tray.current
        const box = target?.getBoundingClientRect()
        if (box && event.clientX >= box.left && event.clientX <= box.right &&
          event.clientY >= box.top && event.clientY <= box.bottom) {
          changeWeights(direction === 'add' ? 1 : -1)
        }
      },
      onLostPointerCapture() {
        setDrag(null)
      },
    }
  }

  function beginTurn(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || locked) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    twistStart.current = { x, y, angle: Math.atan2(event.clientY - y, event.clientX - x) }
    event.currentTarget.setPointerCapture(event.pointerId)
    setTurn(0)
  }

  function turnAngle(event: PointerEvent<HTMLDivElement>) {
    const origin = twistStart.current
    if (!origin) return 0
    const angle = Math.atan2(event.clientY - origin.y, event.clientX - origin.x)
    const degrees = (angle - origin.angle) * 180 / Math.PI
    return Math.max(0, Math.min(lockAngle, ((degrees + 540) % 360) - 180))
  }

  function finishTurn(event: PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    changeLock(turnAngle(event) >= 42)
    twistStart.current = null
  }

  function press() {
    if (!locked || pressing) return
    setResult(null)
    setPressing(true)
  }

  const tone = result === 'clean' ? 'good' : 'bad'
  // Which numbered step to highlight. Display only; it doesn't change the simulation.
  const currentStep = result ? 0 : locked ? 4 : weights > 0 ? 3 : 2
  const stepState = (step: number) => step === currentStep ? 'active' : step < currentStep || (currentStep === 0 && step < 5) || step === 1 ? 'done' : 'todo'

  return (
    <section className="compact-section" id="compact" aria-labelledby="compact-title">
      <div className="shell">
        <div className="compact-hero" data-reveal>
          <div className="compact-hero-copy">
            <p className="new-badge"><span aria-hidden="true">✦</span> New in the lineup</p>
            <h2 id="compact-title">The Compact.</h2>
            <p className="compact-tagline">Made to fit. <em>Made to adjust.</em></p>
            <p className="compact-sibling">The Original’s little sibling.</p>
            <p className="compact-lede">It’s smaller and lighter, and its weight adjusts to the dough. Softer dough needs a light touch and firmer dough needs more push, so you load just the weight you need.</p>
          </div>
          <ul className="compact-features">
            <li><span className="feature-icon" aria-hidden="true">◎</span><div><strong>Narrower body</strong><p>A smaller diameter that’s easier to handle and store.</p></div></li>
            <li><span className="feature-icon" aria-hidden="true">≡</span><div><strong>Up to 4 weight discs</strong><p>Add or remove discs to match soft, medium or firm dough.</p></div></li>
            <li><span className="feature-icon" aria-hidden="true">↻</span><div><strong>Twist-lock lid</strong><p>One turn locks the weights in place before every press.</p></div></li>
          </ul>
        </div>

        <div className="compact-try" data-reveal>
          <p className="section-label">Try the Compact</p>
          <h3>Find the right weight in 4 steps.</h3>
        </div>

        <div className="compact-workbench" data-dough={dough} data-locked={locked} data-pressing={pressing} data-result={result ?? 'none'}>
          <div className="compact-scene" aria-hidden="true">
            <div className="compact-phase">{locked ? 'Lid locked' : 'Lid open'}</div>
            <div className="compact-toast" data-shown={result !== null} data-tone={tone}>
              <i>{result === 'clean' ? '✓' : '!'}</i>
              <span>{result ? feedback[result] : ''}</span>
            </div>
            <div className="board">
              <div className="dough" />
              <i className="imprint" />
              <div className="metal-cutter" />
            </div>
            <div className="compact-tool" style={{ '--lid-angle': `${locked ? lockAngle : turn ?? 0}deg` } as CSSProperties}>
              <div className="compact-housing" ref={opening} data-droppable={!locked && weights < capacity && drag !== null}>
                <div className="compact-well">
                  <div className="compact-post" style={{ bottom: `${weights ? 32 + (weights - 1) * 12 : 14}%` }} />
                  {Array.from({ length: weights }, (_, index) => (
                    <div className="compact-disc loaded-disc" key={index} style={{ bottom: `${8 + index * 12}%` }}
                      {...(!locked && index === weights - 1 ? weightDrag('remove') : {})} />
                  ))}
                </div>
              </div>
              <div className="compact-lid">
                <div className="lid-base" />
                <div className="lid-grip" data-turning={turn !== null}
                  onPointerDown={beginTurn}
                  onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) setTurn(turnAngle(event)) }}
                  onPointerUp={finishTurn}
                  onLostPointerCapture={() => { twistStart.current = null; setTurn(null) }}>
                  <div className="lid-handle" />
                </div>
              </div>
            </div>
            <div className="compact-tray" ref={tray}>
              <div className="compact-disc" data-draggable={!locked && weights < capacity}
                {...(!locked && weights < capacity ? weightDrag('add') : {})} />
              <span>Weight tray</span>
            </div>
          </div>

          <div className="compact-controls">
            <fieldset className="dough-options compact-step" data-state={stepState(1)} disabled={pressing}>
              <legend><span className="step-num" aria-hidden="true">1</span>Choose your dough</legend>
              {(Object.keys(doughs) as Dough[]).map(option => (
                <label key={option}>
                  <input type="radio" name="compact-dough" value={option} checked={dough === option}
                    onChange={() => { setDough(option); setResult(null) }} />
                  <span>{option}</span>
                </label>
              ))}
            </fieldset>

            <div className="compact-step" data-state={stepState(2)}>
              <p className="step-title"><span className="step-num" aria-hidden="true">2</span>Load the weights <em>{weights} of {capacity} discs</em></p>
              <p>{locked ? 'Unlock the lid to change the weights.' : 'Drag discs between the tray and the housing, or use the buttons.'}</p>
              <div className="compact-actions">
                <button className="compact-button" type="button" disabled={locked || weights >= capacity} onClick={() => changeWeights(1)}>Add weight</button>
                <button className="compact-button" type="button" disabled={locked || weights === 0} onClick={() => changeWeights(-1)}>Remove weight</button>
              </div>
            </div>

            <div className="compact-step" data-state={stepState(3)}>
              <p className="step-title"><span className="step-num" aria-hidden="true">3</span>Lock the lid</p>
              <p>{locked ? 'Locked. Unlock it if you want to change the weights.' : 'Twist the handle clockwise, or use the button.'}</p>
              <div className="compact-actions">
                <button className="compact-button" type="button" disabled={pressing} onClick={() => changeLock(!locked)}>{locked ? 'Unlock lid' : 'Turn to lock'}</button>
              </div>
            </div>

            <div className="compact-step" data-state={stepState(4)}>
              <p className="step-title"><span className="step-num" aria-hidden="true">4</span>Press</p>
              <p>{locked ? 'Ready! Press to cut the star.' : 'Lock the lid first.'}</p>
              <div className="compact-actions">
                <button className="button" type="button" disabled={!locked || pressing} onClick={press}>{pressing ? 'Pressing…' : 'Press'}</button>
              </div>
            </div>
            <p className="compact-result" role="status" data-tone={tone}>{result ? feedback[result] : ''}</p>
          </div>
          {drag && <div className="compact-disc drag-disc" aria-hidden="true" style={{ left: drag.x, top: drag.y }} />}
        </div>
        <p className="compact-disclaimer">Concept simulation. The twist-lock lid is proposed, and the dough outcomes are illustrative.</p>
      </div>
    </section>
  )
}
