# Series shape

The microdrama tools store three documents: the series settings, the series bible and one script per episode. This page names the parts you fill. The server checks each document when you write it and again when you build a stage. If it refuses a field, follow its message. The server's rules win over this page.

Tags are short lowercase ids with hyphens, such as `mira` or `night-market`. A shot names its people, its place and its props by tag, so give every recurring person, place and prop one tag and keep it.

## Settings

Set once, on `microdrama_create_series`.

| Field | What to put |
|---|---|
| language | The language of the spoken lines, such as en or hi. |
| aspectRatio | 9:16 for a phone feed, or 16:9. |
| model | The clip model id from `list_models` with mode `video_gen`. Pick one that takes the aspect ratio and reference images. |
| resolution | A resolution the chosen model lists. |
| subtitles | enabled true or false. |
| pace | drama (default) or action. |

Leave every other setting at its default unless the server asks for it.

## Bible

| Part | What to put |
|---|---|
| style | The look of the whole series: look, medium, light, lens and camera, in a few words each. |
| rules | always: up to 20 short rules every shot keeps. avoid: up to 30 things no shot shows. |
| characters | Up to 20 people. See below. |
| locations | Up to 20 places. Each has a tag, a name, a spec (what the place is for, the place, the time, the layout, the materials, the colours, the ambience, what it never shows) and its light. |
| props | Up to 20 recurring objects. Each has a tag, a name and a lock: the one fact about it that never changes. |
| narrator | Only when a voice speaks over the story: a speech model, a voice id, a brief and a source. |

### A character

- tag and name. role is one short line about who they are in the story.
- spec: build, skin, face, hair, one unique detail, one imperfection, how they move and stand still, their voice in words, and up to 8 things never to draw on them.
- wardrobe: what they wear before the story starts.
- facePhoto: the Sloosh URL of the user's photo of this person, only when the user gave one and confirmed consent. Without it, the face is drawn from the words.
- checkMarkers: up to 3 features the face check looks for.
- faceCheck: pending. Only `microdrama_face_check` changes it.
- voice: a speech model and a voice id from `list_models` with type speech, a short brief of how they sound and the source of the voice (official for a stock voice).

The sheets stage draws a reference sheet for every character, place and prop. The bible keeps each sheet's URL after `microdrama_collect`. A changed person, place or prop needs its sheet marked superseded until the sheets stage makes it again.

## Episode script

Write one script per episode with `microdrama_put_script`.

| Field | What to put |
|---|---|
| number | The episode number, from 1. |
| title | The episode title. |
| logline | One or two sentences of what happens. |
| hook | What grabs the viewer in the first seconds. |
| turn | The twist in the middle. Optional. |
| cliffhanger | The open question that makes the viewer want the next episode. |
| shots | One row per shot, in order. Up to 120. |
| music | Optional cues: a time, an intensity from 0 to 5 and a note. |

### A shot

- scene: the scene number. Shots in a row with the same scene and place play as one scene.
- seconds: the shot length, up to 15.
- camera: move, framing and placement. Move is one of still, slow push in, pull back, follow, handheld, orbit, crane or insert. Framing runs from extreme close up to extreme wide.
- location: the place tag. cast: up to 4 person tags who are on screen. props: up to 4 prop tags.
- action: what we see, in plain present-tense sentences. Do not describe how a person looks: the sheets carry that. Say what changes, such as a torn sleeve.
- speaker and line: who speaks and the words, up to 300 characters. A line heard but not seen is dialogue voiceover.
- delivery: an emotion and an intensity from 1 to 5.
- state: how things stand at the end of the shot, such as who holds the letter.

## Length

An episode of about one minute is 6 to 12 shots. Keep each spoken line short enough to say in its shot with a breath after it. The build refuses a script it cannot make and names each blocking issue. It also warns about craft problems. Fix every blocker. Tell the user about the warnings in plain words.

## What the user approves

| Stage | What the user sees | Hash for `microdrama_approve` |
|---|---|---|
| sheets | Every reference sheet of the series | sheetsHash, from `microdrama_get_series` |
| script | The episode's scenes, shots and lines | scriptHash, from `microdrama_get_episode` |
| storyboard | One still and one voice line per shot | storyboardHash, from `microdrama_get_episode` |
| clips | One clip per shot or scene | clipsHash, from `microdrama_get_episode` |
| final | The cut, watched end to end | finalHash, from `microdrama_get_episode` |

A change to a still, a line or a clip voids its approval. A new script voids the episode's approvals, except a change to the music alone.
