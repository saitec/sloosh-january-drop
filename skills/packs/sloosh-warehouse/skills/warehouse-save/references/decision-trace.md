# Decision trace

One document for each session. Someone who was not there should be able to follow the path, disagree with a step, and run it again from that step.

## Where it goes

- Folder: Decision traces. If it does not exist, create it with `memory_create_folder` and usage search, so traces never crowd the brief. If the server refuses the usage, create it without and tell the user an admin can set it to search only.
- Title: `YYYY-MM-DD what was decided`, such as `2026-03-14 spring launch hero`.
- Kind doc. Tags: `decision-trace`, `week:YYYY-Www`, and one for the kind of work, such as `kind:ads`.
- Description: one line that says what was decided, not what the document is.
- Put a short session key in the body, such as `trace-spring-hero-0314`. Search for the key before you create, so one session never makes two traces. Later work in the same session updates the same trace with `memory_save_doc_version`.

## The document

```
# Spring launch hero: chose the stone ledge

**Asked for:** one hero for the spring launch, 4:5 and 16:9.
**Ended with:** take 3, approved by the user. 12 credits.
**Session key:** trace-spring-hero-0314. **Memory snapshot:** msnap_…
**We believed:** showing the size next to a hand would answer the top question in reviews.

## What we read
- Brand kit, v4: palette and the matte cap rule. Decided the grade.
- Review quotes, v2: "smaller than I thought". Decided the scale cue.

## Choices
1. **Setting.** Stone ledge / kitchen shelf / plain colour.
   Chose the ledge. User: "kitchen looks like everyone else".
2. **Scale cue.** Hand / apple / none.
   Chose the apple. The hand broke the no hands rule.
3. **Model.** The model name, ratio, resolution. Chosen because it held the label.

## Takes
| Take | Verdict | Why |
|---|---|---|
| 1 | Dropped | Cap rendered glossy |
| 2 | Dropped | Shadow fell the wrong way |
| 3 | Kept | Label right, one light, size clear |

## Exact prompt of the kept take
(The full prompt, settings, and the ids of the inputs and output.)

## Changed in the Warehouse
- New rule: Keep the cap matte. v1
- Updated: Price list, v3 to v4

## Not done
- 16:9 is not made. The user will decide on Monday.

## Run it again
Start at choice 2 with the approved ledge plate. Reuse take 3 as the reference.
```

## Rules for writing it

- Write down the choice that was wrong first. It is the most useful line.
- Credits come from the quote or the settled run. If you did not see a number, write "not recorded".
- "We believed" is the thesis the weekly review reads. If there was none, write "No clear bet". Do not invent one.
- Never include a temporary file link. Use asset ids.
- Keep it under 600 words before the prompt. For research or planning sessions, drop the Takes and Prompt sections.
