"""Checks the page at common screen sizes in a real browser (Chromium).

Setup:  pip install playwright && python -m playwright install chromium
Run:    python scripts/audit-layout.py

For each size and each tab it reports:
  - whether exactly one tab is visible
  - whether the page scrolls sideways
  - whether the guide bot panel fits inside the screen
  - how far down the page the message box starts (so you can see if it is above the fold)
Screenshots are saved in scripts/screenshots/ (ignored by Git).
"""

from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
URL = (ROOT / "index.html").as_uri()
SHOTS = Path(__file__).resolve().parent / "screenshots"
SIZES = [(320, 568), (375, 667), (414, 896), (768, 1024), (1024, 768), (1440, 900), (1920, 1080)]
TABS = ["Before you act", "Check message", "Check sender", "Games", "Emergency", "Help and safety", "How it works"]

VISIBLE_TABS = "() => [...document.querySelectorAll('main > section')].filter(s => getComputedStyle(s).display !== 'none').length"
PAGE_WIDTH = "() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]"
BOT_FIT = """() => {
  const p = document.getElementById('bot-panel').getBoundingClientRect();
  const f = document.querySelector('.bot-form').getBoundingClientRect();
  return p.left >= 0 && p.right <= innerWidth && p.top >= 0 && p.bottom <= innerHeight && f.bottom <= innerHeight;
}"""


def main():
    SHOTS.mkdir(exist_ok=True)
    problems = 0
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        for width, height in SIZES:
            page = browser.new_page(viewport={"width": width, "height": height})
            page.goto(URL)
            for tab in TABS:
                page.get_by_role("button", name=tab, exact=True).first.click()
                page.wait_for_timeout(1300)  # let entrance animations finish
                visible = page.evaluate(VISIBLE_TABS)
                scroll_width, client_width = page.evaluate(PAGE_WIDTH)
                if visible != 1 or scroll_width > client_width + 1:
                    problems += 1
                    print(f"PROBLEM {width}x{height} {tab}: tabs visible={visible}, page width {scroll_width}/{client_width}")
            page.get_by_role("button", name="Check message", exact=True).first.click()
            page.wait_for_timeout(10000)  # the guide button settles after a few bobs
            top = page.evaluate("() => Math.round(document.getElementById('msg').getBoundingClientRect().top)")
            page.click(".bot-open")
            fits = page.evaluate(BOT_FIT)
            if not fits:
                problems += 1
            page.screenshot(path=str(SHOTS / f"{width}x{height}.png"))
            print(f"{width}x{height}: message box at y={top}px, guide panel {'fits' if fits else 'DOES NOT FIT'}")
            page.close()
        browser.close()
    print("No problems found." if problems == 0 else f"{problems} problem(s) found.")


if __name__ == "__main__":
    main()
