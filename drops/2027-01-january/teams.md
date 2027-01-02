# What each team does

Find your team and do your list. Your posts are in [the calendar](content-plan.md#the-calendar), so look for your team there too. If your team has another name, take the section that fits.

[The drop](README.md) · [Product plan](product-plan.md) · [Content plan](content-plan.md) · **What each team does** · [How to show it](showcase.md)

**Product** [go](#product) · **Design** [go](#design) · **Engineering** [go](#engineering) · **Workflows** [go](#workflows) · **Creators** [go](#creators) · **Social** [go](#social) · **Video** [go](#video) · **Data** [go](#data) · **Support and sales** [go](#support-and-sales) · **Legal and finance** [go](#legal-and-finance)

## Three things for everybody

1. **Take your section.** Nobody has one yet. Put your name in the shared calendar, then open a pull request that changes "Lead: nobody yet" to "Lead: taken". No names here, because this page is public.
2. **Tick things off here** when they are true for a stranger, not when they are true on your laptop.
3. **Say so early.** If a date below will not hold, tell Product by Friday 8 January.

## The dates that matter

| Date | What |
|---|---|
| Tue 5 Jan | Every section has a lead. Drop day is confirmed or moved |
| Fri 8 Jan | The free offer is decided. Everyone whose work we show has been asked |
| Sun 10 Jan | The sale ends. Prices change on the site |
| Mon 11 Jan | Early access for creators and Support. The launch film is a rough cut |
| Fri 15 Jan | Go or no-go |
| Tue 19 Jan | Drop day, proposed |

## If it breaks on drop day

1. **Product makes the call.** If new people cannot get a result for 15 minutes, Engineering switches the new home page off.
2. **Social pauses every scheduled post** and tells creators to wait.
3. **Social replies under the launch post:** "It stopped working for some of you. We're fixing it. If yours failed, your credits come back. We'll reply here when it works."
4. **Support answers everyone** who wrote in, one by one.
5. **Nothing new is posted** until a new person has made a result from start to finish.

## Product

**Lead:** nobody yet. **Your job:** decide, and keep it to one story.

- [ ] Tue 5: confirm drop day, or pick another
- [ ] Tue 5: find a lead for each section on this page
- [ ] Fri 8: decide if the first three posters are free, with Finance
- [ ] Fri 8: say which chats work on drop day. Name only those in the posts
- [ ] Add who asked for each piece and what they said to [the drop](README.md). If nobody asked, move it down
- [ ] Fri 15: run the go or no-go, and tell every team the answer the same day
- [ ] Tue 19: say go, with Social, for the email and the note to people who already use Sloosh
- [ ] Sun 24: write what we heard

**Done when:** a new person can go from the first idea to a finished result without help.

## Design

**Lead:** nobody yet. **Your job:** every screen feels like one product.

- [ ] Fri 8: open every screen in light and dark, on a real phone and a laptop. The list is at `website/index.html#map`
- [ ] Fri 8: try it on a real iPhone in Safari. We have only tested in Chrome
- [ ] Fri 8: try it with a screen reader. Nobody has yet
- [ ] Wed 13: check the real making, failed and result screens once Engineering connects them
- [ ] Wed 13: covers for X, Instagram, LinkedIn and YouTube
- [ ] Wed 13: check the picture people see when they share the link. A first one is at `website/share.jpg`
- [ ] Keep yellow for the main button and the coin

**Done when:** nobody can tell which page was made when.

**Start here:** the design system at `website/index.html#system`.

## Engineering

**Lead:** nobody yet. **Your job:** make the pretend parts real. They are in order, because each one needs the one before.

**By Sunday 10, because early access opens on Monday**

- [ ] Real accounts: chat, Google, and email with a real code. [The door](../../features/sign-up/)
- [ ] Notice by itself when somebody has added Sloosh to their chat
- [ ] Real making behind Make it for me. Waiting, making, done, stopped and failed all come from the server. [What the back end needs](../../features/mcp/docs/BACKEND.md)
- [ ] Charge once. Give credits back when it stops or fails. Somebody can really pay for a plan
- [ ] Save results so they are there tomorrow, on another device
- [ ] Copy the new home page into the original, Sloosh-Warehouse, so the next copy does not wipe it

**Mon 11**

- [ ] Early access for creators and Support
- [ ] If the free posters are not a yes, take the offer off all five places it is shown

**By Tuesday 12, because Design and Data check them on Wednesday**

- [ ] Read the person's site for products and look
- [ ] The server gives the extra credits for a work email, and turns away throwaway ones
- [ ] Search finds real work, and the header shows real credits
- [ ] Connect one-click runs in [Spaces Remix](../../features/spaces-remix/): `site/run.js`
- [ ] Send the A/B events: `window.SLOOSH_CONFIG = { send }`, with Data

**For the drop**

- [ ] Thu 14: the new home page is on the real site but hidden, with a switch that turns it on and off without a release
- [ ] Thu 14: a real link for "Book a quick call": `BOOK` in `features/sign-up/site/words.js`. Support and sales gives you the link
- [ ] Tue 19: turn it on when Product says go, before the first post

**Done when:** the ten checks in the [product plan](product-plan.md#go-or-no-go-friday-15-january) pass on the real product.

**Good to know:** the front end is plain files in [`website/`](../../website/), with every state listed in its README.

## Workflows

**Lead:** nobody yet. **Your job:** the ideas, and the steps that make each one.

- [ ] Fri 8: for the eight ideas on the first screen, write the steps that really make them
- [ ] Fri 8: make the two examples that show the wrong thing: `x-333553` and `x-626022`
- [ ] Fri 8: make the three missing examples, or take those ideas out of search too: `x-482393`, `x-565862`, `x-140325`
- [ ] Fri 8: replace the Summer Fridays picture (`#space/balm`), or get a yes
- [ ] Wed 13: take down every post, film and brand that has no yes, and put our own work in its place. Creators gives you the list
- [ ] Wed 13: run each of the eight for three very different shops. Write down what breaks
- [ ] Mon 11: count the skills again before anyone prints the number
- [ ] Agree how new ideas get on the page, who picks them, and how often

**Done when:** all eight give a result you would post, for a shop you have never seen.

**Start here:** `website/data/spaces.js` is the one list of ideas.

## Creators

**Lead:** nobody yet. **Your job:** the people whose work we show, and the people who will show ours.

- [ ] Fri 8: ask every person whose post, picture or film is on the home page or in [Spaces Remix](../../features/spaces-remix/). Keep their yes in writing
- [ ] Fri 8: ask the film course's maker and the film makers. [The list](../../features/film-course/THIRD-PARTY.md)
- [ ] Tue 12: give Workflows the list of every no and every missing answer
- [ ] Mon 11: message creators. [The words are here](content-plan.md#message-to-creators)
- [ ] Thu 14: send each creator their own link. Data makes them
- [ ] Fri 15: message every creator again. It is on, or it has moved
- [ ] Decide what a [coin](../../features/creator-coins/) buys. Until then we do not talk about coins
- [ ] [Creator earnings](../../features/creator-earnings/) stays quiet until Legal says yes

**Done when:** every piece of work on the page has a yes, a name and a link.

## Social

**Lead:** nobody yet. **Your job:** the posts, the profiles and the calendar.

- [ ] Until Sun 10: finish the challenge and the sale. Do not tease the drop
- [ ] Mon 4: get the challenge prize and rules confirmed, if they are still open
- [ ] Mon 11: bios, pictures and highlights on every profile say what Sloosh does
- [ ] Wed 13: all drop week posts written, as mock-ups, so they can be read together
- [ ] Fri 15: the email and the note to people who already use Sloosh are ready
- [ ] Mon 18: everything scheduled except the launch post
- [ ] Tue 19: post, change every bio link, answer every comment for the first three hours
- [ ] Mon 25: the weekly report
- [ ] Wed 27: the five numbers from the [content plan](content-plan.md#how-we-know-it-worked), for the seven days after the drop

**Done when:** somebody who lands on any of our profiles can say what Sloosh does.

## Video

**Lead:** nobody yet. **Your job:** the launch film, and the small cuts from it.

- [ ] Thu 7: agree the shot list. [It is here](showcase.md#the-launch-film)
- [ ] Mon 11: rough cut, from the preview
- [ ] Tue 12: film the interns with the film course, for an hour
- [ ] Sat 16: film the launch again on the real product. Nothing pretend goes in the final film
- [ ] Tue 19: film the interns with the new page, once it is live
- [ ] Mon 18: final cut in wide, square and tall, with captions, and it makes sense with the sound off
- [ ] Three Shorts from every long video

**Done when:** a stranger watches it once with no sound and can tell you what the button does.

## Data

**Lead:** nobody yet. **Your job:** make sure we can trust what we learn.

- [ ] Fri 8: write down how many visitors each home page needs and how long the test runs, before it starts
- [ ] Wed 13: check that events arrive, and that our own visits are left out
- [ ] Wed 13: make one link for each channel and creator, and give them to Social and Creators
- [ ] Tue 19 onwards: one short daily note. People who made a first thing, and where they got stuck
- [ ] Do not call a winner early

**Done when:** we can say which home page gets more people to a first result, and how sure we are.

## Support and sales

**Lead:** nobody yet. **Your job:** the people who write to us.

- [ ] Mon 11: use it yourself, as a new person, all the way to a result
- [ ] Thu 14: answers ready for the [eight questions](showcase.md#questions-people-will-ask)
- [ ] Thu 14: a list of brands who asked for something like this. Show them on drop day
- [ ] Wed 20: tell Product the three things people wrote about most

**Done when:** nobody waits for an answer on drop day.

**Start here:** the five-minute [demo](showcase.md#the-five-minute-demo).

## Legal and finance

**Lead:** nobody yet. **Your job:** a yes or a no, by the date.

- [ ] Mon 4: a yes or a no to the challenge prize and rules. Social waits for this
- [ ] Fri 8: how creators must mark a paid post
- [ ] Fri 8: can we afford the free posters, and what stops somebody taking them a hundred times?
- [ ] Mon 11: check every price on the Plans page after the sale ends
- [ ] Tue 12: may we show an X post whose author has not answered? Until you say so, the answer is no
- [ ] Tue 12: tell Support who owns a result, what we keep from a person's website, and for how long
- [ ] [Creator earnings](../../features/creator-earnings/): money, tax and refunds. This is not needed for the drop

**Done when:** nothing on the page or in the posts needs an apology later.
