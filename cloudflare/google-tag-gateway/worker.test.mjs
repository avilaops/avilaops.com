import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.mjs';

function upstream(t, handler) {
  const original = globalThis.fetch;
  t.after(() => { globalThis.fetch = original; });
  globalThis.fetch = handler;
}

function forbiddenUpstream(t) {
  let calls = 0;
  upstream(t, async () => { calls++; throw new Error('Unexpected upstream request'); });
  t.after(() => assert.equal(calls, 0, 'Rejected input must never reach Google'));
}

test('only the two commercial HTTPS hosts and the reserved prefix reach Google', async t => {
  forbiddenUpstream(t);
  for (const url of [
    'https://other.example/avmetrics/',
    'https://lojas.avilaops.com/avmetrics/',
    'https://avilaops.com/private/',
    'https://avilaops.com/avmetrics',
    'https://avilaops.com/avmetrics-extra/',
    'http://avilaops.com/avmetrics/',
    'https://avilaops.com:8443/avmetrics/',
  ]) assert.equal((await worker.fetch(new Request(url))).status, 404, url);
});

test('document navigation never runs a measurement script, including query bypass attempts', async t => {
  forbiddenUpstream(t);
  for (const path of [
    '/avmetrics/',
    '/avmetrics/?id=GTM-MMTBHNRN',
    '/avmetrics/gtm.js?id=GTM-MMTBHNRN',
    '/avmetrics/?validate_geo=healthy',
    '/avmetrics/healthy',
  ]) {
    const response = await worker.fetch(new Request('https://avilaops.com' + path, {
      headers: { 'sec-fetch-mode': 'navigate', 'sec-fetch-dest': 'document' },
    }));
    assert.equal(response.status, 404, path);
    assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow');
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(await response.text(), '');
  }
});

test('unsupported methods and foreign or ambiguous destinations are rejected without upstream traffic', async t => {
  forbiddenUpstream(t);
  for (const [path, method, status] of [
    ['/avmetrics/?id=G-OTHER', 'GET', 400],
    ['/avmetrics/?tid=G-OTHER', 'GET', 400],
    ['/avmetrics/?id=GTM-MMTBHNRN&id=G-OTHER', 'GET', 400],
    ['/avmetrics/?tid=G-1RDXYS7THH&tid=G-OTHER', 'GET', 400],
    ['/avmetrics/', 'DELETE', 405],
    ['/avmetrics/', 'PUT', 405],
  ]) assert.equal((await worker.fetch(new Request('https://avilaops.com' + path, { method }))).status, status, path);
});

test('the existing consent loader works unchanged on root and www without an id query', async t => {
  const requests = [];
  upstream(t, async request => {
    requests.push(request);
    return new Response('/* container */', { headers: { 'content-type': 'application/javascript' } });
  });
  for (const host of ['avilaops.com', 'www.avilaops.com']) {
    const response = await worker.fetch(new Request('https://' + host + '/avmetrics/', {
      headers: { 'sec-fetch-dest': 'script' },
    }));
    assert.equal(response.status, 200);
    assert.equal(await response.text(), '/* container */');
    assert.equal(response.headers.get('x-avila-gateway'), 'manual-cloudflare');
  }
  assert.equal(requests.length, 2);
  for (const request of requests) {
    assert.equal(request.url, 'https://fps.goog/avmetrics/?id=GTM-MMTBHNRN');
    assert.equal(request.headers.get('x-gtg-tag-id'), 'GTM-MMTBHNRN');
    assert.equal(request.headers.get('x-gtg-implementation'), 'CloudflareWorker');
  }
});

test('missing id is not silently interpreted as a script for fetch or collector requests', async t => {
  forbiddenUpstream(t);
  for (const method of ['GET', 'POST', 'OPTIONS']) {
    assert.equal((await worker.fetch(new Request('https://avilaops.com/avmetrics/', { method }))).status, 400);
  }
});

test('verified public product destinations are allowed while another business stays blocked', async t => {
  const forwarded = [];
  upstream(t, async request => { forwarded.push(request.url); return new Response(null, { status: 204 }); });
  for (const id of ["G-1RDXYS7THH","G-TPH4PY7RVN","G-B4SL3FH4KV","G-H8WNWY4KDX","G-MF4X1T1D7F","G-6H17Z6GW0F","G-FWPCJY448E","G-R0KTKLT0W9"]) {
    assert.equal((await worker.fetch(new Request('https://avilaops.com/avmetrics/g/collect?tid=' + id))).status, 204, id);
  }
  assert.equal((await worker.fetch(new Request('https://avilaops.com/avmetrics/g/collect?tid=G-N7Y6R9XVS4'))).status, 400);
  assert.equal(forwarded.length, 8);
});

