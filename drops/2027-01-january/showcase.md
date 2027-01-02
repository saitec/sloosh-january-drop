# How to show it

The demo, the launch film, the pictures and the answers. Use these so everyone tells the same story.

[The drop](README.md) · [Product plan](product-plan.md) · [Content plan](content-plan.md) · [What each team does](teams.md) · **How to show it**

## Say it in ten seconds

> You see an idea you like. You press one button. It comes back made for you.

## The five-minute demo

Open [the preview](https://saitec.github.io/sloosh-january-drop/?v=a) in a fresh private window. From this repo, run `node start.mjs` and open `website/index.html?v=a`. Keep the `?v=a`, or you may get Explore, and these steps do not fit it.

| | Do this | Say this |
|---|---|---|
| 1 | Let the first idea play | "Somebody posted this. It's good. You probably can't make it." |
| 2 | Press **See it done** | "Here it is for a shop." |
| 3 | Press the arrow twice | "There's always another one." |
| 4 | Scroll to the feed | "Or look around." |
| 5 | Scroll back up and press **Make it for me** | "This is the whole product." |
| 6 | Press **Continue with Google** | "Or use the chat you already have." |
| 7 | Press **Do it later** | "We'd look at your products here." |
| 8 | Watch it make, then press **Open it** | "It's in your Library. Download it, or change it." |

To show the chat way, press **Continue with Claude**, then **I've added it**. Claude opens in a new tab, so go back to the Sloosh tab to see the result.

Say this too: **"Signing in and making are pretend in this version."** People trust you more when you tell them first.

To show somebody with work already in their Library, open `website/index.html#library?as=creator`.

## The launch film

About 30 seconds. It has to work with the sound off.

| Seconds | Picture | Words on screen |
|---|---|---|
| 0 to 4 | A thumb scrolling, stopping, saving a post | You saved it. You never made it. |
| 4 to 8 | The Sloosh home page, one idea playing | Great ideas |
| 8 to 11 | The button. The coin spins. Press | done for you. |
| 11 to 18 | Making it, then the result opens | |
| 18 to 26 | The same idea for three very different shops | Yours. And yours. And yours. |
| 26 to 30 | The logo | sloosh.ai |

Film the real product. If a wait is cut, say "sped up" on screen. Half of new visitors see Explore, so fill the screen with one idea and the yellow button, not the page around it. Then the film matches both pages.

## Pictures

All of these come from this repo. Take them again when a screen changes.

| Picture | Good for |
|---|---|
| [The whole thing, 17 seconds](pictures/great-ideas.mp4) | Anywhere that takes a film |
| [One idea at a time](pictures/home-light.webp), [in the dark](pictures/home-dark.webp) | The main picture |
| [The same idea, made for a shop](pictures/home-done.webp) | Next to the one above |
| [The feed](pictures/home-feed.webp) | "Or look around" |
| [Explore](pictures/home-explore.webp), [in the dark](pictures/explore-dark.webp) | The other home page |
| [One idea on its own page](pictures/idea.webp) | Showing where an idea came from |
| [The door](pictures/door.webp), [where do you sell](pictures/where.webp), [making it](pictures/making.webp), [done](pictures/done.webp), [the result](pictures/result.webp) | Step by step |
| [The Library](pictures/library.webp), [Plans](pictures/plans.webp) | Support answers |

On a phone:

| Home | Dark | The door | Explore | The feed |
|---|---|---|---|---|
| ![Home on a phone](pictures/phone-home.webp) | ![Home in the dark](pictures/phone-home-dark.webp) | ![The door on a phone](pictures/phone-door.webp) | ![Explore on a phone](pictures/phone-explore.webp) | ![The feed on a phone](pictures/phone-feed.webp) |

Take them all again with `node tools/pictures.mjs`.

## Questions people will ask

Support and Sales: fill in the ones marked *to confirm* by Thursday 14 January.

1. **What does the button do?** It takes the idea you are looking at and makes your version, with your products.
2. **Do I need Claude?** No. Use the chat you already have, or make it on Sloosh. *To confirm: which chats work on drop day.*
3. **What does it cost?** You see the price before anything is made. If you are signed in, it is on the button. If not, it is on the sign-in sheet. *To confirm: the free posters.*
4. **Can I change the result?** Yes. Press Change it and say what you want.
5. **Who owns it?** *To confirm with Legal.*
6. **Did the person who posted the idea agree?** Some ideas came from a post on X. We show the whole post, with their name and a link. *We only say "yes" once each of them has agreed.*
7. **What do you do with my website?** We look at it for your products and your look. *To confirm: what is kept, and for how long.*
8. **It went wrong. Did I lose my credits?** No. They come back when something stops or fails. *To confirm on the real product.*

## Before anybody films or posts

- [ ] It is the real product, or the post says it is a preview
- [ ] No real customer names, emails or numbers on screen
- [ ] No `?as=`, `?v=` or `localhost` in the address bar
- [ ] The other person's post is shown whole, with their name
- [ ] It makes sense with the sound off
- [ ] Somebody who has not seen it before understood it
