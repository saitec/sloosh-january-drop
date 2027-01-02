/* Made-up people, talking people, and whole edits. */
export default {
  'ai-influencer': [
    ['p', 'Make up a person once. Use the same face forever.'],
    ['s', ['Open [Influencer](#influencer).', 'Start from someone, or from nothing.', 'Add a face photo if you have one, up to 10 MB.', 'Pick a voice.', 'Choose one of each: age, hair, build, style.', 'Press **Bring to life**. The price is on the button.']],
    ['p', 'You get one wide sheet: full body on the left, face up close on the right.'],
    ['h', 'Starting from a photo'],
    ['l', [['Keep this photo exact, on', 'The sheet copies the person as they are.'], ['Keep this photo exact, off', 'It keeps the face. You choose the rest.'], ['A style photo', 'It copies the clothes, never the face.']]],
    ['h', 'Can’t decide'], ['p', 'Press the dice. **Reset** puts it all back.'],
    ['h', 'Put them to work'],
    ['l', [['Shadow Clone', 'They copy the moves in any video you add.'], ['Avatar', 'They [say your script](#docs/ai-avatar).'], ['Studio', 'They go in as a picture you can tag.']]],
    ['h', 'What it costs'], ['p', 'Making and updating cost credits. Saving, renaming and deleting don’t.']],
  'ai-avatar': [
    ['p', 'A face, a voice and a script in. Someone talking out.'],
    ['s', ['Pick a character, or add a face photo.', 'Pick a voice, or upload up to two minutes of sound.', 'Write the script. `[laughs]` and friends work here.', 'Make a few takes and keep the best.', 'Choose a background and shape.', 'Press **Generate video**.']],
    ['h', 'Lite or Pro'],
    ['t', ['', 'Lite', 'Pro'], [['Good for', 'Talking to camera', 'A directed scene'], ['Length', 'Up to 2 minutes', '4 to 30 seconds'], ['Size', '1080p or 2K', '480p, 720p or 1080p'], ['Directions', 'Up to 500 characters', 'Up to 15,000']]],
    ['h', 'Too long for Pro?'], ['p', 'Trim the script to 30 seconds, or switch to Lite.'],
    ['h', 'Whose face'], ['p', 'Yours, or someone who said yes. Never a child. Never someone famous.'],
    ['go', 'mic', 'Make someone talk', '#avatar']],
  calypso: [
    ['p', 'Take an edit you love. Put your people in it. The cuts, the timing and the music stay.'],
    ['s', ['Open [Calypso](#calypso).', 'Pick an edit, or add your own, up to 60 seconds.', 'Add one to ten people. Sharp, facing forward, alone in the photo.', 'Say what should change, or leave it empty.', 'Press **Connect to Claude** and send the message it gives you.']],
    ['h', 'What happens next'],
    ['p', 'Claude watches the edit frame by frame, plans each shot, and films one test first. Then it cuts the rest to the same beat, checks it, and saves it to your library.'],
    ['h', 'What it costs'], ['p', 'Claude tells you the total before it films anything, with room for one retry. Your daily limit still counts.'],
    ['h', 'The first time'], ['p', 'Claude needs to know Sloosh. [Connect it once](#docs/mcp) and say yes to every permission.'],
    ['h', 'Be fair'], ['p', 'Use edits and faces you own or were given. Never a child or someone famous.']]
};
