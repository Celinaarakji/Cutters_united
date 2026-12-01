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

  return (
    <section className="compact-section" id="compact" aria-labelledby="compact-title">
      <div className="shell">
        <div className="compact-intro" data-reveal>
          <div>
            <p className="section-label">Second prototype · In development</p>
            <h2 id="compact-title">Cutters United Compact.</h2>
          </div>
          <p>Our next design is smaller and lighter, with weights you can swap in and out. Softer dough needs less push, firmer dough needs more. Pick a dough and find the right weight.</p>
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
            <fieldset className="dough-options" disabled={pressing}>
              <legend>Choose your dough</legend>
              {(Object.keys(doughs) as Dough[]).map(option => (
                <label key={option}>
                  <input type="radio" name="compact-dough" value={option} checked={dough === option}
                    onChange={() => { setDough(option); setResult(null) }} />
                  <span>{option}</span>
                </label>
              ))}
            </fieldset>

            <div className="compact-step">
              <p><strong>{weights} of {capacity} discs loaded</strong></p>
              <p>{locked ? 'Unlock the lid to change the weights.' : 'Drag discs between the tray and the housing, or use the buttons.'}</p>
              <div className="compact-actions">
                <button className="compact-button" type="button" disabled={locked || weights >= capacity} onClick={() => changeWeights(1)}>Add weight</button>
                <button className="compact-button" type="button" disabled={locked || weights === 0} onClick={() => changeWeights(-1)}>Remove weight</button>
              </div>
            </div>

            <div className="compact-step">
              <p>{locked ? 'Lid locked. Ready to press.' : 'Twist the handle clockwise to lock the lid, or use the button.'}</p>
              <div className="compact-actions">
                <button className="compact-button" type="button" disabled={pressing} onClick={() => changeLock(!locked)}>{locked ? 'Unlock lid' : 'Turn to lock'}</button>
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
