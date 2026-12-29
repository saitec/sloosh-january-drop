# From a play to a Sloosh skill

Each play names the skill that makes it and a starter prompt the user can paste. Every one of these skills quotes and asks for its own approval before it spends.

| The play is about | Hand it to | Starter prompt shape |
|---|---|---|
| A winning ad format or structure (a long-running ad, a reel that spread) | `recreate-ad` | "Recreate <the saved ad> for <product>: keep its hook and pacing, use our logo and copy." |
| More placements or angles of one ad | `ad-variants` | "Make <n> variants of <ad> for <placements> with the hook <hook>." |
| A creator-style or selfie video | `ugc-video-ad` | "Make a creator-style ad for <product> for <buyer>, opening with <hook formula>." |
| A video script or a hook formula | `script-writer` | "Write a 30 second script for <product> that opens with <formula> and ends on <offer>." |
| Testing hooks or headlines | `ad-hook-matrix` | "Test these three hooks for <product>: <hooks>." |
| Ad copy at volume in the brand's angles | `ad-copy-variations` | "Write hooks and headlines for <product> in the angles <angles>." |
| A product shot in the brand's house style | `product-imagery` | "A <framing> shot of <product> in <house style: colours, light, props>." |
| A short product clip | `product-video` | "A <length> clip of <product> that <motion> in <house style>." |
| Comparing against the brand | `comparison-ad` | "A comparison ad of <product> against <category>, with these true points: <points>." |
| A test of the plays | `creative-testing-plan` | "Plan a test of plays <n> and <m> for <product>." |

Rules for a starter prompt:

- Fill it in for the user's product, never the researched brand's.
- Borrow structure, angles, formats and pacing. Never the other brand's copy, logo, people, characters or claims.
- Name the saved item it builds on by its title, so the next skill can find it with `memory_search`.
- A saved item can feed generation only once it is approved. An admin's research saves are approved; a member's wait until an admin approves them in the Warehouse, so tell a member to ask an admin first.
