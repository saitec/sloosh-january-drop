# The film course

For someone who has never made an AI film. They answer five questions, move a camera, and leave with their first shot written and ready to make. Then there are 24 short films, each one taken apart so they can see how it works.

**Live: https://saitec.github.io/sloosh-january-drop/film-course/**

![Direct it. Never made an AI film? Start here.](pictures/home-laptop.webp)

## Try it in two minutes

1. Open the address above and press **Make your first shot**.
2. Pick a look, a person, a place, something they do, and a light. The sentence writes itself on the left.
3. Now you are the camera. Try **Move closer**, then **Look up**. The picture really moves.
4. Press **Make this shot**. Add Sloosh to Claude or another agent once, then send the shot. You see the price before anything is made.
5. Press **Add all three to your film**. You now have a wide shot, a medium shot and a close-up of the same scene.

![Writing a first shot, from the first question to the camera](pictures/first-shot.gif)

The whole thing in 35 seconds: [the tour](pictures/tour.mp4).

## What is in it

| Page | What it is for |
|---|---|
| `#lessons` | The front page. A film plays next to the words that made it, then the wall of 24 |
| `#start` | The first shot: five questions, then the camera. `#start-2` to `#start-6` are the steps |
| `#lesson-1` to `#lesson-24` | One film each. Play it, step through it a frame at a time, jump to a named moment, compare a weak prompt with a strong one, then fill in your own |
| `#words` | Film words in plain English. Press one with an eye and a camera shows you |
| `#prompts` | All the prompts, with gaps to fill in |
| `#fix` | "The feet slide across the floor." Find what went wrong and what to type instead |
| `#film` | Your own list of shots, with their order and how long they run |
| `#shelf` | Good sites and tools to keep |
| `#credits` | Who made what |

![A film next to the words that made it](pictures/words-and-film-laptop.webp)

Changing page is like changing channel on an old TV: the picture tears, then the next one is there.

![Opening a lesson and going back](pictures/open-a-lesson.gif)

![A lesson](pictures/lesson-laptop.webp)

![Film words, with a camera to try them on](pictures/words-laptop.webp)

It was made for phones too.

| First shot | Camera | Lesson | Your film |
|---|---|---|---|
| ![First question](pictures/start-phone.webp) | ![Being the camera](pictures/camera-phone.webp) | ![A lesson on a phone](pictures/lesson-phone.webp) | ![Three shots on a phone](pictures/film-phone.webp) |

## Run it on your computer

You need [Node](https://nodejs.org) 22 or newer. There is nothing to install and nothing to build.

```bash
node tools/serve.mjs
```

Open http://localhost:4710. Change a file, refresh, and you see it.

## Where things are

```
site/              everything the public gets, exactly as it is
  index.html       the frame around every page: header, footer, search
  data/            the words. Start here for most changes
    start.js       the five questions, the camera moves, the film words
    lessons.json   the 24 lessons, one on each line
    originals.json the makers' own prompts, word for word
    agents.js      Claude, ChatGPT and the others, and how Sloosh is added to each
  js/              one file for each page, and tv.js for the change between them
  site.css         the Sloosh look, shared with the rest of the design system
  course.css       what only the course needs
  kit/ ui/ people/ parts copied from the Sloosh design system
  media/           films, pictures, and the small versions of both
tools/
  serve.mjs        a small server for looking at the site
  check.mjs        uses the site like a visitor and says what broke
  shots.mjs        takes every picture on this page again
pictures/          the pictures, GIFs and film on this page
```

## I want to change...

| This | Go to |
|---|---|
| A question, a choice, or what a choice types | `ASK` in `site/data/start.js` |
| A camera move | `MOVE` in `site/data/start.js` |
| A film word or what it means | `WORDS` in `site/data/start.js` |
| The words beside the first film | `READ` in `site/data/start.js` |
| Anything in a lesson | Its line in `site/data/lessons.json` |
| Which lessons are under "Start here" | `FIRST` in `site/js/data.js` |
| The big words on the front page | `site/js/home.js`, and the same words in `site/index.html` |
| The places on the shelf | `SHELF` in `site/js/data.js` |
| An agent, or its link | `site/data/agents.js` |

[CONTRIBUTING.md](CONTRIBUTING.md) walks through each of these. You can do most of them in the browser, on github.com, without installing anything.

## How it goes live

1. You change something and open a pull request.
2. A robot opens the site in a real browser and uses it: writes a first shot, plays a lesson, searches, tries a small phone.
3. If something broke, it says so in one sentence and the change waits.
4. You merge. The site updates itself, and the robot opens the live address to make sure it answers.

The check only watches this folder. The live address holds two things: the new Sloosh site at the top, and the course in `film-course/`. `tools/live.sh` at the top of the repo puts both there together.

If the address says 404, someone who owns the repository has to switch it on once: **Settings**, **Pages**, **Deploy from a branch**, then `gh-pages` and `/ (root)`.

### Undo

Open the pull request that caused it and press **Revert**. Merge the new pull request it makes. The old version is back as soon as the checks pass.

## What the checks protect

- All 24 lessons have their film, small film, picture and strip.
- A new person can write a first shot, copy it, send it to an agent and add three shots to their film, and it is all still there after a refresh.
- Films play, jump to a moment and step by one frame. Back goes back.
- Search finds things, and says something useful when it can't.
- Nothing scrolls sideways at 360 or 900 pixels wide.
- With "less motion" switched on, nothing plays by itself.
- The front page stays light. It loads about 320 KB before you scroll.
- No missing files, no page errors, no em dashes.

Run them yourself:

```bash
npm install --no-save playwright && npx playwright install chromium
```

```bash
node tools/check.mjs
```

They also take a live address: `node tools/check.mjs https://saitec.github.io/sloosh-january-drop/film-course/`

## Good to know

- **What people type stays with them.** Their answers, their film and which lessons they finished are saved in their own browser. There are no accounts and nothing is sent anywhere until they press the button that opens their agent.
- **Clearing the browser clears their film.** "Copy the whole film" is the way to keep it.
- **The course doesn't make films itself.** It hands the shot to an agent with Sloosh added. Making a film costs credits, and the message it sends asks for the price first.
- **The five questions write two kinds of light**, one for outside and one for inside, so nobody ends up with a sunset inside a night train. A black-and-white look drops the colours from the sentence.
- **Films start small.** The wall uses short, light versions. The full film loads when someone opens the lesson.

## Look

It uses the Sloosh design system: flat yellow, ink and paper, very big words, and one black clay animal at a time. An open eye means on, a closed eye means off. Nothing sits on top of a film. Every button has a picture and a verb.

## Once a month

- Press each link on the shelf. Sites move.
- Try the **Add Sloosh** button for each agent. Their settings pages change often.
- Check the model names in the lessons are still the ones to use.
- Look at the actions in `.github/workflows/film-course.yml`, at the top of the repo, for new versions.

## Not perfect yet

- **We still have to ask the makers.** The course is by [@unicodef1wn](https://x.com/unicodef1wn) and the films are by people in the Higgsfield community. See [THIRD-PARTY.md](THIRD-PARTY.md).
- The camera page shows a stand-in picture, not the person's own idea.
- It has been tested in Chromium. Safari, Firefox and real phones still need a look.
- The films are big. A slow phone will wait for the longest ones.
- It is in English only.
