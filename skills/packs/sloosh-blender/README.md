# Sloosh for Blender

![Plan the shot. Then make it real.](assets/banner.png)

Plan a shot in your own Blender with Claude, then turn the previz into a finished video with Sloosh. Claude blocks the scene at real scale, sets the camera move, checks the frames and renders a short grey previz clip. Sloosh then makes the finished video from it, following the same camera path, framing and layout. You approve the price before anything is generated.

This pack needs the core `sloosh` plugin, which connects Claude to your Sloosh workspace.

## What runs on your computer

The pack bundles the Sloosh Blender server. It starts its own Blender in the background for each session and never attaches to a Blender window you have open. It runs the Python Claude writes inside that Blender, with your user's permissions, like any Blender script. Scripts inside .blend files it opens are not run. Scenes and renders stay in `~/Sloosh/previz`. It uploads only renders from its own output folder, only to Sloosh, and holds no Sloosh sign-in of its own.

## Requirements

- Blender 4.2 or later, from blender.org. You don't need to open it.
- Node.js 20 or later, which runs the bundled server.
- Claude Code. The pack's Blender server runs only there: Codex installs the skill but not the bundled server, and the Claude app on the web and phone cannot start a local server. In Claude Desktop, use the [Sloosh for Blender extension](https://shop-os.github.io/sloosh-blender-mcp/sloosh-blender.mcpb) instead.

## Install in Claude Code

```
/plugin marketplace add Shop-OS/sloosh-plugin
/plugin install sloosh@sloosh
/plugin install sloosh-blender@sloosh
```

Then run /mcp, select sloosh and sign in to Sloosh. Claude Code asks for the Blender path. Leave it empty to find Blender in its usual place. To change it later, open /plugin, choose sloosh-blender under Installed, then Configure.

## Example prompts

- "Block a 6 second low-angle dolly-in on a sneaker on a plinth, then make it a real ad."
- "Orbit 90 degrees around a perfume bottle on a mirror, 5 seconds, vertical for Reels."
- "A drone flyover of a small city block at sunset. Show me the previz before you generate."
