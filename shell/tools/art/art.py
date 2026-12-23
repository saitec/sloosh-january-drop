"""Draws the README pictures and the cards in the tour. Start the site first: npm start.  python tools/art/art.py OUT CARDS"""
import os, sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None); g = b.new_page(viewport={"width": 1600, "height": 1000}); g.goto("file://" + os.path.join(os.path.dirname(os.path.abspath(__file__)), "art.html")); g.wait_for_load_state("networkidle"); g.wait_for_timeout(500)
    for i in ("hero", "shops", "grow"): g.locator("#" + i).screenshot(path=f"{sys.argv[1]}/{i}.png")
    for c in g.locator(".card").all(): c.screenshot(path=f"{sys.argv[2]}/card{c.get_attribute('data-card')}.png")
