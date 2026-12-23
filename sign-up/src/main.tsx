import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowLeft, ArrowUpRight, Check, Copy, Gift, KeyRound, LogIn, Send, Volume2, VolumeX } from 'lucide-react'
import { Count } from '../kit'
import { APPS, CREDITS, FIRST, FROMS, isEmail, isWork, type AppId, type From } from './words'
import { Demo, Eyes, Mark } from './demo'
import './app.css'

declare global { interface Window { Sloosh?: { sound: { play(role: string, phase: string): void } }; posthog?: { capture(e: string, p: object): void } } }
const sound = (role: 'key' | 'on' | 'off' | 'tap') => window.Sloosh?.sound.play(role, 'd')

// door: choose. add: connect an agent. code: six digits. key: invite code. in: signed in. more: earn credits.
type Screen = 'door' | 'login' | 'add' | 'code' | 'key' | 'in' | 'more'
const SCREENS: [Screen, string][] = [['door', 'Sign up'], ['login', 'Log in'], ['add', 'Add to an agent'], ['code', 'Email code'], ['key', 'Invite code'], ['in', 'Signed in'], ['more', 'More credits']]
interface State { screen: Screen; from: From; app: AppId; email: string; key: string; open: boolean; bad: boolean; linked: boolean; back: boolean; invited: boolean; posted: boolean }
const start = (from: From): State => ({ screen: 'door', from, app: from.first ?? 'claude', email: '', key: from.key ?? '', open: !!from.key, bad: false, linked: false, back: false, invited: false, posted: false })

function read(): State {
  const [screen, from, app] = location.hash.slice(1).split('-'), s = start(FROMS.find((f) => f.id === from) ?? FROMS[0]!)
  if (SCREENS.some(([id]) => id === screen)) s.screen = screen as Screen
  if (app && app in APPS) s.app = app as AppId
  return s
}

const Google = () => <svg viewBox="0 0 24 24" aria-hidden><path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.300h5.900a5 5 0 0 1-2.200 3.300v2.800h3.600c2.100-1.900 3.300-4.800 3.300-8.200z" /><path fill="#34A853" d="M12 23c3 0 5.500-1 7.300-2.700l-3.600-2.800c-1 .7-2.200 1.100-3.700 1.100-2.900 0-5.300-1.900-6.200-4.500H2.200v2.800A11 11 0 0 0 12 23z" /><path fill="#FBBC05" d="M5.800 14.100a6.600 6.600 0 0 1 0-4.200V7.100H2.200a11 11 0 0 0 0 9.900z" /><path fill="#EA4335" d="M12 5.400c1.600 0 3.100.6 4.200 1.600l3.200-3.200A11 11 0 0 0 2.200 7.100l3.600 2.800C6.700 7.300 9.100 5.400 12 5.400z" /></svg>

interface KeyProps { icon: ReactNode; children?: ReactNode; label?: string; main?: boolean; href?: string; press?: () => void; look?: () => void; busy?: boolean }
// One button for everything. With href it is a real link, so new tabs always open.
function Key({ icon, children, label, main, href, press, look, busy }: KeyProps) {
  const p = { className: `sl-btn sl-btn--48 k${main ? ' sl-btn--primary' : ''}`, 'aria-label': label, title: label, onClick: press, onPointerEnter: look, onFocus: look }
  const body = <>{icon}{children && <span>{children}</span>}</>
  return href ? <a {...p} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener">{body}</a> : <button type="button" {...p} disabled={busy} aria-busy={busy}>{body}</button>
}

