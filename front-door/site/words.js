// Every word, number and rule in the journey. All three versions read from here, so a promise can only be written once.

// start: live today. friend and post: proposed, not decided yet.
const OFFER = { start: 20, friend: 20, post: 10 };
const LINK = 'sloosh.ai/with/you';
const MCP = 'https://mcp.sloosh.ai/mcp';

// Where someone came from decides the headline, the picture and what happens right after sign in.
const ARRIVALS = [
  { id: 'direct', name: 'Typed the address', img: 'tote',
    line: 'The front page of taste for your brand.',
    sub: 'Bring any agent. Sloosh teaches it what looks good and remembers what you like.',
    after: 'Make one thing now. Your agent comes next.', next: ['spark', 'Make my first one', 'make'] },
  { id: 'x', name: 'A post on X', img: 'ad-hat',
    line: 'You stopped scrolling for this one.',
    sub: 'Come in and make it with your own product.',
    after: 'The hat is open and waiting for your product.', next: ['copy', 'Make mine', 'make'] },
  { id: 'search', name: 'Google search', img: 'shoe',
    line: 'Good product photos start with good taste.',
    sub: 'Show Sloosh your product. It picks the light, the angle and the crop.',
    after: 'Your first product photo is one picture away.', next: ['upload', 'Add my product', 'make'] },
  { id: 'chat', name: 'Claude or ChatGPT', img: 'mug',
    line: 'Claude sent you. Now give it taste.',
    sub: 'Come in once and Sloosh works inside the chat you left.',
    after: 'Claude can use Sloosh now. Your chat is where you left it.', next: ['arrow', 'Back to my chat', 'first'] },
  { id: 'plugin', name: 'The plugin', img: 'term',
    line: 'One sign in, then back to your terminal.',
    sub: 'The plugin is installed. This links it to your brand.',
    after: 'Your terminal is connected. You can close this tab.', next: ['play', 'See what it can do', 'first'] },
  { id: 'friend', name: "A friend's invite", img: 'pack',
    line: 'Maya thinks you have taste.',
    sub: `Prove it. Maya gets ${OFFER.friend} credits when you make your first thing.`,
    after: 'Make one thing and Maya gets their credits too.', next: ['spark', 'Make my first one', 'make'] },
  { id: 'code', name: 'An invite code', img: 'window',
    line: 'Your invite is waiting inside.',
    sub: 'Sign in and your code opens Discussions.',
    after: 'Your code came with you. One press and Discussions opens.', next: ['lock', 'Use my invite', 'key'] },
  { id: 'price', name: 'The pricing page', img: 'wool',
    line: 'Lite is picked. Come on in.',
    sub: 'It is $1 for the first month, then $9 a month.',
    after: 'Lite is still picked. You can look around first.', next: ['tag', 'Start Lite for $1', 'make'] },
  { id: 'team', name: 'A team invite', img: 'shop', team: true,
    line: 'Northside saved you a seat.',
    sub: 'You are joining their workspace, so there is nothing to set up.',
    after: 'You share the brand, the rules and the credits.', next: ['grid', 'See what we made', 'first'] },
  { id: 'back', name: 'Been here before', img: 'hat', known: true,
    line: 'Good to see you again.',
    sub: 'You were halfway through a hat shot. It is still here.',
    after: 'Your hat shot is right where you left it.', next: ['play', 'Open my hat shot', 'first'] },
];

// The journey, in order. "login" is the front door as a returning person sees it.
const STEPS = [
  ['door', 'Sign up'], ['login', 'Log in'], ['typo', 'Email has a typo'], ['code', 'Email code'], ['wrong', 'Wrong code'],
  ['blocked', 'Account paused'], ['loading', 'Letting you in'], ['welcome', 'You are in'],
  ['key', 'Invite code'], ['badkey', 'Wrong invite code'], ['open', 'Discussions open'],
  ['make', 'Pick your first'], ['first', 'First one made'], ['connect', 'Connect an agent'], ['wait', 'Waiting for hello'],
  ['invite', 'Invite a friend'], ['shout', 'Post about it'], ['check', 'Checking the post'], ['earned', 'Credits landed'], ['low', 'Running low'],
];

const LEGAL = 'By coming in, you agree to our <a href="https://sloosh.ai/terms-of-use" target="_blank" rel="noopener">terms</a> and <a href="https://sloosh.ai/privacy-policy" target="_blank" rel="noopener">privacy policy</a>.';

