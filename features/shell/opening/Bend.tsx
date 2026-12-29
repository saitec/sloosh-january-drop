// The same six pictures and one box to ask in. Each ask gives the screen a new shape.
import { Stage } from './kit/stage'
import type { Act } from './kit/act'
import type { Shown } from './index'
import { Glyph } from './Glyph'

type Shape = 'deck' | 'grid' | 'rank'
type S = { shape: Shape; flip: boolean; typed: string; busy: boolean }
const initial: S = { shape: 'deck', flip: false, typed: '', busy: false }, poster: S = { shape: 'rank', flip: true, typed: '', busy: false }
async function ask(a: Act<S>, words: string, then: Partial<S>) {
  await a.type('typed', words, { interval: 48 }); await a.wait(260)
  await a.set({ busy: true }); await a.wait(300)
  await a.set({ ...then, typed: '', busy: false }); await a.wait(1250)
}
async function script(a: Act<S>) {
  await a.wait(700)
  await ask(a, 'Show me all of them', { shape: 'grid' })
  await ask(a, 'Swap the colours', { flip: true })
  await ask(a, 'Which ones sell best?', { shape: 'rank' })
}
const SELL = [0.94, 0.8, 0.67, 0.55, 0.42, 0.3]
/** Where picture i sits in each shape: x, y, width, height. */
function place(shape: Shape, i: number, W: number, H: number): [number, number, number, number] {
  if (shape === 'deck') { const d = [0, 1, -1, 2, -2, 3][i]!, h = H * (0.86 - Math.abs(d) * 0.15), w = h * 0.8; return [W / 2 + d * W * 0.235 - w / 2, (H - h) / 2, w, h] }
  if (shape === 'grid') { const g = W * 0.022, w = (W - g * 2) / 3, h = (H - g) / 2; return [(i % 3) * (w + g), Math.floor(i / 3) * (h + g), w, h] }
  const g = H * 0.025, h = (H - g * 5) / 6; return [0, i * (h + g), h * 1.25, h]
}
export function Bend({ shown }: { shown: Shown }) {
  return (
    <Stage<S> width={800} height={760} compact={{ below: 560, width: 358, height: 350 }} initial={initial} poster={poster} script={script} play="once" fill className="bd">
      {(s, _r, layout) => {
        const small = layout === 'compact', W = small ? 298 : 624, H = small ? 206 : 456
        return (
          <>
            <div className="bd-screen op-screen" data-flip={s.flip || undefined}>
              <div className="bd-top"><b>{shown.short}</b><i>×</i><b>{shown.studio}</b></div>
              <div className="bd-room" style={{ width: W, height: H }}>
                {SELL.map((n, i) => { const [x, y, w, h] = place(s.shape, i, W, H); return (
                  <div key={i}>
                    <img src={shown.pictures[i * 4 + (i % 3)]} alt="" style={{ left: x, top: y, width: w, height: h, zIndex: 9 - i, transitionDelay: `${i * 35}ms` }} />
                    <span className="bd-sold" data-on={s.shape === 'rank' || undefined} style={{ left: w + (small ? 10 : 18), top: y + h * 0.32, height: h * 0.36, width: W - w - (small ? 10 : 18), '--n': n, transitionDelay: `${i * 45}ms` } as React.CSSProperties} />
                  </div>) })}
              </div>
            </div>
            <div className="bd-ask" data-busy={s.busy || undefined}><span>{s.typed || <i>What should change?</i>}</span><b><Glyph name="up" /></b></div>
          </>
        )
      }}
    </Stage>
  )
}
