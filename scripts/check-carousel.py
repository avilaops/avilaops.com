"""Exercise carousel controls, keyboard and native touch without opening applications."""
import os
import time
from playwright.sync_api import sync_playwright
from browser_site import use_built_site, wait_for_condition

origin = os.environ.get('DESIGN_ORIGIN', 'http://127.0.0.1:3000')
errors = []
with sync_playwright() as p:
    browser = p.chromium.launch()
    context = browser.new_context(reduced_motion='reduce', has_touch=True)
    page = context.new_page()
    use_built_site(page, origin)
    page.on('pageerror', lambda error: errors.append(str(error)))
    for width in [320, 390, 768, 1440]:
        page.set_viewport_size({'width': width, 'height': 950})
        page.goto(origin + '/', wait_until='networkidle')
        rail = page.locator('product-carousel')
        rail.scroll_into_view_if_needed()
        previous = rail.get_by_role('button', name='Aplicações anteriores')
        next_button = rail.get_by_role('button', name='Próximas aplicações')
        next_button.wait_for(state='visible')
        assert previous.is_disabled() and next_button.is_enabled()
        assert rail.locator('li a').count() == 9
        for name, href in [('EngOps', 'https://engops.avilaops.com/'), ('ArxisBIM', 'https://app.arxisbim.com.br/'), ('n8n', 'https://n8n.avilaops.com/')]:
            assert rail.get_by_role('link', name=name, exact=True).get_attribute('href') == href
        next_button.click()
        wait_for_condition(page, 'document.querySelector(".rail-viewport").scrollLeft > 0')
        track = rail.locator('.rail-viewport')
        track.focus()
        page.keyboard.press('End')
        wait_for_condition(page, 'document.querySelector("[data-next]").disabled')
        box = track.bounding_box()
        last = rail.get_by_role('link', name='n8n', exact=True).bounding_box()
        assert last['x'] >= box['x'] - 1 and last['x'] + last['width'] <= box['x'] + box['width'] + 1
        assert rail.locator('img').evaluate('(img) => img.complete && img.naturalWidth > 0')
        page.screenshot(path=f'reports/design/carousel-end-{width}.png')
        page.keyboard.press('Home')
        wait_for_condition(page, 'document.querySelector("[data-previous]").disabled')
        page.keyboard.press('ArrowRight')
        wait_for_condition(page, 'document.querySelector(".rail-viewport").scrollLeft > 0')
        assert not page.evaluate('document.documentElement.scrollWidth > innerWidth')
        if width == 390:
            page.keyboard.press('Home')
            wait_for_condition(page, 'document.querySelector("[data-previous]").disabled')
            session = context.new_cdp_session(page)
            box = track.bounding_box()
            start = box['x'] + box['width'] * .85
            y = box['y'] + box['height'] / 2
            session.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': start, 'y': y}]})
            for step in range(1, 9):
                session.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': start - step * 25, 'y': y}]})
                time.sleep(.04)
            session.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
            wait_for_condition(page, 'document.querySelector(".rail-viewport").scrollLeft > 0')
            session.detach()
    assert not errors, errors
    plain_context = browser.new_context(java_script_enabled=False)
    plain = plain_context.new_page()
    use_built_site(plain, origin)
    plain.goto(origin + '/')
    assert plain.locator('product-carousel li a').count() == 9
    assert not plain.locator('.rail-controls').is_visible()
    browser.close()
print('Carousel: 4 widths, controls, keyboard, native touch, logo and no-JS fallback passed.')