const COPY = {
  offer: `${OFFER.start} credits to start. No card needed.`,
  code: ['Check your email.', 'We sent six digits to'],
  wrong: ['That code did not match.', 'Check the last email we sent, or get a new code.'],
  typo: ['Almost.', 'That email is missing its ending, like .com.'],
  blocked: ['This account is on pause.', 'It looks linked to several others. Write to us and a person will check it.'],
  loading: ['Finding your workspace.', 'Adding your credits.', 'Getting your eye in.'],
  key: ['Discussions are invite only.', 'Type your code to come in.'],
  badkey: ['That code did not match.', 'Check the message it came in and try again.'],
  open: ['Discussions is open.', 'Ask how someone made a thing, or show them yours.'],
  make: ['Pick one to start.', 'Press once and Sloosh does the rest.'],
  wait: ['Say hello to Sloosh.', 'Paste this in your chat. This page will know when it lands.'],
  connect: ['Where does your agent live?', 'Taste comes built in, whichever one you use.'],
  first: ['You made a good one.', 'Sloosh asked first, looked around, then told you the truth.'],
  invite: ['Know someone with taste?', `They start with ${OFFER.start} credits. You get ${OFFER.friend} when they make their first thing.`],
  shout: ['Tell people what you made.', `Post it on X and get ${OFFER.post} credits. Say what you really think.`],
  check: ['We are looking for your post.', 'This takes about a minute. You can keep making things.'],
  earned: ['Your credits landed.', 'Good taste travels.'],
  low: ['You have 2 credits left.', 'Here are three ways to keep going.'],
};

const TWEET = thing => `I gave my agent some taste and it made this ${thing}. Made with @sloosh_ai, who gave me credits for posting.`;
const HELLO = 'Sloosh, say hello.';
const STARTERS = [
  { id: 'hat', img: 'ad-hat', title: 'Winter hat ad', thing: 'hat ad', prompt: 'Make an ad for our winter hat.' },
  { id: 'pack', img: 'ad-carry', title: 'Backpack ad', thing: 'backpack ad', prompt: 'Make an ad for our small backpack.' },
  { id: 'shoe', img: 'float', title: 'Running shoe photo', thing: 'shoe photo', prompt: 'Photograph our shoe so it floats.' },
];

// What PostHog should hear, and when. Every event also carries version and came_from. No emails, no codes.
const EVENTS = {
  door: ['door_viewed', 'Someone sees sign up or login'], typo: ['signin_failed', 'An email or code is wrong'], wrong: ['signin_failed', ''],
  loading: ['signin_started', 'Google or a full code'], welcome: ['signin_completed', 'They are in'],
  badkey: ['invite_code_failed', 'The invite code is wrong'], open: ['invite_code_used', 'Discussions opens'],
  make: ['first_make_offered', 'They see the three starters'], first: ['first_make_finished', 'The first one is done'],
  connect: ['agent_connect_started', 'They open the connect screen'], wait: ['agent_hello_waiting', 'They say it is added'],
  invite: ['friend_invite_viewed', 'They see their link'], check: ['post_submitted', 'They post on X'], earned: ['credits_earned', 'Credits land'], low: ['credits_low', 'Two credits left'],
};

const AGENTS = [
  { id: 'claude', name: 'Claude', how: 'Open Settings, then Connectors, then Add custom connector. Paste this in.', copy: MCP },
  { id: 'chatgpt', name: 'ChatGPT', how: 'Turn on Developer mode in Apps & Connectors. Press Create and paste this in.', copy: MCP },
  { id: 'code', name: 'Claude Code', how: 'Paste this in and sign in once. It brings the whole plugin.', copy: '/plugin install sloosh --marketplace saitec/sloosh-plugin' },
  { id: 'codex', name: 'Codex', how: 'Add this address as an MCP server.', copy: MCP },
  { id: 'cursor', name: 'Cursor', how: 'Add this address as an MCP server.', copy: MCP },
];

// What the harness does, in the order it happens.
const BUILT_IN = [
  ['eye', 'It looks at good work before it starts.'],
  ['check', 'It agrees one bold idea with you.'],
  ['pencil', 'It tells you to keep, fix or remake.'],
  ['spark', 'It remembers what you liked.'],
];

// The taste test. Each pair asks one question about how a brand looks.
const PAIRS = [
  [['jug', 'quiet'], ['boots', 'loud']],
  [['shoe', 'moody'], ['float', 'bright']],
  [['linen', 'lived in'], ['kit', 'neat']],
  [['ridge', 'the story'], ['jacket', 'the product']],
];
