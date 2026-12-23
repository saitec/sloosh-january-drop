"""Uses the page the way a person does, in a real browser. Start the site first: npm start
   CHROME=/path/to/chrome uvx --with playwright python test/walk.py"""
import os, sys
from playwright.sync_api import sync_playwright
U = "http://localhost:4720/"; ok = bad = 0
def check(t, v, more=""):
    global ok, bad
    if v: ok += 1
    else: bad += 1; print("FAIL", t, more)
SCREENS = {"ads": "overview best videos videos/v3 videos/v3/days pictures pictures/s1 people catalog next launch review review/n1 rules", "pictures": "overview night batches tests tests/t1 review review/p1 rules", "posts": "overview results calendar ideas pages review review/d3 rules", "campaign": "overview herd idea campaign film weekly review review/h1 rules", "listening": "overview surveys surveys/s1 surveys/s2 voices voices/l2 insights customers questions people review review/q1 rules"}
# Everything in the shell on the 8px grid: 4 is the only half step, hairlines are free.
GRID = """() => { const bad = new Set(), off = (n) => n % 4 > .01 && n % 4 < 3.99, P = ['paddingTop','paddingBottom','paddingLeft','paddingRight','rowGap','columnGap','borderTopLeftRadius','lineHeight'];
for (const e of document.querySelectorAll('.shell *')) { if (!e.getClientRects().length || e.closest('svg,.roll,.bars,.wave,.tiny')) continue; const c = getComputedStyle(e), n = e.tagName + '.' + e.className;
 for (const p of P) { const v = parseFloat(c[p]); if (c[p].endsWith('px') && v > 2 && off(v)) bad.add(n + ' ' + p + ' ' + c[p]); }
 if (e.matches('.btn,.round,.pick,.play,.tick,.chip,.nav nav a,.seg button,.top,.stat dd,.stat dt,h1,h2,h3,small,p,input:not([type=range])') && off(e.getBoundingClientRect().height) && c.display !== 'inline' && !e.closest('.fan,.tile.go')) bad.add(n + ' height ' + e.getBoundingClientRect().height); }
return [...bad].slice(0, 6) }"""
FIT = """() => { const m = document.querySelector('.main'), out = []; if (document.documentElement.scrollWidth > innerWidth + 1) out.push('page'); const r = m.getBoundingClientRect();
for (const e of m.querySelectorAll('*')) { if (e.closest('.scroll,.seg,.compare,.film,.bars,.fan,svg,.sr,.roll,.poster,.stack,.player,.herd,.frame-of,.pic') || !e.getClientRects().length) continue; const b = e.getBoundingClientRect(); if (b.right > r.right + 1) out.push(e.tagName + '.' + e.className + ' ' + Math.round(b.right - r.right)); } return out.slice(0, 4) }"""
CUT = """() => [...document.querySelectorAll('.btn,.chip,.stat dd,.seg button')].filter(e => e.getClientRects().length && e.scrollWidth > e.clientWidth + 1).map(e => e.className + ':' + e.textContent).slice(0, 4)"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    def page(w=1440, h=900, **k):
        c = b.new_context(viewport={"width": w, "height": h}, **k); g = c.new_page(); g.er = []
        g.on("pageerror", lambda e: g.er.append(str(e))); g.on("console", lambda m: g.er.append(m.text) if m.type == "error" else None); g.on("response", lambda r: g.er.append(r.url) if r.status >= 400 else None); return g
    def start(g, brand="northwind", outcome="ads"):
        g.goto(U + "#warehouse"); g.wait_for_selector(".row"); g.check(f"input[value={brand}]", force=True); g.click("footer .main"); g.click("footer .main"); g.check(f"input[value={outcome}]", force=True); g.click("[data-act=enter]"); g.wait_for_timeout(300)
        hash_ = g.evaluate("location.hash"); go(g, outcome); return hash_
    def go(g, to, ms=250): g.goto(U + "#" + to); g.wait_for_selector(".shell"); g.wait_for_timeout(ms)
    def h1(g): return g.inner_text(".top h1")

    for w, h in [(360, 740), (390, 844), (768, 1024), (1024, 768), (1440, 900), (1920, 1080)]:
        for brand in ["northwind", "harbor", "juniper"] if w in (390, 1440) else ["northwind"]:
            g = page(w, h, reduced_motion="reduce"); start(g, brand)
            for o, l in SCREENS.items():
                for x in l.split():
                    go(g, f"{o}/{x}", 60); at = f"{w} {brand} {o}/{x}"
                    for name, js in (("grid", GRID), ("fits", FIT), ("cut", CUT)): r = g.evaluate(js); check(f"{name} {at}", not r, r)
                    dead = g.evaluate("[...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.src)"); check(f"pictures {at}", not dead, dead)
            check(f"no errors {w} {brand}", not g.er, g.er[:3]); g.context.close()

    g = page(); check("a new shell says hello first", start(g) == "#welcome")
    # The company list, and going around
    g.click(".who summary"); check("five companies", g.locator(".pop a").count() == 5); g.click(".pop a >> nth=1"); g.wait_for_timeout(300); check("KTLG opens at once", "KTLG" in g.inner_text(".who summary") and h1(g) == "Overview" and not g.locator(".who[open]").count())
    g.click("[data-nav=batches]"); g.wait_for_timeout(200); check("named screens", h1(g) == "Batches"); g.go_back(); g.wait_for_timeout(300); check("the back button works", h1(g) == "Overview")
    # Bridge
    go(g, "ads"); was = g.inner_text(".stats"); g.click("[data-v='days=7']"); g.wait_for_timeout(100); check("7 days changes the numbers", was != g.inner_text(".stats")); g.click("[data-v='more=1']"); check("more numbers", g.locator(".stats .stat").count() == 15)
    go(g, "ads/best"); first = g.inner_text(".board li >> nth=0"); g.click("[data-v='rank=sales']"); check("ranks again", g.inner_text(".board li >> nth=0") != first)
    go(g, "ads/videos"); g.fill("#find", "hood"); check("find an ad", g.locator(".ad").count() == 1 and g.evaluate("document.activeElement.id") == "find"); g.fill("#find", ""); g.click("[data-v='show=off']"); check("only the ones that are off", g.locator(".ad").count() == 1); g.click("[data-v='show=all']")
    g.click(".ad .cover >> nth=2"); g.wait_for_timeout(700); check("a card opens its video", "videos/v3" in g.url and h1(g) == "One night out")
    f = g.locator("[data-scrub]").bounding_box(); y = f["y"] + f["height"] - 40; g.mouse.move(f["x"] + 5, y); g.mouse.down(); g.mouse.move(f["x"] + f["width"] * .95, y, steps=8); g.mouse.up(); check("dragging the film moves everything", "Offer" in g.inner_text(".nowon") and g.inner_text("[data-clock]") == "0:25", g.inner_text(".nowon"))
    g.click(".cuts button >> nth=1"); check("press a scene", "Story" in g.inner_text(".nowon")); g.click(".player .play"); g.wait_for_timeout(1300); t = g.inner_text("[data-clock]"); g.click(".player .play"); check("it plays and stops", t in ("0:04", "0:05"), t)
    g.click("[data-act=make]"); g.wait_for_timeout(100); check("three new ads", "3 new ads" in g.inner_text(".toast")); g.click(".tools a:has-text('Days')"); g.wait_for_timeout(300); check("day by day adds up", g.locator("tbody tr").count() == 7 or g.locator("tbody tr").count() == 30)
    rows = g.evaluate("[...document.querySelectorAll('tbody tr')].reduce((n, r) => n + +r.cells[4].textContent, 0)"); check("sales in the table", str(rows) == g.inner_text("tfoot td >> nth=3"))
    g.click(".up"); g.wait_for_timeout(600); check("back to all videos", h1(g) == "Videos"); go(g, "ads/review"); g.click("[data-v='turn=studio']"); check("the new ads wait with Crafeed", g.locator(".tile").count() == 4)
    go(g, "ads/launch"); check("only Crafeed launches", not g.locator("[data-act=live]").count()); g.click("[data-act=seat][data-v=studio]"); g.click("[data-act=live]"); g.wait_for_timeout(100); check("launched", "Just launched" in g.inner_text(".page")); g.click("[data-act=seat][data-v=brand]")
    go(g, "ads/catalog"); g.click("[data-act=push]"); check("asked", "Asked" in g.inner_text(".tip"))
    # Review, many and one
    go(g, "pictures/review"); n = g.locator(".tile").count(); [g.locator(".tick").nth(i).click() for i in range(3)]; check("3 picked", "3 picked" in g.inner_text(".act")); g.click(".act [data-act=back]"); g.click(".act .pick >> nth=5"); g.click("[data-act=send]"); g.wait_for_timeout(700)
    check("three go back at once", g.locator(".tile").count() == n - 3 and "New rule" in g.inner_text(".toast"), g.locator(".tile").count()); g.click("[data-act=undo]"); g.wait_for_timeout(500); check("undo", g.locator(".tile").count() == n)
    g.click(".tile a >> nth=0"); g.wait_for_timeout(700); c = g.locator(".compare input").bounding_box(); g.mouse.move(c["x"] + c["width"] / 2, c["y"] + 200); g.mouse.down(); g.mouse.move(c["x"] + c["width"] * .2, c["y"] + 200, steps=5); g.mouse.up(); check("before and now slide", float(g.evaluate("getComputedStyle(document.querySelector('.compare')).getPropertyValue('--x')").strip().rstrip("%")) < 25)
    g.fill("#say", "Lovely <b>"); g.press("#say", "Enter"); g.wait_for_timeout(150); check("a note is kept as words", "Lovely <b>" in g.inner_text(".talk ol")); u = g.url; g.click("[data-act=approve]"); g.wait_for_timeout(400); check("approve goes to the next", g.url != u and "/review/" in g.url)
    g.keyboard.press("ArrowRight"); g.wait_for_timeout(200); g.keyboard.press("Escape"); g.wait_for_timeout(600); check("escape goes back", h1(g) == "Review")
    go(g, "pictures/tests/t1"); g.click("[data-act=win]"); g.wait_for_timeout(100); check("the winner is live", "On your page" in g.inner_text(".race .win")); go(g, "pictures/night"); g.click("[data-act=night] >> nth=0"); check("asked for new pictures", g.locator("[data-act=night]").count() == 3); go(g, "pictures/batches"); g.click(".batch [data-act=open] >> nth=0"); g.wait_for_timeout(300); check("a batch opens its review", g.locator("[data-v='batch=live'][aria-pressed=true]").count() == 1)
    # Content Factory
    go(g, "posts/calendar", 600); a = g.locator("[data-drag]").nth(1); name = a.get_attribute("aria-label"); q = a.bounding_box(); to = g.locator(".lane >> nth=0").locator("[data-day='5']").bounding_box(); g.mouse.move(q["x"] + 30, q["y"] + 40); g.mouse.down(); g.mouse.move(to["x"] + 30, q["y"] + 44, steps=12); g.wait_for_timeout(120); g.mouse.move(to["x"] + 31, q["y"] + 44); g.mouse.up(); g.wait_for_timeout(600)
    check("a post is dragged to Saturday", g.locator(".lane >> nth=0").locator("[data-day='5'] .post").get_attribute("aria-label") == name and g.locator(".post").count() == 21 and h1(g) == "This week"); go(g, "posts/ideas"); g.click("[data-act=idea-yes] >> nth=0"); check("an idea is made", "Being made" in g.inner_text(".idea-card >> nth=0")); go(g, "posts/review/d3"); g.click(".move button >> nth=4"); g.wait_for_timeout(100); check("move without dragging", g.inner_text(".move [aria-pressed=true]") == "Fri")
    # Herd Unherd
    go(g, "campaign/herd", 600); check("empty ground first", g.inner_text(".verdict strong") == "0"); y = g.locator("[data-spot]").bounding_box(); m = g.locator("[data-herd]").bounding_box(); g.mouse.move(y["x"] + 20, y["y"] + 20); g.mouse.down(); g.mouse.move(m["x"] + m["width"] * .7, m["y"] + m["height"] * .3, steps=10); g.mouse.up(); check("drag into the crowd", int(g.inner_text(".verdict strong")) > 10); g.focus("[data-spot]"); [g.keyboard.press("ArrowLeft") for _ in range(14)]; check("arrow keys walk out", int(g.inner_text(".verdict strong")) < 5); g.click("[data-act=spot]"); check("stand here", "Saved" in g.inner_text(".verdict"))
    go(g, "campaign/idea"); g.click(".poster >> nth=1"); go(g, "campaign"); check("the idea follows", "The long way home" in g.inner_text(".line"))
    # 4Lunches
    go(g, "listening"); check("4Lunches listens", g.inner_text(".goal p >> nth=0") == "Know what customers want"); g.click("[data-nav=customers]"); g.wait_for_timeout(200); everyone = g.inner_text(".stats"); g.click("[data-v='show=quiet']"); g.wait_for_timeout(100); check("a group has its own answers", g.inner_text(".stats") != everyone and "Stopped because" in g.inner_text(".stats") and g.locator(".meters").count() == 2)
    go(g, "listening/voices/l1"); g.click(".lines button >> nth=2"); check("press a line", "on" in g.get_attribute(".lines li >> nth=2", "class")); go(g, "listening/questions"); g.click("[data-act=answered] >> nth=0"); g.wait_for_timeout(100); check("a question is answered", g.locator(".find-row.off").count() == 1); go(g, "listening"); check("five left", "5 customer questions" in g.inner_text(".tip"))
    go(g, "listening/surveys"); g.click(".find-row .btn >> nth=0"); g.wait_for_timeout(300); check("a survey opens", h1(g) == "After the first week")
    go(g, "listening/insights"); g.click("text=Give to KTLG"); g.wait_for_timeout(150); check("KTLG gets what customers said", "KTLG has it" in g.inner_text(".toast")); go(g, "pictures/review"); g.click("[data-v='turn=studio']"); check("it is KTLG's turn", "how big" in g.inner_text(".tiles")); g.click("[data-act=undo]") if g.locator("[data-act=undo]").count() else None; g.wait_for_timeout(300)
    # Names
    go(g, "pictures/people"); check("draft names", g.input_value("[data-who=ktlg]") == "Shubham" and g.input_value("[data-who='4lunches']") == "Faiz" and g.input_value("[data-who=sloosh]") == "Ajay"); g.fill("[data-who=ktlg]", "Shubham R"); g.press("[data-who=ktlg]", "Enter"); g.fill("[data-who=crafeed]", "Someone <b>"); g.press("[data-who=crafeed]", "Tab"); g.wait_for_timeout(150)
    check("the new name shows at the top", "Shubham" in g.inner_text(".seats")); go(g, "ads/people"); g.reload(); g.wait_for_selector(".shell"); check("names stay, everywhere", g.input_value("[data-who=crafeed]") == "Someone <b>" and g.input_value("[data-who=ktlg]") == "Shubham R" and "Someone" in g.inner_text(".seats")); go(g, "ads/review/n1"); check("and in the talk", "Someone <b>" in g.inner_text(".talk"))
    g.goto(U + "#outcome"); g.wait_for_selector(".fields"); g.check("input[value=ads]", force=True); check("setup shows the same name", g.input_value("[name='team.crafeed']") == "Someone <b>"); go(g, "pictures")
    # A shell kept from before 4Lunches changed
    g.evaluate("(() => { const k = 'sloosh-shell-5', s = JSON.parse(localStorage[k]); s.shells.calls = { ...s.shells.ads, from: { ...s.shells.ads.from, outcome: 'calls' } }; s.a.outcome = 'calls'; delete s.a.team; localStorage[k] = JSON.stringify(s); })()"); g.goto("about:blank"); g.goto(U + "#calls/calls/l2"); g.wait_for_selector(".shell"); check("an old calls shell opens as listening", g.inner_text(".goal p >> nth=0") == "Know what customers want")
    # The look belongs to the brand
    g.click(".claude"); check("Claude box opens", g.evaluate("document.activeElement.id") == "ask"); g.fill("#ask", "make it light"); g.press("#ask", "Enter"); g.wait_for_timeout(400); one = g.evaluate("getComputedStyle(document.querySelector('.shell')).backgroundColor"); g.keyboard.press("Escape"); go(g, "pictures"); check("a new look reaches every company", one == g.evaluate("getComputedStyle(document.querySelector('.shell')).backgroundColor") != "rgb(23, 27, 26)")
    g.reload(); g.wait_for_selector(".shell"); check("everything is kept", "1" and h1(g) == "Overview" and "KTLG" in g.inner_text(".who summary")); go(g, "nonsense"); check("a wrong address is harmless", True)
    check("no errors on the way", not g.er, g.er[:3]); g.context.close()
    g = page(390, 844, has_touch=True, is_mobile=True); start(g, "juniper", "posts"); small = g.evaluate("[...document.querySelectorAll('.nav a,.nav button,.nav summary,.top button,.page .btn')].filter(e => e.getClientRects().length && e.getBoundingClientRect().height < 32).length"); check("phone: easy to press", small == 0, small); g.click(".who summary"); g.wait_for_timeout(300); r = g.locator(".pop").bounding_box(); check("phone: the company list fits", r["x"] >= 0 and r["y"] >= 0 and r["x"] + r["width"] <= 390, r); g.context.close()
    b.close()
print(f"{ok} passed, {bad} failed"); sys.exit(bool(bad))
