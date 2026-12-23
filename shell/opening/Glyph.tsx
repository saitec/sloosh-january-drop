// One icon family, one weight: Lucide, the same set the shell uses.
import { ArrowUp, Brush, Check, Eye, Lightbulb, MousePointer2, Reply, Store } from 'lucide-react'
const SET = { up: ArrowUp, brush: Brush, check: Check, eye: Eye, bulb: Lightbulb, cursor: MousePointer2, back: Reply, store: Store }
export const Glyph = ({ name }: { name: keyof typeof SET }) => { const I = SET[name]; return <I size="1.15em" strokeWidth={2.4} aria-hidden /> }
