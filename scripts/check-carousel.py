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
        links = page.locator('.rail-items:not(.rail-copy) a')
        assert links.count() == 9
        page.locator('.rail-viewport').evaluate("(el, expected) => { const edge = el.getBoundingClientRect(); const items = [...el.querySelectorAll('.rail-items:not(.rail-copy) li')]; const visible = items.filter(item => { const box = item.getBoundingClientRect(); return box.left >= edge.left - 1 && box.right <= edge.right + 1; }); if (visible.length !== expected || visible.some(item => item.scrollWidth > item.clientWidth + 1)) throw Error('Incorrect rail item count or clipped content'); }", expected)
        assert not page.evaluate('document.documentElement.scrollWidth > innerWidth')
        links.last.focus()
        assert links.last.evaluate("(el) => el.getBoundingClientRect().right <= innerWidth + 1")
        if width < 600:
            links.nth(3).evaluate("(el) => el.scrollIntoView({block: 'nearest', inline: 'start'})")
            assert links.nth(3).evaluate("(el) => Math.abs(el.getBoundingClientRect().left) <= 1")
        context.close()
    for width, expected in [(320, 3), (390, 3), (768, 6), (1440, 9)]:
        page = browser.new_page(viewport={'width': width, 'height': 950})
        use_built_site(page, origin)
        page.goto(origin + '/')
        track = page.locator('.rail-track')
        track.wait_for(timeout=2000)
        position = lambda: track.evaluate('(el) => new DOMMatrix(getComputedStyle(el).transform).m41')
        before = position()
        page.wait_for_function('before => new DOMMatrix(getComputedStyle(document.querySelector(".rail-track")).transform).m41 < before - 1', arg=before, timeout=4000)
        assert page.locator('.rail-toggle').count() == 0
        viewport_width = page.locator('.rail-viewport').bounding_box()['width']
        item_width = track.locator('li').first.bounding_box()['width']
        assert abs(item_width * expected - viewport_width) < 1
        assert track.evaluate("""el => {
            const [original, copy] = el.children;
            const originalBox = original.getBoundingClientRect();
            const copyBox = copy.getBoundingClientRect();
            return Math.abs(originalBox.right - copyBox.left) < 1
                && Math.abs(copyBox.left - originalBox.left - el.offsetWidth / 2) < 1;
        }"""), width
        assert page.locator('.rail-copy a:not([tabindex="-1"])').count() == 0
        page.emulate_media(reduced_motion='reduce')
        assert track.evaluate("(el) => getComputedStyle(el).animationName") == 'none'
        assert not page.locator('.rail-copy').is_visible()
        page.close()
    browser.close()
print('Application strip: automatic loop, 3, 6 and 9 slots, reduced motion, keyboard navigation and no pause button.')
