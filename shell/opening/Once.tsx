// One note, typed on one picture, reaches every picture in the batch.
import { Stage } from './kit/stage'
import type { Act } from './kit/act'
import { Roll } from './kit/motion/Roll'
import type { Shown } from './index'
import { Glyph } from './Glyph'

type S = { open: boolean; typed: string; reach: number; rule: boolean }
const NOTE = 'Closer, please.', initial: S = { open: false, typed: '', reach: -1, rule: false }, poster: S = { open: false, typed: NOTE, reach: 9, rule: true }
async function script(a: Act<S>) {
  await a.wait(500)
  await a.click('first'); await a.set({ open: true }); await a.wait(350)
  await a.type('typed', NOTE, { interval: 55 }); await a.wait(250)
  await a.click('post'); await a.set({ open: false, reach: 0 }); a.move('rest'); await a.wait(650)
  for (let r = 1; r < 9; r++) { a.put({ reach: r }); await a.wait(110) }
  await a.set({ reach: 9, rule: true }); await a.wait(1500)
}
export function Once({ shown }: { shown: Shown }) {
  return (
    <Stage<S> width={800} height={760} compact={{ below: 560, width: 358, height: 350 }} initial={initial} poster={poster} script={script} play="once" fill cursor={{ at: 'rest', style: 'large' }} className="on">
      {(s, _r, layout) => {
        const small = layout === 'compact', cols = small ? 4 : 6, n = cols * (small ? 4 : 5), far = (i: number) => Math.hypot((i % cols) - 1, Math.floor(i / cols) - (small ? 0 : 1)), first = small ? 1 : cols + 1
        const pics = Array.from({ length: n }, (_, i) => shown.pictures[(i * 7) % shown.pictures.length]), fixed = s.reach < 0 ? 0 : pics.filter((_, i) => far(i) <= s.reach).length
        return (
          <>
            <div className="on-screen">
              <div className="on-top"><b>Winter drop</b><span><Roll>{String(fixed)}</Roll> fixed</span></div>
              <div className="on-grid" style={{ gridTemplateColumns: `repeat(${cols},1fr)` }}>
                {pics.map((p, i) => <div key={i} className="on-tile" data-fixed={(s.reach >= 0 && far(i) <= s.reach) || undefined} data-lit={(i === first && s.open) || undefined} {...(i === first ? { 'data-target': 'first', 'data-cursor': 'pointer' } : {})}><img src={p} alt="" /><em><Glyph name="check" /></em></div>)}
              </div>
            </div>
            <div className="on-note" data-open={s.open || undefined}><span>{s.typed || <i>What should change?</i>}</span><b data-target="post" data-cursor="pointer"><Glyph name="up" /></b></div>
            <div className="on-rule" data-open={s.rule || undefined}><Glyph name="bulb" />New rule: get closer</div>
            <i data-target="rest" className="on-rest" />
          </>
        )
      }}
    </Stage>
  )
}
