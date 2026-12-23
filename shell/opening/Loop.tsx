// The loop: a picture goes round from warehouse to agents to studio to you. Your note goes home as a rule, and the next round is right.
import { Stage } from './kit/stage'
import type { Act } from './kit/act'
import { Roll } from './kit/motion/Roll'
import type { Shown } from './index'
import { Glyph } from './Glyph'

type S = { stop: number; pic: number; made: number; note: 'none' | 'said' | 'flying' | 'home'; verdict: '' | 'no' | 'yes'; rules: number; round: number; moving: boolean }
const initial: S = { stop: 0, pic: 0, made: 0, note: 'none', verdict: '', rules: 3, round: 1, moving: true }
const poster: S = { ...initial, stop: 3, pic: 1, made: 3, verdict: 'yes', rules: 4, round: 2, note: 'home' }

async function lap(a: Act<S>, good: boolean) {
  await a.set({ stop: 1 }); await a.wait(430)
  await a.set({ made: 1 }); await a.wait(330)
  await a.set({ stop: 2 }); await a.wait(430)
  await a.set({ made: good ? 3 : 2 }); await a.wait(330)
  await a.set({ stop: 3 }); await a.wait(640)
}
async function script(a: Act<S>) {
  await a.wait(500)
  await lap(a, false)
  await a.set({ note: 'said' }); await a.wait(800)
  await a.set({ verdict: 'no' }); await a.wait(500)
  await a.set({ note: 'flying' }); await a.wait(640)
  await a.set({ note: 'home', rules: 4 }); await a.wait(600)
  await a.set({ round: 2, stop: 0, verdict: '', made: 0, pic: 1 }); await a.wait(800)
  await lap(a, true)
  await a.set({ verdict: 'yes' }); await a.wait(1200)
}

const WIDE = { at: [[168, 206], [632, 206], [632, 560], [168, 560]], w: 164, h: 205 }, SMALL = { at: [[72, 98], [286, 98], [286, 256], [72, 256]], w: 78, h: 97 }
export function Loop({ shown }: { shown: Shown }) {
  return (
    <Stage<S> width={800} height={760} compact={{ below: 560, width: 358, height: 350 }} initial={initial} poster={poster} script={script} play="once" fill unframed className="lp">
      {(s, _r, layout) => {
        const g = layout === 'compact' ? SMALL : WIDE, [x, y] = g.at[s.stop]!, home = g.at[0]!, you = g.at[3]!
        const names = ['Your warehouse', 'Your agents', shown.studio, 'You'], icons = ['store', 'cursor', 'brush', 'eye'] as const
        const low = g.h / 2 + (layout === 'compact' ? 18 : 30)
        return (
          <>
            <i className="lp-track" style={{ left: g.at[0]![0], top: g.at[0]![1], width: g.at[1]![0]! - g.at[0]![0]!, height: g.at[2]![1]! - g.at[1]![1]! }} />
            <div className="lp-mid"><b>Round <Roll>{String(s.round)}</Roll></b><span><Roll>{String(s.rules)}</Roll> rules learned</span></div>
            {g.at.map(([nx, ny], i) => <i key={i} className="lp-seat" style={{ left: nx, top: ny, width: g.w, height: g.h }} />)}
            <div className="lp-pic" data-stop={s.stop} data-verdict={s.verdict} style={{ left: x, top: y, width: g.w, height: g.h }}>
              <b>{shown.short}</b>
              <img src={shown.pictures[s.pic * 5]} alt="" data-made={s.made} />
              <em><Glyph name={s.verdict === 'no' ? 'back' : 'check'} /></em>
            </div>
            {names.map((n, i) => <div key={n} className="lp-name" data-on={s.stop === i || undefined} style={{ left: g.at[i]![0], top: g.at[i]![1]! + (i < 2 ? -low : low) }}><Glyph name={icons[i]!} />{n}</div>)}
            <div className="lp-note" data-note={s.note} style={s.note === 'flying' || s.note === 'home' ? { left: home[0], top: home[1]! + g.h * 0.2 } : { left: you[0]! + g.w * 0.62, top: you[1]! - g.h * 0.36 }}>Closer, please.</div>
          </>
        )
      }}
    </Stage>
  )
}