test('explicit own script IDs and health checks remain compatible with the upstream gateway', async t => {
  const urls = [];
  upstream(t, async request => { urls.push(request.url); return new Response('ok'); });
  for (const path of [
    '/avmetrics/?id=GTM-MMTBHNRN&l=dataLayer',
    '/avmetrics/gtag/js?id=G-1RDXYS7THH',
    '/avmetrics/healthy',
    '/avmetrics/?validate_geo=healthy',
  ]) assert.equal((await worker.fetch(new Request('https://avilaops.com' + path))).status, 200, path);
  assert.deepEqual(urls, [
    'https://fps.goog/avmetrics/?id=GTM-MMTBHNRN&l=dataLayer',
    'https://fps.goog/avmetrics/gtag/js?id=G-1RDXYS7THH',
    'https://fps.goog/avmetrics/healthy',
    'https://fps.goog/avmetrics/?validate_geo=healthy',
  ]);
});

test('only this GA4 property cookies survive and no original IP, auth or query-bearing referrer escapes', async t => {
  let forwarded;
  upstream(t, async request => {
    forwarded = request;
    return new Response('ok', {
      headers: { 'set-cookie': 'FPID=server-id; HttpOnly', 'content-type': 'text/plain', 'cache-control': 'public, max-age=99999' },
    });
  });
  const request = new Request('https://www.avilaops.com/avmetrics/healthy', { headers: {
    authorization: 'Bearer private',
    cookie: 'session=private; avila-consent=private; _ga=own-client; _ga_1RDXYS7THH=own-session; _ga_OTHER=foreign-property; _gcl_au=ad-id; FPID=server-id',
    referer: 'https://www.avilaops.com/?email=private@example.com',
    origin: 'https://www.avilaops.com',
    'cf-connecting-ip': '192.0.2.10',
    'cf-connecting-ipv6': '2001:db8::10',
    'true-client-ip': '192.0.2.10',
    'x-forwarded-for': '192.0.2.10',
    'x-real-ip': '192.0.2.10',
    forwarded: 'for=192.0.2.10',
    'x-secret': 'private',
    'user-agent': 'Test browser',
    'accept-language': 'pt-BR',
  } });
  Object.defineProperty(request, 'cf', { value: { country: 'BR', regionCode: 'SP', latitude: '-23.5', longitude: '-46.6', city: 'Sao Paulo' } });
  const response = await worker.fetch(request);
  assert.equal(await response.text(), 'ok');
  assert.equal(forwarded.headers.get('cookie'), '_ga=own-client; _ga_1RDXYS7THH=own-session');
  for (const name of ['authorization', 'cf-connecting-ipv6', 'true-client-ip', 'forwarded', 'x-secret', 'x-forwarded-geolocation']) {
    assert.equal(forwarded.headers.get(name), null, name);
  }
  for (const name of ['cf-connecting-ip', 'x-real-ip', 'x-forwarded-for']) assert.equal(forwarded.headers.get(name), '0.0.0.0', name);
  assert.equal(forwarded.headers.get('referer'), 'https://www.avilaops.com/');
  assert.equal(forwarded.headers.get('origin'), 'https://www.avilaops.com');
  assert.equal(forwarded.headers.get('x-forwarded-country'), 'BR');
  assert.equal(forwarded.headers.get('x-forwarded-region'), 'SP');
  assert.equal(forwarded.headers.get('user-agent'), 'Test browser');
  assert.equal(forwarded.headers.get('accept-language'), 'pt-BR');
  assert.equal(response.headers.get('set-cookie'), null);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow');
});

test('POST collector preserves the browser client/session identifiers and event body without generating identity', async t => {
  let forwarded;
  let body;
  upstream(t, async request => { forwarded = request; body = await request.text(); return new Response(null, { status: 204 }); });
  const response = await worker.fetch(new Request('https://avilaops.com/avmetrics/ga/g/c?tid=G-1RDXYS7THH&cid=123.456&sid=789&gcs=G101', {
    method: 'POST', headers: { 'content-type': 'text/plain;charset=UTF-8', cookie: '_ga=GA1.1.123.456; _ga_1RDXYS7THH=session' },
    body: 'en=page_view\ndl=https%3A%2F%2Favilaops.com%2F',
  }));
  assert.equal(response.status, 204);
  assert.equal(forwarded.url, 'https://fps.goog/avmetrics/ga/g/c?tid=G-1RDXYS7THH&cid=123.456&sid=789&gcs=G101');
  assert.equal(forwarded.method, 'POST');
  assert.equal(body, 'en=page_view\ndl=https%3A%2F%2Favilaops.com%2F');
  assert.equal(forwarded.headers.get('cookie'), '_ga=GA1.1.123.456; _ga_1RDXYS7THH=session');
  assert.equal(response.headers.get('set-cookie'), null);
});

