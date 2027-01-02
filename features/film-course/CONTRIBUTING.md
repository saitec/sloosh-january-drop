# Changing the course

You don't need to be a developer for most of this.

## Change some words in the browser

1. Open the file on github.com. Most words are in [`site/data/start.js`](site/data/start.js) or [`site/data/lessons.json`](site/data/lessons.json).
2. Press the pencil.
3. Change only what is between the quote marks. Use ’ for an apostrophe, because ' ends the sentence for the computer.
4. Press **Commit changes**, pick **Create a new branch**, and open the pull request.
5. Wait for the green tick. A red cross has one plain sentence inside that says what is wrong.
6. Merge. The site updates itself.

## The proper way

```bash
git switch -c my-change
```

```bash
node tools/serve.mjs
```

Look at your change at a laptop size and a phone size, dark and light. Then run `node tools/check.mjs` and open a pull request.

## Common jobs

**Add a choice to a question.** In `ASK`, copy a line. It has the words that get typed, the short name people see, the picture, and its shape (`W` for wide, `T` for tall). Put the picture in `site/media/pick/` as `name-s.webp`, 480 wide. A choice for "who" also needs the big one, `name.webp`, 1280 wide, and a line in `FOCUS` that says where the face is. Read the whole sentence out loud with your choice in it.

**Fix a caption that is early or late.** In a lesson, `at` is a list of seconds and names. Step through the film with the arrow buttons to find the right second.

**Change a film.** Each lesson has four files in `site/media/`: `l07.mp4` (the film), `l07-loop.mp4` (a few quiet seconds for the wall), `l07.webp` and `l07-s.webp` (the big and small picture), and `l07-strip.webp` (the row of frames). Change them together. Then change `len`, `cuts` and `at` in the lesson.

**Add a film word.** In `WORDS`: its group, the word, what it means in one short sentence, how to find it in a prompt, and a lesson that shows it. Watch that lesson first and make sure it really does.

**Take the pictures again.** `node tools/shots.mjs`. It needs Playwright and FFmpeg. Look at every one.

## Reviewing

- Would someone who has never made a film understand it?
- Is it true? Watch the film the words are about.
- Does anything cover a film or a word?
- Is there one main button, and does it say what happens?
- Try it on a phone.

## You see this, do that

| You see | Do this |
|---|---|
| "Lesson 7 is missing media/l07.mp4" | Add the file, or check its name |
| "The page broke" | Usually a missing quote mark or comma in the last file you changed |
| "#words is 40 pixels too wide" | Something can't get narrow. Look for a fixed width in `course.css` |
| "has an em dash in it" | Use a comma or a full stop |
| "it loads 1400 KB" | A picture on the front page is too heavy |
| The check is green but the site is old | Refresh twice. If it is still old, look at the Actions tab |
| The live address says 404 | Settings, Pages, Deploy from a branch: `gh-pages`, `/ (root)` |
