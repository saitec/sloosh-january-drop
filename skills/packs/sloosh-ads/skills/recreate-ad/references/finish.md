# Recreate an ad: the finish

The result is ONE finished video with the beats in the recipe's order. Never hand over loose clips as the result.

Before you write any canvas node, read the `canvas` and `patterns` guides with `get_guide`, then call `list_node_kinds` with the kinds below and use the ports and fields it returns. The names here were right when this file was written. If `list_node_kinds` differs, follow it.

## Direct finish

1. Make one clip per shot in the recipe's `shots` (the beats when it has none) with `generate`. Each clip starts from its beat's approved still and is at least as long as its shot. Never make one clip that covers several shots.
2. Get each clip's current URL with `get_asset` (kind generated). Do not use a URL from a card message.
3. Join the clips in one of two ways.

### When you can run code that reaches the clip URLs

Claude Code, or a sandbox that has ffmpeg and network access. Download the clips in beat order, then join them on that machine:

- Trim each clip to its shot's exact length (end minus start in the recipe). The joined video's cuts then land on the recipe's cut times.
- Scale and pad every clip to the same size and frame rate first, so the join does not fail on mixed sizes.
- Use each shot's `transitionIn` from the recipe: a hard cut for cut, jump_cut and match_cut; a short crossfade (0.2 to 0.4 seconds) for dissolve and fade; a hard cut when the recipe has no shots.
- Keep the clips' own sound, or lay the user's soundtrack or voiceover under the joined video when they give one.

An example for three clips with hard cuts, already the same size:

```sh
ffmpeg -i beat1.mp4 -i beat2.mp4 -i beat3.mp4 \
  -filter_complex "[0:v]trim=0:3,setpts=PTS-STARTPTS[v0];[1:v]trim=0:4,setpts=PTS-STARTPTS[v1];[2:v]trim=0:3,setpts=PTS-STARTPTS[v2];[v0][v1][v2]concat=n=3:v=1:a=0[v]" \
  -map "[v]" -c:v libx264 -pix_fmt yuv420p -movflags +faststart ad.mp4
```

Add the audio streams to the concat (`a=1`) when every clip has sound, or map a soundtrack with `-i track.mp3 -map 3:a -shortest`. Follow the recipe's `audio`: music where its sections say, and each sound effect at its time.

### Check the cuts

Where you can run code, find the joined video's cuts and compare them with the recipe's `cuts`:

```sh
ffmpeg -hide_banner -i ad.mp4 -vf "select='gt(scene,0.12)',showinfo" -an -f null - 2>&1 | grep -o "pts_time:[0-9.]*"
```

Every recipe cut needs a cut within 0.2 seconds, and the shot count must match. A jump cut inside one take can score low: for a missing one, look at the frames on either side of the recipe's time before you redo the shot. Where you cannot run code, compare the clip lengths you joined with the recipe's shot lengths instead.

Then, in Claude Code, upload the joined file to Sloosh by the server's upload instruction for a local file, so it lands in the user's workspace. In a sandbox that cannot upload, give the user the file to download and tell them it is not in Sloosh.

### When you cannot run code

ChatGPT, or the Claude app without code execution. Build a small join canvas. Its nodes cost nothing, but it still needs `validate_canvas`, `quote_draft`, the user's approval and `run_draft`.

- One `video-input` node per clip, its `url` set to the clip's URL.
- A `video-concat` node. Connect each clip's `video` output to the next free appendable slot of its `videos` input (`videos__0`, `videos__1`, ...) in shot order. One node takes 2 to 10 clips. Set `transition` to `cut`, or to `crossfade` with a short `transition_duration`, and `aspect_ratio` to the ad's ratio.
- More than 10 shots: split them, in order, into runs of up to 10 shots, each into its own `video-concat`. Then wire each run's `video` output, in order, into one last `video-concat` with `transition` `cut` (a run of one shot wires its clip straight into the last one). That joins up to 100 shots. Count the shots before you quote the clips: never make clips the join cannot take.
- Only when the user gives a soundtrack: an `audio-input` node with its `url`, and a `merge-audio-video` node with the concat's `video` into `video` and the track into `audio`. Its default `mode` replaces the clips' sound; use `mix` to keep it under the track.

## Reusable canvas

A canvas the user can run again with another product. Per beat:

- An `image-input` node for the beat's keyframe and one shared `image-input` node for the product photo, each with its `url`.
- A `prompt` node with the beat's still prompt from `references/prompts.md`, and an `image-gen` node: the prompt into `prompt`, the product photo into `reference_images__0`, the keyframe into `reference_images__1`, and the ad's ratio in `aspect_ratio`.
- A `prompt` node with the beat's clip prompt, and a `video-gen` node: the still's `image` into `first_frame`, the prompt into `prompt`, the beat length in `duration_seconds` and the ratio in `aspect_ratio`. Pick its `model` from `list_models` with mode `video_gen`, one that takes a start frame.

Then all the `video-gen` outputs go into one `video-concat` in beat order, and `merge-audio-video` with an `audio-input` only when there is a soundtrack.

Limits of a test run:

- A draft run may dispatch at most 8 paid node runs. Each beat costs two (the still and the clip), so a test canvas holds at most four beats. For a longer recipe, build the first four beats or use the direct finish.
- No fan-out: write each beat as its own nodes. Do not use an iterator.

Steps: `create_draft`, then `apply_canvas_operations` with the nodes and edges, then `validate_canvas` until it has no errors. Call `quote_draft`, tell the user the credits and wait for approval. Call `run_draft` with the quote, a stable idempotency key and confirmed true only after the user approves. Check it with `get_draft_run` about every 15 seconds and look at the result with `view_draft_output`. Offer to publish it as a Space only when the user asks.