test('approved redirects stay inside the Worker so the browser never receives a Google redirect', async t => {
  const urls = [];
  upstream(t, async request => {
    urls.push(request.url);
    return urls.length === 1
      ? new Response(null, { status: 302, headers: { location: 'https://www.googletagmanager.com/gtm.js?id=GTM-MMTBHNRN' } })
      : new Response('/* tag */', { headers: { 'content-type': 'application/javascript' } });
  });
  const response = await worker.fetch(new Request('https://avilaops.com/avmetrics/?id=GTM-MMTBHNRN'));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('location'), null);
  assert.equal(await response.text(), '/* tag */');
  assert.deepEqual(urls, [
    'https://fps.goog/avmetrics/?id=GTM-MMTBHNRN',
    'https://www.googletagmanager.com/gtm.js?id=GTM-MMTBHNRN',
  ]);
});

test('307 collector redirect preserves the POST event once on each required hop', async t => {
  const hops = [];
  upstream(t, async request => {
    hops.push({ url: request.url, method: request.method, body: await request.text() });
    return hops.length === 1
      ? new Response(null, { status: 307, headers: { location: 'https://www.google-analytics.com/g/collect?tid=G-1RDXYS7THH' } })
      : new Response(null, { status: 204 });
  });
  const response = await worker.fetch(new Request('https://avilaops.com/avmetrics/ga/g/c?tid=G-1RDXYS7THH', { method: 'POST', body: 'en=page_view&cid=123.456' }));
  assert.equal(response.status, 204);
  assert.deepEqual(hops, [
    { url: 'https://fps.goog/avmetrics/ga/g/c?tid=G-1RDXYS7THH', method: 'POST', body: 'en=page_view&cid=123.456' },
    { url: 'https://www.google-analytics.com/g/collect?tid=G-1RDXYS7THH', method: 'POST', body: 'en=page_view&cid=123.456' },
  ]);
});

test('303 response changes POST to a bodyless GET', async t => {
  const hops = [];
  upstream(t, async request => {
    hops.push({ method: request.method, body: await request.text() });
    return hops.length === 1
      ? new Response(null, { status: 303, headers: { location: 'https://fps.goog/avmetrics/healthy' } })
      : new Response('ok');
  });
  const response = await worker.fetch(new Request('https://avilaops.com/avmetrics/ga/g/c?tid=G-1RDXYS7THH', { method: 'POST', body: 'en=page_view' }));
  assert.equal(response.status, 200);
  assert.deepEqual(hops, [{ method: 'POST', body: 'en=page_view' }, { method: 'GET', body: '' }]);
});

test('unapproved redirects and redirect loops fail closed without exposing private request data', async t => {
  const messages = [];
  const originalError = console.error;
  t.after(() => { console.error = originalError; });
  console.error = message => messages.push(message);
  const cases = [
    ['https://evil.example/steal', 1],
    ['http://www.googletagmanager.com/gtm.js', 1],
    ['https://www.googletagmanager.com:8443/gtm.js', 1],
    ['https://user:secret@www.googletagmanager.com/gtm.js', 1],
    ['https://www.googletagmanager.com/gtm.js?id=G-OTHER', 1],
    ['https://fps.goog/avmetrics/?id=GTM-MMTBHNRN', 4],
  ];
  let target;
  let calls;
  upstream(t, async () => { calls++; return new Response(null, { status: 302, headers: { location: target } }); });
  for (const [redirect, expectedCalls] of cases) {
    target = redirect; calls = 0;
    const response = await worker.fetch(new Request('https://avilaops.com/avmetrics/?id=GTM-MMTBHNRN'));
    assert.equal(response.status, 502, redirect);
    assert.equal(response.headers.get('location'), null);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(calls, expectedCalls, redirect);
  }
  assert.deepEqual(messages, cases.map(() => '{"event":"gateway_upstream_unavailable"}'));
});

test('network failure returns a non-cacheable error and never logs a URL, cookie or body', async t => {
  const messages = [];
  const originalError = console.error;
  t.after(() => { console.error = originalError; });
  console.error = message => messages.push(message);
  upstream(t, async () => { throw new Error('private request details'); });
  const response = await worker.fetch(new Request('https://avilaops.com/avmetrics/?id=GTM-MMTBHNRN&private=secret'));
  assert.equal(response.status, 502);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(await response.text(), 'Measurement unavailable');
  assert.deepEqual(messages, ['{"event":"gateway_upstream_unavailable"}']);
});
