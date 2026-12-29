"""Films the prototype for the README: one short clip per idea, plus stills. Start the site first: npm start
   CHROME=/path/to/chrome uvx --with playwright python tools/film.py OUT [clip ...]"""
import base64, os, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright
OUT = sys.argv[1]; ONLY = sys.argv[2:]; U = "http://localhost:4720/#"; W, H = 1280, 800
CURSOR = """() => { if (document.getElementById('cur')) return; const c = Object.assign(document.createElement('div'), { id: 'cur' });
c.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M4 2l15 11-7 1-4 7z" fill="#000" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
Object.assign(c.style, { position: 'fixed', left: 0, top: 0, zIndex: 99999, pointerEvents: 'none', transform: 'translate(640px,700px)' }); document.body.append(c);
addEventListener('pointermove', (e) => (c.style.transform = `translate(${e.clientX - 4}px,${e.clientY - 2}px)`), true); }"""

class Film:
    def __init__(s, b, name):
        s.name = name; s.c = b.new_context(viewport={"width": W, "height": H}, device_scale_factor=2); s.g = s.c.new_page(); s.x, s.y = 640, 700; s.frames = []
    def go(s, to, ms=900): s.g.goto(U + to); s.g.wait_for_timeout(ms); s.g.evaluate(CURSOR); s.g.mouse.move(s.x, s.y)
    def roll(s):
        s.cdp = s.c.new_cdp_session(s.g)
        def on(e): s.frames.append((e["metadata"]["timestamp"], base64.b64decode(e["data"]))); s.cdp.send("Page.screencastFrameAck", {"sessionId": e["sessionId"]})
        s.cdp.on("Page.screencastFrame", on); s.cdp.send("Page.startScreencast", {"format": "jpeg", "quality": 92, "maxWidth": W * 2, "maxHeight": H * 2, "everyNthFrame": 1}); s.hold(500)
    def hold(s, ms): s.g.wait_for_timeout(ms)
    def to(s, q, dx=.5, dy=.5, ms=450):
        b = (s.g.locator(q).first if isinstance(q, str) else q).bounding_box(); s.move(b["x"] + b["width"] * dx, b["y"] + b["height"] * dy, ms)
    def move(s, x, y, ms=450):
        n = max(6, ms // 16); a, b = s.x, s.y
        for i in range(1, n + 1): t = i / n; e = 1 - (1 - t) ** 3; s.g.mouse.move(a + (x - a) * e, b + (y - b) * e); s.g.wait_for_timeout(12)
        s.x, s.y = x, y
    def press(s, q, after=700, **k): s.to(q, **k); s.g.mouse.down(); s.hold(70); s.g.mouse.up(); s.hold(after)
    def drag(s, x, y, ms): s.g.mouse.down(); s.hold(80); s.move(x, y, ms); s.hold(120); s.g.mouse.up()
    def type(s, t): s.g.keyboard.type(t, delay=45)
    def cut(s):
        s.hold(700); end = time.time(); s.cdp.send("Page.stopScreencast")
        with tempfile.TemporaryDirectory(dir=os.path.abspath(OUT)) as d:
            lines = []
            for i, (t, f) in enumerate(s.frames):
                open(f"{d}/{i:05}.jpg", "wb").write(f); nxt = s.frames[i + 1][0] if i + 1 < len(s.frames) else max(t + .7, end); lines += [f"file '{d}/{i:05}.jpg'", f"duration {max(.001, nxt - t):.4f}"]
            open(f"{d}/l.txt", "w").write("\n".join(lines + [lines[-2]]))
            src = ["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", f"{d}/l.txt"]
            subprocess.run(src + ["-vf", "fps=30,scale=1600:-2:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-crf", "20", "-preset", "slow", "-movflags", "+faststart", f"{OUT}/{s.name}.mp4"], check=True)
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{OUT}/{s.name}.mp4", "-vf", f"fps={12 if s.name != 'opening' else 10},scale={880 if s.name != 'opening' else 720}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=160:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle", f"{OUT}/{s.name}.gif"], check=True)
        s.c.close(); print(s.name, len(s.frames), "frames")

def ready(f, brand="northwind", outcome="ads"):
    g = f.g; g.goto(U + "warehouse"); g.wait_for_selector(".row"); g.check(f"input[value={brand}]", force=True); g.click("footer .main"); g.click("footer .main"); g.locator(f"input[value={outcome}]").evaluate("e => e.click()"); g.click("[data-act=enter]"); g.wait_for_timeout(300)

def setup(f):
    f.go("warehouse"); f.roll(); f.press(".row:has(input[value=harbor])", 900); f.press(".row:has(input[value=juniper])", 900); f.press(".row:has(input[value=northwind])", 900); f.press("footer .main", 900)
    f.press(".rows .row >> nth=2", 500); f.press(".rows .row >> nth=2", 600); f.press("footer .main", 1000); f.press(".row:has(input[value=pictures])", 1000); f.press(".row:has(input[value=campaign])", 1000); f.press(".row:has(input[value=ads])", 700)
def opening(f):
    f.go("outcome"); f.g.click("[data-act=enter]"); f.g.wait_for_timeout(200); f.roll(); f.hold(2200); f.press(".op footer .btn", 4200); f.press(".op footer .btn", 4200); f.press(".op footer .btn", 4600); f.press(".op footer .btn", 1800)
def companies(f):
    ready(f); f.go("ads"); f.roll()
    for i in (1, 2, 3, 4, 0): f.press(".who summary", 450); f.press(f".pop a >> nth={i}", 1100)
def bridge(f):
    ready(f); f.go("ads/videos"); f.roll(); f.press(".ad .cover >> nth=2", 1100); b = f.g.locator("[data-scrub]").bounding_box(); y = b["y"] + b["height"] - 45; f.move(b["x"] + 8, y); f.drag(b["x"] + b["width"] * .96, y, 2600); f.hold(500); f.press(".cuts button >> nth=1", 700); f.press("[data-act=make]", 1500)
def review(f):
    ready(f, outcome="pictures"); f.go("pictures/review"); f.roll(); [f.press(f.g.locator(".tick").nth(i), 200) for i in range(3)]; f.press(".act [data-act=back]", 500); f.press(".act .pick:has-text('Logo')", 500); f.press("[data-act=send]", 1700); f.press("[data-nav=rules]", 1500)
def week(f):
    ready(f, "juniper", "posts"); f.go("posts/calendar", 1200); f.roll(); lane = f.g.locator(".lane").nth(0); a = lane.locator("[data-drag]").nth(3).bounding_box(); t = lane.locator("[data-day='6']").bounding_box(); f.move(a["x"] + 40, a["y"] + 40); f.drag(t["x"] + 42, a["y"] + 44, 1300); f.hold(1200)
def herd(f):
    ready(f, outcome="campaign"); f.go("campaign/herd", 1200); f.roll(); m = f.g.locator("[data-herd]").bounding_box(); f.to("[data-spot]"); f.drag(m["x"] + m["width"] * .7, m["y"] + m["height"] * .32, 1500); f.hold(700); f.drag(m["x"] + m["width"] * .24, m["y"] + m["height"] * .2, 1500); f.hold(500); f.press("[data-act=spot]", 1000)
def listening(f):
    ready(f, "harbor", "listening"); f.go("listening"); f.roll(); f.press("[data-nav=customers]", 700); f.press("[data-v='show=quiet']", 1000); f.press("[data-nav=insights]", 900); q = f.g.locator("text=Give to KTLG"); q.scroll_into_view_if_needed(); f.hold(400); f.press(q, 1300); f.press(f.g.locator("text=See it there"), 900); f.press("[data-v='turn=studio']", 1500)
def edit(f):
    ready(f); f.go("ads"); f.roll(); f.press(".claude", 700)
    for t in ("make it light", "make it navy", "rounder corners"): f.press("#ask", 150); f.type(t); f.g.keyboard.press("Enter"); f.hold(1300)
    f.press(".edit .shut", 300); f.press(".who summary", 450); f.press(".pop a >> nth=1", 1500)
CLIPS = dict(setup=setup, opening=opening, companies=companies, bridge=bridge, review=review, week=week, herd=herd, listening=listening, edit=edit)
STILLS = [("northwind", "ads", "ads", "crafeed"), ("northwind", "ads", "ads/videos/v2", "crafeed-video"), ("northwind", "pictures", "pictures", "ktlg"), ("juniper", "posts", "posts/calendar", "content-factory"), ("northwind", "campaign", "campaign", "herd-unherd"), ("harbor", "listening", "listening", "4lunches"), ("harbor", "listening", "listening/insights", "4lunches-insights"), ("harbor", "pictures", "pictures/review/p1", "review"), ("harbor", "ads", "ads/people", "people")]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    for n, fn in CLIPS.items():
        if not ONLY or n in ONLY: f = Film(b, n); fn(f); f.cut()
    if not ONLY or "stills" in ONLY:
        for brand, o, at, name in STILLS:
            f = Film(b, name); ready(f, brand, o); f.g.goto(U + at); f.g.wait_for_timeout(1400); f.g.screenshot(path=f"{OUT}/{name}.png"); f.c.close()
        for i, (brand, o, at) in enumerate([("harbor", "ads", "ads"), ("juniper", "posts", "posts"), ("northwind", "listening", "listening")]):
            c = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2); g = c.new_page(); f = type("F", (), {"g": g})(); ready(f, brand, o); g.goto(U + at); g.wait_for_timeout(1400); g.screenshot(path=f"{OUT}/phone-{i + 1}.png"); c.close()
        print("stills")
