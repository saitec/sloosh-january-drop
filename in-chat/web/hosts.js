// What each chat app hands the card. Claude's values are from its published design tokens; ChatGPT's are close, not official.
const v = (bg, soft, ink, mute, line, ok, warn, bad, font) => ({
  "--color-background-primary": bg, "--color-background-secondary": soft, "--color-text-primary": ink, "--color-text-secondary": mute, "--color-border-tertiary": line,
  "--color-background-success": ok[0], "--color-text-success": ok[1], "--color-background-warning": warn[0], "--color-text-warning": warn[1], "--color-background-danger": bad[0], "--color-text-danger": bad[1], "--font-sans": font,
});
const sys = '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
export const HOSTS = {
  claude: { name: "Claude",
    light: { page: "#FAF9F5", ...v("#FFFFFF", "#F5F4ED", "#141413", "#3D3D3A", "rgba(31,30,29,.15)", ["#E9F1DC", "#265B19"], ["#F6EEDF", "#5A4815"], ["#F7ECEC", "#7F2C28"], `"Anthropic Sans", ${sys}`) },
    dark: { page: "#262624", ...v("#30302E", "#262624", "#FAF9F5", "#C2C0B6", "rgba(222,220,209,.15)", ["#1B4614", "#7AB948"], ["#483A0F", "#D1A041"], ["#602A28", "#EE8884"], `"Anthropic Sans", ${sys}`) } },
  chatgpt: { name: "ChatGPT",
    light: { page: "#FFFFFF", ...v("#FFFFFF", "#F4F4F4", "#0D0D0D", "#5D5D5D", "rgba(13,13,13,.12)", ["#E3F5E9", "#0B6B34"], ["#FFF1DC", "#8A4B00"], ["#FDE8E8", "#A61B1B"], sys) },
    dark: { page: "#212121", ...v("#2A2A2A", "#353535", "#FFFFFF", "#C4C4C4", "rgba(255,255,255,.13)", ["#12381F", "#6FD394"], ["#43300F", "#F0B45A"], ["#4A1F1F", "#FF9C9C"], sys) } },
  older: { name: "App that can't ask", light: null, dark: null },
  terminal: { name: "Terminal", light: { page: "#0F0F0E" }, dark: { page: "#0F0F0E" } },
};
HOSTS.older.light = HOSTS.claude.light; HOSTS.older.dark = HOSTS.claude.dark;
export const styleOf = (host, mode) => Object.entries(HOSTS[host][mode]).map(([k, x]) => k === "page" ? `--page:${x}` : `${k}:${x}`).join(";");
