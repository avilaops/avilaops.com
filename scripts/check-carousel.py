"""Verify the home application strip at mobile and desktop widths."""
import os
from playwright.sync_api import sync_playwright
from browser_site import use_built_site

origin = os.environ.get('DESIGN_ORIGIN', 'http://127.0.0.1:3000')
with sync_playwright() as p:
    browser = p.chromium.launch()
    for width, expected in [(320, 3), (390, 3), (768, 6), (1440, 9)]:
        context = browser.new_context(
            viewport={'width': width, 'height': 950},
            java_script_enabled=False,
            locale='pt-BR',
        )
        page = context.new_page()
        use_built_site(page, origin)
        page.goto(origin + '/')
        page.locator('.rail-toggle').wait_for(state='detached', timeout=2000)
        links = page.locator('.rail-items a')
        assert links.count() == 9
        page.locator('.rail-viewport').evaluate("(el, expected) => { const edge = el.getBoundingClientRect(); const items = [...el.querySelectorAll('li')]; const visible = items.filter(item => { const box = item.getBoundingClientRect(); return box.left >= edge.left - 1 && box.right <= edge.right + 1; }); if (visible.length !== expected || visible.some(item => item.scrollWidth > item.clientWidth + 1)) throw Error('Incorrect rail item count or clipped content'); }", expected)
        assert not page.evaluate('document.documentElement.scrollWidth > innerWidth')
        links.last.focus()
        assert links.last.evaluate("(el) => el.getBoundingClientRect().right <= innerWidth + 1")
        if width < 600:
            links.nth(3).evaluate("(el) => el.scrollIntoView({block: 'nearest', inline: 'start'})")
            assert links.nth(3).evaluate("(el) => Math.abs(el.getBoundingClientRect().left) <= 1")
        context.close()
    browser.close()
print('Application strip: 3, 6 and 9 links per viewport, keyboard navigation and no pause button.')
