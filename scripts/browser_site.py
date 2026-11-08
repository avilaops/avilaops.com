"""Optionally serve the real static build through Playwright request interception."""
import mimetypes
import os
import time
from pathlib import Path
from urllib.parse import unquote, urlparse

def wait_for_condition(page, expression, arg=None, timeout=30000):
    """Poll through the debugger, without requiring unsafe-eval in the site's CSP."""
    deadline = time.monotonic() + timeout / 1000
    while time.monotonic() < deadline:
        if page.evaluate(expression, arg):
            return
        time.sleep(0.05)
    raise TimeoutError('Browser condition timed out: ' + expression)

def use_built_site(page, origin):
    if os.environ.get('DESIGN_STATIC_DIST') != '1':
        return
    root = Path('dist').resolve()
    if not (root / 'index.html').is_file():
        raise RuntimeError('Run npm run build before testing the static artifact.')
    def serve(route):
        candidate = (root / unquote(urlparse(route.request.url).path).lstrip('/')).resolve()
        if not candidate.is_relative_to(root):
            route.fulfill(status=404, body='Not found')
            return
        if candidate.is_dir():
            candidate = candidate / 'index.html'
        if not candidate.is_file():
            route.fulfill(status=404, body='Not found')
            return
        content_type = {'.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.html': 'text/html; charset=utf-8'}.get(candidate.suffix)
        content_type = content_type or mimetypes.guess_type(str(candidate))[0] or 'application/octet-stream'
        route.fulfill(status=200, path=str(candidate), content_type=content_type)
    page.context.route(origin.rstrip('/') + '/**', serve)
