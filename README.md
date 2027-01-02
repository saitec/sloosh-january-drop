# The new sloosh.ai

Every piece of the January drop in one site, on Sloosh design system 8. The new front page was made here, in this folder. The rest was copied from [Sloosh-Warehouse](https://github.com/saitec/Sloosh-Warehouse/tree/main/design-system), which does not have the new front page yet. Do not copy from there again until it does, or the new one is lost.

```bash
python3 -m http.server 4710 --directory website
```

Then open http://localhost:4710.

| Address | What |
|---|---|
| `#drop` | The January drop: all eight pieces, each one working |
| `#chat` | Sloosh in any chat: it looks, shows, asks, then makes |
| `#skills` | All 105 skills, with search |
| `#warehouse` | Your brand, its files and its rules, with three made-up examples |
| `#coins` | One coin for each new person |
| `#shell` | One screen for a brand and its company |
| `#home` | The front page. Half of visitors get one idea in the device, then the feed. The other half get Explore. `#home/food` shows one kind |
| `#space/sax` | One idea, at page size |
| `#search/hat` | Search |
| `#door` | Signing in, over the front page |
| `#create` | The tools and the apps |
| `#connect` | Use Sloosh in your own chat |
| `#school` | Sloosh School |
| `#hire` | Hire a creative engineer |
| `#system` | The design system |
| `#map` | Every signed-in area and every state, with a link to each |
| `#studio/image`, `#spaces`, `#new-space`, `#library` | Making things, running Spaces, building one, and what you made |
| `#pricing`, `#settings`, `#models`, `#contests`, `#docs` | Paying, your account, and everything to read |

Add `?as=new`, `free`, `lite`, `creator`, `pro` or `max` to an address to see it as that person. `#map` has the rest.

`free` is somebody's first day, so nothing is in the Library yet. Add `&items=1` for samples, or `&items=0` for none.

Looking at a made-up person this way never changes your own account in that browser.

It is light or dark with your computer, until you pick in settings. Add `?theme=light` or `?theme=dark` before the `#` to see one of them once.

## How the front end is arranged

Plain ES modules, no build step. `index.html` holds the header, the front page and the footer. `js/main.js` reads the address and draws every other page into `#page`. The front page is never taken down, so Back is instant.

| File | What it does |
|---|---|
| `js/theme.js` | Light or dark, before anything is drawn. It is also written into the top of `index.html` |
| `ab.js` | Picks one of the two front pages, and keeps the record of what people did with it. `?v=a` or `?v=b` forces one |
| `js/main.js` | The address, Back, scroll places and the motion between pages |
| `js/home.js` | The front page: starts the device, the words and the feed, or Explore |
| `js/device.js` | The stack of ideas on the front page: next, the end card, the list beside it |
| `js/idea.js` | One idea on screen: the post, its other side, and the buttons. `mount()` is used by the device and by `js/space.js`, the idea's own page |
| `js/x-post.js` | A post, looking as it does on X |
| `js/feed.js` | The rows of pictures |
| `js/home-explore.js` | Explore: the big card and the shelves. What is on them is in `data/shelves.js` |
| `js/films.js` | Which films play. Never more than three at once, one on a phone |
| `js/go.js` | `go()`, the only way to start an idea, and `act()`, what each button of a job does |
| `js/door.js` | Signing in, one sheet with seven screens |
| `app/state.js` | Who is in, credits, jobs, the library, the bell. All of it pretend, kept in the browser |
| `app/frame.js` | The header once you are in, the bell, and the sheet for not enough credits |
| `js/spaces.js`, `data/` | The ideas, the prices, the chats |
| `js/lib.js` | Small helpers: `button()`, `icon()`, `dialog()`, `store` |

Styles: `site.css` is the frame and the feed, `home.css` the device and the card, `home-explore.css` Explore, `space.css` the idea's page, `door.css` the door, `app/app.css` everything after signing in. Colours and sizes are tokens from `kit/core.css`, and the controls are in `ui/ui.css`.

Each page module has `render(el, arg)`, which fills `el` and returns a function that cleans up. `app/map.js` lists every address and every state.

## What can happen to an idea

Four small machines. They share nothing but what is in `store`, and tell each other through `S.on()`.

- **Account**, in `app/state.js`: signed out, been here before, signed in.
- **Want**, in `js/go.js`: what someone pressed when they could not start yet. One, for a day. It never starts by itself.
- **Door**, in `js/door.js`: `door`, `code`, `caught`, `add`, `site`, `send`, or shut.
- **Job**, in `app/state.js`: `sent`, `waiting`, `making`, `done`, `failed`, `stopped`, or none. An idea has one live job at most. `S.say(job)` writes its words and buttons for every place that shows it.

Every `Make it for me` calls `go({ k, how, agent })`. It asks these in order and stops at the first that is true.

| Question | What happens | Answer |
|---|---|---|
| The idea is not there | A short message | `no` |
| It needs a form, or can't be made yet | Its page opens | `page` |
| It is being made already | It is shown | `live` |
| Offline | A short message, the want is kept | `no` |
| Signed out | The door opens with the idea in it | `door` |
| We never asked where they sell | The door opens at `site` | `door` |
| Not enough credits | The credits sheet | `short` |
| It is with a chat, and they want it here | The same job starts here | `started` |
| Their chat is not added | The door opens at `add` | `door` |
| The browser stopped the chat's tab | The door opens at `send` | `door` |
| None of these | A new job. The want is cleared | `sent` or `started` |

| Machine | From | What happens | To | Also |
|---|---|---|---|---|
| Account | out, back | The door finishes | in | The same account comes back, or a new one starts with its free credits |
| Account | in | Sign out | back | The account is saved. The want and the door are cleared |
| Account | any | Another tab signs in or out | the same as there | An open door closes |
| Want | none | `go` can't start yet | held | A new one takes the place of the old one |
| Want | held | Started, sent, or a day old | none | Also when its own job starts by another way, such as a top up |
| Want | held | Sign out | none | |
| Door | shut | Sign in, or Get my three | `door` | A held want does not start from here |
| Door | `door` | Google, or a chat added before | `site` or shut | Signs in |
| Door | `door` | A chat never added | `add` | |
| Door | `door` | Email | `code` | `caught` for a throwaway address |
| Door | `caught` | Use another email | `door` | |
| Door | `code` | The right code | `site` or shut | Signs in |
| Door | `code` | A wrong or old code | `code` | Five wrong ones wait a minute |
| Door | `code` | Change email | `door` | |
| Door | `add` | I've added it | `site` or shut | Signs in if needed. The chat is added |
| Door | `add` | Use another way | `door` | Someone who is in sees Never mind, and it closes |
| Door | `site` | Make it, or Do it later | shut | `go` runs in the same press |
| Door | `site`, `add` | The chat's tab is stopped | `send` | |
| Door | `send` | Open the chat, or Make it here | shut | `go` runs in the same press |
| Door | any | Close, Escape or Back | shut | The want is kept |
| Door | `code`, `add`, `site`, `send` | Reload within ten minutes | the same screen | With the same email and idea. Only in the tab it was open in |
| Door | `code`, `site`, `send` | Opened from an address, without what it needs | `door` | `code` needs an email. `site` and `send` need someone signed in |
| Job | none | Made here | `waiting` | Charged now, or one free poster used |
| Job | none | Sent to a chat | `sent` | Nothing charged |
| Job | `sent` | Yes in the chat, or Make it here | `waiting` | Charged now, same job |
| Job | `sent` | Yes, but not enough credits | `sent` | It offers Get credits |
| Job | `sent` | No, Never mind, or a day passes | none | Nothing charged |
| Job | `waiting` | Its turn comes | `making` | |
| Job | `waiting`, `making` | Stop | `stopped` | Credits or the free poster come back. It shows Make it for me again |
| Job | `making` | It finishes | `done` | In the Library first, then the bell |
| Job | `making` | It breaks | `failed` | Credits or the free poster come back, once |
| Job | `making` | Reload, sign out and in, or offline | by the clock | It carries on |
| Job | `failed` | Try again | `waiting` or `sent` | A new job, the same way |
| Job | `done` | Make another | `waiting` or `sent` | The old one stays in the Library |
| Job | `done` | The result is binned | none | Undo brings it back |

```mermaid
stateDiagram-v2
  direction TB
  state Account {
    [*] --> Out
    Out: Signed out
    Back: Signed out, been here before
    In: Signed in
    Out --> In: door finishes, new account
    Back --> In: door finishes
    In --> Back: sign out
  }
  state Looking {
    [*] --> Post
    Result: The result
    EndCard: That is all of them
    IdeaPage: The idea's page
    Post --> Result: See it done
    Result --> Post: See the post
    Post --> Post: next, or picked from the list
    Post --> EndCard: next after the last
    EndCard --> Post: Start again
    Post --> IdeaPage: open a tile
    IdeaPage --> Post: Back or Escape, same place
  }
  state Door {
    [*] --> Shut
    Ways: door
    Code: code
    Caught: caught
    Add: add
    Site: site
    Send: send
    Shut --> Ways: Sign in, or go while signed out
    Shut --> Site: go, website not asked
    Shut --> Add: go, chat not added
    Shut --> Send: go, tab stopped
    Ways --> Add: a chat, never added
    Ways --> Site: Google, or a chat added before
    Ways --> Code: email
    Ways --> Caught: throwaway email
    Caught --> Ways: Use another email
    Code --> Ways: Change email
    Code --> Code: wrong or old code
    Code --> Site: right code
    Add --> Ways: Use another way
    Add --> Site: added
    Add --> Send: tab stopped
    Site --> Send: tab stopped
    Ways --> Shut: closed, or nothing left to ask
    Code --> Shut: closed, or nothing left to ask
    Caught --> Shut: closed
    Add --> Shut: closed, or nothing left to ask
    Site --> Shut: closed, or go
    Send --> Shut: closed, or go
  }
  state Job {
    [*] --> None
    None --> Waiting: made here, charged
    None --> Sent: sent to a chat
    Sent --> Waiting: yes, or Make it here, charged
    Sent --> Sent: yes, but short of credits
    Sent --> None: no, or a day passes
    Waiting --> Making: its turn
    Waiting --> Stopped: Stop, credits back
    Making --> Stopped: Stop, credits back
    Making --> Done: finished
    Making --> Failed: broke, credits back
    Stopped --> Waiting: Make it for me
    Stopped --> Sent: Make it for me, in a chat
    Failed --> Waiting: Try again
    Failed --> Sent: Try again, in a chat
    Done --> Waiting: Make another
    Done --> Sent: Make another, in a chat
    Done --> None: result binned
  }
```

### Pressing twice, reloading, two tabs

- **Two quick presses count as one.** `guard()` in `js/lib.js` makes a new sheet, or buttons that have just changed, ignore a pointer for half a second. Each press it holds back starts the half second again, so three quick presses count as one too. The keyboard is never held back. Call it wherever new buttons appear under the finger.
- **A charge stays open until its result is saved.** If the page closes while the Studio or a Space on the canvas is making something, the credits come back once, with one line of news.
- **Credits you buy are kept apart from the plan's.** Changing plan never takes them away. The plan's credits are used first.
- **On a phone the tabs slide in once the sign-in sheet has gone.** `html[data-fresh]` is empty while the sheet closes and `in` after it. The front page keeps their room from the start, so nothing moves.
- **One plan is paid for once.** A pay page that is open in a second tab says so when the plan changes. With no connection nothing is taken.
- **Runs of a Space go by the clock.** With two tabs open, each step is done by one of them, so a run is charged, saved and told once.
- **Without the internet, a page that was never opened can't open.** A short message says so and you stay where you are.
- **A paid page is replaced.** Back, Forward and reload never show a form that could be paid again.

Back never leaves the site from an idea, and closes an open sheet before anything else. Next and See it done add no history.

**Pretend for now:** signing in, paying and every result. Some prices and contest details are stand-ins. Nothing is sent or spent. **Ask first:** the makers of the work found on X have not said yes yet.