function App() {
  const [s, setS] = useState(read), [wide, setWide] = useState(false), [toast, setToast] = useState(''), [before, setBefore] = useState(false), [muted, setMuted] = useState(() => { try { return localStorage.getItem('sloosh-muted') === '1' } catch { return false } })
  const title = useRef<HTMLHeadingElement>(null), late = useRef(0)
  const set = (p: Partial<State>) => setS((o) => ({ ...o, bad: false, ...p }))
  const track = (event: string, more = {}) => window.posthog?.capture(event, { came_from: s.from.id, ...more }) // never an email or a code
  const say = (t: string) => { setToast(t); clearTimeout(late.current); late.current = window.setTimeout(() => setToast(''), 2200) }
  const copy = (t: string, note = 'Copied') => { navigator.clipboard?.writeText(t).then(() => say(note), () => say('Select it and copy')) }
  const go = (screen: Screen, p: Partial<State> = {}) => { set({ screen, ...p }); setWide(false) }

  useEffect(() => { history.replaceState(null, '', `#${s.screen}-${s.from.id}-${s.app}`); title.current?.focus({ preventScroll: true }) }, [s.screen, s.from, s.app])
  useEffect(() => { const f = () => setS(read()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  useEffect(() => { track(`${s.screen}_viewed`) }, [s.screen])

  const app = APPS[s.app], work = isWork(s.email), credits = work ? CREDITS.work : CREDITS.start
  const look = (id: AppId) => () => { if (s.app !== id && s.screen !== 'add') set({ app: id }) }
  const pick = (id: AppId) => () => { const a = APPS[id]; track('agent_picked', { agent: id }); if (a.copy) copy(a.copy); go('add', { app: id }) }
  const enter = (p: Partial<State> = {}) => { sound('on'); track('signed_in'); go('in', { linked: s.linked || !!s.from.gate, ...p }) }
  const agent = (id: AppId, main = false) => <Key main={main} icon={<Mark id={APPS[id].mark} />} href={APPS[id].open} press={pick(id)} look={look(id)}>{APPS[id].copy ? APPS[id].name : `Add to ${APPS[id].name}`}</Key>
  const H = (t: string) => <h1 ref={title} tabIndex={-1}>{t}</h1>

  const email = <Email value={s.email} bad={s.bad} offer={s.screen === 'door'} credits={credits} set={(v) => { const was = work; set({ email: v }); if (isWork(v) !== was) { setWide(isWork(v)); sound(isWork(v) ? 'on' : 'off') } }} send={() => { if (isEmail(s.email)) { track('email_sent', { work }); go('code') } else { set({ bad: true }); sound('off') } }} />
  const google = (main = false) => <Key main={main} icon={<Google />} press={() => enter()}>Continue with Google</Key>
  const first = s.from.first ?? 'claude'
  const rest = (['claude', 'chatgpt', 'code'] as AppId[]).filter((id) => id !== first)[0]!
  const small = (['claude', 'chatgpt', 'code', 'codex', 'cursor'] as AppId[]).filter((id) => id !== first && id !== rest)

  const panel: Record<Screen, () => ReactNode> = {
    door: () => <>
      {H(s.from.line)}
      {!s.from.gate && <>
        <div className="set">
          {agent(first, true)}{agent(rest)}
          <div className="row">{small.map((id) => <Key key={id} label={`Add to ${APPS[id].name}`} icon={<Mark id={APPS[id].mark} />} press={pick(id)} look={look(id)}>{APPS[id].name}</Key>)}</div>
        </div>
        <div className="or">or</div>
      </>}
      <div className="set">{google(s.from.gate)}{email}</div>
    </>,
    login: () => <>{H('Good to see you again.')}<div className="set">{google(true)}{email}</div></>,
    add: () => <>
      {H(app.how)}
      {app.copy && <button type="button" className="cmd" data-sound="tap" onClick={() => copy(app.copy!)}><code>{app.copy}</code><Copy size={18} /><span className="sr">Copy again</span></button>}
      <div className="set">
        <Key main icon={<Check />} press={() => enter({ linked: true })}>{app.copy ? 'I pasted it' : 'I added it'}</Key>
        {app.open && <Key icon={<ArrowUpRight />} href={app.open}>Open {app.name} again</Key>}
      </div>
    </>,
    code: () => <>{H('Check your email.')}<p className="to">{s.email || 'you@brand.com'}</p><Digits bad={s.bad} fill={(v) => { if (v === '000000') { set({ bad: true }); sound('off') } else enter() }} touch={() => s.bad && set({})} /><div className="set"><Key icon={<Send />} press={() => say('Sent again')}>Send it again</Key></div></>,
    key: () => <>{H('Type your invite code.')}<Invite value={s.key} bad={s.bad} set={(key) => set({ key })} send={() => { if (!s.key || s.key === 'NOPE') { set({ bad: true }); sound('off') } else { sound('on'); track('invite_used'); go('door', { open: true }); say('Discussions is open') } }} /></>,
    in: () => <>
      {!s.back && <div className="big"><Count value={credits} /><small>credits</small></div>}
      {H(s.back ? 'Welcome back.' : 'You’re in.')}
      <div className="set">{s.linked
        ? app.start ? <Key main icon={<Mark id={app.mark} />} href={app.start + encodeURIComponent(FIRST)} press={() => track('first_prompt_opened', { agent: s.app })}>Start in {app.name}</Key> : <Key main icon={<Copy />} press={() => copy(FIRST, 'Paste it in ' + app.name)}>Copy your first message</Key>
        : <>{agent('claude', true)}{agent('chatgpt')}</>}
        <Key icon={<Gift />} press={() => go('more')}>Get more credits</Key></div>
    </>,
    more: () => <>
      <div className="big"><Count value={credits + (s.posted ? CREDITS.post : 0)} /><small>credits</small></div>
      {H('Want more?')}
      <div className="earn">
        <div><b>+{CREDITS.friend}</b><span>{s.invited ? 'Lands when they make something' : 'Bring a friend'}</span><Key icon={s.invited ? <Check /> : <Copy />} press={() => { copy('https://sloosh.ai/with/you'); set({ invited: true }) }}>{s.invited ? 'Copied' : 'Copy link'}</Key></div>
        <div><b>+{CREDITS.post}</b><span>{s.posted ? 'We found your post' : 'Post about us'}</span><Key icon={s.posted ? <Check /> : <Send />} busy={s.posted} href={s.posted ? undefined : `https://x.com/intent/post?text=${encodeURIComponent('My agent has taste now. Made with @sloosh_ai, who gave me credits for this post.')}`} press={() => { late.current = window.setTimeout(() => { set({ posted: true }); sound('on') }, 1800) }}>{s.posted ? 'Done' : 'Post on X'}</Key></div>
      </div>
    </>,
  }

  const outside = s.screen === 'door' || s.screen === 'login'
  return <>
    {before ? <main className="before"><figure><img src="./before/old-signup.webp" alt="Sign up on sloosh.ai today" /><figcaption>Sign up today</figcaption></figure><figure><img src="./before/old-login.webp" alt="Log in on sloosh.ai today" /><figcaption>Log in today</figcaption></figure></main>
      : <main className="page">
        <Demo app={s.app} join={s.screen === 'add'} wide={wide || (s.screen === 'in')} shut={0} />
        <section className="panel" aria-label="Sign up or log in">
          <header>
            {outside ? <img src="./ds/wordmark-yellow.svg" alt="Sloosh" /> : <Key icon={<ArrowLeft />} label="Back" press={() => go(s.screen === 'more' ? 'in' : s.back && s.screen === 'code' ? 'login' : 'door')} />}
            {outside && !s.from.gate && <button type="button" className="text" data-sound="tap" onClick={() => go(s.screen === 'login' ? 'door' : 'login', { back: s.screen !== 'login' })}><LogIn size={16} />{s.screen === 'login' ? 'Sign up' : 'Log in'}</button>}
          </header>
          <div className="mid" key={s.screen + s.from.id}>{panel[s.screen]()}</div>
          <footer>{outside && <>
            {!s.from.gate && s.screen === 'door' && (s.open ? <span className="got"><Check size={16} />Discussions is open for you</span> : <button type="button" className="text" data-sound="tap" onClick={() => go('key')}><KeyRound size={16} />I have an invite code</button>)}
            <small><a href="https://sloosh.ai/terms-of-use" target="_blank" rel="noopener">Terms</a> and <a href="https://sloosh.ai/privacy-policy" target="_blank" rel="noopener">privacy</a></small></>}
          </footer>
        </section>
      </main>}
    <nav className="review" aria-label="For reviewing">
      <div className="sl-seg">{[['New', false], ['Today', true]].map(([t, v]) => <button key={String(t)} type="button" aria-pressed={before === v} className={before === v ? 'is-on' : ''} onClick={() => setBefore(v as boolean)}>{t}</button>)}</div>
      {!before && <><label><span className="sr">Came from</span><select value={s.from.id} onChange={(e) => setS(start(FROMS.find((f) => f.id === e.target.value)!))}>{FROMS.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
        <label><span className="sr">Screen</span><select value={s.screen} onChange={(e) => go(e.target.value as Screen)}>{SCREENS.map(([id, n]) => <option key={id} value={id}>{n}</option>)}</select></label></>}
      <button type="button" data-sl-mute aria-label={muted ? 'Turn sound on' : 'Turn sound off'} onClick={() => setMuted(!muted)}>{muted ? <VolumeX size={18} /> : <Volume2 size={18} />}</button>
    </nav>
    <div className="toast" role="status" data-on={toast ? '' : undefined}>{toast}</div>
  </>
}

function Email({ value, bad, offer, credits, set, send }: { value: string; bad: boolean; offer: boolean; credits: number; set(v: string): void; send(): void }) {
  return <form className="mail" noValidate onSubmit={(e) => { e.preventDefault(); send() }}>
    <label className="sr" htmlFor="email">Email</label>
    <div className="field" data-bad={bad || undefined}><input id="email" type="email" autoComplete="email" placeholder="you@brand.com" value={value} aria-invalid={bad} aria-describedby="email-note" onChange={(e) => { if (e.target.value.length > value.length) sound('tap'); set(e.target.value) }} />
      {offer && <span className="coin" data-up={credits > CREDITS.start || undefined}>+<Count value={credits} duration={420} /></span>}
      <button type="submit" className="sl-btn k" aria-label="Continue with email"><ArrowLeft style={{ rotate: '180deg' }} /></button></div>
    <p id="email-note" data-bad={bad || undefined}>{bad ? 'Check that email.' : offer ? credits > CREDITS.start ? 'Nice, 25% more for you.' : 'Work emails get 25% more credits.' : ' '}</p>
  </form>
}

function Digits({ bad, fill, touch }: { bad: boolean; fill(v: string): void; touch(): void }) {
  const [v, set] = useState('')
  useEffect(() => { if (bad) set('') }, [bad])
  return <div className="digits" data-bad={bad || undefined}>
    <label className="sr" htmlFor="code">Six digit code</label>
    <input id="code" autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={v} onChange={(e) => { const n = e.target.value.replace(/\D/g, ''); if (n.length > v.length) sound('key'); if (n) touch(); set(n); if (n.length === 6) window.setTimeout(() => fill(n), 260) }} />
    <div aria-hidden>{[0, 1, 2, 3, 4, 5].map((i) => <kbd key={i} data-on={i < v.length || undefined}>{v[i]}</kbd>)}</div>
    <p role="alert">{bad ? 'That code did not match.' : ' '}</p>
  </div>
}

function Invite({ value, bad, set, send }: { value: string; bad: boolean; set(v: string): void; send(): void }) {
  return <form className="invite" data-bad={bad || undefined} onSubmit={(e) => { e.preventDefault(); send() }}>
    <Eyes shut={Math.max(0, 1 - value.length / 6)} />
    <label className="sr" htmlFor="invite">Invite code</label>
    <input id="invite" autoFocus autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={8} value={value} onChange={(e) => { const n = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (n.length > value.length) sound('key'); set(n) }} />
    <div className="caps" aria-hidden>{Array.from({ length: Math.max(6, value.length) }, (_, i) => <kbd key={i} data-on={i < value.length || undefined}>{value[i]}</kbd>)}</div>
    <p role="alert">{bad ? 'That code did not match.' : ' '}</p>
    <button type="submit" className="sl-btn sl-btn--48 sl-btn--primary k"><KeyRound /><span>Open Discussions</span></button>
  </form>
}

createRoot(document.getElementById('root')!).render(<App />)
