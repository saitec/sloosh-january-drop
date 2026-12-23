import { useEffect, useRef, useState } from 'react'
import { Bar, Check, Collapse, Icon, Stage, Window, type Act } from '../kit'
import { APPS, MCP, type AppId } from './words'
import { EYES, MARKS } from './marks'
import './demo.css'

export const Mark = ({ id }: { id: string }) => <svg className="mk" viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden dangerouslySetInnerHTML={{ __html: MARKS[id] ?? '' }} />

// The wordmark's eyes. They follow the pointer, or the caret while someone types.
export function Eyes({ wide = false, shut = 0 }: { wide?: boolean; shut?: number }) {
  const el = useRef<SVGSVGElement>(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0, x = 0, y = 0, aim = { x: innerWidth * 0.8, y: innerHeight * 0.6 }
    const move = (e: PointerEvent) => { aim = { x: e.clientX, y: e.clientY } }
    const type = (e: Event) => { const i = e.target as HTMLInputElement, r = i.getBoundingClientRect(); aim = { x: r.left + r.width * Math.min(1, i.value.length / 26), y: r.top } }
    const loop = () => {
      const r = el.current!.getBoundingClientRect(), dx = aim.x - r.left - r.width / 2, dy = aim.y - r.top - r.height / 2, d = Math.max(200, Math.hypot(dx, dy))
      x += ((dx / d) * 52 - x) * 0.14; y += ((dy / d) * 90 - y) * 0.14
      el.current!.style.setProperty('--x', `${x}px`); el.current!.style.setProperty('--y', `${y}px`)
      raf = requestAnimationFrame(loop)
    }
    addEventListener('pointermove', move); addEventListener('input', type, true); raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', move); removeEventListener('input', type, true) }
  }, [])
  return (
    <svg ref={el} className="eyes" viewBox="466 2 598 462" aria-hidden data-wide={wide || undefined} style={{ '--shut': shut } as React.CSSProperties}>
      <defs>{EYES.map((d, i) => <clipPath id={`eye${i}`} key={i}><path d={d} /></clipPath>)}</defs>
      {EYES.map((d, i) => <path key={i} d={d} stroke="#0A0A0A" strokeWidth={56} strokeLinejoin="round" />)}
      {EYES.map((d, i) => <g key={i} clipPath={`url(#eye${i})`}><path d={d} fill="#FFF" /><g className="pupil"><circle cx={i ? 914 : 617} cy={232} r={50} /></g><rect className="lid" x={i ? 780 : 480} y={-440} width={270} height={450} /></g>)}
    </svg>
  )
}

/* The harness at work: ask, look, choose, make two, keep one. */
const JOBS = [
  { ask: 'Make an ad for our winter hat', no: 'hat', yes: 'ad-hat' },
  { ask: 'Now our running shoe', no: 'float', yes: 'shoe' },
]
type Make = { job: number; step: number; draft: string }
const rest: Make = { job: 1, step: 6, draft: '' }
async function making(a: Act<Make>) {
  await a.wait(1600)
  for (const job of [0, 1]) {
    await a.type('draft', JOBS[job]!.ask, { interval: 38 })
    await a.wait(420)
    a.put({ job, step: 0, draft: '' })
    for (const [step, ms] of [[1, 700], [2, 950], [3, 950], [4, 1000], [5, 1300], [6, 900]] as const) { await a.wait(ms); a.put({ step }) }
    a.mark(`kept-${job}`)
    await a.wait(3600)
  }
}
const Pic = ({ src, seen, done, keep }: { src: string; seen: boolean; done: boolean; keep?: boolean }) => (
  <div className="pic" data-off={(done && !keep) || undefined} data-keep={(done && keep) || undefined}>
    <img src={`./img/${src}.webp`} alt="" data-in={seen || undefined} />
    <span className="verdict" data-in={done || undefined}>{keep ? 'Keep' : 'Remake'}</span>
  </div>
)
function MakeDemo({ app, w, h }: { app: AppId; w: number; h: number }) {
  return (
    <Stage width={w} height={h} theme="dark" accent="#FECC15" unframed initial={rest} poster={{ job: 0, step: 6, draft: '' }} script={making} className="demo">
      {(s) => {
        const job = JOBS[s.job]!
        return (
          <Window title={APPS[app].name} className="win">
            <div className="chat">
              <div className="thread" key={s.job}>
                <div className="ask"><span>{job.ask}</span></div>
                <div className="card">
                  <div className="work">
                    <img className="logo" src="./ds/wordmark-yellow.svg" alt="" />
                    {['Looked at your brand', 'Skipped what everyone does', 'Chose one bold idea'].map((t, i) => <div className="do" key={t} data-on={s.step > i || undefined}><Check on={s.step > i + 1} pending={s.step === i + 1} size={16} /><span>{t}</span></div>)}
                    <Pic src={job.no} seen={s.step >= 4} done={s.step >= 6} />
                  </div>
                  <Pic src={job.yes} seen={s.step >= 5} done={s.step >= 6} keep />
                </div>
              </div>
              <div className="box"><span data-empty={!s.draft || undefined}>{s.draft || 'Ask anything'}</span></div>
            </div>
          </Window>
        )
      }}
    </Stage>
  )
}

