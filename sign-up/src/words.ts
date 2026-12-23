// Every word, number and link. Change it here and it changes everywhere.
export const MCP = 'https://mcp.sloosh.ai/mcp'
// start is live today. work is 25% more. friend and post are suggestions.
export const CREDITS = { start: 20, work: 25, friend: 20, post: 10 }
export const FIRST = 'Use Sloosh. Look at my website and learn my brand. Then make me one ad, and show me the cost first.'

export type AppId = 'claude' | 'chatgpt' | 'code' | 'codex' | 'cursor'
export interface App { id: AppId; name: string; mark: string; how: string; open?: string; copy?: string; start?: string }

export const APPS: Record<AppId, App> = {
  // Anthropic's own install link: it opens Claude with the name and address filled in.
  // claude.com/docs/connectors/building/directory-vs-custom
  claude: { id: 'claude', name: 'Claude', mark: 'claude', how: 'Press Add, then Connect.', open: `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Sloosh&connectorUrl=${encodeURIComponent(MCP)}`, start: 'https://claude.ai/new?q=' },
  chatgpt: { id: 'chatgpt', name: 'ChatGPT', mark: 'chatgpt', how: 'Find Sloosh, press Connect.', open: 'https://chatgpt.com/apps', start: 'https://chatgpt.com/?prompt=' },
  code: { id: 'code', name: 'Claude Code', mark: 'claude', how: 'Paste it, then sign in.', copy: '/plugin install sloosh --marketplace Shop-OS/sloosh-plugin' },
  codex: { id: 'codex', name: 'Codex', mark: 'codex', how: 'Paste it, then sign in.', copy: 'codex plugin marketplace add Shop-OS/sloosh-plugin && codex plugin add sloosh@sloosh && codex mcp login sloosh' },
  cursor: { id: 'cursor', name: 'Cursor', mark: 'cursor', how: 'Press Install, then sign in.', open: `cursor://anysphere.cursor-deeplink/mcp/install?name=sloosh&config=${btoa(JSON.stringify({ url: MCP }))}` },
}

// Where someone came from changes the headline and the first button. Nothing else.
export interface From { id: string; name: string; line: string; first?: AppId; key?: string; gate?: boolean }
export const FROMS: From[] = [
  { id: 'direct', name: 'Typed sloosh.ai', line: 'The front page of taste for your brand.' },
  { id: 'x', name: 'A post on X', line: 'Make one like that, for your brand.' },
  { id: 'search', name: 'Google search', line: 'Better product photos start with taste.' },
  { id: 'chatgpt', name: 'ChatGPT', line: 'Give your ChatGPT some taste.', first: 'chatgpt' },
  { id: 'code', name: 'The plugin', line: 'Give your agent some taste.', first: 'code' },
  { id: 'friend', name: "A friend's link", line: 'Maya thinks you have taste.' },
  { id: 'invite', name: 'An invite code', line: 'Your invite is ready.', key: 'TASTE27' },
  // Claude opens this one itself, in the small window after Connect.
  { id: 'gate', name: "Claude's Connect window", line: 'Connect Sloosh to Claude.', gate: true },
]

const FREE = /@(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|icloud|me|mac|aol|proton|protonmail|pm|gmx|mail|zoho|yandex|rediffmail|qq|163|126)\./i
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
// A first guess to show the number. The server makes the real check.
export const isWork = (v: string) => isEmail(v) && !FREE.test(v)
