"""Verify continuous motion, seamless wrapping, pause and accessible fallbacks."""
import os
from playwright.sync_api import sync_playwright
from browser_site import use_built_site, wait_for_condition

origin = os.environ.get('DESIGN_ORIGIN', 'http://127.0.0.1:3000')
errors = []
with sync_playwright() as p:
    browser = p.chromium.launch()
    context = browser.new_context(reduced_motion='no-preference', locale='pt-BR')
    page = context.new_page()
    use_built_site(page, origin)
    page.on('pageerror', lambda error: errors.append(str(error)))
    position = lambda: page.locator('.rail-track').evaluate('(el) => new DOMMatrix(getComputedStyle(el).transform).m41')
    for width in [320, 390, 768, 1440]:
        page.set_viewport_size({'width': width, 'height': 950})
        page.goto(origin + '/', wait_until='networkidle')
        page.locator('.rail-viewport').scroll_into_view_if_needed()
        page.mouse.move(0, 0)
        wait_for_condition(page, 'document.querySelector("product-carousel").dataset.motion === "running"')
        assert page.locator('.rail-items:not(.rail-copy) a').count() == 9
        assert page.locator('.rail-copy a:not([tabindex="-1"])').count() == 0
        assert page.locator('[data-next],[data-previous]').count() == 0
        before = position()
        page.wait_for_timeout(250)
        assert position() < before - 2, width
        assert not page.evaluate('document.documentElement.scrollWidth > innerWidth')
        viewport = page.locator('.rail-viewport').bounding_box()
        assert abs(viewport['x']) < 1 and abs(viewport['width'] - width) < 1
        page.get_by_role('button', name='Pausar faixa de aplicações').click()
        before = position()
        page.wait_for_timeout(200)
        assert abs(position() - before) < 1
        page.get_by_role('button', name='Retomar faixa de aplicações').click()
        page.mouse.move(0, 0)
        before = position()
        page.wait_for_timeout(200)
        assert position() < before - 2
        page.locator('.rail-track').evaluate('(el) => { const animation = el.getAnimations()[0]; animation.pause(); animation.currentTime = animation.effect.getTiming().duration - 10; }')
        end = page.locator('.rail-copy li').first.bounding_box()['x']
        page.locator('.rail-track').evaluate('(el) => el.getAnimations()[0].currentTime = 0')
        start = page.locator('.rail-items:not(.rail-copy) li').first.bounding_box()['x']
        assert abs(end - start) < 2, (width, end, start)
        page.locator('.rail-track').evaluate('(el) => el.getAnimations()[0].currentTime = el.getAnimations()[0].effect.getTiming().duration * .97')
        page.screenshot(path=f'reports/design/continuous-rail-{width}.png')
        # A visible decorative copy must still open its real link normally.
        page.locator('.rail-copy a').first.click()
        page.wait_for_url('**/mail/')
    reduced = browser.new_context(reduced_motion='reduce', viewport={'width': 390, 'height': 950}, locale='pt-BR')
    plain = reduced.new_page()
    use_built_site(plain, origin)
    plain.goto(origin + '/', wait_until='networkidle')
    assert not plain.locator('.rail-toggle').is_visible()
    assert not plain.locator('.rail-copy').is_visible()
    assert plain.locator('.rail-track').evaluate('(el) => getComputedStyle(el).animationName') == 'none'
    plain.locator('.rail-items:not(.rail-copy) a').first.focus()
    plain.keyboard.press('Tab')
    assert plain.locator('.rail-items:not(.rail-copy) a').nth(1).evaluate('(el) => el === document.activeElement')
    nojs = browser.new_context(java_script_enabled=False)
    fallback = nojs.new_page()
    use_built_site(fallback, origin)
    fallback.goto(origin + '/')
    assert not fallback.locator('.rail-copy').is_visible()
    assert fallback.locator('.rail-items:not(.rail-copy) a').count() == 9
    assert not errors, errors
    browser.close()
print('Continuous rail: motion at 4 widths, seamless loop, pause/resume, clickable copies, reduced motion and no-JS passed.')
