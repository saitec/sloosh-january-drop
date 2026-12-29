/* The words and numbers on the design system page. Speed comes from SPEED.md. */
export const DATE = '27 December 2026';
export const EYES = ['classic', 'sleepy', 'slit', 'shock', 'pin', 'love', 'coin', 'spiral', 'spark', 'x', 'iris', 'drop', 'laugh', 'egg', 'play'];
export const RUNGS = ['Squash', 'Hop', 'Flinch', 'Splash', 'Balloon', 'Swap', 'Eyes out', 'Melt', 'Frenzy', 'Wink'];
export const WORDS = [['look', 'Looking.'], ['make', 'Making it.'], ['nearly', 'Nearly.'], ['done', 'Done.'], ['nothing', 'Nothing.'], ['broke', 'That broke.'], ['zero', '404.'], ['nap', 'Nap.'], ['chase', 'Fetch.'], ['mine', 'Mine.'], ['open', 'Open.'], ['deep', 'Deep.'], ['walk', 'Tiptoe.'], ['tumble', 'Oops.'], ['climb', 'Up.']];
/* the loops: film, name, when to use it, on ink, GIF file in design-system/loops */
export const LOOPS = [
  ['melt', 'Melt.', 'When something big is over.', 1, 'sloosh-melt'], ['eyes-out', 'Eyes out.', 'When you can’t believe the work.', 0, 'sloosh-eyes-out'], ['frenzy', 'Frenzy.', 'When everything drops at once.', 1, 'sloosh-frenzy'], ['slosh', 'Slosh.', 'When you only need the logo.', 1, 'sloosh-slosh'],
  ['eye-swap', 'Eye swap.', 'When there is a lot to pick from.', 0, 'sloosh-eye-swap'], ['turn', 'He turns.', 'When he has to judge something.', 0, 'cat-turn'], ['coin', 'Paid.', 'When credits land.', 0, 'cat-coin'], ['late', 'Late.', 'When people have to wait.', 0, 'cat-late'],
  ['monday', 'Monday.', 'When it’s Monday. Or any short word.', 0, 'cat-monday'], ['hello', 'Hello.', 'When someone is new.', 0, 'cat-hello'], ['fetch', 'Fetch.', 'When something is on its way.', 0, 'dog-fetch'], ['hen', '404.', 'When a page is gone.', 0, 'hen-404']
];
/* name, before, after, unit */
export const SPEED = [['First picture', .36, .13, ' s'], ['Code before it shows', 114, 48.5, ' KB'], ['Things on the page', 1904, 516, ''], ['Film players', 53, 3, '']];
/* the quiet colours, by their shadcn names: dark, then light */
export const TOKENS = [['card', '#171717', '#FFFFFF'], ['muted', '#1F1F1F', '#F1F1F1'], ['accent', '#2B2B2B', '#E6E6E6'], ['border', '#2B2B2B', '#E2E2E2'], ['input', '#3A3A3A', '#CFCFCF'], ['destructive', '#FF6B57', '#C4321F']];
const li = l => `<ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`, code = s => `<pre>${s}</pre>`;
export const STORIES = [
  ['Someone new', li(['I land, and the logo looks at me. I press it.', 'I see real work before I read anything.', 'I open a film I like and see how it was made.', 'I take it to my agent, or make mine here.'])],
  ['Someone who makes things every day', li(['Create has the tools I use: relight, white background, new background.', 'My agent has the same Spaces. I copy one message.', 'If something breaks, it says so, and it costs me nothing.'])],
  ['A brand', li(['I paste my website, and the Warehouse remembers how we look.', 'Every agent on my team follows it.'])],
  ['A creative who wants more', li(['I test my eye with six pairs of pictures.', 'I apply to Sloosh School.', 'I learn to pick, make, ship and count.', 'I go and work inside a great company.'])],
  ['A company', li(['I ask for a creative engineer.', 'They run workshops with my team.', 'They set up our whole AI stack.', 'They tie every token we spend to something that makes money.'])],
  ['A builder, or their agent', li(['I add one part with one line, and it already looks like Sloosh.', 'I never pick a colour by hand. The names are the ones shadcn uses.', 'I change the ground of one tile with one word.'])]
];
export const NOTES = [
  ['What Sloosh is', '<p><b>Taste for any agent.</b> Agents can make anything. Sloosh knows what’s worth making.</p><p>It comes two ways. The tool is Sloosh, used on its own or inside your agent. The people are creative engineers, trained in cohorts at Sloosh School and sent to work inside companies. They run the workshops, set up the AI stack, and tie every token to work that earns money.</p>'],
  ['The one idea', '<p><b>Good eyes.</b> Taste is a good eye, and our logo has two. So an open eye means on, a closed one means off, and eyes look at what matters. Everything stays flat until it matters. Only the logo and the coin are ever wet and shiny.</p>'],
  ['How we talk', li(['One word and a full stop can be enough.', 'Eight words a line, at most.', 'Say what happens next. “That broke. It cost you nothing.”', 'We say Spaces, Jams, credits, brands and the Warehouse.', 'We never say steal, and we never count people.'])],
  ['Rules for the animals', li(['Real clay, on yellow, one at a time.', 'They do something to the word. They are never decoration.', 'Never recoloured, never drawn flat, never covering a word.'])],
  ['Rules for the loops', li(['One loop in a view, on its own ground. Yellow or ink.', 'Animals hold each pose. Eight pictures a second, hard cuts.', 'The logo is liquid, so it moves smoothly.', 'The end meets the start, so nobody sees the seam.', 'Films on pages, because they are lighter. GIFs in posts, email and chat.', 'Nothing goes on top. The words go in the post.', 'The animal never hides a letter you need.', 'Making a new one? The scripts are in design-system/loops/make.'])],
  ['Rules for pictures and buttons', li(['Nothing sits on top of the work. No labels.', 'Every button is an icon and a verb.', 'One main button in a view. Two buttons stack.', 'No glows, no blur, no shadows. Cards never tilt.'])],
  ['Use it in your code', '<p>The files are in the sloosh-warehouse repo, under design-system. Each part is a shadcn registry item, so the normal command adds it.</p>' + code('npx shadcn@latest add ./design-system/ui/r/sloosh.json') + '<p>Put <code>data-theme</code> on the page, or on one tile: <code>dark</code>, <code>light</code> or <code>yellow</code>.</p>' + code('SlooshLogo(el, { tone: "ink" })\nCoin(el)\nSign(el, { scene: "nap", word: "Nap." })')],
  ['How it stays quick', li(['The logo is the heaviest thing here. It wakes after the page is ready, sleeps off screen, and holds still while you scroll.', 'On a slow machine it draws fewer dots, then becomes a still picture.', 'Three film players at most. One on a phone.', 'The parts above load only when you get near them.', 'With reduced motion on, nothing moves by itself.', 'Not under target yet: waking the logo takes one long step of 0.6 to 0.9 seconds on a machine with no graphics chip.'])],
  ['What is real and what is pretend', li(['Real: the work in the feed, the credits, the prices and the agent messages.', 'Pretend: signing in, paying, and running a Space. Nothing is sent or spent.', 'The before and after pictures on Create were made by hand for this demo.', 'The spending example on the Hire page is made up, and says so.', 'Not tested yet: Safari, Firefox, a real phone, a screen reader.'])],
  ['Waiting for a yes', li(['School: dates, length and price. The page says soon.', 'The drop is called the December drop in the feed. It may need to say January.', 'Permission to show work found on X.', 'Muse has no link to open yet, so its button copies the message.'])],
  ['Where it came from', li(['The January drop, all of it: feed, Spaces, sign-up, coins, animals and the 3D logo.', 'Ajay’s Sloosh logo.', 'Vedant’s three tabs: Discover, Create, Connect.', 'Landor’s Petbarn, for the thinking. None of its drawings.', 'shadcn/ui, for the parts underneath.'])]
];
