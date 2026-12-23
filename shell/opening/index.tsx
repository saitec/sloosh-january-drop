// The opening: what a new shell says before it opens. Four screens, each with one line and one small show.
// Built with Stageshow (the kit folder, MIT). It wears the brand's own colours, letters and pictures.
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import './kit/stage.css'
import './opening.css'
import { Loop } from './Loop'
import { Once } from './Once'
import { Bend } from './Bend'

export interface Shown { brand: string; short: string; studio: string; style: string; fonts?: string; pictures: string[] }

const SCREENS = [
  { title: 'Welcome to your shell.', line: 'Let’s come out of the shell. This is where the future of software begins.', go: 'Come out' },
  { title: 'Your brand is the training ground.', line: 'Your warehouse, your agents and your studios all work here. Your yes and your no teach them. Engineers call it an RL environment.', go: 'Next', Show: Loop },
  { title: 'Say it once. It stays said.', line: 'One note fixes one picture. Then it fixes the rest.', go: 'Next', Show: Once },
  { title: 'Software that builds around you.', line: 'Ask, and the screen changes shape. No tickets. No waiting.', go: 'Open your shell', Show: Bend },
]

/** A snail's shell: one line, wound up. */
const spiral = (() => { let d = 'M500 500'; for (let a = 0.2; a < Math.PI * 9.2; a += 0.06) { const r = 4 + a * 15.5; d += `L${(500 + r * Math.cos(a)).toFixed(1)} ${(500 + r * Math.sin(a)).toFixed(1)}` } return d })()

function Opening({ shown, done }: { shown: Shown; done: () => void }) {
  const [at, setAt] = useState(0), [out, setOut] = useState(false), title = useRef<HTMLHeadingElement>(null)
  const { title: words, line, go, Show } = SCREENS[at]!, last = at === SCREENS.length - 1
  const to = (n: number) => {
    if (n >= SCREENS.length) return done()
    if (at > 0 || matchMedia('(prefers-reduced-motion:reduce)').matches) return setAt(n)
    setOut(true); setTimeout(() => { setOut(false); setAt(n) }, 720)
  }
  useEffect(() => { title.current?.focus({ preventScroll: true }) }, [at])
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') done(); else if (e.key === 'ArrowRight' && !out) to(at + 1); else if (e.key === 'ArrowLeft' && at) setAt(at - 1) }
    addEventListener('keydown', key); return () => removeEventListener('keydown', key)
  })
  return (
    <div className={`op${at ? '' : ' first'}${out ? ' out' : ''}`}>
      {shown.fonts && <style>{`@import url("${shown.fonts}");`}</style>}
      {!at && <svg className="op-spiral" viewBox="0 0 1000 1000" aria-hidden="true"><path d={spiral} pathLength={1} /></svg>}
      <section className="op-say">
        <header><b>{shown.brand} <i>×</i> {shown.studio}</b><button onClick={done}>Skip</button></header>
        <div key={at}><h1 ref={title} tabIndex={-1}>{words}</h1><p>{line}</p></div>
        <footer>
          <button className="btn main" onClick={() => to(at + 1)} disabled={out}>{go}</button>
          <ol aria-label="Screens">{SCREENS.map((s, i) => <li key={i}><button aria-label={`Screen ${i + 1}: ${s.title}`} aria-current={i === at || undefined} onClick={() => setAt(i)} /></li>)}</ol>
        </footer>
      </section>
      {Show && <section className={`op-show${last ? ' last' : ''}`} key={at} aria-hidden="true"><div className="op-stage" style={css(shown.style)}><Show shown={shown} /></div></section>}
    </div>
  )
}
const css = (text: string) => Object.fromEntries(text.split(';').map((p) => { const i = p.indexOf(':'); return [p.slice(0, i).trim(), p.slice(i + 1).trim()] }).filter(([k]) => k)) as CSSProperties

export function play(el: HTMLElement, shown: Shown, done: () => void) {
  const root = createRoot(el)
  root.render(<Opening shown={shown} done={done} />)
  return () => root.unmount()
}