/* The same screen the person is about to see, pressed in the right order. */
type Join = { step: number; q: string }
const from: Join = { step: 0, q: '' }
async function web(a: Act<Join>, find: boolean) {
  await a.wait(700)
  if (find) { await a.click('find'); await a.type('q', 'Sloosh', { interval: 80 }); await a.wait(500) }
  else { await a.click('add') }
  a.put({ step: 1 }); await a.wait(1000)
  await a.click('connect'); a.put({ step: 2 }); await a.wait(1200)
  a.put({ step: 3 }); await a.wait(2600)
  a.put(from); await a.move('home')
}
async function term(a: Act<Join>, cmd: string) {
  await a.wait(500); await a.type('q', cmd, { interval: 18 }); await a.wait(400)
  a.put({ step: 1 }); await a.wait(1100); a.put({ step: 2 }); await a.wait(1100); a.put({ step: 3 }); await a.wait(3200); a.put(from); await a.wait(300)
}
function JoinDemo({ app, w, h }: { app: AppId; w: number; h: number }) {
  const { copy, name } = APPS[app], find = app === 'chatgpt'
  const props = { width: w, height: h, theme: 'dark' as const, accent: '#FECC15', unframed: true, initial: from, className: 'demo' }
  if (copy) return (
    <Stage {...props} key={app} poster={{ step: 3, q: copy }} script={(a) => term(a, copy)}>
      {(s) => <Window title={name} className="win" chrome="terminal"><div className="term">
        <p><b>›</b> {s.q}<i /></p>
        {['Sloosh added', 'Signed in', 'Ready'].map((t, i) => <p key={t} className="out" data-in={s.step > i || undefined}><em>✓</em> {t}</p>)}
        <p className="out" data-in={s.step > 2 || undefined}><b>›</b> {JOBS[0]!.ask}</p>
      </div></Window>}
    </Stage>
  )
  return (
    <Stage {...props} key={app} poster={{ step: 1, q: 'Sloosh' }} script={(a) => web(a, find)} cursor={{ at: 'home' }}>
      {(s) => <Window title={name} className="win"><div className="join">
        <span className="home" data-target="home" />
        <div className="ghost">{[52, 70, 44, 62, 50].map((n, i) => <div key={i}><Bar w={36} h={36} r={10} tone={2} /><Bar w={`${n}%`} h={8} r={4} tone={2} /></div>)}</div>
        <div className="sheet">
          {find
            ? <div className="find" data-target="find" data-cursor="text"><Icon name="search" size={16} /><span data-empty={!s.q || undefined}>{s.q || 'Search apps'}</span></div>
            : <Collapse open={s.step === 0}><div className="form"><strong>Add custom connector</strong><div className="line">Sloosh</div><div className="line">{MCP}</div><span className="press" data-target="add" data-cursor="pointer">Add</span></div></Collapse>}
          <Collapse open={s.step > 0}><div className="conn"><img src="./ds/wordmark-yellow.svg" alt="" /><span className="press" data-target="connect" data-cursor="pointer" data-done={s.step === 3 || undefined}>{s.step === 3 ? 'Connected' : s.step === 2 ? 'Signing in' : 'Connect'}</span></div></Collapse>
        </div>
      </div></Window>}
    </Stage>
  )
}

export function Demo({ app, join, wide, shut }: { app: AppId; join: boolean; wide: boolean; shut: number }) {
  const box = useRef<HTMLDivElement>(null), [size, set] = useState<{ w: number; h: number } | null>(null)
  useEffect(() => { const ro = new ResizeObserver(([e]) => set({ w: Math.round(e!.contentRect.width), h: Math.round(e!.contentRect.height) })); ro.observe(box.current!); return () => ro.disconnect() }, [])
  return (
    <div className="show" ref={box} aria-hidden>
      <Eyes wide={wide} shut={shut} />
      {size && (join ? <JoinDemo app={app} {...size} /> : <MakeDemo app={app} {...size} />)}
    </div>
  )
}
