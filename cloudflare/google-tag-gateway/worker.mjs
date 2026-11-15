// Adapted from the reviewed RARA gateway; this Worker never injects HTML or grants consent.
const HOSTS = new Set(['avilaops.com', 'www.avilaops.com']);
const PREFIX = '/avmetrics/';
const TAG = 'GTM-MMTBHNRN';
// Only the corporate business and the product landing pages verified in this host.
const DESTINATIONS = new Set(['G-1RDXYS7THH', 'G-TPH4PY7RVN', 'G-B4SL3FH4KV', 'G-H8WNWY4KDX', 'G-MF4X1T1D7F', 'G-6H17Z6GW0F', 'G-FWPCJY448E', 'G-R0KTKLT0W9']);
const COOKIE_NAMES = new Set(['_ga', ...Array.from(DESTINATIONS, id => '_ga_' + id.slice(2))]);
const REDIRECT_HOSTS = new Set(['fps.goog', 'www.googletagmanager.com', 'www.google-analytics.com', 'region1.google-analytics.com']);
const REDIRECT_STATUS = new Set([301, 302, 303, 307, 308]);

function reject(status, message = null) {
  return new Response(message, { status, headers: {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex, nofollow',
  } });
}

function validIds(url) {
  return url.searchParams.getAll('id').every(id => id === TAG || DESTINATIONS.has(id)) &&
    url.searchParams.getAll('tid').every(id => DESTINATIONS.has(id));
}

function upstreamRequest(url, method, headers, body) {
  // duplex is required by Node's standards-based Request for streamed test bodies;
  // the Workers runtime accepts the same body stream without buffering.
  return new Request(url, { method, headers, redirect: 'manual',
    ...(body && !['GET', 'HEAD'].includes(method) ? { body, duplex: 'half' } : {}),
  });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.protocol !== 'https:' || url.port || !HOSTS.has(url.hostname) || !url.pathname.startsWith(PREFIX)) return reject(404);
    // UX guard, not authentication: scripts remain public browser resources.
    if (request.headers.get('sec-fetch-dest') === 'document') return reject(404);
    if (!['GET', 'HEAD', 'POST', 'OPTIONS'].includes(request.method)) return reject(405, 'Method not allowed');
    if (!validIds(url)) return reject(400, 'Unknown tag or destination');
    const healthCheck = ['GET', 'HEAD'].includes(request.method) &&
      (url.pathname === `${PREFIX}healthy` || (url.pathname === PREFIX && url.searchParams.get('validate_geo') === 'healthy'));
    if (url.pathname === PREFIX && !url.searchParams.has('id') && !healthCheck) {
      if (!['GET', 'HEAD'].includes(request.method) || request.headers.get('sec-fetch-dest') !== 'script') return reject(400, 'Missing script id');
      // Compatibility with CookiePreferences.astro's existing script.src='/avmetrics/'.
      url.searchParams.set('id', TAG);
    }

    const headers = new Headers();
    for (const name of ['content-type', 'accept', 'accept-language', 'user-agent']) {
      const value = request.headers.get(name);
      if (value) headers.set(name, value);
    }
    // GA4 client/session identity stays in the browser. Never forward SSO, consent,
    // another property's cookies, advertising identifiers, or server-side FPID.
    const cookies = (request.headers.get('cookie') || '').split(';').map(c => c.trim()).filter(c => COOKIE_NAMES.has(c.split('=')[0]));
    if (cookies.length) headers.set('cookie', cookies.join('; '));
    headers.set('X-Gtg-Implementation', 'CloudflareWorker');
    headers.set('X-Gtg-Tag-Id', TAG);
    headers.set('CF-Connecting-IP', '0.0.0.0');
    headers.set('x-real-ip', '0.0.0.0');
    headers.set('X-Forwarded-For', '0.0.0.0');
    if (request.cf?.country) headers.set('X-Forwarded-Country', request.cf.country);
    if (request.cf?.regionCode) headers.set('X-Forwarded-Region', request.cf.regionCode);
    // Do not forward client IP, authorization, arbitrary cookies or query-bearing referrers.
    headers.set('referer', `https://${url.hostname}/`);
    if (request.headers.has('origin')) headers.set('origin', `https://${url.hostname}`);
    url.hostname = 'fps.goog';
    url.protocol = 'https:';
    url.port = '';
    try {
      let upstream = upstreamRequest(url, request.method, headers, request.body);
      let response;
      for (let attempt = 0; attempt < 4; attempt++) {
        const replay = upstream.clone();
        response = await fetch(upstream);
        if (!REDIRECT_STATUS.has(response.status) || !response.headers.has('location')) break;
        const next = new URL(response.headers.get('location'), upstream.url);
        if (next.protocol !== 'https:' || next.port || next.username || next.password || !REDIRECT_HOSTS.has(next.hostname) || !validIds(next)) throw new Error('Unexpected measurement redirect');
        const method = response.status === 303 || ([301, 302].includes(response.status) && upstream.method === 'POST') ? 'GET' : upstream.method;
        if (response.body) await response.body.cancel();
        upstream = upstreamRequest(next, method, headers, replay.body);
      }
      if (!response || REDIRECT_STATUS.has(response.status)) throw new Error('Measurement redirect limit');
      const resultHeaders = new Headers(response.headers);
      // Cookie lifetime and withdrawal remain controlled by the consent-aware browser tag.
      resultHeaders.delete('set-cookie');
      resultHeaders.set('Cache-Control', 'no-store');
      resultHeaders.set('X-Content-Type-Options', 'nosniff');
      resultHeaders.set('X-Robots-Tag', 'noindex, nofollow');
      resultHeaders.set('X-Avila-Gateway', 'manual-cloudflare');
      return new Response(response.body, { status: response.status, statusText: response.statusText, headers: resultHeaders });
    } catch {
      console.error(JSON.stringify({ event: 'gateway_upstream_unavailable' }));
      return reject(502, 'Measurement unavailable');
    }
  },
};
