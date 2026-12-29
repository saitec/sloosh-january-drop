# Making a change

## The usual way

1. Get the newest version.

   ```bash
   git switch main && git pull
   ```

2. Start a branch named after what you are doing.

   ```bash
   git switch -c sign-up-real-codes
   ```

3. See your piece while you work.

   ```bash
   node start.mjs
   ```

4. Change it. Stay inside one folder in `features/` if you can. Its README says which file does what.
5. If the owner, the stage or the list of what is left changed, change `pieces.json` too, and run this:

   ```bash
   node tools/map.mjs
   ```

6. Open a pull request. Say what a person can do now that they could not do before, and add a picture.
7. A robot checks that every link and folder is where the guides say. If you touched the film course, it uses that like a visitor too. A red cross has one plain sentence inside.
8. Somebody else looks at it, then you merge.

## Only changing words?

Open the file on github.com, press the pencil, and pick **Create a new branch** when you save.

## Common jobs

| I want to | Do this |
|---|---|
| Take a piece | Put your name in `owner` in `pieces.json` |
| Mark something done | Take it out of `left` in `pieces.json` |
| Add a new feature | Make `features/its-name/` with a README, then add it to `pieces.json` |
| Plan the next drop | Copy `drops/TEMPLATE.md`. [How drops work](drops/README.md) |
| Try a wild idea | Put it in `lab/` |
| Undo something | Open its pull request and press **Revert** |

## A good feature README

- What it is, in two sentences
- How to see it
- Which file does what
- What is not real yet
- Whose work is in it

## You see this, do that

| You see | Do this |
|---|---|
| "features/README.md is out of date" | Run `node tools/map.mjs` and save what it changes |
| "is not in pieces.json" | Add your new folder to `pieces.json` |
| "links to ..., and that is not there" | A file moved. Fix the link |
| "is at the top" | Put the folder in `features`, `drops` or `lab` |
| A link to an old folder, such as `/sign-up` | It is in `/features/sign-up` now |

## Your branch is older than 29 December 2026?

Every folder moved that day, so GitHub will say your branch has conflicts. Switch to it and run these two. It moves your files to the new places for you.

```bash
git fetch origin main
```

```bash
git show origin/main:tools/catch-up.sh | sh
```

If it asks you to fix something, both of you changed the same lines. Then push, and see that your new pictures and links still work.
